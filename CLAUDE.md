# Working on DOMQL

DOMQL is a query language and JavaScript library for the DOM: reading information from the document, keeping it current, responding to events and updating the page's content or state. Its queries are written in Nexo, and DOMQL defines the DOM as Nexo's domain. A query only reads; the document changes only through an execution, a host call a module supplies, which DOMQL carries out once or keeps running. Source ES modules live in `src/`; the build produces one minified bundle, distributed by the `formaui-net.DOMQL` NuGet package.

DOMQL follows [FormaUI Versioning `v1.0.0-preview.1`](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/README.md) for its [stages](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/docs/versions.md#stages), [branches](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/docs/branches.md), [commits](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/docs/commits.md), [releases](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/docs/releases.md) and [packages](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/docs/packages.md); [contributing](CONTRIBUTING.md#versions-and-releases) states what it leaves to DOMQL.

## Before making a change

Read the documents that govern the affected contract:

| Document | Authority |
| --- | --- |
| [Nexo specification](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.4/spec/README.md) | Nexo's two contracts, at the release DOMQL builds against: the language's, what a query means, and the runtime's, how DOMQL as its host binds, resolves, evaluates and registers modules |
| [DOMQL specification](spec/README.md) | DOMQL's module and DOMQL as host: queries, nodes and shadow trees, the built-in vocabulary, evaluation, watching, results, events, executions, and the public API, one document per subject |
| [Nexo design](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.4/docs/nexo-design.md) | How Nexo is built: its stages, modules, evaluation and tooling |
| [DOMQL design](docs/domql-design.md) | How DOMQL is built: its architecture, resolution, sessions, watching, comparing and patching, the C# half, and the decisions not taken |
| [Status](docs/features-status.md) | What is implemented, the migration to Nexo, the planned capabilities, open decisions and deferred work |
| [Decisions](docs/decisions.md) | Each decision taken without stopping to ask, with why and what was declined, for review |
| [Version history](VERSION-HISTORY.md) | Each DOMQL version, newest first, with the features it added, what it changed, what it breaks and how to migrate |
| [Changelog](CHANGELOG.md) | Each release of the packages, newest first, with the specification and language versions it implements and what changed in the implementation |
| [Library guide](nuget/README.md) | Using DOMQL by example; it ships in the package, so it links absolutely |
| `.editorconfig` | Code style; read it before writing C# |

Until 1.0, add no feature: [what 1.0 requires](docs/features-status.md#what-1-0-requires) says what a change may do. Update the specification before changing a contract, the vocabulary, the API or what an operation does, and the design before changing how DOMQL is built. Advance the specification version once per release: the first change to DOMQL's contract after a release opens the next version's entry in the [version history](VERSION-HISTORY.md), and the sources and the specification declare that version in the same commit; each later change before the next release joins that entry. An entry leads with examples of what changed, run at its version, and its list below them is the reference. A break needs guidance on migrating, as the [preview](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/docs/versions.md#stages) promises. Cut a release only as [contributing](CONTRIBUTING.md#cut-a-release) sets out. List a change a caller can notice in the [changelog](CHANGELOG.md), by its rules. Each subject has one home: state a rule where it belongs and link to it elsewhere; a rule of the language or its runtime is Nexo's. Record a gap between the design and the code in the status overview until it closes, and update a row's status as soon as its work lands.

Use these sources rather than inventing scope, status or style rules.

## Repository structure

| Path | Responsibility |
| --- | --- |
| `src/domql.js` | Entry point that composes the library's modules |
| `src/Versions.mjs` | The versions DOMQL reports: its runtime release, the specification it follows, and the language its Nexo runtime follows |
| `src/dom/` | Evaluation, watches, events, executions, observations, sessions and built-in implementations |
| `src/connections/` | A connection: DOMQL's operations carried across a boundary as messages, for a host whose code runs elsewhere |
| `src/snapshots/` | Computing, comparing, dispatching and applying snapshot updates using identity metadata; no DOM access |
| `tests/` | Tests mirroring the source folders; the .NET half's in `tests/dotnet/`, and the change sets' conformance corpus in `tests/_conformance/` |
| `scripts/` | Bundling scripts, the manifest of DOMQL's own module, and the package's file lists and verification |
| `spec/` | The specification, one document per subject, indexed by `spec/README.md` |
| `docs/` | The design, the status overview and the decisions |
| `VERSION-HISTORY.md` | Each DOMQL version and what it changed |
| `CHANGELOG.md` | Each release of the packages and what it changed |
| `nuget/` | The package project: the .NET half's C# sources, the module its connection opens in the browser, the bundle it distributes, and the library guide |
| `.sandbox/` | Work that stays out of the repository: experiments, spikes, notes, scratch and temporary files, and benchmark baselines; ignored by Git |

Add a folder when a new responsibility needs one. Keep dependencies in this direction:

- `dom/` may depend on Nexo and `snapshots/`.
- `snapshots/` may depend on Nexo.
- `connections/` may depend on Nexo, and reaches DOMQL through the instance its entry point gives it.

The language is Nexo, the package `@formaui-net/nexo`, which DOMQL imports by its name and installs from npm, at the release `package.json` declares as the lowest it works with and its lock installs, so a change reaches DOMQL only when that version moves to a release that holds it; with `NEXO_SOURCE` naming a checkout, `build.ps1` links that checkout's working tree in the package's place instead. A change to the language is made there, and a change DOMQL needs of it in both repositories together, with `NEXO_SOURCE` set, moving the version once Nexo releases it. Link Nexo's documents at the release's tag, as `https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.4/spec/README.md`, so they move with it; the link test reads them from a checkout of [FormaUI/Nexo](https://github.com/FormaUI/Nexo) beside this one, named `formaui-net.Nexo`.

Pass the window and document into DOM code; do not read globals there. Importing the language layer and resolving a query must work without a DOM.

## Implementation conventions

- Express one concept per module as a class. Supply collaborators through its constructor and use `#`-private implementation details. A family of pure helpers is a class with static members.
- Keep the entry point responsible for composition rather than re-exporting internal modules.
- Keep a module's registration separate from the instances it creates, as defined in the design.
- Use native modern browser APIs in `src/`, with no external runtime libraries or polyfills. Scripts are ES modules.
- Keep DOMQL independent of its consumers. Source code and documentation must not describe it as serving Forma, a component framework, Blazor or a consumer's watcher or engine. Mention FormaUI as publisher and Forma as a companion product only in package metadata and README introductions.
- Report failures at their origin as a `NexoError` with its code and a location: a condition of DOMQL's own takes a `DOMQL` code, catalogued in [errors](spec/errors.md). Never swallow a rejection.
- State each cache's validity and release conditions. Measure the work it saves.

### Names and types

Use names that explain their role in context. Short names are fine when their meaning is clear; rename only when the reader otherwise has to infer what they mean.

| Convention | Example or rule |
| --- | --- |
| Parameter names describe roles | `text`, `definition`, `bindings`; avoid naming by type alone |
| Keyed retrieval uses `getXxx(key)` | Applies whether or not the key may be absent |
| A value derived from a subject uses `xxxOf(subject)` | Judge by what the call means, not by storage details |
| Promise-returning operations end in `Async` | `evaluate` and `evaluateAsync`; no suffix on the synchronous form |
| Optional settings use `options` | Each setting has a default and the whole object may be omitted |
| Required inputs are separate parameters | For example, the handler passed to `subscribe` |
| Exported declaration names start with `Domql` | Nexo's own keep Nexo's names, as `NexoError` does. Declare a class only when the bundle exports that class; otherwise use an interface for returned objects |
| Product and API names are consistent | `DOMQL` in prose, `Domql` in type names, `domql` for the exported object |
| Capability modules use a consistent suffix | `{Capability}DomqlModule` |

### Bundle and declarations

`scripts/bundle.mjs` uses esbuild to generate `nuget/wwwroot/domql.js`. Keep this minified bundle as small as the sources allow; it is generated and ignored by Git. esbuild is a development dependency and is not shipped in the package.

Maintain `src/domql.d.ts` by hand. The bundler copies it beside the bundle. Keep the bundle test and the TypeScript caller test passing so the published JavaScript and declarations agree.

## Tests and verification

Add or update a test for every source module changed. Test through `domql` and the objects it returns, asserting exact definitions, error kinds and locations. Avoid clock-based waits for work the test controls.

Tests mirror `src/` under `tests/`. Layout, geometry and browser-managed state belong in `*.browser.js` files beside the other tests for that code; happy-dom does not calculate layout. Files tests read or compile belong in underscore folders: `tests/_examples/` for README fixtures and their shared document, and `tests/_types/` for the TypeScript caller.

| Command | Run from | Purpose |
| --- | --- | --- |
| `npm test` | `tests/` | Unit tests |
| `npm run test:browser` | `tests/` | Headless Chromium tests |
| `npm run test:engines` | `tests/` | The tests of what engines decide differently, in Chromium, Firefox and WebKit |
| `npm run bench` | `tests/` | Benchmarks, outside the gate |
| `npm run scale` | `tests/` | Chromium workloads timed outside the gate, one file at a time: a watch of 1,000 to 100,000 rows, a drag through owned writes, an edit in a large editor, a behavior's deliveries and owners, and transient measurements beside many observers |
| `dotnet test --solution Forma.DOMQL.slnx` | `nuget/` | The .NET half's tests |
| `./build.ps1` | Repository root | Tests, bundle, package build, the .NET half's tests and format check |
| `./build.ps1 -Browser` | Repository root | Gate including browser tests |
| `./build.ps1 -Browser -Full` | Repository root | The full gate: the gate including browser tests, then the NuGet package packed and verified as consumers install it |

Every compiler warning is a build failure. Keep `*.bench.js` and `*.scale.js` beside the corresponding tests, store baselines in `.sandbox/`, and record a measurement that decides something in the design, beside the decision it settles.

## Documentation and versions

The specification states the contract; the design explains how DOMQL is built to meet it. Avoid duplicating their contracts. Keep documentation examples valid and checked by the parser. The gate checks every link a document gives, to DOMQL's own documents and into Nexo at the pinned release; a link to another of Nexo's commits is one its test names as a record of the past. Comments and summaries state what a thing is, rather than narrating how or why it was implemented.

Use these version rules:

- Each version is a literal in `src/Versions.mjs`, its one source, declared and never computed; the numbers may coincide, and neither determines another.
- Runtime version: `Versions.runtime`, numbered by [FormaUI Versioning's stages](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/docs/versions.md#stages), `1.0.0-preview.N` from `1.0.0-preview.1`. It is the version due at the next release, and advances once a release is cut, when the next change a caller can notice opens the next entry of the [changelog](CHANGELOG.md). The package project reads it, the bundle carries it, and `domql.info.versions.runtime` reports it, from the sources as from any build. Packing rejects a bundle of another version.
- Specification version: `Versions.specification`, DOMQL's own, numbered by [the same stages](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/docs/versions.md#stages), `1.0.0-preview.N` from `1.0.0-preview.1`, advanced at most once per release, for the changes to DOMQL's contract made since the release before it, never following the runtime version. The specification and design titles name the version the specification describes; `domql.info.versions.specification` reports, and the status names, the version the implementation follows, which may trail the titles while the specification moves ahead.
- Language version: `Versions.language`, which `domql.info.versions.language` reports, is the language specification version the Nexo runtime DOMQL runs on follows, read from `nexo.info.versions.language`, never maintained here.
- Preserve the version-alignment test, which checks these relationships without requiring the versions to match, and holds the changelog's newest entry and both READMEs to the versions the sources declare.

## Review and Git

Keep changes focused on the requested work. Present each piece for review and iterate until the maintainer considers it complete.

Leave finished changes unstaged. Report what changed, the build gate's result and any checks you could not run. Propose a commit message for the maintainer to use.

Ask for permission before each state-changing Git command, once the work is ready to review. This includes `add`, `commit`, `push`, `reset`, `restore`, `stash` and path-scoped `checkout`.

## Commit messages

Write each commit as [FormaUI Versioning's commits](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/docs/commits.md) set out, its scope `domql`.
