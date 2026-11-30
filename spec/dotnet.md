# The .NET half

<a id="dotnet"></a>

The .NET half is DOMQL from a .NET application. It ships in the NuGet package, `formaui-net.DOMQL`, beside the bundle. A .NET application writes a query's text, names the type its result maps onto, and carries it out for an owner. DOMQL runs it in the browser, through a [connection](connections.md), and keeps the application's copy of each result.

```csharp
public sealed record PanelState(double? Width, bool HasFocus);

static readonly DomqlQuery<PanelState> Panel = DomqlQuery.Create(
    "panel { width = it.layoutSize?.inline, hasFocus = it.focusWithin }",
    AppJsonContext.Default.PanelState);

DomqlOwner owner = connection.CreateOwner();
DomqlWatch<PanelState> watch = owner.Watch(Panel, new Dictionary<string, object?> { ["panel"] = panelElement }, state => RenderAsync(state));
PanelState first = await watch.ReadyAsync();

await owner.DisposeAsync(); // Ends the watch, and everything else the owner started, in one request.
```

In this document:

1. [The connection](#dotnet-connection)
2. [Queries and their results](#dotnet-queries)
3. [Owners and operations](#dotnet-operations)
4. [Watches](#dotnet-watches)
5. [Subscriptions and executions](#dotnet-subscriptions)
6. [Crossings](#dotnet-crossings)
7. [Failures](#dotnet-failures)

<a id="dotnet-connection"></a>

## The connection

- **One for each browser runtime.** `services.AddDomql()` registers one `DomqlConnection` for each scope, through the scope's `IJSRuntime`: one for each browser a server-hosted application is connected to, one for an application that runs in the browser, and one for each web view. `new DomqlConnection(jsRuntime, options, logger)` makes one directly.
- **It opens as its first request crosses.** It imports `_content/domql/domql.dotnet.js`, which the package serves beside the bundle, and opens a connection there whose deliveries reach .NET. Requests made while it opens cross with the first batch.
- **One synchronization context.** A connection is used from the context its runtime's callbacks run on, as a server-hosted application's dispatcher or the browser's one thread runs them. Its handlers run there.
- **`RefreshAsync()`** has every watch deliver its snapshot whole, changed or not, as a host does once its connection to the browser resumes and a delivery may have been lost.
- **`DisposeAsync()`** closes the browser's side and ends every operation the connection started.
- **`DomqlConnectionOptions`:**
  - `ModulePath`, where the module is served.
  - `TextBudget`: the most a batch of deliveries crosses as data, 16 KB, in UTF-8 bytes as a server's transport writes it, its JSON escaped once more. A larger one crosses as a stream of its JSON's UTF-8 bytes, so a delivery is never refused for a transport's message size.
  - `MaximumDeliverySize`: the most bytes the connection reads of a stream, 16 MiB.

<a id="dotnet-queries"></a>

## Queries and their results

- **`DomqlQuery.Create<T>(text, typeInfo, types?)`** makes a query whose result maps onto `T` through source-generated type information, as a trimmed or native application needs. `DomqlQuery.Create<T>(text, options?, types?)` maps it by reflection, through the serializer's options, the web's defaults by default. `DomqlQuery.Create(text, types?)` keeps the result's JSON, as a `JsonElement`.
- **The text is checked in the browser.** It is read with `Domql` supplied, as `domql.query` reads it, by the first request that makes it there. A syntax or structure failure fails that request. .NET has no parser of its own.
- **`types`** declares the type of a top-level binding by its notation, as [declared types](queries.md#making-a-query-declared-types) do.
- **Mapping.** A result's fields map onto `T`'s properties and constructor parameters as the serializer maps JSON. A result `T` can't hold is a failure, `DOMQL5028`, and a watch's current result stands.
- **Records a field discriminates.** A result that is one of several shapes maps onto a type the serializer reads polymorphically, by a field the query names first, as `[JsonPolymorphic(TypeDiscriminatorPropertyName = "kind")]` names one.
- **Bindings** are `IReadOnlyDictionary<string, object?>`. Each value crosses as the runtime serializes it, and an element reference the runtime serializes crosses as the element it refers to.

<a id="dotnet-operations"></a>

## Owners and operations

`connection.CreateOwner(name?)` makes a **`DomqlOwner`**, who carries operations out. Its name is its own among the connection's owners until it is disposed: one of its own where none is given, and a name in use is refused with an `ArgumentException`, since a release names one owner alone. Each implementation an operation reaches receives its name as `env.owner`, and a command reaches the behavior running for it, as [behaviors](behaviors.md#behaviors-the-owner) set out. A part of a page that starts operations of its own holds one.

| Operation | Answers | As in the browser |
| --- | --- | --- |
| `owner.Watch(query, bindings, changed, options)` | A `DomqlWatch<T>` | `query.watch` |
| `owner.Subscribe(query, bindings, handler, options)`, and `Subscribe<T, TAnswer>` for a source that declares `answers` | A `DomqlSubscription<T>` | `query.subscribe` |
| `owner.Run(query, bindings, options)` | A `DomqlExecution` | `query.run` |
| `owner.ExecuteAsync(query, bindings, cancellationToken)` | Its result | `query.executeAsync` |
| `owner.EvaluateAsync(query, bindings, cancellationToken)` | Its result | `query.evaluateAsync` |
| `owner.DisposeAsync()` | — | Ends every operation the owner started, in one request |

- **Each starts at once.** An operation starts as its call returns. Its request crosses as the turn that made it ends, with every other request of that turn, in one call.
- **Cancelling** an `ExecuteAsync` or an `EvaluateAsync` stops the wait alone. The execution has started in the browser.
- **A handle** is a watch, a subscription or an execution. `DisposeAsync()` ends it in the browser and here. A handle whose connection is gone has ended already.

<a id="dotnet-watches"></a>

## Watches

A **`DomqlWatch<T>`** keeps a copy of its query's result, which each delivery brings up to date.

- **Its first result** arrives with its request's answer, which `ReadyAsync()` waits for. Where the first evaluation waits for a maintained member, its snapshot is delivered whole once it has one.
- **Each change set** is applied to the copy as it arrives, by DOMQL's rules for [applying change sets](results.md#results-change-sets), and the copy is mapped onto `T`. A delivery that overtakes the request's answer waits for it.
- **The browser's next change set** crosses once this one is applied, so a watch has one delivery in flight. What arises meanwhile is joined, as [pacing](connections.md#connections-pacing) sets out.
- **`changed`** is called with each result once it is applied, one call at a time, with the latest where several arrived meanwhile. A handler that throws is reported to the connection's logger, and the copy stands.
- **`Current`**, **`HasCurrent`**, **`Status`** and **`Error`** read the copy: `Pending`, `Ready`, `Failed` or `Disposed`. A failed evaluation, or a result `T` can't hold, sets `Error` and `Failed`. The current result stands until the next result applied.
- **`UpdateAsync(bindings)`** watches with other bindings. Its next result is the first of the new ones, and a delivery made with the old ones is dropped by its generation.
- **`RefreshAsync()`** has the watch deliver its snapshot whole.
- **An uncertain copy.** A change set that doesn't apply to the copy fails with `DOMQL5029`. The watch asks for its snapshot whole, and skips change sets until it arrives.

<a id="dotnet-subscriptions"></a>

## Subscriptions and executions

- **A `DomqlSubscription<T>`** hands each event to its handler as it arrives, mapped onto `T`, in the order the browser heard them. An event never waits behind a watch's delivery.
- **The event's acknowledgment** in the browser settles once the handler completes. A handler of `Subscribe<T, TAnswer>` answers the event, and its answer answers the event source, as [answers](behaviors.md#behaviors-answers) set out.
- **`UpdateAsync(bindings)`** subscribes with other bindings. An event of the old ones that arrives after it is dropped.
- **A `DomqlExecution`** runs until it, or its owner, is disposed. `UpdateAsync(bindings)` updates it in place, and a refusal fails the task and leaves it running as it was.
- **`Failed`**, in each handle's options, hears each failure an operation reports. The connection's logger hears those no `Failed` is given for.

<a id="dotnet-crossings"></a>

## Crossings

| What a .NET application does | Calls between .NET and the browser |
| --- | --- |
| Starts any number of operations in one turn | 1, its answers holding each watch's first result |
| A watch's change | 1, the deliveries of one browser task together |
| A subscription's event | 1, with the other deliveries of its task |
| An execution that settles in its request's task | 1 |
| Ends every operation of an owner | 1 |
| Refreshes every watch, once the connection to the browser resumes | 1, and 1 for the snapshots |

<a id="dotnet-failures"></a>

## Failures

A **`DomqlException`** carries a failure's `Code`, its `Kind` and its `Location`, as DOMQL or Nexo reported it in the browser. `DomqlLocation` gives its `Node`, the JSON Pointer of the definition's node, its `Line`, `Column` and `Offset` in the text, the `Binding` it concerns, and the `Module`, `Type`, `Declaration` and `DeclarationKey` of a module's failure.

- **A refused request** fails its operation: a watch's `ReadyAsync`, an execution's task, a handle's `Failed`.
- **A batch that can't cross** fails each request it carried with `DOMQL5030`, the runtime's failure its inner exception.
- **A batch of deliveries that can't be read** is logged, and every watch delivers its snapshot whole, once: a batch that can't be read while that refresh is under way, as a snapshot past `MaximumDeliverySize` is, refreshes nothing more until a batch is read. A handler's failure stays its own: the batch is acknowledged, and the deliveries after it are applied.
- **A refused update** fails its handle, which ends in the browser too. So does a request whose batch could not cross, since the browser may have run it before its answer was lost.
- **The .NET half's own codes:** `DOMQL5028`, a result its type can't hold; `DOMQL5029`, a change set that doesn't apply to the copy; and `DOMQL5030`, a batch that could not cross or be read. [Errors](errors.md) catalogue them with the rest.
