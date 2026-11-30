namespace Domql;

using System.Diagnostics.CodeAnalysis;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.Json.Serialization.Metadata;

/// <summary>
/// A query's text, as the browser reads it with <c>Domql</c> supplied, and the types it declares for its bindings. It is checked in the browser, by the first request that makes it there, which a failure answers.
/// </summary>
public abstract class DomqlQuery
{
    private protected DomqlQuery(string text, IReadOnlyDictionary<string, string>? types)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(text);

        Text = text;
        Types = types;
        Identity = types is null ? text : $"{text}\0{string.Join('\0', types.OrderBy(pair => pair.Key, StringComparer.Ordinal).Select(pair => $"{pair.Key}={pair.Value}"))}";
    }

    /// <summary>The query's text.</summary>
    public string Text { get; }

    /// <summary>The type of each top-level binding it declares, by its notation, as <c>domql.query</c>'s <c>types</c> declares it; null where it declares none.</summary>
    public IReadOnlyDictionary<string, string>? Types { get; }

    /// <summary>What tells two queries apart in a connection: their text and their declared types.</summary>
    internal string Identity { get; }

    /// <summary>A query whose result maps onto <typeparamref name="T"/> through the type information given, as source-generated serialization gives it.</summary>
    public static DomqlQuery<T> Create<T>(string text, JsonTypeInfo<T> type, IReadOnlyDictionary<string, string>? types = null)
    {
        ArgumentNullException.ThrowIfNull(type);

        return new DomqlQuery<T>(text, types, node => node.Deserialize(type)!, element => element.Deserialize(type)!);
    }

    /// <summary>A query whose result maps onto <typeparamref name="T"/> through the serializer's options, the web's defaults where none are given.</summary>
    [RequiresUnreferencedCode("Maps a result onto T by reflection; give a JsonTypeInfo<T> to map it in a trimmed application.")]
    [RequiresDynamicCode("Maps a result onto T by reflection; give a JsonTypeInfo<T> to map it in a native application.")]
    public static DomqlQuery<T> Create<T>(string text, JsonSerializerOptions? options = null, IReadOnlyDictionary<string, string>? types = null)
    {
        var serializer = options ?? JsonSerializerOptions.Web;

        return new DomqlQuery<T>(text, types, node => node.Deserialize<T>(serializer)!, element => element.Deserialize<T>(serializer)!);
    }

    /// <summary>A query whose result is its JSON, as the browser gave it.</summary>
    public static DomqlQuery<JsonElement> Create(string text, IReadOnlyDictionary<string, string>? types = null) =>
        new(text, types, ElementOf, element => element.Clone());

    /// <summary>A copy's JSON as an element of its own.</summary>
    private static JsonElement ElementOf(JsonNode? node)
    {
        using var document = JsonDocument.Parse(node?.ToJsonString() ?? "null");

        return document.RootElement.Clone();
    }
}

/// <summary>A query whose result maps onto <typeparamref name="T"/>: its fields onto the properties and constructor parameters of <typeparamref name="T"/>, as the serializer it was made with maps them.</summary>
/// <typeparam name="T">What its result maps onto.</typeparam>
public sealed class DomqlQuery<T> : DomqlQuery
{
    private readonly Func<JsonNode?, T> _mapNode;
    private readonly Func<JsonElement, T> _mapElement;

    internal DomqlQuery(string text, IReadOnlyDictionary<string, string>? types, Func<JsonNode?, T> mapNode, Func<JsonElement, T> mapElement)
        : base(text, types)
    {
        _mapNode = mapNode;
        _mapElement = mapElement;
    }

    /// <summary>The result a copy holds, mapped; a result the type can't hold fails with <c>DOMQL5028</c>.</summary>
    internal T Map(JsonNode? copy)
    {
        try
        {
            return _mapNode(copy);
        }
        catch (Exception error) when (error is JsonException or NotSupportedException or InvalidOperationException)
        {
            throw DomqlException.Unmapped(typeof(T), error);
        }
    }

    /// <summary>A value the browser delivered, mapped; one the type can't hold fails with <c>DOMQL5028</c>.</summary>
    internal T Map(JsonElement value)
    {
        try
        {
            return _mapElement(value);
        }
        catch (Exception error) when (error is JsonException or NotSupportedException or InvalidOperationException)
        {
            throw DomqlException.Unmapped(typeof(T), error);
        }
    }
}
