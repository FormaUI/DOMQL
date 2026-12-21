# Features Status

## Current state

**DOMQL is in its preview, `1.0.0-preview.3`. Its vocabulary, queries, watches, events, executions and behaviors are implemented on Nexo's language `1.0.0-preview.3`, definition version 38. The specification describes DOMQL's `1.0.0-preview.3`, which the implementation follows: the DOM declared as DOMQL's own types, read through the `Domql` module every query imports. Every [planned capability](#planned-capabilities) is implemented or declined, the C# half's among them.**

| Version | Implementation | Specification |
| --- | --- | --- |
| DOMQL specification | `1.0.0-preview.3` | `1.0.0-preview.3` |
| Nexo language | `1.0.0-preview.3` | `1.0.0-preview.3` |
| Definition format | 38 | 38 |

- **The language DOMQL runs on.** DOMQL follows Nexo's language `1.0.0-preview.3`, which Nexo's release `1.0.0-preview.5` carries, the version of Nexo's npm package DOMQL installs, as [D108](decisions.md#d108), [D109](decisions.md#d109), [D114](decisions.md#d114) and [D137](decisions.md#d137) record, and its documents link to [Nexo's documents at that tag](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/spec/README.md), moving with the pin. The language was called Lexica before the [migration](#migration-to-nexo).
- **Packages.** The bundle and type declarations are built, with Nexo bundled inside `domql.js`. The npm package holds DOMQL's sources, which import Nexo's package, and the NuGet package the bundle. Both carry the runtime version, and `release.yml` publishes each from a release's tag: the NuGet package from `1.0.0-preview.1`, and the npm package from `1.0.0-preview.2`.
- **The C# half** is implemented: a [connection](../spec/connections.md) carries DOMQL's operations across a boundary, as [D118](decisions.md#d118) records, and [DOMQL.NET](https://github.com/FormaUI/DOMQL.NET), a project of its own, is DOMQL's host of one for .NET applications, as [D120](decisions.md#d120) records.

The [specification](../spec/README.md) defines the contract, and the [design](domql-design.md) explains the architecture. The [version history](../VERSION-HISTORY.md) records what each version changed, and the [changelog](../CHANGELOG.md) each release of the packages. This file tracks DOMQL's implementation and its remaining work. "Implemented" means built and tested in the gate for the current implementation version; it does not imply that later specification changes are implemented.

<a id="remaining-work"></a>

## Remaining work

| Work | State |
| --- | --- |
| [The C# half](#the-c-half) | Implemented |
| [Planned capabilities](#planned-capabilities) | Each implemented or declined |
| [Release](#release) | `1.0.0-preview.5` is released; `1.0.0-preview.6`, on Nexo's `1.0.0-preview.5`, is unreleased |
| [What 1.0 requires](#what-1-0-requires) | Six requirements, three met |

- **A specification version collects the changes between two releases.** A change to DOMQL's contract joins the [version history](../VERSION-HISTORY.md)'s newest entry while it reads *Unreleased*, and opens the next version's entry once it is released, as [D79](decisions.md#d79) records.
- **A breaking change says how to migrate.** Since DOMQL's beta, a version's entry in the [version history](../VERSION-HISTORY.md) says how to migrate beside each thing it breaks.
- **A change a caller can notice is in the [changelog](../CHANGELOG.md),** listed by its rules.
- **Documents move with their change.** The READMEs, the library guide, the specification, the type declarations, the version history, the changelog and this file change in the commit that changes what they describe.
- **Every change passes the gate,** browser tests included, and every link a document gives reaches its document and anchor, as [D78](decisions.md#d78) records.

<a id="features"></a>

## Features

Each feature, the contract that states it, its state in the implementation, and the version the implementation has followed it since, whose changes [the version history](../VERSION-HISTORY.md) records.

### The DOM's vocabulary

| Feature | Contract | State | Since |
| --- | --- | --- | --- |
| Nodes and shadow trees, crossed explicitly | [Nodes and shadow trees](../spec/nodes-and-shadow-trees.md) | Implemented | [Before `alpha.275`](../VERSION-HISTORY.md#before-1-0-0-alpha-275) |
| Properties, functions and indexers of the DOM | [Built-in vocabulary](../spec/vocabulary.md) | Implemented | [Before `alpha.275`](../VERSION-HISTORY.md#before-1-0-0-alpha-275) |
| Nexo's indexer forms and type names in PascalCase | [Types](../spec/vocabulary.md#vocabulary-types) | Implemented | [`alpha.277`](../VERSION-HISTORY.md#v1-0-0-alpha-277) |
| `Domql.document` and `Domql.window` | [Module members](../spec/vocabulary.md#module-members) | Implemented | [`alpha.278`](../VERSION-HISTORY.md#v1-0-0-alpha-278) |
| States, each a Boolean property read without a call, with `hovered`, `focused`, `canShare` and `hasClipboard` | [States](../spec/vocabulary.md#states) | Implemented, as Boolean properties since [D87](decisions.md#d87) | [`alpha.276`](../VERSION-HISTORY.md#v1-0-0-alpha-276), [`preview.1`](../VERSION-HISTORY.md#v1-0-0-preview-1) |
| Conversions, Nexo's, which DOMQL's queries use | [Built-in conversions](../spec/vocabulary.md#built-in-conversions) | Implemented | [Before `alpha.275`](../VERSION-HISTORY.md#before-1-0-0-alpha-275) |
| Observation types, shared in sessions | [Observation types](../spec/vocabulary.md#observations-types) | Implemented | [Before `alpha.275`](../VERSION-HISTORY.md#before-1-0-0-alpha-275) |
| Continuous measurement, the `frame` observation, its cost measured | [Observation types](../spec/vocabulary.md#observations-types) | Implemented, as [D56](decisions.md#d56) records | [`alpha.305`](../VERSION-HISTORY.md#v1-0-0-alpha-305) |
| Observation targets DOMQL declares and resolves | [Observation targets](../spec/vocabulary.md#observations-targets) | Implemented | [`alpha.276`](../VERSION-HISTORY.md#v1-0-0-alpha-276) |
| Event sources and event types | [Events](../spec/events.md#event-sources) | Implemented | [`alpha.276`](../VERSION-HISTORY.md#v1-0-0-alpha-276) |
| Listening in the capture phase, `on(type, { capture = true })`, for observing alone | [Event sources](../spec/events.md#event-sources) | Implemented, as [D27](decisions.md#d27) records | [`alpha.288`](../VERSION-HISTORY.md#v1-0-0-alpha-288) |
| Pointer, touch, wheel and drag events, their pointer, count, time, modifiers, touches and formats | [Event types](../spec/events.md#event-types) | Implemented, as [D28](decisions.md#d28) and [D29](decisions.md#d29) record | [`alpha.289`](../VERSION-HISTORY.md#v1-0-0-alpha-289) |
| Focus, editing, clipboard, composition, presentation, animation, loading and media events | [Event types](../spec/events.md#event-types) | Implemented, as [D30](decisions.md#d30) to [D32](decisions.md#d32) record | [`alpha.290`](../VERSION-HISTORY.md#v1-0-0-alpha-290) |
| A key's repeat, composition and modifiers, AltGr among them, and every event's time, cancellation and path | [Event types](../spec/events.md#event-types) | Implemented, as [D33](decisions.md#d33) records | [`alpha.291`](../VERSION-HISTORY.md#v1-0-0-alpha-291) |
| Extension modules: their types, extensions read with `:`, observations, event sources and executions | [Extension modules](../spec/vocabulary.md#extension-modules) | Implemented | [`alpha.278`](../VERSION-HISTORY.md#v1-0-0-alpha-278) |
| The DOM declared as DOMQL's own reference types, and the cast from `Aria` to `Element` | [Nodes](../spec/nodes-and-shadow-trees.md#nodes), [types](../spec/vocabulary.md#vocabulary-types) | Implemented | [`alpha.278`](../VERSION-HISTORY.md#v1-0-0-alpha-278) |
| Diagnostic codes of DOMQL's own | [Errors](../spec/errors.md) | Implemented | [`alpha.278`](../VERSION-HISTORY.md#v1-0-0-alpha-278) |
| The size layout gives a box, `layoutSize`, along its writing mode's axes, and `size`, the box as it is drawn, partly observable | [`layoutSize`](../spec/vocabulary.md#property-element-layoutsize), [`size`](../spec/vocabulary.md#property-element-size) | Implemented, as [D111](decisions.md#d111) records | [`preview.2`](../VERSION-HISTORY.md#v1-0-0-preview-2) |
| Scrolling: `scroll` of an element and of the window, `scrollContainer`, and the padding box, `clientRect` | [Element `scroll`](../spec/vocabulary.md#property-element-scroll), [`scrollContainer`](../spec/vocabulary.md#function-element-scrollcontainer), [`clientRect`](../spec/vocabulary.md#property-element-clientrect) | Implemented | [`alpha.280`](../VERSION-HISTORY.md#v1-0-0-alpha-280) |
| Measurements of layout compared within a tolerance | [Tolerance](../spec/vocabulary.md#vocabulary-tolerance) | Implemented | [`alpha.280`](../VERSION-HISTORY.md#v1-0-0-alpha-280) |
| The observation target `children`, and a document's size | [Observation targets](../spec/vocabulary.md#observations-targets) | Implemented | [`alpha.280`](../VERSION-HISTORY.md#v1-0-0-alpha-280) |
| The focused element, `Domql.document.activeElement`, through open shadow roots | [`activeElement`](../spec/vocabulary.md#property-document-activeelement) | Implemented | [`alpha.281`](../VERSION-HISTORY.md#v1-0-0-alpha-281) |
| An element's `direction`, as `dir` decides it along its ancestry | [`direction`](../spec/vocabulary.md#property-element-direction) | Implemented | [`alpha.281`](../VERSION-HISTORY.md#v1-0-0-alpha-281) |
| States `displayed` and `focusable` | [`displayed`](../spec/vocabulary.md#state-element-displayed), [`focusable`](../spec/vocabulary.md#state-element-focusable) | Implemented | [`alpha.281`](../VERSION-HISTORY.md#v1-0-0-alpha-281) |
| A control's `value`, and states `indeterminate` and `autofilled` | [`value`](../spec/vocabulary.md#property-element-value), [`indeterminate`](../spec/vocabulary.md#state-element-indeterminate), [`autofilled`](../spec/vocabulary.md#state-element-autofilled) | Implemented; no observation of DOMQL's own follows autofill itself, as [D17](decisions.md#d17) records, and an animation the page's style starts on a field as it is filled or emptied is observed, as [D112](decisions.md#d112) records | [`alpha.282`](../VERSION-HISTORY.md#v1-0-0-alpha-282), [`preview.2`](../VERSION-HISTORY.md#v1-0-0-preview-2) |
| An element's `text`, `html`, `localName`, `classes` and `inlineStyle[property]` | [`text`](../spec/vocabulary.md#property-element-text), [`html`](../spec/vocabulary.md#property-element-html), [`inlineStyle`](../spec/vocabulary.md#function-element-inlinestyle) | Implemented | [`alpha.282`](../VERSION-HISTORY.md#v1-0-0-alpha-282) |
| A media element's `playback`, observed through its media events | [`playback`](../spec/vocabulary.md#property-element-playback) | Implemented | [`alpha.282`](../VERSION-HISTORY.md#v1-0-0-alpha-282) |
| The document selection, `Domql.document.selection`, its `Range`, and an editable element's `selection` | [Document `selection`](../spec/vocabulary.md#property-document-selection), [`Range`](../spec/vocabulary.md#property-range-rect), [Element `selection`](../spec/vocabulary.md#property-element-selection) | Implemented; an element's `selection` and `hasSelection` observable, as [D20](decisions.md#d20) records | [`alpha.283`](../VERSION-HISTORY.md#v1-0-0-alpha-283) |
| Siblings, an element's `index` and `contains(other)`; `follows(other)` declined, as [D22](decisions.md#d22) records | [Siblings](../spec/vocabulary.md#property-element-siblings), [`index`](../spec/vocabulary.md#property-element-index), [`contains`](../spec/vocabulary.md#function-node-contains) | Implemented | [`alpha.284`](../VERSION-HISTORY.md#v1-0-0-alpha-284) |
| The window's `location`, followed through the Navigation API, and its `shortcutModifier`; `Document.documentElement` declined, as [D23](decisions.md#d23) records | [`location`](../spec/vocabulary.md#property-window-location), [`shortcutModifier`](../spec/vocabulary.md#property-window-shortcutmodifier) | Implemented | [`alpha.284`](../VERSION-HISTORY.md#v1-0-0-alpha-284) |
| `all`, `first`, `matches` and `closest` observing what their selector reads, the `selector` observation | [`matches`](../spec/vocabulary.md#function-element-matches), [observation types](../spec/vocabulary.md#observations-types) | Implemented | [`alpha.286`](../VERSION-HISTORY.md#v1-0-0-alpha-286) |
| An element's `sizeLimits` in pixels, and a file input's `files` | [`sizeLimits`](../spec/vocabulary.md#property-element-sizelimits), [`files`](../spec/vocabulary.md#property-element-files) | Implemented | [`alpha.285`](../VERSION-HISTORY.md#v1-0-0-alpha-285) |
| `hasPointerCapture(pointerId)` | [`hasPointerCapture`](../spec/vocabulary.md#function-element-haspointercapture) | Implemented | [`alpha.284`](../VERSION-HISTORY.md#v1-0-0-alpha-284) |
| Owned writes beside a framework: an element's text, `ownText`, written into the node it holds, and a kept value that yields to a writer keeping its own | [Owned writes](../spec/vocabulary.md#execution-element-owned-writes), [beside a framework](../spec/vocabulary.md#execution-element-owned-writes-framework) | Implemented, as [D70](decisions.md#d70) and [D83](decisions.md#d83) record | [`alpha.315`](../VERSION-HISTORY.md#v1-0-0-alpha-315), [`preview.1`](../VERSION-HISTORY.md#v1-0-0-preview-1) |
| A chosen file shown as an element's source, `ownFileSource`, its object URL owned and revoked | [`ownFileSource`](../spec/vocabulary.md#execution-element-ownfilesource) | Implemented, as [D44](decisions.md#d44) records | [`alpha.300`](../VERSION-HISTORY.md#v1-0-0-alpha-300) |
| Placing the document's selection, `select`, `selectContents` and `collapse` of `Domql.document.selection` | [Selection placement](../spec/vocabulary.md#execution-document-selection-placement) | Implemented, as [D43](decisions.md#d43) records | [`alpha.299`](../VERSION-HISTORY.md#v1-0-0-alpha-299) |
| `dispatch`, a custom event of the page's own, of an element, the document and the window | [`dispatch`](../spec/vocabulary.md#execution-dispatch) | Implemented, as [D42](decisions.md#d42) records | [`alpha.298`](../VERSION-HISTORY.md#v1-0-0-alpha-298) |
| Built-in executions: focusing, `focus`, and scrolling, `scrollTo`, `scrollBy` and `scrollIntoView`, of an element and of the window | [Executions](../spec/vocabulary.md#built-in-executions) | Implemented, as [D34](decisions.md#d34) and [D35](decisions.md#d35) record, named by their verbs as [D88](decisions.md#d88) records | [`alpha.292`](../VERSION-HISTORY.md#v1-0-0-alpha-292), [`preview.1`](../VERSION-HISTORY.md#v1-0-0-preview-1) |
| An instant scroll answered as the browser's method returns, without waiting for a frame, and a scroll in a hidden document asked for as instant | [Instant scrolls](../spec/vocabulary.md#execution-scroll-instant) | Implemented, as [D67](decisions.md#d67) records | [`alpha.312`](../VERSION-HISTORY.md#v1-0-0-alpha-312) |
| Pointer capture, `capturePointer` and `releasePointer` | [`capturePointer`](../spec/vocabulary.md#execution-element-capturepointer-releasepointer) | Implemented, as [D37](decisions.md#d37) records | [`alpha.294`](../VERSION-HISTORY.md#v1-0-0-alpha-294) |
| The browser's facilities, `writeToClipboard`, `readFromClipboard`, `download`, `print` and `requestShare`, and a media element's `play`, `pause`, `mute` and `unmute`; `readClipboardText` and `writeCookie` declined, as [D40](decisions.md#d40) and [D41](decisions.md#d41) record | [`writeToClipboard`](../spec/vocabulary.md#execution-window-writetoclipboard-readfromclipboard), [`requestShare`](../spec/vocabulary.md#execution-window-requestshare), [`play`](../spec/vocabulary.md#execution-element-play-pause-mute-unmute) | Implemented, named by their verbs as [D88](decisions.md#d88) records | [`alpha.297`](../VERSION-HISTORY.md#v1-0-0-alpha-297), [`preview.1`](../VERSION-HISTORY.md#v1-0-0-preview-1) |
| A form control's writes, `markIndeterminate`, `clearIndeterminate`, `replaceValue` and `select`, firing no event | [`markIndeterminate`](../spec/vocabulary.md#execution-element-markindeterminate-clearindeterminate), [`replaceValue`](../spec/vocabulary.md#execution-element-replacevalue), [`select`](../spec/vocabulary.md#execution-element-select) | Implemented, as [D39](decisions.md#d39) records, named by their verbs as [D88](decisions.md#d88) records | [`alpha.296`](../VERSION-HISTORY.md#v1-0-0-alpha-296), [`preview.1`](../VERSION-HISTORY.md#v1-0-0-preview-1) |
| Owned writes of an attribute, a class and an inline style property, `ownAttribute`, `ownClass` and `ownStyle`, each restoring and keeping its value as it says | [Owned writes](../spec/vocabulary.md#execution-element-owned-writes) | Implemented, as [D38](decisions.md#d38) records | [`alpha.295`](../VERSION-HISTORY.md#v1-0-0-alpha-295) |
| The top layer's executions, `showPopover`, `hidePopover`, `showModal` and `close` | [`showPopover`](../spec/vocabulary.md#execution-element-showpopover-hidepopover), [`showModal`](../spec/vocabulary.md#execution-element-showmodal-close) | Implemented, as [D36](decisions.md#d36) records | [`alpha.293`](../VERSION-HISTORY.md#v1-0-0-alpha-293) |
| Following a change a member misses through a body's local | [Following a change a member misses](../spec/watches.md#dependencies-following-what-a-member-misses) | Implemented | [`alpha.282`](../VERSION-HISTORY.md#v1-0-0-alpha-282) |

### The host

| Feature | Contract | State | Since |
| --- | --- | --- | --- |
| Queries from text or a definition, `with`, `select` and `resolve` | [Queries](../spec/queries.md) | Implemented | [Before `alpha.275`](../VERSION-HISTORY.md#before-1-0-0-alpha-275) |
| Imports, `Domql` supplied to every query | [Its imports](../spec/queries.md#making-a-query-imports) | Implemented | [`alpha.278`](../VERSION-HISTORY.md#v1-0-0-alpha-278) |
| A query run directly, in one call, `domql.executeAsync(text, bindings, options)` and each operation of a query object alike | [Two ways to run a query](../spec/api.md#api-two-ways-to-run-a-query) | Implemented, as [D89](decisions.md#d89) records | [`preview.1`](../VERSION-HISTORY.md#v1-0-0-preview-1) |
| Modules and queries prepared ahead of time, `domql.prepare` and the `manifest` each operation takes | [Preparing ahead of time](../spec/vocabulary.md#extension-modules-manifests) | Implemented, as [D116](decisions.md#d116) records | [`preview.2`](../VERSION-HISTORY.md#v1-0-0-preview-2) |
| Bindings of the types a query declares, `domql.query(text, bindings, { types })` | [Declared types](../spec/queries.md#making-a-query-declared-types) | Implemented, as [D82](decisions.md#d82) records | [`preview.1`](../VERSION-HISTORY.md#v1-0-0-preview-1) |
| Evaluating once, and waiting for maintained members | [Evaluation](../spec/evaluation.md) | Implemented | [Before `alpha.275`](../VERSION-HISTORY.md#before-1-0-0-alpha-275) |
| Watches, their dependencies and partial observation | [Watches](../spec/watches.md) | Implemented | [Before `alpha.275`](../VERSION-HISTORY.md#before-1-0-0-alpha-275) |
| Snapshots, live state and change sets | [Results](../spec/results.md) | Implemented; a selection takes a dictionary or a pair whole | [Before `alpha.275`](../VERSION-HISTORY.md#before-1-0-0-alpha-275) |
| Items matched by provenance, and dictionaries and pairs in results | [Change sets](../spec/results.md#results-change-sets), [dictionaries and pairs](../spec/results.md#results-collections) | Implemented | [`alpha.278`](../VERSION-HISTORY.md#v1-0-0-alpha-278) |
| Subscriptions to event sources | [Events](../spec/events.md#subscribing) | Implemented | [Before `alpha.275`](../VERSION-HISTORY.md#before-1-0-0-alpha-275) |
| Executions, once and continuous, carried out over Nexo's host calls | [Executions](../spec/executions.md), [host calls DOMQL carries out](../spec/vocabulary.md#extension-modules-host-calls) | Implemented | [`alpha.276`](../VERSION-HISTORY.md#v1-0-0-alpha-276) |
| Handles: their events, lifetimes and errors | [The API](../spec/api.md) | Implemented | [Before `alpha.275`](../VERSION-HISTORY.md#before-1-0-0-alpha-275) |
| An operation's owner, which every implementation receives in one environment for the operation | [The owner](../spec/behaviors.md#behaviors-the-owner), [the environment](../spec/vocabulary.md#extension-modules-environment) | Implemented, as [D47](decisions.md#d47) records | [`alpha.302`](../VERSION-HISTORY.md#v1-0-0-alpha-302) |
| Commands to a running behavior, reaching its instance for their owner on their receiver | [Commands](../spec/behaviors.md#behaviors-commands) | Implemented, as [D48](decisions.md#d48) records | [`alpha.302`](../VERSION-HISTORY.md#v1-0-0-alpha-302) |
| Occurrences a behavior offers, through event sources of its module bound to its owner and receiver | [Occurrences](../spec/behaviors.md#behaviors-occurrences) | Implemented, as [D49](decisions.md#d49) records | [`alpha.303`](../VERSION-HISTORY.md#v1-0-0-alpha-303) |
| A delivery acknowledged once each subscription applied it, and answered where its source declares `answers` | [Acknowledgment](../spec/behaviors.md#behaviors-acknowledgment), [answers](../spec/behaviors.md#behaviors-answers) | Implemented, as [D50](decisions.md#d50) and [D113](decisions.md#d113) record | [`alpha.303`](../VERSION-HISTORY.md#v1-0-0-alpha-303), [`preview.2`](../VERSION-HISTORY.md#v1-0-0-preview-2) |
| State a behavior offers, read by its module's members and followed through the `behavior` observation | [State](../spec/behaviors.md#behaviors-state) | Implemented, as [D52](decisions.md#d52) records | [`alpha.304`](../VERSION-HISTORY.md#v1-0-0-alpha-304) |
| DOMQL's observations and frames for module code, `env.observe` and `env.frame`, a frame's writes before its reads | [The environment](../spec/vocabulary.md#extension-modules-environment) | Implemented, as [D53](decisions.md#d53) records | [`alpha.305`](../VERSION-HISTORY.md#v1-0-0-alpha-305) |
| Queries from module code, `env.domql`, and no execution while a query is evaluated | [The environment](../spec/vocabulary.md#extension-modules-environment) | Implemented, as [D54](decisions.md#d54) records | [`alpha.305`](../VERSION-HISTORY.md#v1-0-0-alpha-305) |
| A transient measurement, `env.measureUnder`, which DOMQL's own observers never hear | [The environment](../spec/vocabulary.md#extension-modules-environment) | Implemented, as [D55](decisions.md#d55) records | [`alpha.305`](../VERSION-HISTORY.md#v1-0-0-alpha-305) |
| A module's state per document, one for each copy of its code across every instance of DOMQL | [State per document](../spec/vocabulary.md#extension-modules-state-per-document) | Implemented, as [D57](decisions.md#d57) records | [`alpha.306`](../VERSION-HISTORY.md#v1-0-0-alpha-306) |
| A captured member's history, kept per holder by the operation's environment | [History per holder](../spec/vocabulary.md#extension-modules-history-per-holder) | Implemented, as [D58](decisions.md#d58) records | [`alpha.306`](../VERSION-HISTORY.md#v1-0-0-alpha-306) |
| A null argument passed as it stands where its parameter accepts null | [Arguments](../spec/vocabulary.md#extension-modules) | Implemented, as [D59](decisions.md#d59) records | [`alpha.307`](../VERSION-HISTORY.md#v1-0-0-alpha-307) |
| Nested options holding an element, a structured option written in place | [Arguments](../spec/vocabulary.md#extension-modules) | Implemented, as [D60](decisions.md#d60) records | [`alpha.307`](../VERSION-HISTORY.md#v1-0-0-alpha-307) |
| Kept functions, a host call's function arguments its implementation calls later, ended as the execution ends | [Kept functions](../spec/vocabulary.md#extension-modules-kept-functions) | Implemented, as [D61](decisions.md#d61) records | [`alpha.308`](../VERSION-HISTORY.md#v1-0-0-alpha-308) |
| Handling inside the native dispatch, delivering synchronously and never throwing into the listener | [Handling inside the native dispatch](../spec/behaviors.md#behaviors-synchronous-handling) | Implemented, as [D51](decisions.md#d51) records | [`alpha.303`](../VERSION-HISTORY.md#v1-0-0-alpha-303) |
| `domql.info.versions` | [The API](../spec/api.md#api-entry-points-and-operations) | Implemented | [`alpha.275`](../VERSION-HISTORY.md#v1-0-0-alpha-275) |
| The JavaScript bundle and its TypeScript declarations | [README](../README.md#build-and-try-it) | Implemented | [Before `alpha.275`](../VERSION-HISTORY.md#before-1-0-0-alpha-275) |
| An immediate watch's handlers in its mutation delivery's checkpoint, before any task or frame | [When its handlers run](../spec/watches.md#watching-when-handlers-run) | Implemented, as [D62](decisions.md#d62) records | [`alpha.309`](../VERSION-HISTORY.md#v1-0-0-alpha-309) |
| A frame watch's handlers inside the animation frame, after the frame's writes, owned writes kept among them | [When its handlers run](../spec/watches.md#watching-when-handlers-run) | Implemented, as [D63](decisions.md#d63) records | [`alpha.309`](../VERSION-HISTORY.md#v1-0-0-alpha-309) |
| Executions carried out in one task keep their order | [Executing once](../spec/executions.md#executions-executing-once) | Implemented, as [D64](decisions.md#d64) records | [`alpha.309`](../VERSION-HISTORY.md#v1-0-0-alpha-309) |
| Change sets that compose by concatenation, which a host coalesces, or replaces with the latest snapshot | [Composing](../spec/results.md#results-composing), [coalescing](../spec/results.md#results-coalescing) | Implemented, as [D65](decisions.md#d65) records | [`alpha.310`](../VERSION-HISTORY.md#v1-0-0-alpha-310) |
| A refresh that takes new samples of the maintained members its watch reads, `refreshAsync({ resample: true })`, and a refresh's `signal` | [Resampling](../spec/watches.md#watching-resampling) | Implemented, as [D66](decisions.md#d66) records | [`alpha.311`](../VERSION-HISTORY.md#v1-0-0-alpha-311) |
| Modules loaded on request: a loader by a module's name, `domql.registerModuleLoader`, and `domql.loadModulesAsync`, which loads what a query imports | [Loading a module on request](../spec/vocabulary.md#extension-modules-loading) | Implemented, as [D68](decisions.md#d68) records | [`alpha.313`](../VERSION-HISTORY.md#v1-0-0-alpha-313) |
| What DOMQL delivers reaches its handlers in the order it happens, across handles, subscriptions and owners, and calls to several handles take effect in the order they are made | [Order across handles](../spec/api.md#api-order-across-handles) | Implemented, as [D69](decisions.md#d69) records, and carried across a boundary by a connection, as [D118](decisions.md#d118) records | [`alpha.314`](../VERSION-HISTORY.md#v1-0-0-alpha-314) |
| Reactions, once executions a subscription carries out inside each event's delivery, bound to the event's value, whose results reach the handler after it | [Reactions](../spec/events.md#events-reactions) | Implemented, as [D71](decisions.md#d71) records | [`alpha.316`](../VERSION-HISTORY.md#v1-0-0-alpha-316) |
| The element a watch's list item came from, `watch.sourceOf(...path)`, for a handler in the browser | [`sourceOf`](../spec/watches.md#watching-source-elements) | Implemented, as [D72](decisions.md#d72) records | [`alpha.317`](../VERSION-HISTORY.md#v1-0-0-alpha-317) |
| Delivery options: a delayed schedule a refresh flushes, reporting on parts, and a subscription's throttle | [The delayed schedule](../spec/watches.md#watching-delayed), [reporting on parts](../spec/results.md#results-reporting-on-parts), [throttling](../spec/events.md#events-throttling) | Implemented, as [D73](decisions.md#d73) records | [`alpha.318`](../VERSION-HISTORY.md#v1-0-0-alpha-318) |
| The beta, its promise and the changelog | [Version history](../VERSION-HISTORY.md#v1-0-0-beta-1), [changelog](../CHANGELOG.md) | Implemented, as [D75](decisions.md#d75) records | [`beta.1`](../VERSION-HISTORY.md#v1-0-0-beta-1) |
| The preview, the stage Dev-Workflows names for the promise DOMQL's beta made | [Stages](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/docs/versions.md#stages) | Implemented, as [D106](decisions.md#d106) records | [`preview.1`](../VERSION-HISTORY.md#v1-0-0-preview-1) |
| A connection, carrying DOMQL's operations across a boundary as messages, which [DOMQL.NET](https://github.com/FormaUI/DOMQL.NET) hosts for .NET applications | [Connections](../spec/connections.md) | Implemented, as [D118](decisions.md#d118) records | [`preview.2`](../VERSION-HISTORY.md#v1-0-0-preview-2) |
| A watch that waits for no acknowledgment, each change crossing in order with the page's events | [Pacing](../spec/connections.md#connections-pacing) | Implemented, as [D121](decisions.md#d121) records | [`preview.3`](../VERSION-HISTORY.md#v1-0-0-preview-3) |

<a id="migration-to-nexo"></a>
<a id="implementation-plan"></a>

## Migration to Nexo

DOMQL moved from Lexica at `0e98b3e`, language `1.0.0-alpha.33`, to Nexo's language `1.0.0-beta.3`, the language Lexica became, at `559334c`, and followed Nexo's commits until its first release, `1.0.0-beta.1`, which it builds against since, as [D77](decisions.md#d77) records. Nexo's checklist for the move, of every change DOMQL adopted and where DOMQL used what changed, is [DOMQL's migration](https://github.com/FormaUI/Nexo/blob/c9db3adc838ab8d16a6aa1626ce6df5a61b50f79/docs/features-status.md#domqls-migration), as Nexo kept it until the move was done. DOMQL's [version `1.0.0-alpha.278`](../VERSION-HISTORY.md#v1-0-0-alpha-278) records what changed for its callers.

- **One pin.** The migration was planned in checkpoints, each on a Nexo commit pinned as Nexo's work landed. Nexo reached its beta first, and its checklists describe the beta, so DOMQL moved to the beta at one pin, its checkpoints the order of the work, and passed its gate once on the beta: pinning a commit for each checkpoint would have meant writing against interfaces Nexo had already changed again.
- **Imports.** DOMQL supplies its own module, `Domql`, as every query's import, and a query writes its other imports. An application configures no imports of its own, so a query's text means the same whatever was configured, as [D4](decisions.md#d4) records.
- **Errors.** DOMQL's own conditions take `DOMQL` codes, catalogued in [errors](../spec/errors.md), bounded to the conditions it reports today; an error of Nexo's passing through DOMQL keeps its own code.
- **Module errors.** A module error of DOMQL's own, as its dispatch table's refusals are, is built with `NexoError.module`, which Nexo declared for its hosts in language `1.0.0-beta.2` for DOMQL's migration, as its [decisions](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/decisions.md#d29) record.
- **Host calls on a receiver of unknown type.** What such a call requests is read from the candidates Nexo answers for it, every declaration that takes the call as it is written, which Nexo answers from language `1.0.0-beta.3` for DOMQL, as its [decisions](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/decisions.md#d30) record. DOMQL read them from an index of its own before, which counted host calls a query could not reach.
- **What the migration found in Nexo since,** fixed in Nexo's languages `1.0.0-beta.4` to `1.0.0-beta.8`, as its [decisions](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/decisions.md#d31) record: a host call on a value of `Any` is refused as Nexo resolves it, where DOMQL refused it as a value to evaluate; a module's own type named `Pair` is named by that name in its declarations; `@Domql` standing alone gives `~Domql`; a watch made stale by a module recognizing values compares within each value's tolerance, as Nexo keeps origins across resolutions of one definition; and a member read through a value of `Any` is compared within the tolerance it declares.

Contracts: [Queries](../spec/queries.md), [types](../spec/vocabulary.md#vocabulary-types), [extension modules](../spec/vocabulary.md#extension-modules), [results](../spec/results.md), [errors](../spec/errors.md).

<a id="the-c-half"></a>
<a id="part-4--the-c-half"></a>

## The C# half

**Implemented.** [D118](decisions.md#d118) records the connection, in place of the outline [D46](decisions.md#d46) waited with, and [D120](decisions.md#d120) the .NET half's move to a project of its own.

- **A connection,** `domql.connect`, carries a host's requests in batches, answered as their task ends, and sends each task's deliveries together, a watch's paced by its acknowledgment and an event behind nothing. A watch whose request sets `waitForAcknowledgment` to false crosses each change as it happens, in order with the events after it ([D121](decisions.md#d121)).
- **[DOMQL.NET](https://github.com/FormaUI/DOMQL.NET)** is DOMQL's host of one for .NET applications, with its own specification, status and records.
- **One way of applying:** the conformance corpus, `tests/_conformance/change-sets.json`, which DOMQL's JavaScript applier passes, and DOMQL.NET's tests read and pass.

Contracts: [Connections](domql-design.md#connections), [keeping a copy of a result](../spec/results.md#results-keeping-a-copy).

<a id="planned-capabilities"></a>

## Planned capabilities

What DOMQL lacked for an application to do its browser work through it: changes to the page DOMQL carries out itself, behaviors that report back and take commands, and the vocabulary, events, observation, API and timing below. They were found by reading a large body of component scripts against DOMQL as it stands. Each has an identifier, and each name is provisional: the specification settles it. What remains is the C# half's: A1, and A5's queue, which carries across the boundary the order the JavaScript side keeps.

The language's part is Nexo's already, adopted with the [migration](#migration-to-nexo): numbers, strings, structured values written in place or bound, an item's position in a list, and resolutions that stay current across a registration, from its language `1.0.0-alpha.36`.

**The order of the work:**

1. **The C# half** (A1), with its queue of ordered delivery (A5), implemented: the connection in DOMQL, as [D118](decisions.md#d118) records, and [DOMQL.NET](https://github.com/FormaUI/DOMQL.NET) over it, as [D120](decisions.md#d120) records.

<a id="planned-vocabulary"></a>

### Vocabulary

None remains: V1 to V18 are implemented, as [the features](#the-doms-vocabulary) show, or declined where [the decisions](decisions.md) say why: `checkVisibility({ visibilityProperty: true })` ([D14](decisions.md#d14)), `hasText` ([D15](decisions.md#d15)), `follows(other)` ([D22](decisions.md#d22)) and `Document.documentElement` ([D23](decisions.md#d23)).

<a id="planned-events"></a>

### Events

None remains: E1 to E9 are implemented, as [the features](#the-doms-vocabulary) show. What their decisions settled:

- `on` takes a `Listening` option for the capture phase ([D27](decisions.md#d27)).
- A click shares `PointerEvent` with the pointer events ([D28](decisions.md#d28)).
- `touchend` and `touchcancel` are declined, since pointer events cover them ([D29](decisions.md#d29)).
- `focus` and `blur` are each a `FocusEvent` ([D30](decisions.md#d30)).
- Every event carries its time, its cancellation and its path ([D33](decisions.md#d33)).

<a id="planned-observation"></a>

### Observation

Page-wide module state needs nothing new: it is a member of a module's extension of `Document`, observing its receiver, and the module keeps it by its document, as [state per document](../spec/vocabulary.md#extension-modules-state-per-document) has it.

None remains: O1 to O4 and O6 are implemented, as [the features](#the-doms-vocabulary) show: O2 observes what a selector reads rather than the receiver's subtree ([D26](decisions.md#d26)), O3 is the `frame` observation ([D56](decisions.md#d56)), O4's autofill observation is declined, since it would write a stylesheet into the page ([D17](decisions.md#d17)), and O6 is a body's local reading what a member misses ([D19](decisions.md#d19)).

<a id="planned-executions"></a>

### Executions

None remains: X1 to X10 are implemented, as [the features](#the-doms-vocabulary) show. Each is named by the verb it carries out, and the states beside them by what they read, as `focus()` and `focused`, `writeToClipboard` and `hasClipboard`, and `requestShare` and `canShare` are ([D87](decisions.md#d87), [D88](decisions.md#d88)). What their decisions settled:

- Focusing answers whether focus landed ([D34](decisions.md#d34)).
- A scroll is logical and answers once it has ended ([D35](decisions.md#d35)).
- The top layer's executions answer whether they changed it ([D36](decisions.md#d36)).
- A pointer's capture answers whether the element holds it ([D37](decisions.md#d37)).
- An owned write says whether it restores and keeps its value ([D38](decisions.md#d38)).
- A form control's writes answer what they changed ([D39](decisions.md#d39)).
- The browser's facilities answer how the browser took the request, and `readClipboardText` is declined beside `readFromClipboard` ([D40](decisions.md#d40)); `writeCookie` is declined ([D41](decisions.md#d41)).
- `dispatch` answers whether a listener cancelled its event ([D42](decisions.md#d42)).
- The document's selection places itself ([D43](decisions.md#d43)).
- A chosen file's source is built in, its object URL the execution's own ([D44](decisions.md#d44)).

<a id="planned-extension-contract"></a>

### The extension contract

None remains: C1 to C14 are implemented, as [the features](#the-host) show, each DOMQL's and none the language's but the kept function, which Nexo's language `1.0.0-beta.20` designed for it. What their decisions settled:

- Every operation is carried out for an owner, which every implementation receives ([D47](decisions.md#d47)).
- A command reaches the latest instance of its behavior for its owner on its receiver, and fails where none runs ([D48](decisions.md#d48)).
- A behavior's event sources are DOMQL's, and hear every instance for their owner on their receiver ([D49](decisions.md#d49)); `deliver` answers a promise that settles once each subscription applied the occurrence ([D50](decisions.md#d50)), and delivering is synchronous and never throws ([D51](decisions.md#d51)).
- A behavior's state is read by its module's members, followed through the `behavior` observation ([D52](decisions.md#d52)).
- Module code observes and schedules through DOMQL's own ([D53](decisions.md#d53)), reaches its instance and executes nothing while a query is evaluated ([D54](decisions.md#d54)), and measures under a class DOMQL's observers never hear ([D55](decisions.md#d55)).
- A module's state per document is its own, one for each copy of its code across every instance ([D57](decisions.md#d57), [D99](decisions.md#d99)), and a member's history its holder's ([D58](decisions.md#d58)).
- A null option is passed as it stands where its parameter accepts null ([D59](decisions.md#d59)), and nested options holding an element are Nexo's structured values ([D60](decisions.md#d60)).
- A kept function ends as the execution that keeps it ends ([D61](decisions.md#d61)).

<a id="planned-api-and-host"></a>

### API and host

A1 and A5's queue are implemented, as [D118](decisions.md#d118) and [D120](decisions.md#d120) record. A2 to A10 are implemented, as [the features](#the-host) show, or declined where their decisions say why. What their decisions settled:

- Change sets compose by concatenation, so a host coalesces them itself ([D65](decisions.md#d65)).
- A refresh takes new samples where it is asked to, and delivering an equal result needs nothing new ([D66](decisions.md#d66)).
- A module is loaded on request through a loader by its name, before the query importing it is carried out ([D68](decisions.md#d68)).
- What DOMQL delivers reaches its handlers in the order it happens, across handles and owners, and calls to several handles take effect in the order they are made; the C# half's queue carries that order across the boundary ([D69](decisions.md#d69)).
- An execution's lifetime is anchored to its element by its caller, with a watch of `attached`, and `run({ anchor })` is declined ([D74](decisions.md#d74)).
- A subscription carries out its reactions inside each event's delivery, keeping the user's activation, and its handler receives their results after the event ([D71](decisions.md#d71)).
- A watch answers the element a list item came from, beside its result ([D72](decisions.md#d72)).
- A watch takes a delayed schedule, which a refresh flushes, and reports on parts; a subscription takes a throttle; and delivering a subscription by frame stays declined ([D73](decisions.md#d73)).
- Each target of a rendered element is the framework's or an owned write's: an owned write keeps its value against a patch, yields to a writer keeping its own, and writes a rendered node's text in place ([D70](decisions.md#d70)).

| | Addition |
| --- | --- |
| A1 | **The C# half,** implemented by [DOMQL.NET](https://github.com/FormaUI/DOMQL.NET), a project of its own: typed queries mapped onto records, watches, once and continuous executions and subscriptions, with failures reported, never discarded. Its acknowledgement follows the application of an update, never the application's handlers |
| A5 | **The C# half's queue of ordered delivery:** bounded, never coalesced, failing explicitly on overflow, carrying across the boundary the order the JavaScript side already keeps. Implemented by the [connection](../spec/connections.md#connections-pacing) |

<a id="planned-timing"></a>

### Timing

None remains: T1 to T3 are implemented, as [the features](#the-host) show: an immediate watch handles in its mutation delivery's checkpoint ([D62](decisions.md#d62)), a frame watch inside the frame after its writes, owned writes kept among them ([D63](decisions.md#d63)), and executions in one task keep their order ([D64](decisions.md#d64)).

<a id="release"></a>
<a id="release-work"></a>

## Release

DOMQL releases as [cutting a release](../CONTRIBUTING.md#cut-a-release) sets out, by the path of [Dev-Workflows](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/docs/releases.md), as [D122](decisions.md#d122) and [D136](decisions.md#d136) record: the release command releases the candidate DOMQL's known consumers tested, held to the full gate's record of it, with no promotion pull request. Its first release, `1.0.0-preview.1`, is released, tagged `v1.0.0-preview.1`, and `release.yml` publishes its NuGet package, with Nexo inside its bundle, to nuget.org through trusted publishing. nuget.org's policy names `FormaUI/DOMQL`, `release.yml` and the `release` environment.

Its second, `1.0.0-preview.2`, is released, tagged `v1.0.0-preview.2`, and `release.yml` publishes its npm package beside the NuGet package, as [D110](decisions.md#d110) records. npm's trusted publisher names the same repository, workflow and environment, and allows `npm publish`. A deprecated placeholder, `@formaui-net/domql@0.0.0`, holds npm's `latest` dist-tag until 1.0, as Nexo's does, since npm takes a trusted publisher only for a package it holds. Its third, `1.0.0-preview.3`, whose npm package changes only the README it carries, is released, tagged `v1.0.0-preview.3`, and published the same way, and so are its fourth, `1.0.0-preview.4`, on the specification `1.0.0-preview.2` and Nexo's `1.0.0-preview.4`, and its fifth, `1.0.0-preview.5`, on the specification `1.0.0-preview.3`.

DOMQL follows Dev-Workflows `1.0.0-rc.3`, as [D139](decisions.md#d139) records. `release.yml` is its release workflow template, rendered from `dev-workflows.json`'s `release`. Its fill publishes a released version to a destination that `publishing` adds after that release. The fill runs from a dispatch on `main` once a release brings this workflow to `main`. The `release` environment admits `main` beside `v*` tags, as [D140](decisions.md#d140) records.

<a id="consuming-lexica"></a>
<a id="consuming-nexo"></a>

### Consuming the language

**Current:** DOMQL depends on Nexo's npm package, `@formaui-net/nexo`, from `1.0.0-preview.5`, the release its lock installs and its tests run against, as [D109](decisions.md#d109) and [D137](decisions.md#d137) record; with `NEXO_SOURCE` naming a Nexo checkout, the build links that checkout's working tree in the package's place. CI checks Nexo out at the release's tag, whose documents the link test reads. It imports the language's entry point alone, and bundles it into `domql.js`. The language's tests that run through DOMQL's entry point are DOMQL's integration tests.

**Remaining:**

1. Depend on Nexo's NuGet package, `formaui-net.Nexo`, naming the lowest Nexo version DOMQL works with, as the npm dependency does.
2. Write the NuGet bundle with `../nexo/nexo.js` as an import, rather than carrying the language inside, as the npm package's sources import `@formaui-net/nexo`.
3. Have the gate check that DOMQL's packages depend on Nexo's and Nexo's on nothing of DOMQL's.

Nexo's packages are published from its `1.0.0-preview.1`, as its [release](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/features-status.md#release) records.

### Packages

**Current:**

- **NuGet:** the full gate, `./build.ps1 -Full`, packs `formaui-net.DOMQL` locally, checks it holds exactly the files `scripts/packages` lists, and installs it into a web application outside the repository, whose published `domql.js` resolves a query. It carries the runtime version `src/Versions.mjs` declares, and `release.yml` publishes it to nuget.org from each release's tag, from `1.0.0-preview.1` on.
- **npm:** the full gate packs `@formaui-net/domql`, checks it holds exactly the files `scripts/packages/npm.files` lists, and installs it into a Node project outside the repository, with Nexo's package from npm. The project resolves a query, finds DOMQL's `NexoError` to be Nexo's own, and type-checks against the declarations. The package holds DOMQL's ES module sources and declarations, which import `@formaui-net/nexo`, so a host that installs both loads one Nexo, as [D110](decisions.md#d110) records. It carries the runtime version, and `release.yml` publishes it to npm from `1.0.0-preview.2` on.
- **The gate** holds both packages, both READMEs, the [changelog](../CHANGELOG.md) and `domql.info.versions` to the versions the sources declare. The sources declare the version due at the next release, so nothing advances before a release is cut, as [D75](decisions.md#d75) and [D79](decisions.md#d79) record.

`release.yml` publishes both packages from each release's tag, as [contributing](../CONTRIBUTING.md#cut-a-release) sets out.

**From 1.0,** DOMQL takes up the monthly release and, once a year, a long-term release on a branch of its own, `release/X.Y`, as Dev-Workflows' [kinds of release](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/docs/versions.md#kinds-of-release) set out. A push to such a branch runs the full gate and keeps the packages, as `candidate`'s does. Before the first such line, npm's trusted publisher allows `npm dist-tag` too, which a patch of an older line needs, as [D139](decisions.md#d139) records.

**The nightly run starts with the next release.** GitHub runs a schedule from the default branch's workflow alone, and `main`'s `ci.yml`, at `1.0.0-preview.5`, has no schedule. Until a release brings `dev`'s `ci.yml` to `main`, a run dispatched on `dev` checks it.

<a id="sdk-patches"></a>

**SDK patches come through Dev-Workflows' [SDK taker](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/README.md#the-sdk-taker),** as [D127](decisions.md#d127) and [D132](decisions.md#d132) record. The taker runs in Dev-Workflows' automation and reads `dev-workflows.json` at DOMQL's root, as [D133](decisions.md#d133) and [D134](decisions.md#d134) record. `dev-workflows.json` also turns on the CI watcher, which reports DOMQL's failed runs and an overdue nightly `ci.yml` run. The taker's App is installed on DOMQL's repository, and the rulesets hold with that App as a bypass on the organization's Pull requests ruleset, as [D130](decisions.md#d130) records. The taker reads the pin from `nuget/global.json`, where DOMQL keeps it, since `1.0.0-preview.15` answered [R1](#r1), and DOMQL keeps no lock files for a patch to move.

### Preview

**Done.** DOMQL entered its beta at `1.0.0-beta.1`, as [D75](decisions.md#d75) records, and its first release, `1.0.0-preview.1`, leaves it for the preview, the stage [Dev-Workflows](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/docs/versions.md#stages) names for a contract that may still change, with the promise DOMQL's beta made, as [D106](decisions.md#d106) records. DOMQL's beta was the stage Dev-Workflows calls the preview: Dev-Workflows' own beta comes before the previews and promises less. The beta's work:

- The documents and the module API were audited, and the behavior of a cast inside an optional enclosed access was settled.
- The specification and the runtime both took `1.0.0-beta.1`. The contract is that of `1.0.0-alpha.318`, unchanged.
- No breaking redesign is planned. The [deferred work](#deferred) and the design's [decisions not taken](domql-design.md#decisions-not-taken) document the other limitations.
- A break from here on says how to migrate, beside it, in the [version history](../VERSION-HISTORY.md), and a change a caller can notice is listed in the [changelog](../CHANGELOG.md).

<a id="what-1-0-requires"></a>

## What 1.0 requires

1.0 promises no break until 2.0. DOMQL reaches it once each requirement holds:

| Requirement | Why | State |
| --- | --- | --- |
| **Nexo's 1.0.** DOMQL runs on Nexo's 1.0, from its published packages. | DOMQL's contract holds the language its queries are written in, so it promises no more than Nexo does. | Nexo is in its preview, at `1.0.0-preview.5`, as [what Nexo's 1.0 requires](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/features-status.md#what-1-0-requires) sets out. |
| **Contracts settled.** No decision is open, and each [deferred](#deferred) item and [decision not taken](domql-design.md#decisions-not-taken) is shown to land without a break. | What may still change after 1.0 must be able to change compatibly. | Holds: no decision is open, and each [deferred](#deferred) item and [decision not taken](domql-design.md#decisions-not-taken) lands as an addition or within the implementation. A watch's promise to evaluate its whole query each time was the one that would have made evaluating less a break; [what an evaluation gives](../spec/watches.md#watching-what-an-evaluation-gives) now leaves it to DOMQL. |
| **The C# half decided.** It is designed, or decided to follow 1.0 as an addition. | A .NET application may need it to drive DOMQL. | Holds: the connection is implemented, as [D118](decisions.md#d118) records, and [DOMQL.NET](https://github.com/FormaUI/DOMQL.NET) hosts it for .NET applications, as [D120](decisions.md#d120) records. |
| **Published.** DOMQL's packages are on npm and NuGet, tested as consumers install them. | A caller pins a release it can install. | Holds: the NuGet package is published from `1.0.0-preview.1` and the npm package from `1.0.0-preview.2`, each verified as consumers install it before its release. |
| **Used for real.** Forma's own scripts run as DOMQL queries, watches, subscriptions and executions on a published release. | The [planned capabilities](#planned-capabilities) came from reading those scripts, and only running them settles the contract. | Planned. |
| **A release candidate that breaks nothing.** `1.0.0-rc.1` is released once the rest hold, and Forma takes it with no change but its version. `1.0.0` is its contract, unchanged. | It is the last check that nothing still needs to break. | Waits for the rest. |

**Until 1.0, DOMQL takes no new feature:** no new vocabulary, event, execution, API or behaviour a query or a caller can use. A change before 1.0 does one of these:

- fixes a fault, demonstrated, whether or not Forma has met it, or a contract that contradicts itself or says too little to rely on;
- makes a diagnostic say more;
- makes DOMQL faster or leaner, or fixes a cost that grows with what a page holds, measured as [the design](domql-design.md) records each measurement that decides something;
- documents what is there;
- meets a requirement above.

A feature Forma's scripts need, as replacing them shows, is the one exception, and a decision records it. Until the first release candidate, a fault, an ambiguous contract or a measured cost may reopen a decision even where Forma hasn't met it, so Forma is the integration 1.0 waits for, never the only reason to change, as [D100](decisions.md#d100) records.

<a id="backlog"></a>

## Backlog

This work is separate from the plan above. No order is assigned here.

| Work | Status | Remaining |
| --- | --- | --- |
| A resize before the browser's first report | Found, not fixed | A watch that follows an element's box through the `resize` observation, as `size` does, misses a resize made between its first evaluation and the browser's first report, since the native observer takes that report for its start: in Chromium, an element resized from 100 to 150 px after `watch.readyAsync()` kept a snapshot of 100. The fix records the box's size as the observation starts, and takes the first report for a change where the size it carries differs |
| Editor tooling | Waits for Nexo's design | Nexo's, through its syntax tree, in its [tooling](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/features-status.md#tooling), which waits for its design |
| A Linux tier on the development machine | Planned | A container image holding Node 24, PowerShell, the .NET SDK `nuget/global.json` pins and the browsers' system libraries, and a command that runs `./build.ps1 -Browser` in it on the working tree, so a failure only Linux shows is found before CI, as [platforms](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/docs/verification.md#platforms) sets out |
| The runs' budgets | Planned | Each gate's disk and memory measured on CI's runner, stated in [contributing](../CONTRIBUTING.md#versions-and-releases), and a run checked against them, so a run that outgrows CI's runner fails on the development machine first, as [resources](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/docs/verification.md#resources) sets out |
| Deadlines that guard a stall alone | Planned | The unit tests' deadlines decide whether a test was fast enough, which [determinism](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/docs/verification.md#determinism) counts as a bug: vitest's defaults, 5 s for a test and 10 s for a hook, and the 30 s the TypeScript caller's test sets. On a loaded machine the gate failed by them alone, in `Declarations.test.js`, `DocumentExamples.test.js`, `DocumentLinks.test.js`, `PackageReadme.test.js`, `connections/Connection.test.js`, `dom/Behaviors.test.js`, `dom/BrowserExecutionImplementations.test.js`, `dom/DomqlQuery.test.js`, `dom/ExecutionHandle.test.js`, `dom/FrameSchedule.test.js`, `dom/MutationObservers.test.js` and `dom/OwnedWrites.test.js`, which pass alone. It needs each deadline set well past the slowest run that finishes, so it ends only a run that stopped making progress, proven by a stall planted and caught |

**Verification outside the gate.** Performance is measured outside the gate, by `npm run bench` and `npm run scale` from `tests/`. `Domql.window.size` following a scrollbar that appears or goes runs in the gate, as a browser test with a launch of its own.

<a id="requests"></a>

## Requests

The requests DOMQL files with another project, and those it answers for one, as [Dev-Workflows' requests](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/docs/requests.md) set out: each under DOMQL's number, from `R1`, with the other side's number for it, what it needs, and the release that answers it. Until a release answers it, a request DOMQL answers names under *Answered by* the release the owner plans to answer it in. None is open.

| Request | Filed with | Their number | What it needs | Answered by |
| --- | --- | --- | --- | --- |
| <a id="r1"></a>`R1` | Dev-Workflows | 6 | The [SDK taker](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/README.md#the-sdk-taker) reads the SDK's pin from the `global.json` a project keeps it in, such as DOMQL's `nuget/global.json`. DOMQL keeps its pin there since a `global.json` at the root would reach its NuGet package as content, as [D107](decisions.md#d107) records. | Dev-Workflows' `1.0.0-preview.15`, whose taker reads every `global.json` on `dev`, at any depth |

<a id="open-decisions"></a>

## Open decisions

None. The [decisions](decisions.md) record each one taken without stopping to ask, for review: what is built in ([D1](decisions.md#d1)), a passive `on` ([D2](decisions.md#d2)), a behavior's occurrences ([D3](decisions.md#d3)), imports a query writes ([D4](decisions.md#d4)) and no flat-tree parent ([D5](decisions.md#d5)).

<a id="deferred"></a>

## Deferred

| Work | Why it waits | Reopened by |
| --- | --- | --- |
| A list's change set by its longest increasing subsequence | It would send one operation to move the first item to the end, where today's diff sends one for every other item; today's diff takes at most half a millisecond for 1,000 items in any order, though it can grow quadratically with a large reorder. It is decided by the total cost of generating, delivering and applying a change set, never by generating one alone. | A workload that measures delivering and applying change sets |
| Incremental evaluation | Re-evaluating only what changed saves nothing for the changes lists most often see: `matches`, `all`, `closest` and the ancestry `rect` follows observe a whole tree, and layout, insertion, removal, moving and scrolling invalidate every row. It saves much only for edits of a row's own attributes and class, and is sound only with each selector analysed for what it reads. | A workload that needs that saving |

Each lands without a break:

- **A change set by the longest increasing subsequence** still takes the result it was computed against to the new one, moving an element that changes position, which is all a [change set](../spec/results.md) promises; only how many moves it holds changes.
- **Incremental evaluation** gives the result a full evaluation would, which is all a watch promises, since [what an evaluation gives](../spec/watches.md#watching-what-an-evaluation-gives) leaves how much of its query a watch evaluates again to DOMQL.

Decisions considered and not taken, with what would reopen each and how each would land, are in [the design](domql-design.md#decisions-not-taken).
