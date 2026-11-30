namespace Domql.Tests;

using System.Collections.Concurrent;

/// <summary>
/// One thread a test runs on, as a host's dispatcher runs its components: everything posted to it runs in order, after what runs now, so a connection's requests of one turn cross together.
/// </summary>
internal sealed class TestDispatcher : SynchronizationContext, IDisposable
{
    private readonly BlockingCollection<(SendOrPostCallback Callback, object? State)> _queue = [];
    private readonly Thread _thread;

    public TestDispatcher()
    {
        _thread = new Thread(Pump) { IsBackground = true, Name = "Test dispatcher" };
        _thread.Start();
    }

    /// <summary>Runs the test's body on the dispatcher, and settles as it does.</summary>
    public Task RunAsync(Func<Task> body)
    {
        var started = new TaskCompletionSource<Task>(TaskCreationOptions.RunContinuationsAsynchronously);

        Post(_ => started.SetResult(body()), null);

        return started.Task.Unwrap().WaitAsync(TimeSpan.FromSeconds(30));
    }

    /// <summary>Runs the callback after what runs now; once the dispatcher is disposed, as its test has ended, on the thread pool, as a host with no dispatcher would.</summary>
    public override void Post(SendOrPostCallback d, object? state)
    {
        try
        {
            _queue.Add((d, state));

            return;
        }
        catch (Exception error) when (error is InvalidOperationException or ObjectDisposedException)
        {
            // The test has ended, and what it left posting runs on its own.
        }

        ThreadPool.QueueUserWorkItem(_ => d(state));
    }

    public override void Send(SendOrPostCallback d, object? state) => throw new NotSupportedException("A dispatcher runs what is posted to it after what runs now.");

    public void Dispose()
    {
        _queue.CompleteAdding();
        _thread.Join();
        _queue.Dispose();
    }

    private void Pump()
    {
        SetSynchronizationContext(this);

        foreach (var (callback, state) in _queue.GetConsumingEnumerable())
        {
            callback(state);
        }
    }
}
