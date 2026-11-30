namespace Domql;

using System.Text.Json;

/// <summary>A continuous execution running in the browser for its owner: it runs from its request until it is disposed, and reports each failure it meets as it runs.</summary>
public sealed class DomqlExecution : DomqlHandle
{
    private readonly DomqlExecutionOptions _options;

    internal DomqlExecution(DomqlOwner owner, DomqlQuery query, IReadOnlyDictionary<string, object?>? bindings, DomqlExecutionOptions options)
        : base(owner)
    {
        _options = options;
        owner.Connection.Register(this);

        _ = ObserveAsync(owner.Connection.SendAsync(CreateRequest("run", query, bindings, Answered)));
    }

    /// <summary>The failure that refused the execution, or the latest it reported; null where there is none.</summary>
    public DomqlException? Error { get; private set; }

    /// <summary>Runs with other bindings, replacing them whole; a failure leaves the execution running as it was, and fails the task with it.</summary>
    public async Task UpdateAsync(IReadOnlyDictionary<string, object?>? bindings)
    {
        ObjectDisposedException.ThrowIf(IsDisposed, this);

        var answer = await Owner.Connection.SendAsync(CreateRequest("update", null, bindings ?? new Dictionary<string, object?>(), _ => { })).ConfigureAwait(true);

        if (ErrorOf(answer) is { } error)
        {
            throw error;
        }
    }

    internal override async ValueTask<object?> DeliverAsync(JsonElement delivery)
    {
        if (ErrorOf(delivery) is { } error)
        {
            await FailAsync(error).ConfigureAwait(true);
        }

        return null;
    }

    private void Answered(JsonElement answer)
    {
        if (ErrorOf(answer) is { } error && !IsDisposed)
        {
            End();
            _ = FailAsync(error);
        }
    }

    /// <summary>A request that failed to cross fails the execution, on the context it was made in, and the execution ends.</summary>
    private async Task ObserveAsync(Task sent)
    {
        try
        {
            await sent.ConfigureAwait(true);
        }
        catch (DomqlException error) when (!IsDisposed)
        {
            // The request may have run in the browser before its answer was lost, so the execution is disposed there too.
            await DisposeAsync().ConfigureAwait(true);
            await FailAsync(error).ConfigureAwait(true);
        }
        catch (Exception error) when (error is DomqlException or ObjectDisposedException)
        {
            // An execution that has ended, or a connection that is disposed, has nothing left to tell.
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
}

/// <summary>A once execution or an evaluation: answered with its request where the browser settled it in the request's task, and delivered once it settles otherwise.</summary>
internal sealed class DomqlResult<T> : IDomqlRoute
{
    private readonly DomqlQuery<T> _query;
    private readonly TaskCompletionSource<T> _result = new(TaskCreationOptions.RunContinuationsAsynchronously);
    private bool _isEnded;

    public DomqlResult(DomqlOwner owner, string kind, DomqlQuery<T> query, IReadOnlyDictionary<string, object?>? bindings)
    {
        _query = query;
        Owner = owner;
        Id = owner.Connection.CreateHandleId();
        owner.Connection.Register(this);

        _ = ObserveAsync(owner.Connection.SendAsync(DomqlRouting.CreateRequest(this, 0, kind, query, bindings, Settle)));
    }

    public long Id { get; }

    public DomqlOwner Owner { get; }

    /// <summary>Waits for the result; cancelling stops the wait alone.</summary>
    public Task<T> WaitAsync(CancellationToken cancellationToken) => _result.Task.WaitAsync(cancellationToken);

    public ValueTask<object?> DeliverAsync(JsonElement delivery)
    {
        Settle(delivery);

        return ValueTask.FromResult<object?>(null);
    }

    public void End()
    {
        if (!_isEnded)
        {
            _isEnded = true;
            Owner.Connection.Unregister(this);
            _result.TrySetCanceled();
        }
    }

    /// <summary>A request that failed to cross fails the result, its failure set before ending cancels what waits.</summary>
    private async Task ObserveAsync(Task sent)
    {
        try
        {
            await sent.ConfigureAwait(true);
        }
        catch (Exception error) when (error is DomqlException or ObjectDisposedException)
        {
            _result.TrySetException(error);
            End();
        }
    }

    /// <summary>Settles with the value or the failure an answer or a delivery holds; one that is pending waits for its delivery.</summary>
    private void Settle(JsonElement outcome)
    {
        if (outcome.ValueKind != JsonValueKind.Object || outcome.TryGetProperty("pending", out _))
        {
            if (outcome.ValueKind != JsonValueKind.Object)
            {
                _result.TrySetException(new DomqlException("DOMQL5030", "evaluation", "The browser answered the request with nothing it reads"));
                End();
            }

            return;
        }

        if (DomqlRouting.ErrorOf(outcome) is { } error)
        {
            _result.TrySetException(error);
        }
        else if (outcome.TryGetProperty("value", out var value))
        {
            try
            {
                _result.TrySetResult(_query.Map(value));
            }
            catch (DomqlException mappingError)
            {
                _result.TrySetException(mappingError);
            }
        }

        End();
    }
}
