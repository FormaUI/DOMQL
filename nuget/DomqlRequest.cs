namespace Domql;

using System.Text.Json;

/// <summary>
/// One request a connection carries to the browser: what it asks for, its fields, the query it names, and the task its answer settles. A request is written as it crosses, so the query's text crosses only
/// with the first request that needs it.
/// </summary>
internal sealed class DomqlRequest(string kind)
{
    private readonly TaskCompletionSource<JsonElement> _answer = new(TaskCreationOptions.RunContinuationsAsynchronously);
    private readonly Action<JsonElement>? _answered;

    /// <summary>A request that hands its answer to the function given as it arrives, before its task settles.</summary>
    public DomqlRequest(string kind, Action<JsonElement> answered)
        : this(kind)
    {
        _answered = answered;
    }

    /// <summary>The request's fields beside its kind and its query, as the browser reads them.</summary>
    public Dictionary<string, object?> Fields { get; } = [];

    /// <summary>The query it names, with the key the connection gave it; none for a request that names none.</summary>
    public (DomqlQuery Query, long Key)? Query { get; init; }

    /// <summary>The key of the query whose text crossed with this request, as it was written; null where none did.</summary>
    public long? CarriedQuery { get; private set; }

    /// <summary>Settles with the request's answer, or fails with what kept it from crossing.</summary>
    public Task<JsonElement> Answer => _answer.Task;

    /// <summary>
    /// The request as it crosses: its kind, its fields, and its query by its key, with its text and its declared types where the browser has not made it yet.
    /// </summary>
    /// <param name="isMade">Whether the browser has made the query of the key, or will have as an earlier request of the batch makes it.</param>
    public Dictionary<string, object?> Write(Func<long, bool> isMade)
    {
        var written = new Dictionary<string, object?> { ["request"] = kind };

        foreach (var (name, value) in Fields)
        {
            written[name] = value;
        }

        if (Query is var (query, key))
        {
            if (isMade(key))
            {
                written["query"] = key;
            }
            else
            {
                CarriedQuery = key;
                // Dictionaries, which a trimmed application keeps, rather than anonymous types, which it may not.
                var crossing = new Dictionary<string, object?> { ["key"] = key, ["text"] = query.Text };

                if (query.Types is not null)
                {
                    crossing["types"] = query.Types;
                }

                written["query"] = crossing;
            }
        }

        return written;
    }

    /// <summary>Hands the answer to the request's own receiver, then settles its task.</summary>
    public void Complete(JsonElement answer)
    {
        _answered?.Invoke(answer);
        _answer.TrySetResult(answer);
    }

    /// <summary>Fails the request with what kept it from crossing.</summary>
    public void Fail(DomqlException error) => _answer.TrySetException(error);
}
