namespace Domql;

using System.Text.Json;

/// <summary>
/// A subscription to an event source: each event the browser delivers is mapped onto <typeparamref name="T"/> and handed to its handler as it arrives, never behind another's acknowledgment; the event is
/// acknowledged in the browser once the handler has completed, with what it answers where the source declares <c>answers</c>.
/// </summary>
/// <typeparam name="T">What each event maps onto.</typeparam>
public sealed class DomqlSubscription<T> : DomqlHandle
{
    private readonly DomqlQuery<T> _query;
    private readonly Func<T, Task<object?>> _handler;
    private readonly DomqlSubscribeOptions _options;

    internal DomqlSubscription(DomqlOwner owner, DomqlQuery<T> query, IReadOnlyDictionary<string, object?>? bindings, Func<T, Task<object?>> handler, DomqlSubscribeOptions options)
        : base(owner)
    {
        _query = query;
        _handler = handler;
        _options = options;
        owner.Connection.Register(this);

        var request = CreateRequest("subscribe", query, bindings, Answered);

        if (options.Throttle is { } throttle)
        {
            request.Fields["options"] = new Dictionary<string, object?> { ["throttle"] = throttle.TotalMilliseconds };
        }

        _ = ObserveAsync(owner.Connection.SendAsync(request));
    }

    /// <summary>The failure that refused the subscription, or the latest of its events; null where there is none.</summary>
    public DomqlException? Error { get; private set; }

    /// <summary>Subscribes with other bindings, replacing them whole; an event of the old ones that arrives after it is dropped.</summary>
    public Task UpdateAsync(IReadOnlyDictionary<string, object?>? bindings)
    {
        ObjectDisposedException.ThrowIf(IsDisposed, this);

        Generation++;

        var sent = Owner.Connection.SendAsync(CreateRequest("update", null, bindings ?? new Dictionary<string, object?>(), Answered));

        _ = ObserveAsync(sent);

        return sent;
    }

    internal override async ValueTask<object?> DeliverAsync(JsonElement delivery)
    {
        if (!IsCurrent(delivery))
        {
            return null;
        }

        if (delivery.TryGetProperty("event", out var value))
        {
            T mapped;

            try
            {
                mapped = _query.Map(value);
            }
            catch (DomqlException error)
            {
                await FailAsync(error).ConfigureAwait(true);

                return null;
            }

            return await _handler(mapped).ConfigureAwait(true);
        }

        if (ErrorOf(delivery) is { } failure)
        {
            await FailAsync(failure).ConfigureAwait(true);
        }

        return null;
    }

    /// <summary>A refusal of the request that started the subscription ends it; one of an update ends the subscription it would have replaced, which still runs in the browser, by disposing it.</summary>
    private void Answered(JsonElement answer)
    {
        if (ErrorOf(answer) is { } error && !IsDisposed)
        {
            if (Generation == 0)
            {
                End();
            }
            else
            {
                _ = DisposeAsync().AsTask();
            }

            _ = FailAsync(error);
        }
    }

    private async Task FailAsync(DomqlException error)
    {
        Error = error;

        if (_options.Failed is not { } failed)
        {
            Owner.Connection.ReportHandlerFailure(Id, error);

            return;
        }

        try
        {
            await failed(error).ConfigureAwait(true);
        }
        catch (Exception handlerError) when (handlerError is not OutOfMemoryException)
        {
            Owner.Connection.ReportHandlerFailure(Id, handlerError);
        }
    }

    /// <summary>A request that failed to cross fails the subscription, on the context it was made in, and the subscription ends.</summary>
    private async Task ObserveAsync(Task sent)
    {
        try
        {
            await sent.ConfigureAwait(true);
        }
        catch (DomqlException error) when (!IsDisposed)
        {
            // The request may have run in the browser before its answer was lost, so the subscription is disposed there too.
            await DisposeAsync().ConfigureAwait(true);
            await FailAsync(error).ConfigureAwait(true);
        }
        catch (Exception error) when (error is DomqlException or ObjectDisposedException)
        {
            // A subscription that has ended, or a connection that is disposed, has nothing left to tell.
        }
    }
}
