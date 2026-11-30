namespace Domql;

using System.Text.Json;

/// <summary>What a connection routes its answers and deliveries to: an operation it started, by its id, until it ends.</summary>
internal interface IDomqlRoute
{
    /// <summary>Its id in the connection.</summary>
    long Id { get; }

    /// <summary>Who carries it out.</summary>
    DomqlOwner Owner { get; }

    /// <summary>Applies a delivery of it, answering what the browser is answered with.</summary>
    ValueTask<object?> DeliverAsync(JsonElement delivery);

    /// <summary>Ends it here alone: it hears nothing more, and what waits on it is told.</summary>
    void End();
}

/// <summary>What every operation's requests and deliveries share: the fields a request names it by, and what an answer or a delivery holds.</summary>
internal static class DomqlRouting
{
    /// <summary>A request of an operation, its id, owner and generation among its fields, which hands its answer to the function given.</summary>
    public static DomqlRequest CreateRequest(IDomqlRoute route, int generation, string kind, DomqlQuery? query, IReadOnlyDictionary<string, object?>? bindings, Action<JsonElement> answered)
    {
        var request = new DomqlRequest(kind, answered) { Query = query is null ? null : (query, route.Owner.Connection.QueryKeyOf(query)) };

        request.Fields["handle"] = route.Id;
        request.Fields["owner"] = route.Owner.Name;
        request.Fields["generation"] = generation;

        if (bindings is not null)
        {
            request.Fields["bindings"] = bindings;
        }

        return request;
    }

    /// <summary>Whether a delivery is of the generation given or a later one, or of none, and so applies.</summary>
    public static bool IsCurrent(JsonElement delivery, int generation) =>
        !delivery.TryGetProperty("generation", out var given) || !given.TryGetInt32(out var value) || value >= generation;

    /// <summary>The failure an answer or a delivery holds, null where it holds none.</summary>
    public static DomqlException? ErrorOf(JsonElement element) =>
        element.ValueKind == JsonValueKind.Object && element.TryGetProperty("error", out var error) ? DomqlException.FromJson(error) : null;
}
