namespace Domql;

using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;

/// <summary>
/// Applies a change set to a copy of a result, by DOMQL's rules: a JSON Patch document of <c>replace</c>, <c>add</c>, <c>remove</c> and <c>move</c>, each operation applied after the one before it, its paths
/// JSON Pointers into the result as that operation finds it. One that names no place in the copy fails with <c>DOMQL5029</c>.
/// </summary>
internal static class DomqlChangeSet
{
    /// <summary>The copy the change set gives, changed in place where it can be, and replaced where an operation replaces the root.</summary>
    public static JsonNode? Apply(JsonNode? copy, JsonElement changes)
    {
        if (changes.ValueKind != JsonValueKind.Array)
        {
            throw Unapplied("it is no list of operations");
        }

        foreach (var operation in changes.EnumerateArray())
        {
            var kind = operation.TryGetProperty("op", out var op) && op.ValueKind == JsonValueKind.String ? op.GetString() : null;

            copy = kind switch
            {
                "replace" => Put(copy, PathOf(operation, "path"), ValueOf(operation), isReplacing: true),
                "add" => Put(copy, PathOf(operation, "path"), ValueOf(operation), isReplacing: false),
                "remove" => Take(copy, PathOf(operation, "path"), out _),
                "move" => Move(copy, PathOf(operation, "from"), PathOf(operation, "path")),
                _ => throw Unapplied($"its operation {kind ?? "with no op"} is none of replace, add, remove and move"),
            };
        }

        return copy;
    }

    private static JsonNode? Move(JsonNode? copy, string[] from, string[] path)
    {
        copy = Take(copy, from, out var moved);

        return Put(copy, path, moved, isReplacing: false);
    }

    /// <summary>Puts a value at a path: replacing what stands there, or adding it, a list's item inserted before the index or appended at <c>-</c>.</summary>
    private static JsonNode? Put(JsonNode? copy, string[] path, JsonNode? value, bool isReplacing)
    {
        if (path.Length == 0)
        {
            return value;
        }

        var parent = Navigate(copy, path.AsSpan(0, path.Length - 1));
        var token = path[^1];

        switch (parent)
        {
            case JsonObject members:
                if (isReplacing && !members.ContainsKey(token))
                {
                    throw Unapplied($"it replaces '{token}', which the object doesn't hold");
                }

                members[token] = value;

                break;
            case JsonArray items:
                if (!isReplacing && token == "-")
                {
                    items.Add(value);
                }
                else
                {
                    var index = IndexOf(token, isReplacing ? items.Count - 1 : items.Count);

                    if (isReplacing)
                    {
                        items[index] = value;
                    }
                    else
                    {
                        items.Insert(index, value);
                    }
                }

                break;
            default:
                throw Unapplied($"it puts a value inside {Describe(parent)}");
        }

        return copy;
    }

    /// <summary>Takes the value at a path out of the copy.</summary>
    private static JsonNode? Take(JsonNode? copy, string[] path, out JsonNode? taken)
    {
        if (path.Length == 0)
        {
            throw Unapplied("it takes the whole result out, which no change set does");
        }

        var parent = Navigate(copy, path.AsSpan(0, path.Length - 1));
        var token = path[^1];

        switch (parent)
        {
            case JsonObject members when members.TryGetPropertyValue(token, out taken):
                members.Remove(token);

                return copy;
            case JsonArray items:
                var index = IndexOf(token, items.Count - 1);

                taken = items[index];
                items.RemoveAt(index);

                return copy;
            default:
                throw Unapplied($"it takes '{token}' out of {Describe(parent)}, which doesn't hold it");
        }
    }

    private static JsonNode? Navigate(JsonNode? node, ReadOnlySpan<string> tokens)
    {
        foreach (var token in tokens)
        {
            node = node switch
            {
                JsonObject members when members.TryGetPropertyValue(token, out var member) => member,
                JsonArray items => items[IndexOf(token, items.Count - 1)],
                _ => throw Unapplied($"its path reaches '{token}' in {Describe(node)}, which doesn't hold it"),
            };
        }

        return node;
    }

    /// <summary>A list index a token names: a whole number of no leading zero, at most the largest given.</summary>
    private static int IndexOf(string token, int largest)
    {
        if (token.Length == 0 || token.Length > 1 && token[0] == '0' || !token.All(char.IsAsciiDigit) || !int.TryParse(token, NumberStyles.None, CultureInfo.InvariantCulture, out var index) || index > largest)
        {
            throw Unapplied($"its index '{token}' names no item of a list of {largest + 1}");
        }

        return index;
    }

    /// <summary>A JSON Pointer's reference tokens, unescaped: <c>~1</c> as <c>/</c>, then <c>~0</c> as <c>~</c>.</summary>
    private static string[] PathOf(JsonElement operation, string name)
    {
        if (!operation.TryGetProperty(name, out var path) || path.ValueKind != JsonValueKind.String)
        {
            throw Unapplied($"an operation gives no {name}");
        }

        var pointer = path.GetString()!;

        if (pointer.Length == 0)
        {
            return [];
        }

        if (pointer[0] != '/')
        {
            throw Unapplied($"its path '{pointer}' is no JSON Pointer");
        }

        return [.. pointer[1..].Split('/').Select(token => token.Replace("~1", "/", StringComparison.Ordinal).Replace("~0", "~", StringComparison.Ordinal))];
    }

    private static JsonNode? ValueOf(JsonElement operation) =>
        operation.TryGetProperty("value", out var value) ? JsonNode.Parse(value.GetRawText()) : throw Unapplied("an operation that puts a value gives none");

    private static string Describe(JsonNode? node) => node switch
    {
        null => "null",
        JsonObject => "an object",
        JsonArray => "a list",
        _ => "a value",
    };

    private static DomqlException Unapplied(string reason) => new("DOMQL5029", "evaluation", $"A change set doesn't apply to the watch's copy: {reason}");
}
