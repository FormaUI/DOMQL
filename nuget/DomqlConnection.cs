namespace Domql;

using System.Text;
using System.Text.Json;

using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

/// <summary>
/// DOMQL in one browser runtime, as a .NET application reaches it. Every request one turn of the application makes crosses as one call, its answers return in that call's answer, and the deliveries of one
/// browser task cross back as one call. A connection belongs to one JavaScript runtime and is used from one synchronization context, the one its runtime's callbacks run on.
/// </summary>
public sealed class DomqlConnection : IAsyncDisposable
{
    private readonly IJSRuntime _jsRuntime;
    private readonly DomqlConnectionOptions _options;
    private readonly ILogger _logger;
    private readonly Lock _gate = new();
    private readonly Dictionary<long, IDomqlRoute> _handles = [];
    private readonly Dictionary<string, long> _queryKeys = [with(StringComparer.Ordinal)];
    private readonly HashSet<long> _madeQueries = [];
    private readonly HashSet<string> _ownerNames = [with(StringComparer.Ordinal)];
    private List<DomqlRequest> _pending = [];
    private bool _isFlushScheduled;
    private Task<IJSObjectReference>? _opened;
    private DotNetObjectReference<DomqlReceiver>? _receiver;
    private long _lastHandle;
    private long _lastQuery;
    private long _lastOwner;
    private bool _isDisposed;
    private bool _isRefreshingUnread;

    /// <summary>A connection through the JavaScript runtime given, which opens as its first request crosses.</summary>
    /// <param name="jsRuntime">The runtime of the browser it reaches.</param>
    /// <param name="options">Where it finds DOMQL, and how much it reads of a delivery.</param>
    /// <param name="logger">What it reports a handler's failure to, which reaches no other caller.</param>
    public DomqlConnection(IJSRuntime jsRuntime, DomqlConnectionOptions? options = null, ILogger<DomqlConnection>? logger = null)
    {
        ArgumentNullException.ThrowIfNull(jsRuntime);

        _jsRuntime = jsRuntime;
        _options = options ?? new DomqlConnectionOptions();
        _logger = logger ?? NullLogger<DomqlConnection>.Instance;
    }

    /// <summary>
    /// An owner: who carries out the operations it starts, which their implementations in the browser receive, and whose disposal ends every one of them in one request.
    /// </summary>
    /// <param name="name">Its name in the browser, unique among the connection's owners until it is disposed; one of its own where none is given. A name in use is refused.</param>
    public DomqlOwner CreateOwner(string? name = null)
    {
        lock (_gate)
        {
            ObjectDisposedException.ThrowIf(_isDisposed, this);

            if (name is not null && !_ownerNames.Add(name))
            {
                throw new ArgumentException($"An owner named '{name}' is in use, and a release names one owner alone; give each owner a name of its own", nameof(name));
            }

            while (name is null)
            {
                var generated = $"owner-{++_lastOwner}";

                if (_ownerNames.Add(generated))
                {
                    name = generated;
                }
            }

            return new DomqlOwner(this, name);
        }
    }

    /// <summary>
    /// Evaluates every watch the connection runs and delivers each one's snapshot whole, changed or not, as a host does once its connection to the browser has resumed and a delivery may have been lost on the way.
    /// </summary>
    public Task RefreshAsync() => SendAsync(new DomqlRequest("refresh"));

    /// <summary>Ends every operation the connection started, in the browser and here, and releases what it holds of the runtime.</summary>
    public async ValueTask DisposeAsync()
    {
        IDomqlRoute[] handles;

        lock (_gate)
        {
            if (_isDisposed)
            {
                return;
            }

            _isDisposed = true;
            handles = [.. _handles.Values];
            _handles.Clear();
        }

        foreach (var handle in handles)
        {
            handle.End();
        }

        // An opening under way is awaited, so what it opens is closed; a request after disposal opens nothing.
        if (_opened is { } opened)
        {
            try
            {
                var connection = await opened.ConfigureAwait(false);

                await connection.InvokeVoidAsync("close").ConfigureAwait(false);
                await connection.DisposeAsync().ConfigureAwait(false);
            }
            catch (Exception error) when (error is not OutOfMemoryException)
            {
                // A runtime that is gone, or an opening that failed, holds nothing of the connection's.
            }
        }

        _receiver?.Dispose();
    }

    /// <summary>Frees an owner's name once its release is queued, which crosses before any request of an owner that takes it again.</summary>
    internal void ReleaseOwnerName(string name)
    {
        lock (_gate)
        {
            _ownerNames.Remove(name);
        }
    }

    /// <summary>The next handle's id, unique within the connection.</summary>
    internal long CreateHandleId() => Interlocked.Increment(ref _lastHandle);

