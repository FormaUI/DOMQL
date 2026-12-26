# Roadmap

**Latest release** [`1.0.0-preview.5`](../CHANGELOG.md#v1-0-0-preview-5) · **On dev** [`1.0.0-preview.6`](../CHANGELOG.md#v1-0-0-preview-6), unreleased · [Changelog](../CHANGELOG.md) · [Decisions](../DECISIONS.md) · [Requests](../REQUESTS.md) · [Catalog](catalog.md) · [Features status, retired](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md)

DOMQL `1.0.0-preview.5`, on its specification `1.0.0-preview.3` and Nexo's language `1.0.0-preview.3`, is released on npm and nuget.org, and [DOMQL.NET](https://github.com/FormaUI/DOMQL.NET) hosts it for .NET applications. Of [what 1.0 requires](../CONTRIBUTING.md#what-1-0-requires), the contracts are settled, the C# half is decided and the packages are published, and [Forma's scripts on DOMQL](#9-formas-scripts-on-domql) and [DOMQL on Nexo's 1.0](#10-domql-on-nexos-10) come before [the first release candidate](#11-the-first-release-candidate).

## Progress

| # | Work | Release | Model time | Status |
| --- | --- | --- | --- | --- |
| 1 | [The first release: queries, watches, events, executions and behaviors on Nexo, and the NuGet package](../CHANGELOG.md#v1-0-0-preview-1) | `1.0.0-preview.1` | 84.7 h | ☑ Released |
| 2 | [The npm package, whose sources import Nexo's](../CHANGELOG.md#v1-0-0-preview-2) | `1.0.0-preview.2` | 0.6 h | ☑ Released |
| 3 | [A README that says why DOMQL exists](../CHANGELOG.md#v1-0-0-preview-3) | `1.0.0-preview.3` | 1.0 h | ☑ Released |
| 4 | [`layoutSize`, answered event sources, a connection, and modules and queries prepared ahead of time](../CHANGELOG.md#v1-0-0-preview-4) | `1.0.0-preview.4` | 1.7 h | ☑ Released |
| 5 | [A watch that waits for no acknowledgment](../CHANGELOG.md#v1-0-0-preview-5) | `1.0.0-preview.5` | 0.4 h | ☑ Released |
| **Released** | | | **88.4 h** | |
| 6 | Nexo `1.0.0-preview.5`, on which DOMQL's own module's manifest is made | `1.0.0-preview.6` | 0.3 h | ☑ On dev |
| 7 | Dev-Workflows, from `1.0.0-preview.8` to `1.0.0-rc.6`: its rules, CI, release workflow and automation, and the records to its documentation standard | `1.0.0-preview.6` | 8.7 h | ☑ On dev |
| 8 | The NuGet package depends on Nexo's | — | ~1–4 h | ☐ Later |
| 9 | Forma's scripts on DOMQL | Before `1.0.0-rc.1` | ~10–30 h | ☐ Later |
| 10 | DOMQL on Nexo's 1.0 | Before `1.0.0-rc.1` | ~0.3–3 h | ☐ Later · Blocked |
| 11 | The first release candidate | `1.0.0-rc.1` | ~0.5–2 h | ☐ Later · Blocked |
| 12 | A Linux tier on the development machine | — | ~1–3 h | ☐ Later |
| 13 | The runs' budgets | — | ~1–3 h | ☐ Later |
| 14 | Deadlines that guard a stall alone | — | ~1–2 h | ☐ Later |
| 15 | Dev-Workflows `1.0.0-rc.7` | — | ~1–3 h | ☐ Later · Blocked |

## Needs a decision

| Question | Recommendation | What it affects |
| --- | --- | --- |
| Who decided the entries before D136, whose status lines name no one, now that the record form names who decided each entry | The maintainer where the entry's kind says the owner approved or directed it, and a session otherwise, since the kind is where those entries mark the owner's word | [Dev-Workflows `1.0.0-rc.7`](#15-dev-workflows-100-rc7) |

## The work

### 8. The NuGet package depends on Nexo's

The NuGet package names Nexo's, `formaui-net.Nexo`, at the lowest version DOMQL works with, as the npm package does, and its bundle imports `../nexo/nexo.js` rather than carrying the language inside. The gate then checks that DOMQL's packages depend on Nexo's, and Nexo's on nothing of DOMQL's. It hasn't started, and it changes how a .NET application serves the language, as [D110](../DECISIONS.md#d110) records.

### 9. Forma's scripts on DOMQL

1.0 requires real use: Forma's own scripts run as DOMQL queries, watches, subscriptions and executions on a published release. The planned capabilities came from reading those scripts, and only running them settles the contract, as [what 1.0 requires](../CONTRIBUTING.md#what-1-0-requires) sets out and [D80](../DECISIONS.md#d80) records.

### 10. DOMQL on Nexo's 1.0

DOMQL's contract holds the language its queries are written in, so DOMQL runs on Nexo's 1.0, from its published packages, before its own. Nexo is in its preview, at `1.0.0-preview.5`, as [what Nexo's 1.0 requires](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/features-status.md#what-1-0-requires) sets out. It's blocked until Nexo releases 1.0, as [D80](../DECISIONS.md#d80) records.

### 11. The first release candidate

`1.0.0-rc.1` is released once the rest of [what 1.0 requires](../CONTRIBUTING.md#what-1-0-requires) holds, and Forma takes it with no change but its version. `1.0.0` is its contract, unchanged, and from it on nothing breaks before 2.0, as [D100](../DECISIONS.md#d100) records. It's blocked until [Forma's scripts](#9-formas-scripts-on-domql) and [Nexo's 1.0](#10-domql-on-nexos-10) are done.

### 12. A Linux tier on the development machine

A container image holds Node 24, PowerShell, the .NET SDK `nuget/global.json` pins and the browsers' system libraries, and a command runs `./build.ps1 -Browser` in it on the working tree. A failure only Linux shows is then found before CI, as [platforms](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/verification.md#platforms) sets out. It hasn't started; [D122](../DECISIONS.md#d122) planned it.

### 13. The runs' budgets

Each gate's disk and memory is measured on CI's runner and stated in [contributing](../CONTRIBUTING.md#versions-and-releases), and each run is checked against them, so a run that outgrows CI's runner fails on the development machine first, as [resources](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/verification.md#resources) sets out. It hasn't started; [D122](../DECISIONS.md#d122) planned it.

### 14. Deadlines that guard a stall alone

The unit tests' deadlines decide whether a test was fast enough, which [determinism](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/verification.md#determinism) counts as a bug: vitest's 5 s for a test and 10 s for a hook, and the 30 s the TypeScript caller's test sets. On a loaded machine the gate failed by them alone, in the files [the backlog](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#backlog) names, which pass alone. Each deadline is set well past the slowest run that finishes, proven by a stall planted and caught.

### 15. Dev-Workflows `1.0.0-rc.7`

DOMQL takes `1.0.0-rc.7` once it's released, on its own branch, so `Measure-WorkTime` measures it, as [R2](../REQUESTS.md#r2) records.

- **Link checks:** `tests/DocumentLinks.test.js` drops the link checks the tooling's take over, as [R3](../REQUESTS.md#r3) records. Nexo's checkout is given at the tag the lock installs.
- **Per-package versions:** both packages keep one version, carried in their files, superseding [D139](../DECISIONS.md#d139) in part. `EnsureBundle` checks the declared version, not `$(Version)`, and `build.ps1` gains a pack-only path, without Nexo's or Dev-Workflows' checkout, taking `PACKAGE_VERSION` and `PACKAGE_PROPERTIES`.
- **Record form:** `Convert-RecordForm` brings the five root records to the template form, in a commit before the take's.

## Outstanding work

| Gap | What closes it | Dependency |
| --- | --- | --- |
| A watch that follows an element's box through the `resize` observation, as `size` does, misses a resize made between its first evaluation and the browser's first report, since the native observer takes that report for its start. In Chromium, an element resized from 100 to 150 px after `watch.readyAsync()` kept a snapshot of 100 | The observation records the box's size as it starts, and takes the first report for a change where the size it carries differs | None |
| npm's trusted publisher allows `npm publish` alone, and a patch of an older long-term line needs `npm dist-tag` too, as [D139](../DECISIONS.md#d139) records | The trusted publisher allows `npm dist-tag` | Before DOMQL's first long-term line, `release/X.Y`, after 1.0 |
| `main`'s workflows are `1.0.0-preview.5`'s: its `ci.yml` has no schedule, since GitHub runs a schedule from the default branch's workflow alone, and its `release.yml` has no fill. A run dispatched on `dev` checks `dev` meanwhile | The next release, which brings `dev`'s workflows to `main` | The next release |

## Proposed

None.

## Deferred

Each item waits for its trigger before its design or its implementation resumes.

| Work | Why it waits | Reconsider when |
| --- | --- | --- |
| A list's change set by its longest increasing subsequence | It would send one operation to move the first item to the end, where today's diff sends one for every other item. Today's diff takes at most half a millisecond for 1,000 items in any order, though it can grow quadratically with a large reorder. It is decided by the total cost of generating, delivering and applying a change set, never by generating one alone. | A workload that measures delivering and applying change sets |
| Incremental evaluation | Re-evaluating only what changed saves nothing for the changes lists most often see: `matches`, `all`, `closest` and the ancestry `rect` follows observe a whole tree, and layout, insertion, removal, moving and scrolling invalidate every row. It saves much only for edits of a row's own attributes and class, and is sound only with each selector analysed for what it reads. | A workload that needs that saving |
| Editor tooling | It's Nexo's, through its syntax tree, in [its tooling](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/features-status.md#tooling), which waits for its design, as [D46](../DECISIONS.md#d46) records. | Nexo's tooling has its design |

Each lands without a break, which [1.0 requires](../CONTRIBUTING.md#what-1-0-requires):

- **A change set by the longest increasing subsequence** still takes the result it was computed against to the new one, moving an element that changes position, which is all a [change set](../spec/results.md) promises; only how many moves it holds changes.
- **Incremental evaluation** gives the result a full evaluation would, which is all a watch promises, since [what an evaluation gives](../spec/watches.md#watching-what-an-evaluation-gives) leaves how much of its query a watch evaluates again to DOMQL.
- **Editor tooling** is Nexo's, and adds nothing to DOMQL's contract.

Decisions considered and not taken, with what would reopen each and how each would land, are in [the design](accepted/domql-design.md#decisions-not-taken).

## Rejected proposals

- [A daily build of `dev`, published before its release](../DECISIONS.md#d124)
