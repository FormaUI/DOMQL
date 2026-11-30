namespace Domql;

using System.Diagnostics.CodeAnalysis;
using System.Text.Json;

using Microsoft.JSInterop;

/// <summary>What the browser delivers to: each batch of a connection's deliveries, as one call.</summary>
internal sealed class DomqlReceiver(DomqlConnection connection)
{
    /// <summary>Applies a batch of deliveries, answering one answer for each.</summary>
    [JSInvokable]
    public Task<object?[]> ReceiveAsync(DomqlTransfer transfer) => connection.ReceiveAsync(transfer);
}

/// <summary>A batch of deliveries as it crossed: the deliveries, or, beyond the browser's budget, a stream of their JSON.</summary>
[SuppressMessage("Performance", "CA1812", Justification = "Microsoft.JSInterop creates it as it reads the argument of ReceiveAsync.")]
internal sealed class DomqlTransfer
{
    /// <summary>The deliveries, where they crossed as data.</summary>
    public JsonElement? Deliveries { get; set; }

    /// <summary>A stream of the batch's JSON, as UTF-8, where it crossed as one.</summary>
    public IJSStreamReference? Stream { get; set; }
}

/// <summary>Where a connection finds DOMQL in the browser, and how much it reads of a delivery.</summary>
public sealed class DomqlConnectionOptions
{
    /// <summary>The module a connection imports and opens, as the package serves it.</summary>
    public string ModulePath { get; set; } = "./_content/domql/domql.dotnet.js";

    /// <summary>The most a batch of deliveries crosses as data, in UTF-8 bytes, measured as a server's transport writes it, its JSON escaped once more; a larger one crosses as a stream.</summary>
    public int TextBudget { get; set; } = 16 * 1024;

    /// <summary>The most bytes a connection reads of a batch that crossed as a stream; a larger one fails with <c>DOMQL5030</c>.</summary>
    public long MaximumDeliverySize { get; set; } = 16 * 1024 * 1024;
}