    /// <summary>Registers a handle, whose answers and deliveries reach it until it ends.</summary>
    internal void Register(IDomqlRoute handle)
    {
        lock (_gate)
        {
            ObjectDisposedException.ThrowIf(_isDisposed, this);
            _handles.Add(handle.Id, handle);
        }
    }

    /// <summary>Stops routing to a handle that has ended.</summary>
    internal void Unregister(IDomqlRoute handle)
    {
        lock (_gate)
        {
            _handles.Remove(handle.Id);
        }
    }

    /// <summary>Every handle of an owner, which its release ends.</summary>
    internal IDomqlRoute[] HandlesOf(DomqlOwner owner)
    {
        lock (_gate)
        {
            return [.. _handles.Values.Where(handle => handle.Owner == owner)];
        }
    }

    /// <summary>The key a query's text and declared types go by in this connection, which every request after the first that crosses with its text names it by.</summary>
    internal long QueryKeyOf(DomqlQuery query)
    {
        lock (_gate)
        {
            if (!_queryKeys.TryGetValue(query.Identity, out var key))
            {
                key = ++_lastQuery;
                _queryKeys.Add(query.Identity, key);
            }

            return key;
        }
    }

    /// <summary>
    /// Queues a request, which crosses with every other the same turn makes, once the turn ends, and answers a task of its answer. A request the connection can't carry fails its task with the reason.
    /// </summary>
    internal Task<JsonElement> SendAsync(DomqlRequest request)
    {
        lock (_gate)
        {
            if (_isDisposed)
            {
                return Task.FromException<JsonElement>(new ObjectDisposedException(nameof(DomqlConnection)));
            }

            _pending.Add(request);

            if (!_isFlushScheduled)
            {
                _isFlushScheduled = true;
                ScheduleFlush();
            }
        }

        return request.Answer;
    }

    /// <summary>
    /// The deliveries of one browser task, applied in the order they happened, each answered: a subscription's event with its handler's answer, anything else with null. A delivery to a handle that has ended is
    /// answered with null and goes no further.
    /// </summary>
    internal async Task<object?[]> ReceiveAsync(DomqlTransfer transfer)
    {
        JsonDocument? read = null;
        JsonElement deliveries;

        try
        {
            if (transfer.Deliveries is { } given)
            {
                deliveries = given;
            }
            else
            {
                read = JsonDocument.Parse(await ReadAsync(transfer.Stream).ConfigureAwait(true));
                deliveries = read.RootElement;
            }

            if (deliveries.ValueKind != JsonValueKind.Array)
            {
                throw new DomqlException("DOMQL5030", "evaluation", "A batch of deliveries crossed as something other than a list");
            }
        }
        catch (Exception error) when (error is not OutOfMemoryException)
        {
            read?.Dispose();

            // A batch that can't be read leaves every copy uncertain, so each watch delivers its snapshot whole; the batch is acknowledged, answering nothing. One refresh at a time: a batch that can't be
            // read while one is under way, as a snapshot past the size the connection reads is, refreshes nothing more until a batch is read.
            DomqlLog.BatchUnread(_logger, error);

            if (!_isRefreshingUnread)
            {
                _isRefreshingUnread = true;
                _ = RefreshQuietlyAsync();
            }

            return [];
        }

        _isRefreshingUnread = false;

        using var reading = read;

        var answers = new object?[deliveries.GetArrayLength()];
        var index = 0;

        foreach (var delivery in deliveries.EnumerateArray())
        {
            IDomqlRoute? handle = null;

            if (delivery.TryGetProperty("handle", out var id) && id.TryGetInt64(out var handleId))
            {
                lock (_gate)
                {
                    _handles.TryGetValue(handleId, out handle);
                }
            }

            if (handle is not null)
            {
                try
                {
                    answers[index] = await handle.DeliverAsync(delivery.Clone()).ConfigureAwait(true);
                }
                catch (Exception error) when (error is not OutOfMemoryException)
                {
                    // A handler's failure stays its own: the batch is acknowledged, and the deliveries after it applied.
                    DomqlLog.HandlerFailed(_logger, handle.Id, error);
                }
            }

            index++;
        }

        return answers;
    }

    /// <summary>Refreshes every watch, as a batch that can't be read asks, where the connection can still carry the request.</summary>
    internal async Task RefreshQuietlyAsync()
    {
        try
        {
            await RefreshAsync().ConfigureAwait(true);
        }
        catch (Exception error) when (error is DomqlException or ObjectDisposedException)
        {
            // A connection that can't carry it has no watch left to refresh.
        }
    }

    /// <summary>Reports a handler's failure, which reaches no caller of its own.</summary>
    internal void ReportHandlerFailure(long handle, Exception error) => DomqlLog.HandlerFailed(_logger, handle, error);

