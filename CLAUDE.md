# Working on DOMQL

DOMQL is a query language and JavaScript library for the DOM: reading information from the document, keeping it current, responding to events and updating the page's content or state. Its queries are written in Nexo, and DOMQL defines the DOM as Nexo's domain. A query only reads; the document changes only through an execution, a host call a module supplies, which DOMQL carries out once or keeps running. Source ES modules live in `src/`; the build produces one minified bundle, distributed by the `formaui-net.DOMQL` NuGet package.

DOMQL follows [Dev-Workflows `v1.0.0-rc.6`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/README.md), whose documents at that tag are its rules: how it versions, branches, commits, verifies, releases and packages its work, and keeps its records. [Contributing](CONTRIBUTING.md#versions-and-releases) states what those rules leave to DOMQL, and this file what is particular to working on it.

@.claude/dev-workflows/rules.md

## Before making a change

Read the documents that govern the affected contract:

| Document | Authority |
| --- | --- |
| [Nexo specification](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/spec/README.md) | Nexo's two contracts, at the release DOMQL builds against: the language's, what a query means, and the runtime's, how DOMQL as its host binds, resolves, evaluates and registers modules |
| [DOMQL specification](spec/README.md) | DOMQL's module and DOMQL as host: queries, nodes and shadow trees, the built-in vocabulary, evaluation, watching, results, events, executions, and the public API, one document per subject |
| [Nexo design](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/nexo-design.md) | How Nexo is built: its stages, modules, evaluation and tooling |
| [DOMQL design](docs/accepted/domql-design.md) | How DOMQL is built: its architecture, resolution, sessions, watching, comparing and patching, the C# half, and the decisions not taken |
| [Roadmap](docs/roadmap.md) | Where DOMQL stands and what comes next: the work done and open, the decisions open, the gaps between the design and the code, and what is deferred |
| [Catalog](docs/catalog.md) | What is implemented: each feature, the contract that states it, and the version the implementation has followed it since |
| [Decisions](DECISIONS.md) | Each decision a later session must keep, the maintainer's or a session's own, with who took it, why and what was turned down |
| [Version history](VERSION-HISTORY.md) | Each DOMQL version, newest first, with the features it added, what it changed, what it breaks and how to migrate |
| [Changelog](CHANGELOG.md) | Each release of the packages, newest first, with the specification and language versions it implements and what changed in the implementation |
| [Requests](REQUESTS.md) | The requests DOMQL files with another project or answers for one |
| [Library guide](nuget/README.md) | Using DOMQL by example; it ships in the package, so it links absolutely, at the release it ships with |
| `.editorconfig` | Code style; read it before writing C# |

Until 1.0, add no feature: [what 1.0 requires](CONTRIBUTING.md#what-1-0-requires) says what a change may do. Update the specification before changing a contract, the vocabulary, the API or what an operation does, and the design before changing how DOMQL is built. The specification version's history is the [version history](VERSION-HISTORY.md): an entry leads with examples of what changed, run at its version, and its list below them is the reference. Cut a release only as [contributing](CONTRIBUTING.md#cut-a-release) sets out. Each subject has one home: state a rule where it belongs and link to it elsewhere; a rule of the language or its runtime is Nexo's.

## Repository structure

| Path | Responsibility |
| --- | --- |
| `src/domql.js` | Entry point that composes the library's modules |
| `src/Versions.mjs` | The versions DOMQL reports: its runtime release, the specification it follows, and the language its Nexo runtime follows |
| `src/dom/` | Evaluation, watches, events, executions, observations, sessions and built-in implementations |
| `src/connections/` | A connection: DOMQL's operations carried across a boundary as messages, for a host whose code runs elsewhere |
| `src/snapshots/` | Computing, comparing, dispatching and applying snapshot updates using identity metadata; no DOM access |
| `tests/` | Tests mirroring the source folders, and the change sets' conformance corpus in `tests/_conformance/`, which DOMQL.NET's tests read too |
| `scripts/` | Bundling scripts, the manifest of DOMQL's own module, and the package's file lists and verification |
| `spec/` | The specification, one document per subject, indexed by `spec/README.md` |
| `docs/` | The roadmap and the catalog, and the accepted design in `docs/accepted/` |
| `VERSION-HISTORY.md` | Each DOMQL version and what it changed |
| `CHANGELOG.md` | Each release of the packages and what it changed |
| `DECISIONS.md` | Each decision a later session must keep |
| `REQUESTS.md` | The requests DOMQL files with another project or answers for one |
| `nuget/` | The package project, which distributes the bundle, and the library guide |
| `.sandbox/` | Work that stays out of the repository: experiments, spikes, notes, scratch and temporary files, and benchmark baselines; ignored by Git |

Add a folder when a new responsibility needs one. Keep dependencies in this direction:

- `dom/` may depend on Nexo and `snapshots/`.
- `snapshots/` may depend on Nexo.
- `connections/` may depend on Nexo, and reaches DOMQL through the instance its entry point gives it.

The language is Nexo, the package `@formaui-net/nexo`, which DOMQL imports by its name and installs from npm, at the release `package.json` declares as the lowest it works with and its lock installs, so a change reaches DOMQL only when that version moves to a release that holds it; with `NEXO_SOURCE` naming a checkout, `build.ps1` links that checkout's working tree in the package's place instead. A change to the language is made there, and a change DOMQL needs of it in both repositories together, with `NEXO_SOURCE` set, moving the version once Nexo releases it. Link Nexo's documents at the release's tag, as `https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/spec/README.md`, so they move with it; the link test reads them from a checkout of [FormaUI/Nexo](https://github.com/FormaUI/Nexo) beside this one, named `formaui-net.Nexo`.

Pass the window and document into DOM code; do not read globals there. Importing the language layer and resolving a query must work without a DOM.

## Implementation conventions

- Express one concept per module as a class. Supply collaborators through its constructor and use `#`-private implementation details. A family of pure helpers is a class with static members.
- Keep the entry point responsible for composition rather than re-exporting internal modules.
- Keep a module's registration separate from the instances it creates, as defined in the design.
- Use native modern browser APIs in `src/`, with no external runtime libraries or polyfills. Scripts are ES modules.
- Keep DOMQL independent of its consumers. Source code and documentation must not describe it as serving Forma, a component framework, Blazor or a consumer's watcher or engine. Mention FormaUI as publisher and Forma as a companion product only in package metadata and README introductions.
- Report a failure as a `NexoError` with its code and a location: a condition of DOMQL's own takes a `DOMQL` code, catalogued in [errors](spec/errors.md).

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

Add or update a test for every source module changed. Test through `domql` and the objects it returns, asserting exact definitions, error kinds and locations.

Tests mirror `src/` under `tests/`. Layout, geometry and browser-managed state belong in `*.browser.js` files beside the other tests for that code; happy-dom does not calculate layout. Files tests read or compile belong in underscore folders: `tests/_examples/` for README fixtures and their shared document, and `tests/_types/` for the TypeScript caller.

| Command | Run from | Purpose |
| --- | --- | --- |
| `npm test` | `tests/` | Unit tests |
| `npm run test:documents` | `tests/` | The documents' checks, among the unit tests: every link a document gives, its examples, and the versions it names |
| `npm run test:browser` | `tests/` | Headless Chromium tests |
| `npm run test:engines` | `tests/` | The tests of what engines decide differently, in Chromium, Firefox and WebKit |
| `npm run bench` | `tests/` | Benchmarks, outside the gate |
| `npm run scale` | `tests/` | Chromium workloads timed outside the gate, one file at a time: a watch of 1,000 to 100,000 rows, a drag through owned writes, an edit in a large editor, a behavior's deliveries and owners, and transient measurements beside many observers |
| `./build.ps1` | Repository root | Tests, the documentation standard's check, bundle, package build and format check |
| `./build.ps1 -Browser` | Repository root | The fast gate: the gate including browser tests |
| `./build.ps1 -Browser -Full` | Repository root | The full gate: the fast gate, then the npm and NuGet packages packed and verified as consumers install them |

Every compiler warning is a build failure. A change's affected set is worked out from the paths it changes, as [contributing](CONTRIBUTING.md#versions-and-releases) sets out. Keep `*.bench.js` and `*.scale.js` beside the corresponding tests, store baselines in `.sandbox/`, and record a measurement that decides something in the design, beside the decision it settles.

## Documentation and versions

The specification states the contract; the design explains how DOMQL is built to meet it. Avoid duplicating their contracts. Keep documentation examples valid and checked by the parser. The gate checks every link a document gives, to DOMQL's own documents and into Nexo at the pinned release. A link to another of Nexo's commits, or to one of DOMQL's own, is one its test names as a record of the past. The READMEs the packages ship link into DOMQL absolutely, at the tag of the release the sources declare, which the test reads from the working tree until that tag is cut. The gate also holds the documents to Dev-Workflows' [documentation standard](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/records.md#the-documentation-standard), through `scripts/Test-DocumentStandard.ps1`. It holds every link into Dev-Workflows outside the decisions and the changelog to the release DOMQL follows, and every action a workflow calls from it to the commit that release's tag names. A link in a decision or a changelog entry moves with each take where its sentence states what holds now, and keeps its release where it tells what happened or belongs to a superseded decision, which the take's review holds, as [taking a release](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/requests.md#taking-a-release) sets out; a link into FormaUI Versioning, which Dev-Workflows was, is a record of the past.

Use these version rules:

- Each version is a literal in `src/Versions.mjs`, its one source, declared and never computed; the numbers may coincide, and neither determines another.
- Runtime version: `Versions.runtime`, the package version, `1.0.0-preview.N` from `1.0.0-preview.1`. The package project reads it, the bundle carries it, and `domql.info.versions.runtime` reports it, from the sources as from any build. Packing rejects a bundle of another version.
- Specification version: `Versions.specification`, the version of DOMQL's contract, `1.0.0-preview.N` from `1.0.0-preview.1`, which advances apart from the runtime version. The specification and design titles name the version the specification describes; `domql.info.versions.specification` reports, and the catalog names, the version the implementation follows, which may trail the titles while the specification moves ahead.
- Language version: `Versions.language`, which `domql.info.versions.language` reports, is the language specification version the Nexo runtime DOMQL runs on follows, read from `nexo.info.versions.language`, never maintained here.
- Preserve the version-alignment test, which checks these relationships without requiring the versions to match, and holds the changelog's newest entry and both READMEs to the versions the sources declare.

## Commit messages

Write each commit as [contributing](CONTRIBUTING.md#commit-messages) sets out.
