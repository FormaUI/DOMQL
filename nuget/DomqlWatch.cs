namespace Domql;

using System.Text.Json;
using System.Text.Json.Nodes;

/// <summary>Where a watch stands.</summary>
public enum DomqlWatchStatus
{
    /// <summary>It has no result yet.</summary>
    Pending,

    /// <summary>It holds a current result.</summary>
    Ready,

    /// <summary>Its last evaluation failed, or its result maps onto no value of its type; a later success makes it ready again.</summary>
    Failed,

    /// <summary>It has ended.</summary>
    Disposed,
}

/// <summary>
/// A query kept current: a copy of its result, brought up to date by each change set the browser delivers, in order, and mapped onto <typeparamref name="T"/> as each is applied. Its first snapshot arrives
/// with its request's answer; a delivery that overtakes that answer waits for it. A change set that doesn't apply to the copy makes the copy uncertain, and the watch asks for its snapshot whole.
/// </summary>
/// <typeparam name="T">What its result maps onto.</typeparam>
public sealed class DomqlWatch<T> : DomqlHandle
{
    private readonly DomqlQuery<T> _query;
    private readonly Func<T, Task>? _changed;
    private readonly DomqlWatchOptions _options;
    private readonly List<JsonElement> _early = [];
    private readonly TaskCompletionSource<T> _ready = new(TaskCreationOptions.RunContinuationsAsynchronously);
    private JsonNode? _copy;
    private bool _isAnswered;
    private bool _isUncertain;
    private int _version;
    private int _notified;
    private bool _isNotifying;

    internal DomqlWatch(DomqlOwner owner, DomqlQuery<T> query, IReadOnlyDictionary<string, object?>? bindings, Func<T, Task>? changed, DomqlWatchOptions options)
        : base(owner)
    {
        _query = query;
        _changed = changed;
        _options = options;
        owner.Connection.Register(this);

        var request = CreateRequest("watch", query, bindings, Answered);

        request.Fields["options"] = OptionsOf(options);
        _ = ObserveAsync(owner.Connection.SendAsync(request));
    }

    /// <summary>Where the watch stands.</summary>
    public DomqlWatchStatus Status { get; private set; } = DomqlWatchStatus.Pending;

    /// <summary>The latest result applied, mapped; the default before the first.</summary>
    public T? Current { get; private set; }

    /// <summary>Whether the watch has applied a result, so that a result that is null is told apart from none yet.</summary>
    public bool HasCurrent { get; private set; }

    /// <summary>The latest failure, cleared by the next result applied; null where there is none.</summary>
    public DomqlException? Error { get; private set; }

    /// <summary>Waits for the watch's first result, and answers it; it fails where the request that started the watch was refused, and is cancelled where the watch ends first.</summary>
    public Task<T> ReadyAsync(CancellationToken cancellationToken = default) => _ready.Task.WaitAsync(cancellationToken);

    /// <summary>
    /// Watches with other bindings, replacing them whole: the next result is the first of the new bindings, its snapshot arriving with the request's answer, and a delivery made with the old ones is dropped.
    /// </summary>
    public Task UpdateAsync(IReadOnlyDictionary<string, object?>? bindings)
    {
        ObjectDisposedException.ThrowIf(IsDisposed, this);

        Generation++;
        _isAnswered = false;
        _early.Clear();

        var request = CreateRequest("update", null, bindings ?? new Dictionary<string, object?>(), Answered);
        var sent = Owner.Connection.SendAsync(request);

        _ = ObserveAsync(sent);

        return sent;
    }

    /// <summary>Evaluates the query now, and has its snapshot delivered whole, changed or not, so a copy that may have missed a change is brought up to date.</summary>
    public Task RefreshAsync()
    {
        ObjectDisposedException.ThrowIf(IsDisposed, this);

        var request = CreateRequest("refresh", null, null, _ => { });

        return Owner.Connection.SendAsync(request);
    }

    internal override ValueTask<object?> DeliverAsync(JsonElement delivery)
    {
        if (IsCurrent(delivery))
        {
            if (_isAnswered)
            {
                Apply(delivery);
            }
            else
            {
                _early.Add(delivery);
            }
        }

        return ValueTask.FromResult<object?>(null);
    }

    private protected override void Ended()
    {
        Status = DomqlWatchStatus.Disposed;
        _early.Clear();
        _ready.TrySetCanceled();
    }

