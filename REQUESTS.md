# Requests

[Roadmap](docs/roadmap.md) · [Changelog](CHANGELOG.md) · [Decisions](DECISIONS.md)

Each request DOMQL files with another project, or answers for one, under DOMQL's number, from `R1`: the other side's number for it, what it needs, and the release that answers it, as [Dev-Workflows' requests](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/requests.md) set out. Until a release answers it, a request DOMQL answers names under *Answered by* the release the owner plans to answer it in.

Two are open, filed with Dev-Workflows for `1.0.0-rc.7`, their numbers to come.

| Request | Filed with | Their number | What it needs | Answered by |
| --- | --- | --- | --- | --- |
| <a id="r1"></a>`R1` | Dev-Workflows | 6 | The [SDK taker](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/README.md#the-sdk-taker) reads the SDK's pin from the `global.json` a project keeps it in, such as DOMQL's `nuget/global.json`. DOMQL keeps its pin there since a `global.json` at the root would reach its NuGet package as content, as [D107](DECISIONS.md#d107) records. | Dev-Workflows' `1.0.0-preview.15`, whose taker reads every `global.json` on `dev`, at any depth, as [D129](DECISIONS.md#d129) records |
| <a id="r2"></a>`R2` | Dev-Workflows | — | `Measure-WorkTime` gives the model time a piece of work took where it lands as one commit, as a take of a release does. It reads the work's commits alone, so DOMQL's rc.6 take, `ffba7c4`, measures 0.3 h, where it took hours of preparation, review and gating before its commit, and the [roadmap](docs/roadmap.md#progress)'s row understates it. Done once `Measure-WorkTime` over a take's one commit gives the time its work took, as [D141](DECISIONS.md#d141)'s take shows. | — |
| <a id="r3"></a>`R3` | Dev-Workflows | — | The tooling checks the links `Test-DocumentLink` leaves alone: a link into another repository, at the ref it names, read from a checkout of that repository, as DOMQL links Nexo at the release it builds against; and a link into Dev-Workflows, at the release DOMQL follows, with each action a workflow calls pinned to that release's tag's commit. DOMQL keeps a check of its own for them, `tests/DocumentLinks.test.js`, which checks its own links too, beside the tooling's, and this take's review found gaps in it that `Test-DocumentLink` already handles: a case-variant address, `tree` and `raw` links, and a link's query. Done once DOMQL's gate checks every link through the tooling, and that file holds no link check of its own, as [D141](DECISIONS.md#d141)'s gate runs it. | — |
