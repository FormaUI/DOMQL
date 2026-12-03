# Connections

<a id="connections"></a>

A **connection** carries DOMQL's operations across a boundary as messages, for a host whose code runs somewhere else, as a .NET application's does. The host sends **requests** in batches, and DOMQL answers each batch. DOMQL sends back **deliveries**: a watch's changes, a subscription's events, a result that settled later, and failures.

```js
const connection = domql.connect(deliveries => host.receiveAsync(deliveries));

const answers = await connection.requestAsync([
    { request: 'watch', handle: 1, owner: 'panel-7', query: { key: 'width', text: '{ width = panel.layoutSize?.inline }' }, bindings: { panel } },
    { request: 'watch', handle: 2, owner: 'panel-8', query: 'width', bindings: { panel: other } },
]);
// [{ snapshot: { width: 640 } }, { snapshot: { width: 320 } }]
```

[DOMQL.NET](https://github.com/FormaUI/DOMQL.NET) is DOMQL's own host of a connection, for .NET applications.

In this document:

1. [Opening one](#connections-opening)
2. [Requests and their answers](#connections-requests)
3. [Deliveries](#connections-deliveries)
4. [Pacing](#connections-pacing)
5. [Owners, handles and generations](#connections-handles)
6. [Failures and closing](#connections-failures)

<a id="connections-opening"></a>

## Opening one

`domql.connect(deliver, options?)` opens a connection on this instance of DOMQL, its registry and its modules among it.

- **`deliver(deliveries)`** is the host's receiver. DOMQL calls it with every delivery of one task, in the order they happened. It answers a promise of one answer for each delivery, which settles once the host has applied them all. A `deliver` that is no function is refused with `DOMQL2022`.
- **`options.window`** is the window the connection's operations run in, the global one by default.
- **`connection.close()`** ends every handle the connection started. Each request after it answers `DOMQL5027`. `connection.isClosed` says whether it has closed.

<a id="connections-requests"></a>

## Requests and their answers

`connection.requestAsync(requests)` carries out a list of requests in order. It answers a promise of their answers, one for each, in order. The promise settles once the task that carried them out has ended, so whatever that task settled is final:

- A watch whose first evaluation ran in the task answers with its snapshot.
- An execution or an evaluation that settled in the task answers with its value.
- What still waits answers `{ pending: true }`. Its result arrives as a delivery of its handle.

| Request | Fields | Answer |
| --- | --- | --- |
| `watch` | `handle`, `owner`, `query`, `bindings`, `waitForAcknowledgment`, `options`: `schedule`, `delay`, `reportOn`, `acceptPartialObservation` | `{ snapshot }`; or `{ pending: true }`, the snapshot delivered whole, with `error` where the first evaluation failed |
| `subscribe` | `handle`, `owner`, `query`, `bindings`, `options`: `throttle`, `reactions` | `{}` |
| `run` | `handle`, `owner`, `query`, `bindings` | `{}` |
| `execute` | `handle`, `owner`, `query`, `bindings` | `{ value }` or `{ pending: true }` |
| `evaluate` | `handle`, `owner`, `query`, `bindings` | `{ value }` or `{ pending: true }`, waiting for maintained members as `evaluateAsync` does |
| `load` | `handle`, `modules` | `{ value: null }` or `{ pending: true }`, as `loadModulesAsync` loads them |
| `update` | `handle`, `generation`, `bindings`, `options` | A watch watches anew with the new bindings and answers as a `watch` request does, waiting for acknowledgments as its request said. A subscription subscribes anew, and an execution is updated in place, each answering `{}` |
| `refresh` | `handle`, or none for every watch; `generation`; `resample` | `{}`; each watch's snapshot is delivered whole, changed or not |
| `dispose` | `handle` | `{}` |
| `release` | `owner` | `{}`; every handle of the owner ends |

- **Each request fails alone.** A request that fails answers `{ error }`, and starts no handle. The others of its batch are carried out.
- **Malformed requests.** One that names no request of the table, or a watch whose `waitForAcknowledgment` is neither true, false nor null, is refused with `DOMQL2023`. A list of requests that is no list rejects the whole call with `DOMQL2023`.
- **Queries cross once.** A request names its query as `{ key, text }`, or `{ key, definition }`, the first time. It may give `types` and `manifest` beside it, as [`domql.query`](queries.md#making-a-query-declared-types) takes them. Every later request names the query by its key alone. A key no earlier request made is refused with `DOMQL2024`. A query whose making was refused is made by no key, so the host sends its text again.
- **Bindings** are the values the transport carried. An element the transport revives, as a .NET element reference becomes the element it names, binds as an element.
- **Reactions** are given in the connection's own form, each `{ query, bindings }`.

<a id="connections-deliveries"></a>

## Deliveries

Each delivery names the handle it belongs to:

| Delivery | What it holds |
| --- | --- |
| `{ handle, generation, snapshot }` | A watch's snapshot whole: its first, where its request answered pending; after a refresh; or where it is shorter than the change set |
| `{ handle, generation, changes }` | A watch's [change set](results.md#results-change-sets) from the snapshot delivered before it, change sets concatenated where several arose while one was waiting, as [D65](../docs/decisions.md#d65) records |
| `{ handle, generation, event }` | A subscription's event, its projected value |
| `{ handle, value }` | The result of an execution, an evaluation or a load that answered pending |
| `{ handle, generation, error }` | A failure: a watch's evaluation, a subscription's event, or what a continuous execution reports |

- **One task, one batch.** The deliveries of one task cross in one call to `deliver`, in the order they happened, across handles.
- **The answers.** `deliver`'s promise answers one answer for each delivery. An event's answer is the host's answer to it. Where the event source declares [`answers`](behaviors.md#behaviors-answers), that answer answers the source. Every other answer is ignored.
- **A host keeps its copy** of a watch's result by applying each delivery in order, as [keeping a copy of a result](results.md#results-keeping-a-copy) sets out: a watch that waits for no acknowledgment may have deliveries in several batches the host has not acknowledged, which it applies in the order `deliver` was called.

<a id="connections-pacing"></a>

## Pacing

- **A watch waits for its acknowledgment,** unless its request sets `waitForAcknowledgment` to false; a null or absent one waits. A watch's next delivery waits until `deliver` has settled the batch holding its last one. Whatever arises meanwhile waits, joined:
  - Two change sets join into one, concatenated, unless the snapshot whole is shorter.
  - A snapshot whole replaces everything waiting before it.
  - A failure keeps its place after what came before it.
- **Or it waits for none.** Each change of a watch whose request sets `waitForAcknowledgment` to false crosses with the task it happened in, joined to none, as an event does, as [D121](../docs/decisions.md#d121) records:
  - A host hears its changes in order with the page's events. One that acts on an event by the state the watch keeps, as a press acts on where the focus went, finds every change the watch evaluated before the event, so under the `immediate` schedule the state as it was when the event happened.
  - It costs a delivery for each change, where a watch that waits joins those that arise while one is unacknowledged.
- **An event never waits.** It crosses with the task it happened in, behind nothing, and is never joined or dropped, so a host hears events in the order the page did, as [D69](../docs/decisions.md#d69) requires. Its acknowledgment settles once the host has applied it: `deliver`'s promise settles the event's acknowledgment in the browser, so an event source that waits for it waits for the host.
- **A rejected batch.** Where `deliver`'s promise rejects, each event of the batch is rejected in the browser. Each watch of the batch waits until it is refreshed, which delivers its snapshot whole, joining what arises meanwhile, whether or not it waits for acknowledgments. A watch that waits for none may have later batches in flight: a host that rejects one of its batches applies none of its deliveries after it until the refresh's snapshot. A rejection that settles after the watch's refresh or update suspends it no more, since the delivery it rejects came before them.
- **A limit.** Where earlier batches have left 4,096 deliveries the host has not acknowledged, the next batch closes the connection, reporting `DOMQL5026` to the window, rather than hold every occurrence for a host that answers none. Each change of a watch that waits for no acknowledgment counts toward it, as an event does. One task of many deliveries crosses whole.

<a id="connections-handles"></a>

## Owners, handles and generations

- **Handles.** A request that starts an operation names its handle: a string or a number. A handle that is not a string or a number, or one that still runs, is refused with `DOMQL2025`.
- **Owners.** A request names its owner, which every implementation the operation reaches receives as `env.owner`, as [the owner](api.md#api-the-owner) sets out. It is a string, a number or null, since a host's message holds no object twice. Any other owner is refused with `DOMQL2025`.
- **Generations.** A request may give its handle's generation, a whole number, 0 where none was given. Each delivery of the handle carries the generation it was made at. A host that updated a handle drops a delivery of an earlier generation.
- **Overtaking an answer.** A delivery may reach the host before its request's answer does. A host holds a watch's deliveries until its request is answered, and applies them in order after the snapshot the answer holds.

<a id="connections-failures"></a>

## Failures and closing

A failure crosses as `{ code, kind, message, location }`, as the [`NexoError`](api.md#api-errors) DOMQL or Nexo made gives it. A failure of a module's own code crosses as its message alone. The codes this document names are catalogued with DOMQL's others, in [errors](errors.md).
