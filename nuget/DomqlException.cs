namespace Domql;

using System.Text.Json;

/// <summary>
/// A failure DOMQL or Nexo reported in the browser, as it crossed: its code, its kind and where it stands; or a failure of the connection's own, a code of DOMQL's naming it.
/// </summary>
/// <param name="code">The code of the condition that failed.</param>
/// <param name="kind">The stage it failed in.</param>
/// <param name="message">What failed.</param>
/// <param name="location">Where it stands; nowhere where none is given.</param>
/// <param name="innerException">What caused it, where something did.</param>
public sealed class DomqlException(string code, string kind, string message, DomqlLocation? location = null, Exception? innerException = null) : Exception(message, innerException)
{
    /// <summary>A failure with no code of its own.</summary>
    public DomqlException()
        : this("DOMQL5030", "evaluation", "The connection failed")
    {
    }

    /// <summary>A failure with no code of its own, of the message given.</summary>
    public DomqlException(string message)
        : this("DOMQL5030", "evaluation", message)
    {
    }

    /// <summary>A failure with no code of its own, of the message and the cause given.</summary>
    public DomqlException(string message, Exception innerException)
        : this("DOMQL5030", "evaluation", message, null, innerException)
    {
    }

    /// <summary>The code of the condition that failed: <c>NEXO</c> and four digits for Nexo's, <c>DOMQL</c> and four digits for DOMQL's, as their errors catalog them.</summary>
    public string Code { get; } = code;

    /// <summary>The stage it failed in: <c>syntax</c>, <c>structure</c>, <c>validation</c>, <c>module</c> or <c>evaluation</c>.</summary>
    public string Kind { get; } = kind;

    /// <summary>Where it stands: in the query's text, in its definition, or in a module's declarations.</summary>
    public DomqlLocation Location { get; } = location ?? DomqlLocation.None;

    /// <summary>A failure as the browser wrote it: <c>{ code, kind, message, location }</c>, or a message alone for one that DOMQL didn't make.</summary>
    internal static DomqlException FromJson(JsonElement error)
    {
        var code = error.TryGetProperty("code", out var codeValue) && codeValue.ValueKind == JsonValueKind.String ? codeValue.GetString()! : "DOMQL5030";
        var kind = error.TryGetProperty("kind", out var kindValue) && kindValue.ValueKind == JsonValueKind.String ? kindValue.GetString()! : "evaluation";
        var message = error.TryGetProperty("message", out var messageValue) && messageValue.ValueKind == JsonValueKind.String ? messageValue.GetString()! : "The browser reported a failure without a message";
        var location = error.TryGetProperty("location", out var locationValue) ? DomqlLocation.FromJson(locationValue) : DomqlLocation.None;

        return new DomqlException(code, kind, message, location);
    }

    /// <summary>A batch that could not cross, or whose answer could not be read, as the runtime's failure gives it.</summary>
    internal static DomqlException Unsent(Exception error) =>
        new("DOMQL5030", "evaluation", $"The connection failed to carry its requests: {error.Message}", null, error);

    /// <summary>A result the query's type can't hold.</summary>
    internal static DomqlException Unmapped(Type type, Exception error) =>
        new("DOMQL5028", "evaluation", $"The query's result maps onto no {type.Name}: {error.Message}", null, error);
}

/// <summary>Where a failure stands, as Nexo and DOMQL locate it; each part is null where the failure names none.</summary>
/// <param name="Node">The JSON Pointer of the definition's node it stands at.</param>
/// <param name="Line">Its line in the query's text, from 1.</param>
/// <param name="Column">Its column in the line, from 1.</param>
/// <param name="Offset">Its offset in the text, from 0.</param>
/// <param name="Binding">The binding it concerns.</param>
/// <param name="Module">The module it stands in.</param>
/// <param name="Type">The type of the module it stands in.</param>
/// <param name="Declaration">The declaration it stands at.</param>
/// <param name="DeclarationKey">The key of the declaration it concerns.</param>
public sealed record DomqlLocation(string? Node, int? Line, int? Column, int? Offset, string? Binding, string? Module, string? Type, string? Declaration, string? DeclarationKey)
{
    /// <summary>No location.</summary>
    public static DomqlLocation None { get; } = new(null, null, null, null, null, null, null, null, null);

    internal static DomqlLocation FromJson(JsonElement location)
    {
        if (location.ValueKind != JsonValueKind.Object)
        {
            return None;
        }

        return new DomqlLocation(
            TextOf(location, "pointer"),
            NumberOf(location, "line"),
            NumberOf(location, "column"),
            NumberOf(location, "offset"),
            TextOf(location, "binding"),
            TextOf(location, "module"),
            TextOf(location, "type"),
            TextOf(location, "declaration"),
            TextOf(location, "declarationKey"));
    }

    private static string? TextOf(JsonElement location, string name) =>
        location.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() : null;

    private static int? NumberOf(JsonElement location, string name) =>
        location.TryGetProperty(name, out var value) && value.TryGetInt32(out var number) ? number : null;
}
