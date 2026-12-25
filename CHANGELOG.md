# Changelog

Each release of DOMQL's packages, newest first. The npm package `@formaui-net/domql` and the NuGet package `formaui-net.DOMQL` carry the runtime version. An entry names the version of DOMQL's specification the release implements, the Nexo language and definition format it runs on, and what changed in the implementation. What changed in DOMQL's contract is in the [version history](VERSION-HISTORY.md).

- **An entry is dated when its release is cut,** and reads *Unreleased* until then. [Cutting a release](CONTRIBUTING.md#cut-a-release) tags its commit, and its packages are published from that tag.
- **A change a caller can notice** is listed in the newest entry while it is unreleased. Once it is released, the change opens the next version's entry, and the sources declare that version in the same commit.

<a id="v1-0-0-preview-6"></a>

## `1.0.0-preview.6`

*Unreleased · specification `1.0.0-preview.3` · Nexo language `1.0.0-preview.3` · definition format 38*

### Changed behavior

- Runs on Nexo's language `1.0.0-preview.3` from Nexo's release `1.0.0-preview.5`, on which its own module's manifest is made. npm installs Nexo's `1.0.0-preview.5` beside the npm package's `1.0.0-preview.5`, whose manifest was made on Nexo's `1.0.0-preview.4`, so that package checks DOMQL's module at every start. Beside Nexo's `1.0.0-preview.5`, this release skips those checks again.
- A host's manifest made on Nexo's `1.0.0-preview.4` is read as another implementation's: every module given it is checked and every query resolved. `domql.prepare` makes one with the NuGet package's `1.0.0-preview.4` and `1.0.0-preview.5`, and with the npm package beside Nexo's `1.0.0-preview.4`. Prepare it again in the host's build, as [preparing ahead of time](spec/vocabulary.md#extension-modules-manifests) sets out.
- The READMEs the packages ship, the repository's in the npm package and the library guide in the NuGet package, link into DOMQL's repository at the release they ship with, `v1.0.0-preview.6`, in place of `main` or a relative path, so a package's copy keeps reaching the documents it was published with. The documents they link moved: [the roadmap](docs/roadmap.md) and [the catalog](docs/catalog.md) replace the features status, and the decisions, the requests and the design are `DECISIONS.md`, `REQUESTS.md` and `docs/accepted/domql-design.md`, as [D141](DECISIONS.md#d141) records.

<a id="v1-0-0-preview-5"></a>

## `1.0.0-preview.5`

*December 3, 2026 · specification `1.0.0-preview.3` · Nexo language `1.0.0-preview.3` · definition format 38*

- A connection's watch request that sets `waitForAcknowledgment` to false sends each change with the task it happened in, joined to none, so a host hears it in order with the events after it, where a watch's change otherwise waits while the one before it is unacknowledged. A `waitForAcknowledgment` that is neither true, false nor null is refused with `DOMQL2023`.
- A refusal quotes a value it can't write as JSON, as a BigInt, by its type, where it failed without a code.
- A batch a host rejects after it refreshed or updated a watch no longer suspends the watch, since what it rejects came before them.

<a id="v1-0-0-preview-4"></a>

## `1.0.0-preview.4`

*December 1, 2026 · specification `1.0.0-preview.2` · Nexo language `1.0.0-preview.3` · definition format 38*

- An element's `layoutSize` answers the size layout gives its border box, along its writing mode's axes, `{ inline, block }`, a transform aside, from the browser's resize observer, null where the element is laid out as no one box or as one of no size, and a watch follows every change of it.
- A watch of an element's `size` is refused unless it accepts partial observation, since a transform changes the box as it is drawn with no observer reporting it. Watch `layoutSize`, or accept partial observation.
- A watch of `autofilled` follows an animation the page's style starts on a field as the browser fills or empties it.
- An event source declaring `answers` is answered: `deliver` fulfils with its first subscription's answer, the handler's return or its promise's value, captured as the declared type, where it fulfilled with undefined.
- Runs on Nexo's language `1.0.0-preview.3`, from Nexo's release `1.0.0-preview.4`, as the [version history](VERSION-HISTORY.md#v1-0-0-preview-2) sets out: a refusal of `root` written where no object expression encloses it, or read other than through its fields, says that a binding named root is read as `~root`. `domql.info.versions.language` reports `1.0.0-preview.3`.
- A continuous execution's start, a subscription's start and a once execution find where their call stands only where a failure names it, so one that fails nowhere reads its query's text no second time: in Node, a query's first run took about 0.47 ms where it took 0.58, and its first once execution about 0.51 ms where it took 0.57.
- DOMQL's module and its registry are created under the manifest Nexo makes of the module, which DOMQL's sources hold, so a start makes none of the checks it records: in Chromium, cold, DOMQL's import took about 33.5 ms where it took 43, and its first resolution and registrations about 2 ms more. DOMQL on a Nexo other than the one it was built against creates its module with every check, as before.
- `domql.connect(deliver)` carries this instance's operations across a boundary as messages: a host's requests in batches, each answered once its task ends, a watch's first snapshot among the answers, and each task's deliveries together, a watch's paced by its acknowledgment and an event behind nothing.
- A host prepares its modules and queries ahead of time: `domql.prepare(modules, { scripts })` answers Nexo's manifest, and `createModule`, `registerModule`, `registerModuleLoader` and `query` take it as `manifest`, sparing the checks it records. In Chromium, cold, a host's first query took about 5.6 ms where it took 11.6, and its module, a subscription and a run about 3.2 ms where they took 5.4.

<a id="v1-0-0-preview-3"></a>

## `1.0.0-preview.3`

*November 13, 2026 · specification `1.0.0-preview.1` · Nexo language `1.0.0-preview.1` · definition format 38*

- The README, which the npm package carries, says why DOMQL exists, where it and its queries come from, and why npm's `latest` tag holds a deprecated placeholder. Nothing else changes but the version the packages and `domql.info.versions.runtime` report.

<a id="v1-0-0-preview-2"></a>

## `1.0.0-preview.2`

*November 5, 2026 · specification `1.0.0-preview.1` · Nexo language `1.0.0-preview.1` · definition format 38*

- DOMQL is published to npm, as `@formaui-net/domql`: its ES module sources and their declarations, which import Nexo from its own package, `@formaui-net/nexo`, from `1.0.0-preview.1` on. A host that installs both loads one Nexo, and catches Nexo's own `NexoError`. Install it with `npm install @formaui-net/domql@preview`.

<a id="v1-0-0-preview-1"></a>

## `1.0.0-preview.1`

*November 5, 2026 · specification `1.0.0-preview.1` · Nexo language `1.0.0-preview.1` · definition format 38*

- The first preview, and the first release, as [FormaUI Versioning's stages](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/docs/versions.md#stages) name it: the runtime and the specification take `1.0.0-preview.1`, with the beta's promise. The [version history](VERSION-HISTORY.md) records what came before it.
- The NuGet package links its release notes to its changelog entry at its tag, records its repository and commit through Source Link, and ships its symbols beside it as a `.snupkg`. It no longer holds the build's `global.json`, which it delivered to a consumer as content.
- Runs on Nexo's language `1.0.0-preview.1`, from Nexo's release `1.0.0-preview.1`, as the [version history](VERSION-HISTORY.md#v1-0-0-preview-1) sets out: `and` and `or` typed where their value is used, a selection into a dictionary's `entries` and a pair's `key` and `value`, a module's maintained members declaring nullable results, the members that make a value of their receiver called as functions, `round()` and `trim()` among them, and an empty line before a body's `return` in `domql.format`'s text, among the rest.
- Each state DOMQL declares is a Boolean property, read without a call, `it.checked`, where it was a function, `it.checked()`. An element's `hover` and `focus`, the document's `focus`, and the window's `share` and `clipboard` are `hovered`, `focused`, `canShare` and `hasClipboard`.
- Each built-in execution is named by its verb: `takeFocus`, `writeClipboard`, `readClipboard`, `writeValue` and `writeSelection` are `focus`, `writeToClipboard`, `readFromClipboard`, `replaceValue` and `select`, and `writeMuted(muted)` and `writeIndeterminate(indeterminate)` are `mute()` and `unmute()`, and `markIndeterminate()` and `clearIndeterminate()`.
- A watch of `focused`, `focusWithin`, `activeElement` or a selector testing focus follows the focus moving inside an open shadow root, and the focused element removed, in every engine.
- A scroll of a reversed flex container goes into its content from an offset of 0, and `scroll` holds an offset within its range during an elastic overscroll.
- A query runs directly, in one call, as a query object runs it: `domql.evaluate`, `evaluateAsync`, `watch`, `executeAsync` and `run` take the request, its bindings and their options, the query's `types` among them, and `domql.subscribe` its handler after the bindings.
- A query declares its bindings' types, `domql.query(text, bindings, { types })`, so data binds as a module's structured type, a map as a dictionary and a set as a list; `DomqlQueryOptions` types the options.
- A class or a property an owned write keeps survives a framework rendering the element twice in quick succession, where the holder yielded to the second render and dropped it.
- A query's text keeps the resolutions of its 16 bindings used most recently, where each string an update bound for the first time kept one more, about 4 KB, for as long as the text was in use.
- An owned write that keeps its value keeps its one observer through its updates, about 4 µs an update less in Chromium.
- A transient measurement drains only the mutation observers that could record its class's change, rather than every one its window runs: beside a watch of 10,000 rows, an observer a row, a measurement takes about 50 µs in Chromium rather than 2 ms, and allocates 0.6 KB rather than 1.4 MB.
- An occurrence no subscription hears, and one a throttle drops, rejects with an error made once rather than one each time: a pointer move no subscription hears takes about 0.2 µs in Chromium rather than 14, and one a throttled subscription hears about 3 µs rather than 16.
- An update of a continuous execution finds where its call stands only where a failure, or an instance it starts, names it: an owned write's update binding a number takes about 1 µs and 220 bytes less in Chromium.
- An occurrence one subscription hears answers that subscription's acknowledgment rather than joining a list of one, about 0.5 µs and 450 bytes an occurrence less in Chromium.