    /// <summary>Sends the requests queued once the turn that queued them ends: posted to the synchronization context they were made in, or, without one, run once the caller yields.</summary>
    private void ScheduleFlush()
    {
        var context = SynchronizationContext.Current;

        if (context is not null)
        {
            context.Post(static state => _ = ((DomqlConnection)state!).FlushAsync(), this);
        }
        else
        {
            _ = Task.Run(FlushAsync);
        }
    }

    /// <summary>
    /// Sends the requests queued, in order, as one call, once the connection has opened, so those made while it opened cross with them; and hands each its answer. A call that fails fails every request it
    /// carried, and an opening that fails every request queued.
    /// </summary>
    private async Task FlushAsync()
    {
        List<DomqlRequest> batch;
        IJSObjectReference connection;

        try
        {
            ObjectDisposedException.ThrowIf(_isDisposed, this);
            connection = await OpenAsync().ConfigureAwait(true);
            ObjectDisposedException.ThrowIf(_isDisposed, this);
        }
        catch (Exception error) when (error is not OutOfMemoryException)
        {
            lock (_gate)
            {
                batch = _pending;
                _pending = [];
                _isFlushScheduled = false;
            }

            Fail(batch, error);

            return;
        }

        lock (_gate)
        {
            batch = _pending;
            _pending = [];
            _isFlushScheduled = false;
        }

        if (batch.Count == 0)
        {
            return;
        }

        try
        {
            var crossing = new HashSet<long>();
            var requests = new object[batch.Count];

            lock (_gate)
            {
                // A query's text crosses with the first request of the batch that names a query the browser hasn't made, and every later one names it by its key.
                for (var index = 0; index < batch.Count; index++)
                {
                    requests[index] = batch[index].Write(key => _madeQueries.Contains(key) || !crossing.Add(key));
                }
            }

            var answers = await connection.InvokeAsync<JsonElement[]>("requestAsync", [requests]).ConfigureAwait(true);

            lock (_gate)
            {
                // A query the browser made, answered with no error by the request its text crossed with, is named by its key alone from here on; one it refused crosses with its text again.
                for (var index = 0; index < batch.Count && index < answers.Length; index++)
                {
                    if (batch[index].CarriedQuery is { } key && !answers[index].TryGetProperty("error", out _))
                    {
                        _madeQueries.Add(key);
                    }
                }
            }

            for (var index = 0; index < batch.Count; index++)
            {
                batch[index].Complete(index < answers.Length ? answers[index] : default);
            }
        }
        catch (Exception error) when (error is not OutOfMemoryException)
        {
            Fail(batch, error);
        }
    }

    /// <summary>Fails every request of a batch with what kept it from crossing.</summary>
    private static void Fail(List<DomqlRequest> batch, Exception error)
    {
        var failure = error as DomqlException ?? DomqlException.Unsent(error);

        foreach (var request in batch)
        {
            request.Fail(failure);
        }
    }

    /// <summary>Imports the module a connection opens, and opens it, once; a failed opening is tried again by the next request.</summary>
    private Task<IJSObjectReference> OpenAsync()
    {
        lock (_gate)
        {
            ObjectDisposedException.ThrowIf(_isDisposed, this);

            if (_opened is null || _opened.IsFaulted || _opened.IsCanceled)
            {
                _opened = OpenOnceAsync();
            }

            return _opened;
        }
    }

    private async Task<IJSObjectReference> OpenOnceAsync()
    {
        _receiver ??= DotNetObjectReference.Create(new DomqlReceiver(this));

        var module = await _jsRuntime.InvokeAsync<IJSObjectReference>("import", _options.ModulePath).ConfigureAwait(true);

        // The module's reference is released once it has opened the connection, which lives on in the browser on its own.
        await using (module.ConfigureAwait(true))
        {
            return await module.InvokeAsync<IJSObjectReference>("connect", _receiver, new Dictionary<string, object?> { ["textBudget"] = _options.TextBudget }).ConfigureAwait(true);
        }
    }

    /// <summary>The text of a delivery that crossed as a stream, read up to the size the options accept.</summary>
    private async Task<string> ReadAsync(IJSStreamReference? stream)
    {
        if (stream is null)
        {
            throw new DomqlException("DOMQL5030", "evaluation", "A delivery crossed with neither its text nor a stream of it");
        }

        try
        {
            if (stream.Length > _options.MaximumDeliverySize)
            {
                throw new DomqlException("DOMQL5030", "evaluation", $"A delivery of {stream.Length} bytes is larger than the {_options.MaximumDeliverySize} the connection reads");
            }

            var content = await stream.OpenReadStreamAsync(_options.MaximumDeliverySize).ConfigureAwait(true);

            await using (content.ConfigureAwait(true))
            {
                using var reader = new StreamReader(content, Encoding.UTF8);

                return await reader.ReadToEndAsync().ConfigureAwait(true);
            }
        }
        finally
        {
            await stream.DisposeAsync().ConfigureAwait(true);
        }
    }
}
