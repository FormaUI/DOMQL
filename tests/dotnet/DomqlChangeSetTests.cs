namespace Domql.Tests;

using System.Text.Json;
using System.Text.Json.Nodes;

using Xunit;

public sealed class DomqlChangeSetTests
{
    /// <summary>The conformance corpus: each case a previous result, a change set and the result they give, which DOMQL's JavaScript applier passes too.</summary>
    public static TheoryData<string> Cases { get; } = [.. Corpus().Select(entry => (string)entry!["name"]!)];

    [Theory]
    [MemberData(nameof(Cases))]
    public void Should_give_the_result_the_corpus_gives(string name)
    {
        var entry = Corpus().Single(candidate => (string)candidate!["name"]! == name)!;
        var changes = JsonDocument.Parse(entry["changes"]!.ToJsonString()).RootElement;
        var result = DomqlChangeSet.Apply(entry["previous"]!.DeepClone(), changes);

        Assert.True(JsonNode.DeepEquals(entry["result"], result), $"{name}: {result?.ToJsonString()}");
    }

    [Theory]
    [InlineData("""[{"op":"replace","path":"/missing","value":1}]""", "it replaces 'missing'")]
    [InlineData("""[{"op":"remove","path":"/rows/2"}]""", "its index '2' names no item")]
    [InlineData("""[{"op":"add","path":"/rows/3","value":1}]""", "its index '3' names no item")]
    [InlineData("""[{"op":"add","path":"/rows/01","value":1}]""", "its index '01' names no item")]
    [InlineData("""[{"op":"remove","path":""}]""", "it takes the whole result out")]
    [InlineData("""[{"op":"copy","from":"/rows/0","path":"/rows/1"}]""", "its operation copy is none of")]
    [InlineData("""[{"op":"replace","path":"rows","value":1}]""", "is no JSON Pointer")]
    [InlineData("""{"op":"replace"}""", "it is no list of operations")]
    public void Should_refuse_a_change_set_that_names_no_place_in_the_copy(string changes, string reason)
    {
        var copy = JsonNode.Parse("""{"rows":[{"k":"a"},{"k":"b"}]}""");
        var error = Assert.Throws<DomqlException>(() => DomqlChangeSet.Apply(copy, JsonDocument.Parse(changes).RootElement));

        Assert.Equal("DOMQL5029", error.Code);
        Assert.Contains(reason, error.Message, StringComparison.Ordinal);
    }

    private static JsonArray Corpus() => JsonNode.Parse(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "change-sets.json")))!.AsArray();
}
