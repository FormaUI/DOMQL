# Contributing to DOMQL

Thanks for helping improve DOMQL. Bug reports, documentation fixes and code contributions are welcome.

For a small fix, you can open a pull request into `dev` directly. For a larger change, open an issue first so we can agree on the approach before you spend time implementing it. Until 1.0, DOMQL takes fixes rather than features, as [what 1.0 requires](#what-1-0-requires) sets out. Report vulnerabilities privately using [SECURITY.md](SECURITY.md).

## Set up

DOMQL is a JavaScript library. A small .NET project builds its NuGet package.

You'll need:

- Node.js and npm.
- PowerShell to run the build scripts.
- The .NET SDK `nuget/global.json` pins, or a later patch of its feature band.

DOMQL is written in [Nexo](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/spec/README.md), which it installs from npm, `@formaui-net/nexo`, at the release `package.json` declares and its lock installs. Its link test reads Nexo's documents at that release's tag from a checkout of [FormaUI/Nexo](https://github.com/FormaUI/Nexo) beside this one, so clone it beside this repository under the name the build looks for:

```sh
git clone https://github.com/FormaUI/Nexo.git formaui-net.Nexo
```

The link test also reads the commit the workflows pin Dev-Workflows' actions to from a checkout of [Dev-Workflows](https://github.com/AlonSoft-net/Dev-Workflows) at the release DOMQL follows, `<tag>` as `CLAUDE.md` names it, and the documentation standard's check runs from that checkout: the one `DEV_WORKFLOWS_SOURCE` names, or the one its tooling installs, `~/.dev-workflows/<tag>`, which this makes:

```sh
git clone --branch <tag> https://github.com/AlonSoft-net/Dev-Workflows.git ~/.dev-workflows/<tag>
```

After cloning the repositories, run the build, which installs the dependencies, Nexo's package among them, and runs the unit tests:

```sh
pwsh ./build.ps1
```

To work on Nexo and DOMQL together, set `NEXO_SOURCE` to a Nexo checkout, and the build links its working tree in the package's place; unset it to build against the release again. To move to another release, run `npm install @formaui-net/nexo@^<version>`, which declares it as the lowest version DOMQL works with, then `npm run manifest`, which makes the manifest of DOMQL's own module on that release, and move every link into Nexo to its tag in the same commit.

Run the full build from the repository root:

```powershell
./build.ps1
```

## Find your way around

| Location | Contents |
| --- | --- |
| `src/dom/` | DOM evaluation, observations, watches, events, executions and the dispatch table of host calls |
| `src/connections/` | A connection, which carries DOMQL's operations across a boundary as messages |
| `src/snapshots/` | Snapshot comparison and updates |
| `tests/` | Tests arranged to match the source folders |
| `scripts/` | Bundling scripts, and the one that writes the manifest of DOMQL's own module, `npm run manifest` |
| `nuget/` | Package project and library guide |
| `spec/` | The specification, split by subject, with its index |
| `docs/` | The roadmap and the catalog, and the accepted design in `docs/accepted/` |
| `VERSION-HISTORY.md` | Each DOMQL version and what it changed |
| `CHANGELOG.md` | Each release of the packages and what it changed |
| `DECISIONS.md` | Each decision a later session must keep |
| `REQUESTS.md` | The requests DOMQL files with another project or answers for one |
| `.sandbox/` | Your own work that stays out of the repository, which Git ignores: experiments, notes, scratch and temporary files, and benchmark baselines |

The [Nexo specification](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/spec/README.md) defines the language and its runtime, and the [DOMQL specification](spec/README.md) the DOM vocabulary, how queries are carried out, and the public API. The [Nexo design](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/nexo-design.md) and the [DOMQL design](docs/accepted/domql-design.md) set out how each is built. If a change affects either contract, update the relevant document before implementing it. The [catalog](docs/catalog.md) lists what is implemented, and the [roadmap](docs/roadmap.md) what is being built and what remains.

## Develop a change

Keep each change focused, and follow the surrounding code's conventions. Use `.editorconfig` for formatting and style.

A change lands on `dev`, from a branch of its own, `feature/<name>` or `fix/<name>`, as [landing work](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/branches.md#landing-work) sets out; `main` holds the latest release, and only the release command moves it.

These rules hold for every change:

- **A break says how to migrate.** A version that breaks what the one before it allowed says how to migrate, beside the break, in its entry in the [version history](VERSION-HISTORY.md).
- **A change a caller can notice is listed** in the [changelog](CHANGELOG.md), by its rules.
- **A specification version collects the changes between two releases.** A change to DOMQL's contract joins the [version history](VERSION-HISTORY.md)'s newest entry while it reads *Unreleased*, and opens the next version's entry once it is released, as [D79](DECISIONS.md#d79) records.
- **Documents move with their change.** The READMEs, the library guide, the specification, the type declarations, the version history, the changelog, the [catalog](docs/catalog.md) and the [roadmap](docs/roadmap.md) change in the commit that changes what they describe.
- **Every change passes the gate,** browser tests included, and every link a document gives reaches its document and anchor, as [D78](DECISIONS.md#d78) records.

Add or update tests for every source module you change. Test through the public API where possible, and place tests beside the corresponding source responsibility under `tests/`.

Choose the test environment that can verify the behavior:

| What you are testing | Where it belongs |
| --- | --- |
| Structure, attributes and other behavior that needs no layout | The simulated-DOM unit tests |
| Layout, geometry or browser-managed state | A `*.browser.js` file, run in headless Chromium |
| What browser engines decide differently, as where a focus event inside a shadow root reaches or where a box's scroll origin lies | A `*.browser.js` file named in `tests/vitest.engines.config.js` too, run in Chromium, Firefox and WebKit |
| What a viewport's scrollbars change, as `Domql.window.size` following a scrollbar that appears or goes | A `*.scrollbars.js` file, run in headless Chromium launched with its scrollbars shown, by `tests/vitest.scrollbars.config.js` |
| The language as DOMQL's queries use it, through DOMQL's entry point | DOMQL's integration tests, in `tests/language/` |
| Files read or compiled by tests | An underscore folder, such as `tests/_examples/` or `tests/_types/` |

The simulated DOM does not calculate layout. Run browser tests from the repository root with:

```powershell
./build.ps1 -Browser
```

You can also run `npm run test:browser` from `tests/`, and `npm run test:engines` for the tests run in each engine.

Three details to keep in mind:

- **Module registration persists.** A test that registers a module needs its own `domql` instance. Call `vi.resetModules()` and import it afresh so tests remain independent of execution order.
- **DOMQL's own module has a manifest.** After a change to its declarations, run `npm run manifest` from the repository root, which writes `src/dom/ModuleManifest.mjs` again; a test fails until it does.
- **README examples are tested.** When you change an example in the package guide, update its fixture in `tests/_examples/` and the answer `tests/PackageReadme.test.js` expects. The repository README's examples run as they are written.

For performance changes, run `npm run bench` from `tests/` for simulated-DOM benchmarks and `npm run scale` for Chromium workloads: a watch of 1,000 to 100,000 rows, a drag through owned writes, an edit in a large editor, a behavior's deliveries and owners, and transient measurements beside many observers. Name a file to run one workload, as `npm run scale -- dom/OwnedWrites.scale.js`; each reports the machine's load as it ran, its own included, so compare runs made at a low load alone. Compare against a baseline kept in `.sandbox/`, keep gains that repeat beyond measurement noise, and record a conclusion that decides something in the [design](docs/accepted/domql-design.md), beside the decision it settles. Report the memory a change retains apart from what it allocates: a bound can slow a case's allocation and still end growth that outlived disposal, as [D84](DECISIONS.md#d84) did. Benchmarks are separate from the build gate.

<a id="what-1-0-requires"></a>

## What 1.0 requires

1.0 promises no break until 2.0. DOMQL reaches it once each requirement below holds, and the [roadmap](docs/roadmap.md) gives where each stands.

| Requirement | Why |
| --- | --- |
| **Nexo's 1.0.** DOMQL runs on Nexo's 1.0, from its published packages. | DOMQL's contract holds the language its queries are written in, so it promises no more than Nexo does. |
| **Contracts settled.** No decision is open, and each [deferred](docs/roadmap.md#deferred) item and [decision not taken](docs/accepted/domql-design.md#decisions-not-taken) is shown to land without a break. | What may still change after 1.0 must be able to change compatibly. |
| **The C# half decided.** It is designed, or decided to follow 1.0 as an addition. | A .NET application may need it to drive DOMQL. |
| **Published.** DOMQL's packages are on npm and NuGet, tested as consumers install them. | A caller pins a release it can install. |
| **Used for real.** Forma's own scripts run as DOMQL queries, watches, subscriptions and executions on a published release. | The [planned capabilities](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-capabilities) came from reading those scripts, and only running them settles the contract. |
| **A release candidate that breaks nothing.** `1.0.0-rc.1` is released once the rest hold, and Forma takes it with no change but its version. `1.0.0` is its contract, unchanged. | It is the last check that nothing still needs to break. |

**Until 1.0, DOMQL takes no new feature:** no new vocabulary, event, execution, API or behaviour a query or a caller can use. A change before 1.0 does one of these:

- fixes a fault, demonstrated, whether or not Forma has met it, or a contract that contradicts itself or says too little to rely on;
- makes a diagnostic say more;
- makes DOMQL faster or leaner, or fixes a cost that grows with what a page holds, measured as [the design](docs/accepted/domql-design.md) records each measurement that decides something;
- documents what is there;
- meets a requirement above.

A feature Forma's scripts need, as replacing them shows, is the one exception, and a decision records it. Until the first release candidate, a fault, an ambiguous contract or a measured cost may reopen a decision even where Forma hasn't met it, so Forma is the integration 1.0 waits for, never the only reason to change, as [D100](DECISIONS.md#d100) records.

<a id="versions-and-releases"></a>

## Versions and releases

DOMQL follows [Dev-Workflows `v1.0.0-rc.6`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/README.md), the rules it versions, branches, commits, verifies, releases and packages its work by, and keeps its records by. DOMQL states here what those rules leave to a project.

**The public contract,** which the [stages](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/versions.md#stages)' promises cover:

- the [specification](spec/README.md): the DOM's vocabulary, the module that declares it, and DOMQL as the host that carries queries out, one document per subject;
- the runtime's API, as the specification's [API](spec/api.md) states it and `src/domql.d.ts` declares it.

The language a query is written in is Nexo's, and its contract is Nexo's.

**The versions,** each declared once, in `src/Versions.mjs`:

| Version | Declared as | What carries it | Its history |
| --- | --- | --- | --- |
| The package version | `runtime` | The packages, the bundle, the release's tag and `domql.info.versions.runtime` | The [changelog](CHANGELOG.md) |
| The specification version | `specification` | DOMQL's contract, the [specification](spec/README.md) | The [version history](VERSION-HISTORY.md) |
| The language version | `language`, read from the Nexo runtime DOMQL runs on | Nothing of DOMQL's: it names the Nexo language DOMQL runs on, the release `package.json` declares | Nexo's |

The gate holds both packages, both READMEs, the changelog and `domql.info.versions` to the versions the sources declare. The sources declare the version due at the next release, so nothing advances before a release is cut, as [D75](DECISIONS.md#d75) and [D79](DECISIONS.md#d79) record, and the READMEs the packages ship link into DOMQL at that release's tag.

**The gates.** The fast gate, `./build.ps1 -Browser`, runs the tests, the [documentation standard](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/records.md#the-documentation-standard)'s check, the tests in a real browser, the bundle, the package project's build with no warnings and the format check. The full gate, `./build.ps1 -Browser -Full`, runs it, then packs the npm package, the NuGet package and its symbols into `artifacts/`, checks each holds exactly the files its list in `scripts/packages/` names, and installs each outside the repository from a local feed: the npm package into a Node project, with Nexo's package from npm, which resolves a query and type-checks against its declarations, and the NuGet package into a web application whose published `domql.js` resolves a query. A gate that passes ends by writing each step's time, which CI adds to the job's summary.

**The affected set** of a change is worked out from the paths it changes, as the parts of the nightly run and of a push of `candidate` are in `ci.yml`, and it runs before the change is pushed:

- **The documents alone,** Markdown files other than the READMEs the packages carry, and the workflows, reach the documents' checks, `npm run test:documents` from `tests/` and `scripts/Test-DocumentStandard.ps1`: every link a document gives, its examples, the versions it names, and the documentation standard.
- **Every other file a check reads** reaches the fast gate: the sources, the tests, the scripts, the package project, `build.ps1`, `package.json` and its lock, `.editorconfig` and `.gitattributes`.
- **What every check rests on, and what the packages hold,** reach the full gate: `build.ps1`, `package.json` and its lock, the package project, `scripts/bundle.mjs`, `scripts/packages/` and `scripts/Test-Packages.ps1`, which verify the packages, and the files the packages carry beside the code: `README.md`, `nuget/README.md`, `LICENSE` and `NOTICE`.

**The platforms.** DOMQL is developed on Windows and checked on Linux, ubuntu-24.04, in CI, each with Node 24, the .NET SDK `nuget/global.json` pins, and the browsers Playwright installs: Chromium for the browser tests, and Chromium, Firefox and WebKit for the tests of what engines decide differently. Windows' tier is the gate on the development machine, and Linux's is CI's; a [Linux tier on the development machine](docs/roadmap.md#12-a-linux-tier-on-the-development-machine) is planned.

**What its runs take,** each gate's disk and memory, is planned, as [the runs' budgets](docs/roadmap.md#13-the-runs-budgets) sets out.

**The workflows:**

| Workflow | Runs on | What it does |
| --- | --- | --- |
| `ci.yml` | [The occasions CI runs on](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/verification.md#when-ci-runs-each-gate): a push of an integration branch, `integration/<name>`; a push of `candidate` or of a long-term line's branch, `release/X.Y`; the nightly schedule, which checks `dev` where it moved since the gate last passed on it; and a run dispatched by hand, which states its reason. An outside contributor's pull request runs it too, and a push to `dev` or to a fix or feature branch runs nothing, its gate having run before the push | The full gate, through `checks.yml`, on the commit the run checks; an outside contributor's pull request runs the fast gate. A push of `candidate` works out the parts its change reaches since the newest commit it holds that the workflow passed on, and runs the library's whatever it reaches, since the release publishes its packages, so it runs every check. The run of a push to `candidate` or to a long-term line's branch keeps the packages it verified as its `packages` artifact, and its record of the commit, the version and each package's digest as its `gate-record` artifact, through Dev-Workflows' `gate-record`. The nightly run checks `dev` with `dev`'s own `checks.yml`, and only the parts `dev`'s change reaches, which Dev-Workflows' `reach` works out from the commit its last passing run checked, the documents' checks alone where the change reaches the documents alone. It checks each commit once: it skips a commit an earlier nightly run failed on, and checks one again only where that run was cancelled or failed in the infrastructure. Its last job, `Gate`, gives the run's one status. `Plan` and `Gate` end at 10 minutes, and `checks.yml`'s jobs at their own limits. A newer run of the same event on a ref cancels the one in progress, and a run of another event never does |
| `checks.yml` | A call from `ci.yml`, given the commit and the parts that run | The full gate's parts, each a job of its own: `Documents`, the documents' checks alone, which ends at 10 minutes, and `Library`, the gate with the browser tests, which packs and verifies the packages and ends at 40 minutes, about twice its longest passing run, as [each job stops at a time limit](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/verification.md#each-job-stops-at-a-time-limit) sets out |
| `release.yml` | A `v*` tag's push, in the `release` environment, which only `v*` tags and `main` deploy to. Its fill runs from a dispatch on `main`, once a release brings this workflow to `main` | Dev-Workflows' [release workflow](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/README.md#the-release-workflow), which the install command renders from `dev-workflows.json`'s `release`, and which the release check holds to the template. The [release check](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/releases.md#the-release-check), then the full gate's packages attached to the tag's GitHub release with their digests, and published to nuget.org, with the symbols, and to npm, under the dist-tag of the version's stage, through trusted publishing. The fill publishes a released version to a destination that `publishing` adds after that release. Each job ends at 120 minutes, and a run waits for the one in progress and never cancels it |

`dev` and `main` require `ci.yml`'s `Gate`, and only the admins update `main`, as the rulesets Dev-Workflows defines hold them; a push to `dev` meets the requirement through the admins' bypass, its gate having run before it, and the release command moves `main`.

**CI's reports.** `dev-workflows.json`, at the repository's root, turns on Dev-Workflows' [CI watcher](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/README.md#the-ci-watcher) for `ci.yml`'s nightly run, and its [SDK taker](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/README.md#the-sdk-taker), both in Dev-Workflows' automation, as [D133](DECISIONS.md#d133) and [D134](DECISIONS.md#d134) record. The watcher reports each failed run once, naming its failed jobs, and a nightly run that's overdue, in an issue labeled `ci-watch`.

**The .NET SDK's patches** reach `dev` through the SDK taker, as [D127](DECISIONS.md#d127) and [D132](DECISIONS.md#d132) record. The taker reads the pin from `nuget/global.json`, where DOMQL keeps it, since Dev-Workflows' `1.0.0-preview.15` answered [R1](REQUESTS.md#r1). Its App is installed on DOMQL's repository, and the rulesets hold with that App as a bypass on the organization's Pull requests ruleset, as [D130](DECISIONS.md#d130) records. DOMQL keeps no lock file an SDK patch moves.

**The packages:**

| Package | What it holds | Its targets | Its feed | Depends on |
| --- | --- | --- | --- | --- |
| npm, `@formaui-net/domql` | The ES module sources and their declarations, `src/domql.d.ts`, with the README, license and notice, as `scripts/packages/npm.files` lists them | ES2022 JavaScript: browsers, as modules a bundler or an import map resolves | npm, under the dist-tag of its stage, `beta`, `preview` or `rc`, and `latest` for a stable release; an alpha is released by its tag alone, with no package | `@formaui-net/nexo`, from the release `package.json` declares |
| NuGet, `formaui-net.DOMQL` | The bundle, `domql.js`, with Nexo inside it, and its declarations, served at `_content/domql/`, with the README, license and notice, as `scripts/packages/nuget.files` lists them, and its symbols beside it, as `scripts/packages/nuget-symbols.files` lists them | `net11.0` applications | nuget.org | Nothing: it carries the Nexo release `package.json` declares inside its bundle |

A package of DOMQL's that depends on Nexo's names the lowest Nexo version DOMQL works with, as `package.json` does. The NuGet package [comes to depend on Nexo's](docs/roadmap.md#8-the-nuget-package-depends-on-nexos) in place of carrying it.

nuget.org's trusted publishing policy and npm's trusted publisher name `FormaUI/DOMQL`, `release.yml` and the `release` environment, and npm's allows `npm publish`. A deprecated placeholder, `@formaui-net/domql@0.0.0`, holds npm's `latest` dist-tag until 1.0, as Nexo's does, since npm takes a trusted publisher only for a package it holds.

**The records,** each committed here and held to the [documentation standard](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/records.md#the-documentation-standard):

| Record | Where DOMQL keeps it |
| --- | --- |
| Each release | The [changelog](CHANGELOG.md), by its own rules |
| Each specification version | The [version history](VERSION-HISTORY.md), by its own rules |
| Each decision a later session must keep, with who took it, why and what was turned down | The [decisions](DECISIONS.md) |
| Where it stands and what comes next: the work done and open, the decisions open, the gaps between the design and the code, and what is deferred | The [roadmap](docs/roadmap.md) |
| What is implemented, and the contract that states each feature | The [catalog](docs/catalog.md) |
| Its requests, filed with another project or answered for one | The [requests](REQUESTS.md) |

<a id="cut-a-release"></a>

## Cut a release

A release is the candidate DOMQL's known consumers tested, moved to `main` and tagged there, as [Dev-Workflows' releases](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/releases.md#releasing-a-candidate) set out. Publishing its packages is the step after it. A release starts on the maintainer's word. Dev-Workflows' commands run from the checkout of the release DOMQL follows, in a clone of DOMQL on `dev`, while work goes on landing on `dev`:

1. **Set the release on `dev`.** Check that `src/Versions.mjs` declares the release's version and `package.json` the Nexo release it builds against, and date the version history's newest entry where it reads *Unreleased*.
2. **Select the candidate.** The [candidate command](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/README.md#the-candidate-command) dates the changelog's newest entry by the day of the release, in a commit on `dev`, and moves `candidate` to `dev`'s tip, where `ci.yml` runs the full gate and records it. Run again, it says whether the gate has passed.

   ```powershell
   pwsh -NoProfile -File ~/.dev-workflows/v1.0.0-rc.6/commands/New-Candidate.ps1 -Repository FormaUI/DOMQL -Version <version> -Path .
   ```

3. **Test it.** Each known consumer tests the candidate's commit, as [pre-testing a candidate](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/requests.md#pre-testing-a-candidate) sets out. A fix lands on `dev`, and the candidate command, run again with `-Replace` and `dev`'s tip, makes that tip the candidate, which runs its own gate and its own round of tests.
4. **Release it.** The [release command](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/README.md#the-release-command), given the tested commit, holds the release to the gate's record and the release's other checks, signs the release's annotated tag, `v<version>`, and pushes it with `main` moved to that commit, in one atomic push. A pushed tag is never moved or deleted.

   ```powershell
   pwsh -NoProfile -File ~/.dev-workflows/v1.0.0-rc.6/commands/New-Release.ps1 -Repository FormaUI/DOMQL -Version <version> -Commit <the tested commit> -Path .
   ```

5. **Publish it.** The tag's push runs `release.yml`, which publishes both packages. A run that fails runs again for the same tag, and publishes what each feed lacks.

Until 1.0, DOMQL releases a preview when a change is ready, and publishes no daily build, which [D124](DECISIONS.md#d124) declined. From 1.0, it takes up the monthly release and, once a year, a long-term release on a branch of its own, `release/X.Y`, as Dev-Workflows' [kinds of release](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/versions.md#kinds-of-release) set out. A push to such a branch runs the full gate and keeps the packages, as `candidate`'s does.

After a release, the next change a caller can notice opens the changelog's next entry, and the next change to DOMQL's contract the version history's, as [advancing a version](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/versions.md#advancing-a-version) sets out.

## Before opening a pull request

Run `./build.ps1` from the repository root. This is the build gate: it runs tests and the documentation standard's check, bundles the library, builds the package without warnings and checks formatting. Include the browser tests when your change affects browser behavior. CI runs the gate with browser tests on Linux for a pull request from outside the repository.

In your pull request, explain the problem, the resulting behavior and how you verified the change. Mention any related issue and any checks you could not run.

## Commit messages

Write each commit as [Dev-Workflows' commits](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/commits.md) set out: one purpose, passing the gate on its own, its message a Conventional Commit, with no attribution trailer. Its scope names the area of DOMQL the change belongs to, as `fix(watches): …`, and is left out where the change spans DOMQL, as [D135](DECISIONS.md#d135) records.

## Report a bug

A useful bug report includes:

- The DOMQL version and browser or DOM environment.
- The query and bindings, with a minimal document that reproduces the problem.
- The result you expected and the result or error you received.
- Reproduction steps, including relevant DOM changes if the issue involves a watch.

Please remove private data from examples. For a possible vulnerability, use the private reporting channels in [SECURITY.md](SECURITY.md).