    /// <summary>
    /// The answer of the request that started the watch, or that bound it anew: its snapshot, or pending, its first evaluation's failure with it where that failed; a refusal ends it. Each delivery that
    /// overtook the answer is applied after it, in order.
    /// </summary>
    private void Answered(JsonElement answer)
    {
        if (IsDisposed)
        {
            return;
        }

        var error = ErrorOf(answer);
        var isPending = answer.ValueKind == JsonValueKind.Object && answer.TryGetProperty("pending", out _);

        if (answer.ValueKind != JsonValueKind.Object || error is not null && !isPending)
        {
            Fail(error ?? new DomqlException("DOMQL5030", "evaluation", "The browser answered the watch's request with nothing it reads"));
            _ready.TrySetException(Error!);

            // A refused update leaves the watch it would have replaced running in the browser, which disposing ends; a refused start left none.
            if (Generation == 0)
            {
                End();
            }
            else
            {
                _ = DisposeAsync().AsTask();
            }

            return;
        }

        _isAnswered = true;

        if (answer.TryGetProperty("snapshot", out var snapshot))
        {
            Replace(snapshot);
        }
        else if (error is not null)
        {
            Fail(error);
        }

        var early = _early.ToArray();

        _early.Clear();

        foreach (var delivery in early)
        {
            if (IsCurrent(delivery))
            {
                Apply(delivery);
            }
        }
    }

    /// <summary>A delivery applied to the copy: a snapshot whole replacing it, a change set changing it, or a failure.</summary>
    private void Apply(JsonElement delivery)
    {
        if (delivery.TryGetProperty("snapshot", out var snapshot))
        {
            Replace(snapshot);
        }
        else if (delivery.TryGetProperty("changes", out var changes))
        {
            // A copy a change set failed to apply to waits for its snapshot whole, which the refresh it asked for brings.
            if (_isUncertain)
            {
                return;
            }

            try
            {
                _copy = DomqlChangeSet.Apply(_copy, changes);
            }
            catch (DomqlException error)
            {
                _isUncertain = true;
                Fail(error);
                _ = RefreshQuietlyAsync();

                return;
            }

            Mapped();
        }
        else if (ErrorOf(delivery) is { } error)
        {
            Fail(error);
        }
    }

    private void Replace(JsonElement snapshot)
    {
        _copy = JsonNode.Parse(snapshot.GetRawText());
        _isUncertain = false;
        Mapped();
    }

    /// <summary>The copy mapped as the current result, the watch ready with it, and its handler told; a result its type can't hold is a failure, the current result standing.</summary>
    private void Mapped()
    {
        T value;

        try
        {
            value = _query.Map(_copy);
        }
        catch (DomqlException error)
        {
            Fail(error);

            return;
        }

        Current = value;
        HasCurrent = true;
        Status = DomqlWatchStatus.Ready;
        Error = null;
        _ready.TrySetResult(value);
        _version++;

        if (_changed is not null && !_isNotifying)
        {
            _isNotifying = true;
            _ = NotifyAsync();
        }
    }

    /// <summary>Calls the handler with the latest result, one call at a time, until it has heard the latest.</summary>
    private async Task NotifyAsync()
    {
        try
        {
            while (_notified < _version && !IsDisposed)
            {
                _notified = _version;

                try
                {
                    await _changed!(Current!).ConfigureAwait(true);
                }
                catch (Exception error) when (error is not OutOfMemoryException)
                {
                    Owner.Connection.ReportHandlerFailure(Id, error);
                }
            }
        }
        finally
        {
            _isNotifying = false;
        }
    }

    private void Fail(DomqlException error)
    {
        Status = DomqlWatchStatus.Failed;
        Error = error;

        if (_options.Failed is { } failed)
        {
            _ = ReportAsync(failed, error);
        }
        else
        {
            Owner.Connection.ReportHandlerFailure(Id, error);
        }
    }

    private async Task ReportAsync(Func<DomqlException, Task> failed, DomqlException error)
    {
        try
        {
            await failed(error).ConfigureAwait(true);
        }
        catch (Exception handlerError) when (handlerError is not OutOfMemoryException)
        {
            Owner.Connection.ReportHandlerFailure(Id, handlerError);
        }
    }

    /// <summary>A request that failed to cross fails the watch, on the context it was made in, and the watch ends, its result standing where it had one.</summary>
    private async Task ObserveAsync(Task sent)
    {
        try
        {
            await sent.ConfigureAwait(true);
        }
        catch (DomqlException error) when (!IsDisposed)
        {
            Fail(error);
            _ready.TrySetException(error);

            // The request may have run in the browser before its answer was lost, so the watch is disposed there too.
            await DisposeAsync().ConfigureAwait(true);
        }
        catch (Exception error) when (error is DomqlException or ObjectDisposedException)
        {
            // A watch that has ended, or a connection that is disposed, has nothing left to tell.
        }
    }

    /// <summary>Asks for the snapshot whole, where the connection can still carry the request.</summary>
    private async Task RefreshQuietlyAsync()
    {
        try
        {
            await RefreshAsync().ConfigureAwait(true);
        }
        catch (Exception error) when (error is DomqlException or ObjectDisposedException)
        {
            // A connection that can't carry it has ended the watch.
        }
    }

    private static Dictionary<string, object?> OptionsOf(DomqlWatchOptions options)
    {
        var written = new Dictionary<string, object?>();

        if (options.Schedule is not null)
        {
            written["schedule"] = options.Schedule;
        }

        if (options.Delay is { } delay)
        {
            written["delay"] = delay.TotalMilliseconds;
        }

        if (options.AcceptPartialObservation)
        {
            written["acceptPartialObservation"] = true;
        }

        return written;
    }
}
