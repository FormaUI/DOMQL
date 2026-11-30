namespace Domql;

using System.Text.Json;

/// <summary>
/// An operation a connection started in the browser for an owner: a watch, a subscription or a continuous execution. It hears its answers and its deliveries until it ends, by its disposal, its owner's,
/// the connection's, or a refusal of the request that started it.
/// </summary>
public abstract class DomqlHandle : IAsyncDisposable, IDomqlRoute
{
    private protected DomqlHandle(DomqlOwner owner)
    {
        Owner = owner;
        Id = owner.Connection.CreateHandleId();
    }

    /// <summary>Who carries the operation out.</summary>
    public DomqlOwner Owner { get; }

    /// <summary>Whether the operation has ended.</summary>
    public bool IsDisposed { get; private set; }

    /// <summary>The handle's id in the connection.</summary>
    internal long Id { get; }

    long IDomqlRoute.Id => Id;

    /// <summary>The generation its requests are at: raised by each update, and a delivery of an earlier one is dropped.</summary>
    internal int Generation { get; private protected set; }

    /// <summary>Ends the operation in the browser and here; disposing again does nothing. A connection that is gone has ended it already.</summary>
    public async ValueTask DisposeAsync()
    {
        GC.SuppressFinalize(this);

        if (IsDisposed)
        {
            return;
        }

        End();

        var request = new DomqlRequest("dispose");

        request.Fields["handle"] = Id;

        try
        {
            await Owner.Connection.SendAsync(request).ConfigureAwait(true);
        }
        catch (Exception error) when (error is DomqlException or ObjectDisposedException)
        {
            // A connection that can't carry the request has no operation left to end.
        }
    }

    ValueTask<object?> IDomqlRoute.DeliverAsync(JsonElement delivery) => DeliverAsync(delivery);

    /// <summary>Applies a delivery of the handle, answering what the browser is answered with.</summary>
    internal abstract ValueTask<object?> DeliverAsync(JsonElement delivery);

    /// <summary>Ends the handle here alone: it hears nothing more, and what waits on it is told.</summary>
    internal void End()
    {
        if (IsDisposed)
        {
            return;
        }

        IsDisposed = true;
        Owner.Connection.Unregister(this);
        Ended();
    }

    void IDomqlRoute.End() => End();

    /// <summary>What the handle tells what waits on it as it ends.</summary>
    private protected virtual void Ended()
    {
    }

    /// <summary>Whether a delivery is of the handle's current generation, or of none, and so applies.</summary>
    private protected bool IsCurrent(JsonElement delivery) => DomqlRouting.IsCurrent(delivery, Generation);

    /// <summary>A request of the handle, its id and generation among its fields, which hands its answer to the function given.</summary>
    private protected DomqlRequest CreateRequest(string kind, DomqlQuery? query, IReadOnlyDictionary<string, object?>? bindings, Action<JsonElement> answered) =>
        DomqlRouting.CreateRequest(this, Generation, kind, query, bindings, answered);

    /// <summary>The failure an answer or a delivery holds, null where it holds none.</summary>
    private protected static DomqlException? ErrorOf(JsonElement element) => DomqlRouting.ErrorOf(element);
}
