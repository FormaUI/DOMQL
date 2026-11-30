namespace Domql;

/// <summary>
/// Who carries operations out, as a component that starts them: the browser gives each implementation an operation reaches its name, as <c>env.owner</c>, and a command reaches the behavior running for it.
/// Disposing it ends every operation it started, in one request.
/// </summary>
public sealed class DomqlOwner : IAsyncDisposable
{
    private bool _isDisposed;

    internal DomqlOwner(DomqlConnection connection, string name)
    {
        Connection = connection;
        Name = name;
    }

    /// <summary>Its name in the browser.</summary>
    public string Name { get; }

    internal DomqlConnection Connection { get; }

    /// <summary>
    /// Watches a query: its first snapshot arrives with its request's answer, as <see cref="DomqlWatch{T}.ReadyAsync"/> waits for, and each change after it is applied to the watch's copy, the next one sent only
    /// once the browser has heard it applied. <paramref name="changed"/> is called with each result once it is applied, one call at a time, with the latest where several arrived meanwhile.
    /// </summary>
    public DomqlWatch<T> Watch<T>(DomqlQuery<T> query, IReadOnlyDictionary<string, object?>? bindings = null, Func<T, Task>? changed = null, DomqlWatchOptions? options = null)
    {
        ArgumentNullException.ThrowIfNull(query);
        ObjectDisposedException.ThrowIf(_isDisposed, this);

        return new DomqlWatch<T>(this, query, bindings, changed, options ?? new DomqlWatchOptions());
    }

    /// <summary>Subscribes to a subscription: each event is mapped onto <typeparamref name="T"/> and handed to <paramref name="handler"/> as it arrives, in the order the browser heard them.</summary>
    public DomqlSubscription<T> Subscribe<T>(DomqlQuery<T> query, IReadOnlyDictionary<string, object?>? bindings, Func<T, Task> handler, DomqlSubscribeOptions? options = null)
    {
        ArgumentNullException.ThrowIfNull(query);
        ArgumentNullException.ThrowIfNull(handler);
        ObjectDisposedException.ThrowIf(_isDisposed, this);

        return new DomqlSubscription<T>(this, query, bindings, async value =>
        {
            await handler(value).ConfigureAwait(true);

            return null;
        }, options ?? new DomqlSubscribeOptions());
    }

    /// <summary>
    /// Subscribes to a subscription whose event source declares <c>answers</c>: each event is handed to <paramref name="handler"/>, and what it answers answers the event in the browser, as the source's
    /// declared type captures it.
    /// </summary>
    public DomqlSubscription<T> Subscribe<T, TAnswer>(DomqlQuery<T> query, IReadOnlyDictionary<string, object?>? bindings, Func<T, Task<TAnswer>> handler, DomqlSubscribeOptions? options = null)
    {
        ArgumentNullException.ThrowIfNull(query);
        ArgumentNullException.ThrowIfNull(handler);
        ObjectDisposedException.ThrowIf(_isDisposed, this);

        return new DomqlSubscription<T>(this, query, bindings, async value => await handler(value).ConfigureAwait(true), options ?? new DomqlSubscribeOptions());
    }

    /// <summary>Runs the continuous execution a query ends in, until its handle, or this owner, is disposed.</summary>
    public DomqlExecution Run(DomqlQuery query, IReadOnlyDictionary<string, object?>? bindings = null, DomqlExecutionOptions? options = null)
    {
        ArgumentNullException.ThrowIfNull(query);
        ObjectDisposedException.ThrowIf(_isDisposed, this);

        return new DomqlExecution(this, query, bindings, options ?? new DomqlExecutionOptions());
    }

    /// <summary>Carries out the once execution a query ends in, answering its result, mapped onto <typeparamref name="T"/>. Cancelling stops the wait alone: the execution has started in the browser.</summary>
    public Task<T> ExecuteAsync<T>(DomqlQuery<T> query, IReadOnlyDictionary<string, object?>? bindings = null, CancellationToken cancellationToken = default) =>
        StartResult("execute", query, bindings, cancellationToken);

    /// <summary>Evaluates a query once, waiting for its maintained members, answering its result, mapped onto <typeparamref name="T"/>.</summary>
    public Task<T> EvaluateAsync<T>(DomqlQuery<T> query, IReadOnlyDictionary<string, object?>? bindings = null, CancellationToken cancellationToken = default) =>
        StartResult("evaluate", query, bindings, cancellationToken);

    /// <summary>Ends every operation the owner started, in the browser in one request and here; disposing again does nothing.</summary>
    public async ValueTask DisposeAsync()
    {
        if (_isDisposed)
        {
            return;
        }

        _isDisposed = true;

        foreach (var handle in Connection.HandlesOf(this))
        {
            handle.End();
        }

        var request = new DomqlRequest("release");

        request.Fields["owner"] = Name;

        var released = Connection.SendAsync(request);

        Connection.ReleaseOwnerName(Name);

        try
        {
            await released.ConfigureAwait(true);
        }
        catch (Exception error) when (error is DomqlException or ObjectDisposedException)
        {
            // A connection that can't carry the request has no operation left to end.
        }
    }

    private Task<T> StartResult<T>(string kind, DomqlQuery<T> query, IReadOnlyDictionary<string, object?>? bindings, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(query);
        ObjectDisposedException.ThrowIf(_isDisposed, this);

        return new DomqlResult<T>(this, kind, query, bindings).WaitAsync(cancellationToken);
    }
}

/// <summary>How a watch evaluates, as <c>query.watch</c>'s options say.</summary>
public sealed record DomqlWatchOptions
{
    /// <summary>When it evaluates after a change: <c>frame</c>, the default, at the next animation frame; <c>immediate</c>, at once; or <c>delayed</c>, once <see cref="Delay"/> has passed without another.</summary>
    public string? Schedule { get; init; }

    /// <summary>The time a <c>delayed</c> schedule waits.</summary>
    public TimeSpan? Delay { get; init; }

    /// <summary>Whether it accepts members whose observations miss some changes.</summary>
    public bool AcceptPartialObservation { get; init; }

    /// <summary>Hears each failure of an evaluation, and of a result its type can't hold; the connection's logger hears them where none is given.</summary>
    public Func<DomqlException, Task>? Failed { get; init; }
}

/// <summary>How a subscription hears its events.</summary>
public sealed record DomqlSubscribeOptions
{
    /// <summary>The least time between two events it hears, the latest heard after it; none where it hears every one.</summary>
    public TimeSpan? Throttle { get; init; }

    /// <summary>Hears each failure of an event; the connection's logger hears them where none is given.</summary>
    public Func<DomqlException, Task>? Failed { get; init; }
}

/// <summary>How a continuous execution reports.</summary>
public sealed record DomqlExecutionOptions
{
    /// <summary>Hears each failure the execution reports while it runs; the connection's logger hears them where none is given.</summary>
    public Func<DomqlException, Task>? Failed { get; init; }
}
