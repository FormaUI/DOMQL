# Requests

[Roadmap](docs/roadmap.md) · [Changelog](CHANGELOG.md) · [Decisions](DECISIONS.md)

Each request DOMQL files with another project, or answers for one, under DOMQL's number, from `R1`: the other side's number for it, what it needs, and the release that answers it, as [Dev-Workflows' requests](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/requests.md) set out. Until a release answers it, a request DOMQL answers names under *Answered by* the release the owner plans to answer it in.

None is open.

| Request | Filed with | Their number | What it needs | Answered by |
| --- | --- | --- | --- | --- |
| <a id="r1"></a>`R1` | Dev-Workflows | 6 | The [SDK taker](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/README.md#the-sdk-taker) reads the SDK's pin from the `global.json` a project keeps it in, such as DOMQL's `nuget/global.json`. DOMQL keeps its pin there since a `global.json` at the root would reach its NuGet package as content, as [D107](DECISIONS.md#d107) records. | Dev-Workflows' `1.0.0-preview.15`, whose taker reads every `global.json` on `dev`, at any depth, as [D129](DECISIONS.md#d129) records |
