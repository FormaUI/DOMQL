# Decisions

[Roadmap](docs/roadmap.md) · [Rejected proposals](docs/roadmap.md#rejected-proposals) · [Index](#index)

Every decision a later session must keep, the maintainer's or a session's own, kept here so it can be reviewed.

- An entry says what was decided, who decided it and when, why, what was turned down, and the maintainer's review once there is one, as [Dev-Workflows' records](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/records.md#what-outlives-a-session) set out. The entries before [D136](#d136) keep the form they were written in.
- A decision that changes keeps its entry, whose line ends with the entry that replaces it, or each entry that replaces a part. The replacement carries **Supersedes:** and links back. An entry before D136 may also name the change in its date line, or under **Since:** or **Replaced**.
- A rule a decision settles is stated in the [specification](spec/README.md) or the [design](docs/accepted/domql-design.md) too.
- Ideas considered and not adopted, with the measurements that decided them, are the design's [decisions not taken](docs/accepted/domql-design.md#decisions-not-taken).
- Questions not yet decided are in the roadmap's [Needs a decision](docs/roadmap.md#needs-a-decision).
- The [index](#index) gives the areas, and each area's entries in force, whole or in part, are listed, newest first, at the record's end.

Each entry is of one kind:

| Kind | Meaning |
| --- | --- |
| Contract | A rule of DOMQL's contract, which the specification states |
| Design | How DOMQL is built, which the design states |
| Implementation | How the implementation meets the contract, chosen and measured |
| Record | A correction of what an earlier entry recorded |
| Process | How DOMQL's records, versions and repositories are kept |

The line under an entry's heading gives its date, and who took the decision where the record shows it, with the maintainer's review beside it once there is one. It ends with the entry's force after ` · `: *In force*, *Superseded by* the entry that replaced it, or *Superseded in part by* each entry that replaced a part, naming the part, as in `*December 25, 2026, by the maintainer · In force*`.

## Index

| Area | What it decides |
| --- | --- |
| [The DOM's vocabulary](#the-doms-vocabulary) | The members, states and observations DOMQL declares for the DOM |
| [Events](#events) | The events `on` listens to, and what each carries |
| [Executions](#executions) | The changes DOMQL carries out on the page, and the values it owns |
| [Extension modules and behaviors](#extension-modules-and-behaviors) | What a module's code receives, and how a behavior reports, takes commands and keeps state |
| [Queries, watches and delivery](#queries-watches-and-delivery) | How a query is made, evaluated and watched, and how its results and events reach their handlers |
| [Connections and .NET](#connections-and-net) | Carrying DOMQL across a boundary, and its host for .NET applications |
| [The language DOMQL runs on](#the-language-domql-runs-on) | The Nexo release DOMQL builds against, and what it reads of Nexo |
| [Implementation](#implementation) | How the implementation meets the contract, chosen and measured |
| [Process](#process) | How versions, records, releases and CI are kept |

<a id="d1"></a>

## D1 — Platform changes are built in, policies are modules'

*November 1, 2026, approved by the maintainer on December 26, 2026 · In force*

- **Kind:** Contract.
- **Decision:** A change to the page is one of DOMQL's built-in executions where it is one platform call with a platform result: focusing, scrolling, showing a popover or a dialog, capturing a pointer, writing the clipboard. A change that carries a policy is a module's: stepping to a stop, placing a surface, a gesture, roving focus.
- **Why:**
  - Every application needs the generic half, and writes it the same way.
  - A policy differs between applications, and DOMQL stays independent of any of them.
- **Declined:**
  - Leaving every execution to modules, which would have each application declare `focus()` again.
  - Building policies in, which would make DOMQL one application's library.

<a id="d2"></a>

## D2 — `on` stays passive

*November 1, 2026, approved by the maintainer on December 26, 2026 · In force*

- **Kind:** Contract.
- **Decision:** A subscription never cancels its event. Cancelling an event, consuming a key, claiming a click and capturing a pointer stay synchronous, inside a module's own listeners. `on` listens in the capture phase too, for observing alone ([E1](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-events)).
- **Why:**
  - A subscription projects its event and delivers it to a caller, who may be across an interop boundary. Cancelling must be decided before the native dispatch ends, before any caller sees the event.
  - An input owner that decides who acts on an event needs every cancellation to go through it, which a cancelling `on` would bypass.
- **Declined:** An `on` option that cancels where a predicate holds: the predicate would run inside the dispatch, which is a module's listener by another name.

<a id="d3"></a>

## D3 — A behavior's occurrences are its module's event sources

*November 1, 2026, approved by the maintainer on December 26, 2026 · In force*

- **Kind:** Contract.
- **Decision:** A behavior reports what happens as an event source its module declares, bound to the running continuous execution of the same owner on the same receiver ([C1](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)). A subscription to it outlives the execution's replacement and release, and delivers in the order the behavior reports, never coalesced.
- **Why:**
  - Every behavior that reports needs one shape: drops, moves, placements, selections, editor changes.
  - Subscribing apart from running lets a caller replace a behavior's options without losing occurrences, and start listening before the behavior starts.
- **Declined:**
  - A continuous execution's handle raising events of its own, which ends with the execution, so a replacement loses what happens in between.
  - A subscription per execution handle, which couples the caller's listening to the behavior's lifetime.

<a id="d4"></a>

## D4 — A query writes its imports

*November 1, 2026, approved by the maintainer on December 26, 2026 · In force*

- **Kind:** Contract.
- **Decision:** Every query imports `Domql`, which DOMQL supplies, and writes its other imports. An application configures no imports of its own.
- **Why:** A query's text then means the same in every application, and a definition records every import it needs, so it can be carried between instances and checked alone.
- **Declined:** Imports an application configures for every query, which would make one text mean different things in two applications, and hide what a definition depends on.

<a id="d5"></a>

## D5 — No flat-tree parent

*November 1, 2026, approved by the maintainer on December 26, 2026 · In force*

- **Kind:** Contract.
- **Decision:** DOMQL declares no parent across slots. A query follows the tree's own `parent` and `root`, and crosses shadow roots explicitly.
- **Why:**
  - The work that walks the flat tree, focus order across slots among it, runs inside a module's listeners, which read the platform directly and decide synchronously.
  - No query a consumer needs reads a slotted element's flat-tree parent.
- **Declined:** A `flatParent` beside `parent`, whose meaning changes as slots are assigned, with no consumer to settle how a watch observes that.
- **Reopened by:** a query that must follow an element through the slot it is assigned to.

<a id="d6"></a>

## D6 — A consumer's analysis lives with the consumer

*November 1, 2026 · Superseded in part by [D141](#d141): where the capabilities are listed by identifier, now the features status's last copy*

- **Kind:** Process.
- **Decision:** The account of what one application needs of DOMQL lives in that application's repository. DOMQL's status lists the capabilities by identifier, without naming a consumer.
- **Why:** DOMQL stays independent of its consumers, as its working rules require, and an application's analysis changes with that application.
- **Declined:** Keeping the analysis in DOMQL's documents, where it was until the documents were cleaned up.

<a id="d7"></a>

## D7 — A host call's request is read from Nexo's candidates

*November 1, 2026 · In force*

- **Kind:** Design.
- **Decision:** What a host call on a receiver of unknown type requests is read from the candidates Nexo answers for it, through DOMQL's dispatch table. A watch is checked against Nexo's candidate declarations, every declaration a member of a value of `Any` could select.
- **Why:** DOMQL's own index of host calls by name counted calls a query could not reach, and its watch check missed members a value of `Any` selects. Nexo already decides both.
- **Declined:** Repeating Nexo's lookup in DOMQL, which drifts from the language's rules.

<a id="d8"></a>

## D8 — Measurements of layout compare within a twentieth of a pixel

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** Every member that measures layout in CSS pixels declares a tolerance of 0.05: `rect`, `clientRect`, `rectRelativeTo`, `size`, `clientSize`, `scroll` and `grid` of an element, and `size` and `scroll` of the window.
- **Why:**
  - It is more than a unit of the browser's layout, 1/64 of a pixel in Chromium and WebKit and 1/60 in Firefox, so a box settling by one, and the rounding of `left` plus `width`, report nothing.
  - It is less than a device pixel at any ratio a screen has, so a move anyone can see is reported. A watch compares with the measurement it last reported, so small steps are reported once they add up.
  - Nexo takes a tolerance on a structured result and applies it to every number it holds, the parts of a nested one included, so `scroll` declares one tolerance for `Scroll { inline, block }`, and a part a query reads alone, as `it.scroll?.block.offset`, keeps it. A watch test settles it.
  - Every measurement of layout takes it, `rectRelativeTo`, `clientRect`, `grid` and the window's members among them, so one concept has one contract.
- **Declined:**
  - Half a pixel, which absorbs the jitter of rounding but loses a move a screen of ratio 2 shows.
  - A tolerance on the members the plan named alone, which would compare one measurement two ways.
  - A tolerance on values read from computed style, which a stylesheet decides and layout never moves.

<a id="d9"></a>

## D9 — `scroll` is logical, its offset measured from its scroll origin

*November 1, 2026 · Superseded in part by [D91](#d91): its offset, held within its range rather than read without its sign, and which way an axis runs, read from the box's style*

- **Kind:** Contract.
- **Decision:** `scroll` answers `Scroll { inline, block }`, each a `ScrollAxis { offset, extent, viewport }`, along the axes of the box's writing mode. `offset` is the browser's scroll position without its sign, so it is measured from the scroll origin, the start of the content. `extent` is the scrolling area's size and `viewport` the scrollport's, its padding box without scrollbars.
- **Why:**
  - Under RTL, and in a vertical writing mode whose lines run right to left, browsers answer a scroll position from 0 down to the negative of its range. The offset from the origin is the same number in every direction, so a query asks `it.inline.offset > 0` whatever the direction.
  - The inline axis is the one a list of chips or tabs scrolls along, whatever the writing mode, so a query names the axis it means.
  - `viewport` keeps the plan's name: the scrollport is the viewport of its scroll container in CSS's own terms.
- **Since:** the box's style alone says which way an axis runs, so a scroll from 0 goes into a reversed flex container's content, and an offset is held within its range, as [D91](#d91) records.
- **Declined:**
  - Physical `x` and `y`, which make every query that handles RTL or a vertical writing mode compute the offset itself.
  - An offset from the inline start where the browser places the scroll origin at the end, as in a reversed flex container: the browser's own origin is the start of the content there, and computing another needs the box's alignment, which no API answers.

<a id="d10"></a>

## D10 — `scrollContainer` finds what the user can scroll

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `scrollContainer({ axis })` answers the nearest flat-tree ancestor whose computed overflow along the axis is `auto` or `scroll`, either axis where `axis` is omitted or null, and null where none is. The root element, and the body while the root's overflow is `visible`, give their overflow to the viewport and are never answered.
- **Why:**
  - Its uses are dragging that scrolls a list and a virtualized list measuring its scrollport, which need the box the user scrolls. A box that hides its overflow is a scroll container in CSS's terms, but no user scrolls it.
  - A slotted element is laid out in its slot's box, so the walk follows the flat tree, as `inert` does for `textEditable`.
  - A box whose overflow is not `visible` along one axis computes `visible` as `auto` along the other, so the axis matters where the other is `hidden`, as in a vertical list with `overflow-x: hidden`. A browser test settles it.
- **Declined:**
  - Following the containing block, so a fixed-position element answers none: no API answers which box scrolls a positioned element, and a consumer that positions one knows it.
  - `hidden` counted as scrollable, which would let a drag scroll a box its author clipped.

<a id="d11"></a>

## D11 — The `children` target follows its child list itself

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** DOMQL declares the observation target `children`, each child element of the receiver, and observes the receiver's child list wherever a member observes it, as it observes each root's structure for `roots`. A `resize` of a document observes the document's root element.
- **Why:**
  - A member that observes each child needs the children that come and go observed too. Doing it for every such member, as `roots` does, keeps an extension module's declaration from having to repeat it.
  - The window's scrolling area grows as the document's root element does, and a document has no box of its own, so its size is its root element's.
- **Declined:**
  - Declaring the child list beside `children` in every member, which an extension module could leave out and miss every child added.
  - A target for the document's root element, a sixth target for one member.

<a id="d12"></a>

## D12 — `activeElement` is the focused element, through open shadow roots

*November 1, 2026 · Superseded in part by [D90](#d90): how a move of the focus is heard*

- **Kind:** Contract.
- **Decision:** `Domql.document.activeElement` answers the element that has focus, descending through each open shadow root a focused host holds, and null where the document reports none, its body or its root element.
- **Why:**
  - The document reports its body while no element has focus, so a query that asks which element has focus would otherwise test for the body itself.
  - Focus restored or kept within a surface needs the element inside a component, not the host the document retargets it to.
  - `focusin` and `focusout` are composed, so focus moving inside a shadow tree reaches the document, and Chromium fires them as a focused element is removed. A browser test settles it, so the member is observable.
- **Since:** the focus is followed into every open shadow root it is within, and the focused element's removal is observed, as [D90](#d90) records.
- **Declined:**
  - Answering the body as the document does, which makes every query tell "nothing" from a focused body.
  - Stopping at the host, which a query would have to step into by hand, root by root.

<a id="d13"></a>

## D13 — `direction` is what `dir` decides

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `direction` answers `"ltr"` or `"rtl"` as `:dir()` matches, the directionality HTML gives through `dir` along the ancestry, past a shadow host. It observes the `dir` attributes and the structure of the trees its flat-tree ancestry passes through, and misses the text that decides `dir="auto"`, so it is partly observable.
- **Why:**
  - `dir` is how a page sets its direction, the document element's included, and the browser decides `:dir()` without layout, so a detached element answers too.
  - A stylesheet's `direction` stays readable through `style["direction"]`, which is a different question.
  - Following the text under every `dir="auto"` would evaluate a watch again at every keystroke in the document.
- **Declined:**
  - The computed `direction`, which misses an ancestor's `dir` changing since no observation of its own attributes sees it, and answers nothing for a detached element.
  - Observing text under the ancestry, for the rare `dir="auto"`.

<a id="d14"></a>

## D14 — `displayed()` and `focusable()`, and no visibility function

*November 1, 2026 · Superseded in part by [D96](#d96): the formula it suggested for Tab's reach*

- **Kind:** Contract.
- **Decision:** An element has the Boolean functions `displayed()`, whether the browser renders a box for it as `checkVisibility()` decides, and `focusable()`, whether it can take focus as HTML's focusable areas decide. No Boolean function answers `checkVisibility({ visibilityProperty: true })`.
- **Why:**
  - A Boolean function takes no argument, so the plan's `checkVisibility({ visibilityProperty: true })` can't be one, and `displayed()` serves the queries that filter what a surface shows.
  - No API answers whether an element can take focus, so `focusable()` follows HTML's list: displayed and visible, neither disabled nor inert, and given a `tabindex` or focusable by default. A browser test checks it against what `focus()` focuses.
  - Both observe the attributes and structure along the flat-tree ancestry and the element's own size, so a box a stylesheet hides is observed wherever its size changes.
- **Since:** the formula suggested for Tab's reach is withdrawn, since `tabindex="-2"` passed it, as [D96](#d96) records.
- **Declined:**
  - An element's `visible()`, beside the document's, for a question no query needs apart from `focusable()`.
  - Deciding focusability by trying `focus()`, which changes the page.
  - A `tabbable()`, which a query answers as `it.focusable() and (it["tabindex"] ?? "0") != "-1"` where it needs one.

<a id="d15"></a>

## D15 — `text` and `html` read a subtree, and no `hasText`

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `text` answers `textContent` and `html` answers `innerHTML`. `text` is observable through its subtree's structure and text; `html` observes its attributes too, and is partly observable, since a change inside the content of a template it holds, which it serializes, reaches no observation of the subtree. No `hasText` is declared.
- **Why:**
  - `textContent` and `innerHTML` are what a page's own code reads of an editable region, so a query reads what the page's code would.
  - `it.text != ""`, or Nexo's own `trim` and `length` on it, answers what `hasText` would, so a Boolean of its own adds a name and no question.
- **Declined:**
  - `innerText`, which needs layout and answers differently as styles change, with nothing to observe them.
  - Calling `html` observable, which a template's content would contradict.

<a id="d16"></a>

## D16 — `classes`, `inlineStyle` and `localName`

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** An element's class list is `classes`, a `List<String>` of each class once in the order first written. Its declared inline style is the named indexer `inlineStyle[property]`, null where the `style` attribute declares none. Its `localName` is constant.
- **Why:**
  - DOMQL names its members as plain words, `children` and `parent` among them, and a list of strings is no `DOMTokenList`, so the plan's `classList` became `classes`, beside the `class[name]` test.
  - `inlineStyle` sits beside `style`, the computed value, and reads the other question: what the element itself declares, as a style editor shows it.
- **Declined:** `classList`, the platform's name for a live token list a query never holds.

<a id="d17"></a>

## D17 — `autofilled()` without an autofill observation

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `autofilled()` matches `:autofill`, or `:-webkit-autofill` where a browser knows no other, and observes the user's input and changes in its tree. It is partly observable: the browser filling a field on its own, as a password manager does as the page loads, fires no event. O4's autofill observation is not built.
- **Why:**
  - The adapter the plan named writes a stylesheet into the page that starts an animation on `:autofill` and listens for it. Watching never changes the page, and an `animation-name` of its own would replace the page's animations on every field.
  - The browser fires `input` and `change` as it fills a field the user chose a suggestion for, which is the change an application acts on.
- **Declined:**
  - The stylesheet animation adapter, for the reasons above.
  - Polling `:autofill`, which spends a frame's work on every watched field to catch a change that happens once.
- **Reopened by:** an event or an observer the browser offers for autofill.

<a id="d18"></a>

## D18 — `playback` is a structured member of elements

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `playback` answers `Playback { paused, muted, ended, currentTime, duration, volume }` for an `audio` or a `video` element and null for any other. `duration` is null until the metadata loads and for a stream without an end. It observes the element's media events and is partly observable, since the current time advances between two `timeupdate` events.
- **Why:**
  - DOMQL declares no type for media elements, and a member of every element answering null for the others keeps one member where a type of its own would add a kind of node.
  - The browser answers `NaN` and `Infinity` for a duration it doesn't know, and DOMQL's numbers are finite, so null says it.
  - The media events are O4's playback observation, built as the plan names it.
- **Declined:** following the current time every frame, which would evaluate a watch sixty times a second for a member a player reads as it chooses.

<a id="d19"></a>

## D19 — A query follows what its members miss through a body's local

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** A watch takes no dependency of its own beside its query's. A query that needs a change its members miss reads a member that observes it, in a body's local where its result needs nothing of it, as `let edited = panel.text` before `return item.rectRelativeTo(panel)?.top`. The specification shows it in [following a change a member misses](spec/watches.md#dependencies-following-what-a-member-misses).
- **Why:**
  - Nexo runs a body's locals in order whether or not anything uses them, and records their reads, so the dependency needs no feature of its own. A watch test settles it.
  - A dependency the query states travels with its definition, so a definition carried to another instance follows the same changes.
- **Declined:** a watch option naming an invalidation beyond its query's, which a definition would not carry and which repeats what a local already says.

<a id="d20"></a>

## D20 — The document selection, and what a browser test settled of it

*November 1, 2026 · Superseded in part by [D97](#d97): which of the selections are observable*

- **Kind:** Contract.
- **Decision:** `Domql.document.selection` answers a `DocumentSelection { type, collapsed, rangeCount, anchorElement, focusElement, range }`, captured as it stands, and its `range` is a `Range`, a reference type whose members read the live range: `rect`, `collapsed`, `text`, `startElement`, `endElement`, `commonAncestor`, `intersects(node)`, `all(selector)` and `offsetsIn(element)`. DOMQL's `typeOf` recognizes a live range a host binds. An element's `selection` and `hasSelection` become observable.
- **Why:**
  - A browser test settled what the plan left open. Chromium fires `selectionchange` for every selection the page's code makes, collapses or moves, at the document, and for a text control's, at the control, from which it bubbles to the document: `setSelectionRange`, `select()` and a value the page's code sets each fire it.
  - The same test found the one change that fires none: the nodes holding the selection removed, which collapses it. So `selection` and `hasSelection` observe their own subtree as well, and the document's `selection` the document's structure, which leaves only a removal inside a shadow tree unobserved.
  - The facts of one selection belong together, so they are one structured value, captured once, as a rectangle's edges are. Its range stays a reference, since what it holds is read on demand, and a structure holding a reference is read through an object expression, as an event is.
  - A `Range`'s members observe the selection and the document, so a range the page's code moves, other than the selection's, is missed, and they are partly observable.
  - A range's `rect`, `text`, `collapsed` and `all` answer the types an element's members of those names answer, so a receiver of unknown type reads them as one. `selection` answers a `Selection?` of an element and a `DocumentSelection?` of the document, two questions the plan named alike, so a query reads it of a receiver whose type it knows.
- **Since:** the three selections follow three contracts, as [D97](#d97) names them.
- **Declined:**
  - `DocumentSelection` as a reference type read fresh member by member, which could answer a type of one selection and a range of the next.
  - Keeping `selection` and `hasSelection` partly observable, which the browser no longer justifies.

<a id="d21"></a>

## D21 — An editable element's `selection` is the document's, in its text

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** For an element whose content is editable, `selection` answers the document's selection as offsets in the element's `text`, `{ start, end }` as a text control's are, and null where the selection lies not wholly within it. It applies to every editable element, an editing host's descendants included.
- **Why:**
  - An editor reads the caret as it reads a text area's, and offsets in `text` agree with what `text` answers, in UTF-16 code units as Nexo's strings count them.
  - A paragraph inside an editing host answers its own offsets, which a block-by-block editor needs; limiting it to the host would answer null there for no reason.
- **Declined:** the editing host alone, as the plan wrote, for the reason above.

<a id="d22"></a>

## D22 — Siblings, `index` and `contains`, and no `follows`

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** An element has `previousSibling` and `nextSibling`, its neighbouring elements, and `index`, its place among its parent's child elements, each null where it has no parent; a node has `contains(other)`. No `follows(other)` is declared.
- **Why:**
  - DOMQL's values are elements, never text nodes, so a sibling is an element, and the short name reads as `children` and `parent` do.
  - A list's order is Nexo's own: `all` answers document order and `indexOf` an item's place in it, so `items.indexOf(a) < items.indexOf(b)` answers what `follows` would. `follows` couldn't sort a list either, since Nexo's `orderBy` refuses a reference as its key (NEXO5036).
  - `contains` observes its own subtree's structure, so it is observable; the siblings and `index` observe their tree's as `parent` does, and miss what it misses.
- **Declined:** `follows(other)`, for the reasons above.

<a id="d23"></a>

## D23 — `location`, `shortcutModifier`, and no `documentElement`

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** The window has `location`, a `Location { href, pathname, search, hash }`, which a ninth observation type, `navigation`, follows, and `shortcutModifier`, `"Meta"` on an Apple platform and `"Control"` on any other. `Document.documentElement` is not declared.
- **Why:**
  - A browser test settled that the Navigation API fires `currententrychange` for `pushState`, `replaceState`, a hash changing and a traversal, which `popstate` and `hashchange` alone miss for the history API; so `navigation` listens to it where the browser offers it, and `location` is partly observable only in a browser that doesn't.
  - What a page needs of its platform is the modifier its shortcuts use, not the platform's name, so the member answers that, in the names a keyboard event's `key` uses. It reads `navigator.userAgentData` where the browser offers it, and `navigator.platform`, the one signal the others give, where it doesn't.
  - `Domql.document.first(":root")` reads the root element already, and no query needs it observed apart from what `first` observes.
- **Declined:**
  - A `platform` naming the operating system, which every query would map to the modifier itself.
  - `origin` beside the four parts, constant for a document.
  - `documentElement`, for the reason above.

<a id="d24"></a>

## D24 — `sizeLimits` answers lengths in pixels, and no conversion of `px`

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `sizeLimits` answers `SizeLimits { minWidth, minHeight, maxWidth, maxHeight }` from the computed style, each a number of CSS pixels where the computed value is a length, and null where it is `auto`, `none`, a percentage or a keyword. It is null for a detached element, and partly observable as `style` is.
- **Why:**
  - The plan's alternative, a conversion from `"120px"` to a number, would be a conversion between Nexo's own types, `String` and `Number`, which a module that owns neither declares none of, and Nexo's own refuses `"12px"` by its contract.
  - A computed percentage stays a percentage, and resolving it needs the containing block, which no API answers, so null says the limit is no length rather than guessing one.
  - The four limits describe one box, so they are one structure, read once.
- **Declined:** resolving `auto` to 0, which is true for a block box and false for a flex or a grid item, whose automatic minimum is its content's.

<a id="d25"></a>

## D25 — `files` answers what a file input holds, without content

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `files` answers a `List<File>` for a file input, each `File { name, bytes, type, lastModified }`, the empty list where it holds none, and null for any other element. It observes the user's input and changes and the input's `type`, and is partly observable, since the page's code assigning files fires no event.
- **Why:**
  - A result is data, and a file's content is no fact a query reads; what an application shows of a chosen file, its name, size and type, is.
  - The type `File` is DOMQL's own, named as the platform names it, and holds only the data its members name.
  - A file's size is `bytes`, where the platform says `size`, since DOMQL's `size` is a box's width and height: a `size` of `Number` beside them would leave a member read through a receiver of unknown type, as `panel?.size`, no result its declarations share, which Nexo's resolution of such a receiver needs. A test of DOMQL's resolution caught it.
- **Declined:** a file's content or an object URL for it, which a module's execution owns ([X10](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-executions)), since an object URL must be revoked.

<a id="d26"></a>

## D26 — A selector is observed for what it reads, across its tree

*November 1, 2026 · Superseded in part by [D90](#d90): how a selector testing focus hears it move*

- **Kind:** Contract.
- **Decision:** `all`, `first`, `matches` and `closest`, and a range's `all`, observe a tenth observation type, `selector`, of the receiver's root: the tree's structure and the attributes their selector tests, focus moving only where it tests a focus pseudo-class, and popovers only where it tests `:popover-open`. A pseudo-class whose reads DOMQL doesn't know reads every attribute. They stay partly observable, missing pointer state, control state, state no attribute holds and a shadow host's state that `:host()` tests.
- **Why:**
  - The plan scoped them to the receiver's subtree, which misses an ancestor's class in `.open .row`, since a selector matches in the whole tree, and still evaluates a watch again for every write landing inside the receiver, a behavior's own `tabindex` writes and layer stamps among them. What a selector reads, not where, decides what changes its answer.
  - A selector names what it tests in its own text, so a scan of it, which passes over strings and escapes, finds its attributes without parsing its grammar. A watch test shows a `tabindex` written in the tree evaluating nothing again, where it evaluated the watch before.
  - Listening for focus only where a selector tests it keeps every focus move in the document from evaluating each watch of `all` again.
- **Since:** a selector testing focus follows it as the `focus` observation does, into open shadow roots, as [D90](#d90) records.
- **Declined:**
  - The receiver's subtree, for the reasons above.
  - A full parse of selectors, which the scan doesn't need: what it reads is the same.

<a id="d27"></a>

## D27 — `on` listens in the capture phase through a `Listening` option

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `on(type, options?)` takes a second, optional positional argument, a `Listening { capture }`, so `on("click", { capture = true })` listens as the event is captured on its way to its target, and `on("click")` as before, at the target and as it bubbles. It listens passively either way, for observing alone, as [D2](#d2) has it.
- **Why:**
  - A member's argument form is positional or options, never both, and `on("click")` keeps its form, so the option is a structured value its parameter constructs from the object expression written there, as Nexo's [constructing a structure](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/spec/language/types.md#types-constructing-a-structure) sets out.
  - A structure leaves room for another listening option without changing the argument form, which would break every subscription.
  - Listening in the capture phase at an ancestor observes an event before any listener nearer its target runs, so a listener there that stops it hides nothing.
- **Declined:**
  - `on` in the options form, `on({ type = "click", capture = true })`, which breaks every subscription written.
  - A positional Boolean, `on("click", true)`, which says nothing where it is read.
  - A source of its own, `onCapture(type)`, a second name for one source differing in an option.

<a id="d28"></a>

## D28 — A click and a pointer event share `PointerEvent`, its pointer null where it carries none

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `click`, `dblclick` and the pointer events `pointerdown`, `pointerup`, `pointermove`, `pointercancel` and `lostpointercapture` each map to `PointerEvent`, whose `pointerId` and `pointerType` are null where the event carries no pointer: a click the keyboard caused, a `dblclick`, and a click a browser dispatches as a mouse event. It carries `detail`, `timeStamp` and the modifiers `ctrlKey`, `metaKey`, `altKey` and `shiftKey`, which touch, wheel and drag events carry too.
- **Why:**
  - A browser test settled it: Chromium dispatches a keyboard click as a pointer event whose `pointerId` is `-1` and whose `pointerType` is `""`, the Pointer Events specification's way of saying no pointer, and a `dblclick` as a mouse event, which has neither. Null says it once, where a query would otherwise test each value.
  - The facts of a click and of a pointer event are the same, a button, a position, a count and the keys held, so one type keeps one contract, as it already made `pointerType` nullable for a click dispatched as a mouse event.
  - The keys held decide what a press, a wheel turn or a drop means, so every event of a pointer, a touch, the wheel and a drag carries them.
- **Declined:**
  - A `MouseEvent` for `click` and `dblclick`, whose `pointerId` would name what it lacks, and which changes the type a click maps to.
  - Keeping `""` for a keyboard click's `pointerType`, which a query tells from a real pointer's only by its value.
- **Breaking:** a keyboard click's `pointerType` is null, where it was `""`.

<a id="d29"></a>

## D29 — Touch, wheel and drag events, and the members DOMQL reads for an event

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `touchstart` and `touchmove` map to `TouchEvent { target, touches, timeStamp }` with the modifiers, each touch a `Touch { identifier, clientX, clientY }`; `wheel` to `WheelEvent { target, deltaX, deltaY, deltaMode, timeStamp }` with the modifiers; and the drag events `dragstart`, `dragenter`, `dragover`, `dragleave` and `dragend` beside `drop` to `DragEvent`, which adds `types`. `on` delivers each event as the native event, reading for it the members no property answers as data: `pointerId` and `pointerType`, `touches` and `types`.
- **Why:**
  - A touch list is no list, and the formats a drag carries are its data transfer's, so DOMQL reads them for the event; every other member is the event's property of its name, so a module's event type reads the native event as before.
  - `types` is what a drop zone decides by while a drag passes over it, since the browser holds the data back until the drop.
  - `touchstart` and `touchmove` are what a gesture observes beside its pointer events, which cover a touch ending as `pointerup` and `pointercancel`.
- **Declined:**
  - `touchend`, `touchcancel` and a touch event's `changedTouches`, which pointer events answer.
  - A drag's data before the drop, which the browser doesn't expose.

<a id="d30"></a>

## D30 — The focus events are each a `FocusEvent`

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `focus`, `blur`, `focusin` and `focusout` each map to `FocusEvent { target, relatedTarget }`, `relatedTarget` the element focus leaves or moves to, null where it is none of the window's.
- **Why:**
  - The four are one event, which the browser dispatches as a `FocusEvent`, and differ only in whether they bubble, so one type keeps one contract; `focus` and `blur` keep every member they had and gain the related element.
  - `focusin` and `focusout` bubble, so a subscription on a container hears focus moving within it, and its related element tells whether focus left the container, as `it.relatedTarget == null or not panel.contains(it.relatedTarget)` asks. A browser test settles what Chromium reports.
- **Declined:** keeping `focus` and `blur` a `DomEvent`, which would answer two types for one event.

<a id="d31"></a>

## D31 — Editing events, an edit's kind empty where an input event names none

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `beforeinput` and `input` map to `InputEvent { target, inputType, data, isComposing }`, its `inputType` `""` and its `isComposing` false where the input event says neither; `paste`, `copy` and `cut` to `ClipboardEvent { target, types }`, its formats read as a drag's are; `compositionstart` and `compositionend` to `CompositionEvent { target, data }`; and `selectionchange` to `DomEvent`.
- **Why:**
  - HTML fires a plain `input` event, no `InputEvent`, at a select, a checkbox and a radio button, as a browser test shows, so a member the event lacks would fail every projection of an input event a form fires. An empty kind and no composition are what such an edit is.
  - A clipboard event's formats tell what a paste holds before the page reads it, and its data is the page's own listener's to read, inside the dispatch.
  - `input` keeps the members it had, a `target` that may be null among them, and gains the edit's.
- **Declined:**
  - An `inputType` of `String?`, which every query of an input event would test for null to tell a select's edit from a text field's.
  - A clipboard event's data, which a passive subscription delivers after its listener could have used it.

<a id="d32"></a>

## D32 — Presentation, animation, loading and media events

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `beforetoggle` and `toggle` map to `ToggleEvent { target, oldState, newState }`, each state a `String`; `animationstart`, `animationend` and `animationcancel` to `AnimationEvent { target, animationName }`; and `close`, `cancel`, `load`, `error`, `play`, `pause`, `volumechange` and `ended` to `DomEvent`.
- **Why:**
  - A browser test settled it: Chromium dispatches a `ToggleEvent` for a popover, a `details` element and a dialog alike, so the states are never missing, and a toggle a page dispatches as a plain event fails its projection, as any event of the wrong kind does.
  - A dialog's `close` and `cancel`, an image's `load` and `error` and a media element's events carry nothing a query reads beyond what happened and where, so they are `DomEvent`s, as `scroll` is.
- **Declined:** an animation's `elapsedTime` and `pseudoElement`, which no query needs yet.

<a id="d33"></a>

## D33 — A key's members, and the members every event carries

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `KeyboardEvent` adds `repeat`, `isComposing`, the modifiers `ctrlKey`, `metaKey`, `altKey` and `shiftKey`, and `altGraphKey`, whether AltGr was held. Every event type DOMQL declares holds `timeStamp`, `defaultPrevented` and `composedPath`, the elements the event passes through, from its target outwards.
- **Why:**
  - A shortcut is a key and the modifiers held with it, and a key held down repeats, which a shortcut usually ignores; a key pressed while composing belongs to the composition, not to the page.
  - AltGr types characters on many layouts, where Ctrl+Alt reads the same as it to the modifiers alone, and only `getModifierState("AltGraph")` tells them apart, so DOMQL reads it for the event; `altGraphKey` is named as the modifiers are.
  - The time, whether the event was cancelled and its path are facts of every event, so every event type holds them, as one concept takes one contract; `timeStamp`, which the pointer, touch, wheel and drag events held, now stands beside the others.
  - A query reads elements alone, so `composedPath` leaves out shadow roots, the document and the window; it lists what the browser exposes where the subscription listens, so a closed shadow tree stays closed.
  - A passive subscription reads `defaultPrevented` as its listener runs, so it says what the listeners before it did, which a listener in the capture phase at the window hears before any.
- **Declined:**
  - `getModifierState` for every key, as `CapsLock` and `NumLock`, which no query needs yet.
  - The path's shadow roots and document, which a query can't read as elements.

<a id="d34"></a>

## D34 — Built-in executions, and `takeFocus` answering whether focus landed

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** DOMQL's module declares its first executions, each one platform call answering what the platform did, as [D1](#d1) has it. `takeFocus({ preventScroll })` focuses an element and answers whether focus landed on it, as its `focus()` Boolean function reads it afterwards. An argument of a value an execution takes none of fails it before it changes anything.
- **Why:**
  - Focusing an element that can't take focus does nothing and says nothing, so only reading afterwards tells a caller whether it must try another, as one restoring focus to an element that has gone.
  - `focus()` is the Boolean function that tests focus, so the execution is named for what it does, as the plan named it.
  - A built-in execution's implementation lives apart from the members that read, in its own class, since it changes the page where they never do; both read the geometry the module shares.
- **Declined:**
  - `focusVisible`, which no query needs yet.
  - Failing for an element that can't take focus, which the caller then tells from a failure only by its code.

<a id="d35"></a>

## D35 — Scrolls are logical, and answer once they have ended

*November 1, 2026 · Superseded in part by [D91](#d91): which way an axis runs, read from the box's style alone*

- **Kind:** Contract.
- **Decision:** `scrollTo({ inline, block, behavior })` and `scrollBy(…)`, of an element and of the window, take offsets along the axes of the box's writing mode, measured from its scroll origin as `scroll` reads them, and `behavior` `"auto"`, `"instant"` or `"smooth"`; each answers whether the position moved. `scrollIntoView({ block, inline, behavior })` answers whether the element is in view. Each answers once the scroll has ended.
- **Why:**
  - A query computes where to scroll from what `scroll` reads, so writing in the same terms needs no conversion under RTL or in a vertical writing mode, where the browser counts a position down from 0. DOMQL reads the sign from the box's writing mode and direction, or from a position already below 0, as in a reversed flex container.
  - A browser test settled that Chromium's scroll methods answer a promise that settles once the scroll ends, a smooth one included, so the answer waits for it. A browser whose methods answer none is waited for frame by frame, from the third frame, since a browser test measured a smooth scroll beginning to move a frame or two after it is asked.
  - Whether it moved tells a scroll that did something from one already at its end, as a list paged past its last row; whether the element is in view is what a caller acts on next, as focusing what it revealed. In view is judged as `overlaps` judges boxes, against the viewport and each ancestor that clips, so a box of `overflow: clip`, which no scroll reaches, answers false.
- **Since:** an axis runs as its box's style says, from an offset of 0 too, as [D91](#d91) records.
- **Declined:**
  - Answering at once, which says nothing of a smooth scroll.
  - Physical `left` and `top`, which every query that handles RTL converts.
  - Waiting for `scrollend`, which fires nothing where nothing moves, so a caller would wait for a scroll that never began.

<a id="d36"></a>

## D36 — The top layer's executions answer whether they changed it

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `showPopover()`, `hidePopover()`, `showModal()` and `close({ returnValue })` each answer whether they changed the element, false where it is in the state asked for already, which they answer without calling the browser. `showPopover()` fails for an element that is no popover or in no document; `showModal()` and `close` fail for an element that is no dialog, and `showModal()` for a dialog open without being modal; each failure's cause is the browser's refusal.
- **Why:**
  - Browsers have thrown `InvalidStateError` for a popover showing already, and a caller that opens a surface it may have opened before needs no failure for it. A browser test shows Chromium leaving such a popover or a modal dialog as it is, so answering false without the call means the same everywhere.
  - Whether it changed is what the caller acts on, as focusing what it just opened, and a `beforetoggle` listener that keeps a popover closed answers false too; whether it shows is `popoverOpen()`'s to read.
  - A dialog open without being modal is in no state `showModal()` asks for, and the browser refuses to change it, so the call fails, as asking an element that is no popover to show does; hiding an element that is no popover changes nothing, so it answers false.
  - `close` keeps the platform's name; no member of an element is named `close` beside it, and its event is a string key, never a member.
- **Declined:**
  - Answering whether the element shows afterwards, which `popoverOpen()` reads, and which can't tell a caller it opened nothing.
  - `togglePopover`, `requestClose` and a popover's `source`, which no query needs yet.

<a id="d37"></a>

## D37 — Pointer capture answers whether the element holds it

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `capturePointer({ pointerId })` answers whether the element holds the pointer's capture afterwards, and false for a pointer that is not active or an element in no document, which the browser refuses. `releasePointer({ pointerId })` answers whether it released a capture the element held.
- **Why:**
  - A pointer can end before a request that crosses a boundary arrives, so a capture asked too late is a fact a caller acts on, not a failure; the answer says the element holds nothing, as `hasPointerCapture` would. Any other refusal is a failure, with the browser's error as its cause.
  - A browser test shows the capture holding at once, before the browser reports it at the pointer's next event, so the answer reads it as `hasPointerCapture` does, and a capture carried out while the press is handled holds.
  - The options form, `{ pointerId }`, leaves room for what a capture may take later without changing how it is written.
- **Declined:** failing for a pointer that is not active, which a caller would catch to learn what the answer says.

<a id="d38"></a>

## D38 — Owned writes hold one target each, and say whether they restore and keep it

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** An owned write is a continuous execution holding one target of an element at its value while it runs: `ownAttribute({ name, value })`, `ownClass({ name, present })` and `ownStyle({ property, value })`, each taking `restore`, true by default, and `keep`, false by default. A target's holders apply the latest one's value, and ending one hands the target back to the one before it; the last writes back the value it found where it restores. DOMQL writes as a holding ends only where the target still holds what DOMQL last wrote, and writes again against another writer only where the latest holder keeps its value, before the next frame.
- **Why:**
  - `hidden`, `tabindex`, `lang` and `dir` are attributes, so one execution writes each, where a member of each would be four names for one write; a class and a style property are parts of an attribute, which another class or property beside them shares, so each is a target of its own.
  - Restoring is the caller's to say: a document's `lang` and `dir`, which the page keeps once written, and a position a gesture commits, outlive the execution, where a class marking a drag does not.
  - Two behaviors can hold one target, as two marking one element busy, and the latest-wins order with hand-back keeps one from undoing the other's write as it ends.
  - Keeping a value against a framework's patch is the caller's choice, since writing again where a holder doesn't ask would fight the page's own renderer; writing again in the next frame, before it is painted, rather than in the mutation's microtask, keeps two writers that each keep a value from starving the page.
- **Declined:**
  - Restoring on every disposal, as the plan wrote, which would undo a value the page keeps.
  - Writing again against a patch by default, as the plan wrote, which fights another holder.
  - `element.attributes({ lang, dir })`, one execution of several attributes, which `ownAttribute` per attribute answers, each restored or kept as its own.
  - A style property's priority, `!important`, which no query needs yet.

<a id="d39"></a>

## D39 — A form control's writes answer what they changed, and nothing of other elements

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `writeIndeterminate(Boolean)` answers whether it changed a checkbox, `writeValue(String)` the value it replaced, and `writeSelection({ start, end })` whether it placed the selection. An element they don't apply to, as one that is no checkbox for the first, no control for the second and one exposing no selection for the third, answers false or null and is left as it is. `writeSelection` places an editable element's selection too, at offsets in its text.
- **Why:**
  - The members that read a control answer null for an element they don't apply to, as `value` and `selection` do, so the writes beside them answer in the same terms rather than failing; a refusal of the browser's own, as a file input's value, still fails.
  - Writing a value and reading what it replaced is one step, as clearing a field and keeping what it held, and firing no event is what the page's own code does, which a caller that reacts to edits relies on.
  - `selection` reads an editable element's selection as offsets in its text, so writing it takes the same offsets; an editor places its caret by them.
- **Declined:**
  - Dispatching `input` or `change` after a write, which a caller does with an execution of its own where it wants one.
  - A selection's direction, which no query needs yet.

<a id="d40"></a>

## D40 — The browser's facilities answer how the browser took the request

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `Domql.window.writeClipboard(text)` answers `"written"`, `"refused"`, `"unsupported"` or `"failed"`; `readClipboard({ types })` a `ClipboardContent { outcome, entries }`, each entry a `ClipboardEntry { type, text }`; `requestShare({ title, text, url })` `"shared"`, `"canceled"`, `"refused"`, `"invalid"`, `"unsupported"` or `"failed"`; a media element's `play()` `"playing"`, `"blocked"`, `"aborted"` or `"unsupported"`; `pause()` and `writeMuted(Boolean)` whether they changed it; and `download({ name, content, type })` and `print()` nothing.
- **Why:**
  - A refusal, a cancellation and a missing facility are what these calls answer in the ordinary course, which a caller acts on, as by offering another way to copy, so each is an answer, and a failure stays one where the browser names nothing a caller can act on, as `"failed"` says for the clipboard and the share.
  - `"unsupported"` joins the answers the plan listed, since a browser can lack the clipboard or the Web Share API, which `clipboard()` and `share()` test beforehand, and an answer saves a test for every call.
  - Reading the clipboard answers its formats as text, since a result is data and holds no binary content, in the order asked, so a paste can prefer `text/html` to `text/plain`; where the browser reads no items, its text alone serves `text/plain`.
  - A download and a print report nothing a page can read, so they answer nothing; a download's object URL is the execution's own, revoked a minute after the browser is asked, once it has begun the download.
  - A browser test settled what headless Chromium allows: it refuses the clipboard to a page given no permission, offers no Web Share API, and blocks playing, a muted element included, until the user acts, so playing from a subscription's handler of a click plays.
- **Declined:** `readClipboardText()`, which `readClipboard()` answers with its default of `["text/plain"]`, so one concept takes one execution.

<a id="d41"></a>

## D41 — No cookie writes

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `Domql.document.writeCookie({ … })`, planned at low priority, is declined.
- **Why:** No use of it is left: what a page keeps of its culture or its choices, a module that owns the policy writes, and a cookie is a server's contract, whose attributes, its path, its expiry and its `SameSite` among them, are a policy rather than one platform call answering what it did.
- **Reopened by:** a query that needs a cookie written where no module owns its policy.

<a id="d42"></a>

## D42 — `dispatch` dispatches a custom event and answers whether it was cancelled

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `dispatch({ type, bubbles, detail })`, on an element, the document and the window, dispatches a `CustomEvent`: cancelable, bubbling where `bubbles` is true, false by default, not composed, its `detail` the data given. It answers whether a listener cancelled it.
- **Why:**
  - A component announces what it did, and a control reports a change its own code made, as a drop zone does once it assigns files, to listeners that react as they react to the user, so the event is the page's own, and a listener's cancelling is how it declines, which the answer carries back.
  - It is always cancelable, so the answer means what it says; it bubbles only where told to, as `new CustomEvent` does, and stays within its shadow tree, as a component's own event does unless it asks to cross.
  - A custom event of a native type reaches the listeners of that type, which is what a framework listening for `change` needs, and runs no default action, which a page's own event never does.
- **Declined:**
  - Constructing native event types, as a `MouseEvent` for `click`, which would make DOMQL a synthetic input source; a module that needs one owns that policy.
  - `composed`, which no query needs yet.

<a id="d43"></a>

## D43 — The document's selection places itself

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `DocumentSelection`, the selection `Domql.document.selection` reads, declares `select({ node })`, `selectContents({ node, collapse })` and `collapse({ node, offset })`, each placing the document's selection, which the value read stands for, and answering whether the selection holds the place afterwards.
- **Why:**
  - A document has one selection, so what a query reads of it names it, and `Domql.document.selection?.select(…)` reads as it does, where a member of `Document` named `select` would read as selecting the document; a document with no selection reads null, so the placement is skipped where nothing could hold it.
  - The three are the generic placements an editor makes before its own range work: around an image, around a block's text or at its end, and at a point. `collapse` takes `"start"` or `"end"` for `selectContents`, the two places a caret goes in a block.
  - A browser takes no range of a node outside the document into its selection, so whether the selection holds the place is what tells a caller its node had gone.
  - A selection placed at offsets in an element's text is `writeSelection`'s, which an editable element takes as its `selection` reads them.
- **Declined:** placing a selection's anchor and focus apart, `setBaseAndExtent`, and extending it, which no query needs yet.

<a id="d44"></a>

## D44 — A file's source is built in, an owned write of `src`

*November 1, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `ownFileSource({ input, index, restore })` is a built-in continuous execution, an owned write of the element's `src` at an object URL of the file the input holds at the index. The URL is the execution's own, made as a file is first shown and revoked once the source no longer shows it. It reads the input's files as it starts and as it is updated.
- **Why:**
  - Showing a chosen file is one platform call, an object URL, and one write, its source, with no policy, so it is built in, as [D1](#d1) has it; an object URL left unrevoked holds the file's memory until the page unloads, and only what made it knows when it is no longer shown, so the execution owns it.
  - `src` is an attribute, so the write joins the holders of an element's `src` that `ownAttribute` writes, and restores as they do.
  - A file's content is no data a result holds, as [D25](#d25) has it, so the source is read from the input itself; an update after a watch of `files` reports a new choice shows it, so the execution follows the caller rather than listening for changes of its own.
- **Declined:** following the input's `change` events itself, which would show a choice the caller hasn't acted on, and a module's own execution for it, as the plan allowed.

<a id="d45"></a>

## D45 — An optimization stays only where paired runs show it helps

*November 2, 2026 · In force*

- **Kind:** Design.
- **Decision:** Each optimization is measured in paired runs against the commit before it, time and allocation both, and kept only where it helps beyond the runs' noise. The design records each measurement beside the choice it settles. Its decisions not taken record what was tried and dropped.
- **Why:** Most of DOMQL's cost is comparing, patching and projecting results, and the evaluation hooks. Those paths changed most: an event's projection is about 55% faster with about 66% less allocation, and a change set of one changed row about 93% faster.
- **Declined:**
  - Keeping a query's evaluator between reads. A small repeated read was about 31% faster, but reading 1,000 or 10,000 rows once got 4 to 5% slower, beyond the noise.
  - A query keeping its resolution to skip Nexo's resolution key: no gain beyond the noise.

<a id="d46"></a>

## D46 — The C# half waits for its design

*November 2, 2026 · Superseded in part by [D119](#d119): the C# half's wait for its design*

- **Kind:** Process.
- **Decision:** The C# half (A1) is out of the current work until the owner designs it. The design's section and the status's outline stay as where that design starts. Editor tooling, which is Nexo's, waits for Nexo's design too.
- **Why:** The outline names an API and an adapter, but leaves open what a host with a transport of its own takes from it, how a result maps onto records a field discriminates, and how text is checked without a parser in .NET. Those are the owner's to design.
- **Declined:** Building it from the outline, which would settle those questions without the owner.
- **Replaced** by [D119](#d119), as the owner directed that DOMQL's transport is the one its hosts use.

<a id="d47"></a>

## D47 — Every operation is carried out for an owner, which its implementations receive

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** Every operation takes an `owner` option ([C4](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)), any value, null by default. Every implementation an operation reaches receives it as `env.owner`, in one frozen environment the operation makes as it starts and keeps until it ends.
- **Why:**
  - "This owner's behavior on this element" is what a command and an occurrence need, and an owner given once to each operation spares passing a token in every query's bindings.
  - The members a behavior offers are read by a watch, so a watch and an evaluation take an owner as well as a subscription and an execution do; one concept, one option, on every operation.
  - Any value serves a host: an object a JavaScript caller holds, or a string or a number a host across a boundary names its components by. Null is an owner like any other, so a caller that gives none still reaches what it ran.
  - One environment for the whole operation lets a module key what it keeps by it, and a continuous execution's environment no longer changes at each update.
- **Declined:**
  - An owner of objects alone, which a host naming its components by key couldn't give without a map of its own.
  - Every operation its own owner by default, which would leave a caller that names none no way to reach what it ran.
  - The owner as a key beside `env`, which a member's implementation never receives, since Nexo builds what it receives.

<a id="d48"></a>

## D48 — A command reaches the latest instance of its behavior, and fails where none runs

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** A once execution declaring `behavior`, the name of a continuous execution of its module, is a command ([C3](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)): it reaches the running instance of that behavior for its owner on its receiver, which its implementation receives as `instance`. Where several run there, it reaches the latest to start or to move there; where none runs, it rejects with `DOMQL5016` and executes nothing.
- **Why:**
  - Every module that reaches a running behavior kept a `WeakMap` of its own by receiver; DOMQL already knows each instance, its owner and its receiver.
  - The instance is what the behavior's implementation answered, so a command calls its methods, `open()` or `measure()`, as the module wrote them, with no protocol between them.
  - Two instances of one behavior may run for one owner on one element, as a host starting a replacement before disposing the one it replaces does, and as two owned writes of one target do. The latest is the one the caller started last, and refusing the second would refuse what owned writes allow.
  - A command with no behavior to reach did nothing the caller asked for, so it fails, with a code a caller tells from the command's own failure.
- **Declined:**
  - Refusing a second instance for one owner on one receiver, which breaks a replacement that starts before it disposes.
  - Resolving to null with none running, which a caller can't tell from a command answering null.
  - `env.instanceOf(name, receiver)`, which every command's implementation would call, and which needs the module's name to tell two modules' behaviors apart.

<a id="d49"></a>

## D49 — A behavior's event sources are DOMQL's, and hear every instance for their owner on their receiver

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** An event source declaring `behavior` is carried out by DOMQL ([C1](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)), so it declares no `impl` and no parameters. A behavior's implementation receives `deliver(source, value)`, and each occurrence reaches every subscription of that source listening for the instance's owner on the receiver it runs on now, from every instance running there. An update that moves an instance to another receiver moves its occurrences there.
- **Why:**
  - [D3](#d3) binds a source to the owner's behavior on the receiver and lets it outlive replacement and release, so the subscription is kept apart from every instance and needs nothing of the source's own to listen.
  - A source carried out by DOMQL can't miss an occurrence or listen to the wrong instance, and a module writes one call where it would write a registry of its subscribers.
  - The source's name says which kind of occurrence a value is, so one behavior offers several, as drops and hovers, through one `deliver`.
  - A subscription bound to a receiver hears what runs on it, so one an update leaves hears nothing more; a caller that moves a behavior subscribes on the new receiver first, since a subscription starts before what it hears.
- **Declined:**
  - Hearing only the latest instance where several run, which loses what an older one reports during a replacement that overlaps it.
  - Parameters filtering what a source delivers, which the subscription's object expression and its handler already decide.
  - A source following its behavior to another receiver, which would make a subscription bound to one element hear another.

<a id="d50"></a>

## D50 — `deliver` answers a promise that settles once each subscription applied the occurrence

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `deliver` answers an acknowledgment ([C14](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)): a promise that settles once each subscription has applied the occurrence, its handler having returned, and the promise it returned having fulfilled. It rejects with `DOMQL5017` where no subscription listens or one is disposed before applying it, `DOMQL5018` where the instance has ended, `DOMQL5019` for a source its behavior has none of, and `DOMQL5020`, the failure its `cause`, where a projection or a handler fails. DOMQL handles the promise, so a behavior may leave it. The `deliver` an event source of a module's own receives answers it too.
- **Why:**
  - A behavior that must know an occurrence was applied, as a registration resolving only once its first value is applied, or a switch answering "accepted" only once the requester applied it, waits for the subscriber's own completion, which only the handler's promise knows.
  - Every reason nothing was applied is a fact the behavior acts on, as resending or giving up, so each is a code it reads, and none is thrown into its listener.
  - Most behaviors never await it, and an unawaited rejection would be reported by the browser as unhandled, so DOMQL handles it as it makes it.
  - One concept takes one contract: handing a value to a subscription is the same act for an event source of a module's own, so its `deliver` answers the same.
- **Declined:**
  - Resolving with no subscription listening, which would tell a behavior its occurrence was applied when nothing heard it.
  - Waiting for the handler before calling it with the next occurrence, which would delay every subscription for one that is slow; the acknowledgment follows each without holding the others back.
  - An acknowledgment of the host's own transport, which is the caller's handler's to settle, as its promise does.

<a id="d51"></a>

## D51 — Delivering is synchronous, and never throws into the listener that delivers

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** A behavior decides what must be decided within the browser's dispatch inside its own listeners ([C10](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)). `deliver` captures and projects the occurrence and calls every handler before it returns, so a handler runs inside the dispatch, and nothing that happens to the occurrence throws into the listener that delivered it.
- **Why:**
  - Cancelling an event and capturing a pointer must happen before the dispatch ends, as [D2](#d2) keeps them in a module's listeners; a handler running within the dispatch also has the event's activation for an execution it carries out.
  - A listener that delivers and then goes on, as one applying a press it passes through, must not lose its own work to a subscriber's failure, which has a home of its own: the handler's failed event, the window's error reporting, and the acknowledgment.
- **Declined:** Delivering in a microtask, which would leave every handler outside the dispatch and its activation.

<a id="d52"></a>

## D52 — A behavior's state is read by its module's members, which a `behavior` observation keeps current

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** A member the evaluator invokes declaring `behavior` reads the state that behavior offers ([C2](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)): its implementation receives `instance`, the one running for the environment's owner on its receiver, or null. DOMQL's observation type `behavior` invalidates a watch reading it as an instance of that name starts, is updated, moves or ends on its receiver, and as the instance calls the `notify()` its implementation receives.
- **Why:**
  - State is read, not heard, so it is a member, which a watch follows by the observations it names, as every member is followed; a watch then reads the placement a frame keeps rather than replaying its changes.
  - The instance offers what the behavior's implementation holds, so the member reads it as a command does, with no copy kept in DOMQL.
  - Only the behavior knows when what it holds changes, so it says so, as an observation type's implementation calls its `notify`; its start, update, move and end are DOMQL's to tell.
  - An observation's identity holds its arguments alone, so the observation follows a behavior's name, and a name two modules or two owners share costs an evaluation, never a missed change.
- **Declined:**
  - A maintained observation holding the state as its sample, which an owner can't tell apart, since one observation serves every owner.
  - Keeping the state in DOMQL, written by the behavior, which would copy what the instance already holds and still need the behavior to say when.

<a id="d53"></a>

## D53 — Module code observes and schedules through DOMQL's own, a frame's writes before its reads

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** An environment offers `observe({ type, target, …arguments }, notify)`, over the window's shared observations, and `frame(callback, { phase })`, over its frame schedule ([C5](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)). A frame runs the writes module code asks for, then its reads, a frame watch's evaluation among them. A `mutation` observation notifies at mutation delivery, in its microtask, never at a frame.
- **Why:**
  - Module code ran resize and intersection pools of its own beside DOMQL's, observing the same elements twice; sharing the window's observations runs one.
  - A module writing in a frame before DOMQL's watches read it lets them read what it wrote in that frame, with one layout, where a frame of its own would leave them a frame behind or force a layout between.
  - Code that must act before paint, as moving focus to an heir before focus is painted on the body, needs a mutation as it is delivered, so `observe` notifies as the observation reports, and the module chooses a frame itself where it wants one.
- **Declined:**
  - Notifying a mutation at a frame, which loses the delivery's moment.
  - A frame of reads before writes, which leaves a module's write to a frame after the watches that would read it.

<a id="d54"></a>

## D54 — Module code reaches its DOMQL instance, and executes nothing while a query is evaluated

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** An environment holds `domql`, the instance the operation belongs to ([C6](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)). While a query is evaluated, a host call prepared or a value projected, `executeAsync` and `run` are refused with `DOMQL5021`, and so are an operation environment's `observe`, `frame` and `measureUnder`; an evaluation, a watch and a subscription may start, and an observation's environment refuses nothing.
- **Why:**
  - A module that builds on queries, as one finding the arrows among a strip's children, needs the instance its queries are registered in, which only DOMQL knows, since two instances on one page never share a registry.
  - A member's implementation reads alone, which nothing enforced: refusing what changes the page or holds something while an evaluation runs keeps evaluating free of effects, re-entrant or not.
  - An evaluation, a watch and a subscription change nothing as they start, so module code reading through a query of its own, an observation type composing a watch among it, may start them.
  - An observation starts while a query is evaluated, and observing, scheduling and measuring are what an observation type does, so its environment allows them.
- **Declined:**
  - A `domql` bound to the environment's window, which every query object it makes would have to carry; a caller passes `{ window: env.window }` as any caller does.
  - Refusing watches and subscriptions too, which would refuse an observation type built on a watch.

<a id="d55"></a>

## D55 — A transient measurement drains DOMQL's own observers, and is no member's

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `env.measureUnder(element, { class }, read)` adds the class, reads, restores the class attribute as it was, and drains every mutation observer DOMQL runs in the element's window of the records of that element's class attribute, handing each the rest ([C7](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)). An observation type measures through it while a watch runs; an operation's environment refuses it while a query is evaluated.
- **Why:**
  - A measurement under a class, as a column's wanted width under `max-content`, changes the page for the length of a read, and without draining every watch reading `matches`, `closest`, `first` or `all` would evaluate again after each.
  - DOMQL can drain only its own observers, which it made; a framework's own observers see the class come and go, as they would without DOMQL.
  - The class's change restores itself before a frame is laid out, so no resize or intersection is reported, and the records of other changes keep their delivery, a microtask later.
  - An observation type's measurement is the one change watching makes, restored before it returns; a member reads alone, so it never measures.
- **Since:** the read is synchronous and writes nothing, as [D98](#d98) records.
- **Declined:**
  - Any change beside one class, an inline style or an attribute, which no measurement asks for yet.
  - Muting DOMQL's observers for the read's length, which would lose a change the read itself makes.

<a id="d56"></a>

## D56 — Continuous measurement is an observation of each frame, held only while it is needed

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** DOMQL's `frame` observation of the window invalidates what reads it at the start of each animation frame's writes while it is held ([O3](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-observation)), so a watch reading it evaluates again in that frame. A module holds it through `env.observe` or a member naming it, and lets it go when the gesture or the pointer that needs it ends.
- **Why:**
  - Content moving under a still pointer, by an animation or a transform, changes nothing another observation reports, so only measuring each frame follows it.
  - An observation is what a member names and a module holds, and its sessions already end with their holders, so continuous measurement stops as the last lets it go.
  - Its cost was measured in Chromium: holding it costs about 0.03 ms a frame, and a watch reading 1,000 boxes through it about 2.2 ms, which the design records.
- **Declined:** A watch schedule that evaluates each frame, which would measure every member a query reads each frame, where the observation measures those that name it.

<a id="d57"></a>

## D57 — A module's state per document is its own, one across every instance

*November 2, 2026 · Superseded in part by [D99](#d99): one state across every instance, now one for each copy of the module's code*

- **Kind:** Contract.
- **Decision:** A module keeps its state for a document by `env.document` in a `WeakMap` of its own ([C8](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)), which is one for each document across every instance of DOMQL that registers the module. DOMQL holds no such state and offers no hook at a document's first use or last release.
- **Why:**
  - Each instance of DOMQL has a registry of its own, so state DOMQL kept would be one per instance, and two bundles on one page would each hold a copy; the module's code is one, wherever it is registered.
  - State a document keeps for its life, as the culture it accepted, is started before any request and never reset, which a hook at the last release would contradict; the module makes it on first meeting the document, and starts it as its code loads where it must come first.
  - A module that wants to stop work as its last behavior ends counts its own instances, which its start and its dispose see.
- **Since:** one for each copy of the module's code, as [D99](#d99) records.
- **Declined:** A store DOMQL keeps by module and document, with hooks at first use and last release, which would split one document's state between instances and reset what must outlive every request.

<a id="d58"></a>

## D58 — A member's history is its holder's, keyed by the operation's environment

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** An implementation's environment is one per operation ([C9](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)), so a captured member keys the history it keeps by its environment and its receiver.
- **Why:**
  - Nexo has a captured member's holder keep its history, and DOMQL's holder of an evaluation is its operation: a watch, a wait or a subscription. One environment for each, the same from its start to its end, is the key that names it, and goes with it.
  - A key a module derives from its environment needs no protocol: a `WeakMap` of its own lets it go with the operation.
- **Declined:** An identifier of the operation in the environment, which a module would key a map by anyway and never release.

<a id="d59"></a>

## D59 — A null argument skips a host call only where its parameter propagates null

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** DOMQL's documents say a skipped preparation is one where the receiver is null, or an argument whose parameter propagates null is null ([C11](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)); a null argument whose parameter accepts null is passed as it stands.
- **Why:** That is Nexo's rule, which DOMQL's preparation already followed, while its documents said any null argument skips the call. A behavior's options take null as a value, as a bound of null meaning the viewport, an heir of null meaning none, or a maximum length of null meaning no limit, and the wording must not tell a module author otherwise.
- **Declined:** A rule of DOMQL's own, which would make one parameter's null policy mean two things.

<a id="d60"></a>

## D60 — Nested options holding an element are Nexo's structured values

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** An option declared a structured type, written in place as an object expression, as `buttons = { container = viewport, step = 3 }`, is constructed as that type's data, its reference fields holding the elements they name, and reaches the implementation frozen ([C12](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)). DOMQL adds nothing: Nexo constructs it, from its language `1.0.0-alpha.36`.
- **Why:** A test settled that a structured option holding an element, written in place in a continuous execution's options and given null where its field is nullable, reaches the implementation as the structure its type declares, through `run` and through an update, and that a field of another type is refused as the request is resolved.
- **Declined:** An options form of DOMQL's own, which would repeat Nexo's construction of structures.

<a id="d61"></a>

## D61 — A kept function ends as the execution that keeps it ends

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** A host call's function argument reaches its implementation as a kept function, which Nexo's language `1.0.0-beta.20` designed for DOMQL ([C13](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-extension-contract)), as its [decisions](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/decisions.md#d49) record. DOMQL ends it as the execution keeping it ends: a continuous execution's instance ending or accepting other arguments, a once execution's answer settling, a subscription ending. Each call counts as an evaluation of the instance's, so what it reads reads alone.
- **Why:**
  - A running behavior keeps a test of what it hears, as a route's condition, and calls it inside each event's dispatch; data alone left every such test a protocol of the module's own.
  - DOMQL alone knows when what it started ends, so it disposes each prepared call then, and a call after that fails with Nexo's code, where it would read a page the caller has moved on from.
  - An instance that refuses an update keeps the arguments it ran with, so its functions stay open, and the update's are ended; one that accepts them leaves the old ones nothing to serve.
  - A cancelled once execution still runs until its answer settles, as its signal leaves it to, so its functions end then, never as the caller stops waiting.
- **Declined:** Ending a once execution's functions as its caller stops waiting, which would fail calls the execution still makes while it winds down.

<a id="d62"></a>

## D62 — An immediate watch handles a mutation in its delivery's checkpoint

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** An `immediate` watch's handlers run within the microtask checkpoint of the delivery that invalidated it, a mutation delivery's before any task or animation frame ([T1](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-timing)). DOMQL already ran them so; the specification now promises it, and a browser test proves it against a task, a timer and a frame asked for after the mutation.
- **Why:** A caller that must act on a mutation before anything else runs, as moving focus to an heir before focus is painted on the body, needs the promise, not the implementation's habit.
- **Declined:** Running the handlers inside the mutation observer's callback, which would evaluate once for each observer notified rather than once for the delivery.

<a id="d63"></a>

## D63 — A frame watch handles inside the frame, after the frame's writes, and owned writes keep their values there

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** A `frame` watch's handlers run inside the animation frame, among its reads, before the browser lays it out and paints it ([T2](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-timing)). An owned write keeping its value against another writer writes it again among the frame's writes, the phase module code writes in through `env.frame`, so the watches of that frame read it.
- **Why:**
  - A handler that measures and writes, as one placing a surface beside what it measured, must write before paint, which a frame callback does; a browser test proves the handler runs inside the frame and the resize its write causes is reported before the next.
  - Executions' writes and module code's in one phase before the frame's reads let every watch of the frame read one laid-out state, so a kept value never shows a frame late, and never forces a second layout.
- **Declined:** A phase after the reads for executions' writes, which would leave the watches of the frame reading what the writes then undo.

<a id="d64"></a>

## D64 — Executions carried out in one task keep their order

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** An execution's implementation is invoked within the call that carries it out, once its preparation has run, so executions carried out in one task are invoked in that order, each seeing what the ones before it changed ([T3](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-timing)).
- **Why:** Opening a dialog and then focusing within it works only in that order, in one task, since a field of a closed dialog is rendered nowhere; a caller that carries both out together needs the order promised. `executeAsync` and `run` already invoked their implementations so, and a browser test proves it both ways.
- **Declined:** Queuing executions to a microtask or a frame, which would separate them from the user's activation and from the task the caller ordered them in.

<a id="d65"></a>

## D65 — A host coalesces change sets by concatenating them

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** Change sets compose: the change sets of consecutive events, concatenated in order, are one change set from the first's snapshot to the last's, each item matched by its source throughout ([A2](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-api-and-host)). A host with one delivery in flight sends that concatenation, or the latest snapshot whole as one operation replacing the root. DOMQL computes no change set against an older snapshot.
- **Why:**
  - JSON Patch applies a document's operations one after another, and each change set is computed against the snapshot of the event before it, so an operation of a later change set reaches an item where the earlier ones left it. A test proves it over moves, changes inside moved items, additions and removals, keeping each item's object.
  - Item identity lives in metadata a result never holds, which is why a host couldn't compute a change set itself; concatenating needs none of it.
  - A minimal change set only bounds a delivery's size, a cost rather than a capability, and the snapshot sent whole bounds it too.
- **Declined:** `watch.changesSince(snapshot)`, which would keep the metadata of every snapshot delivered, and with it the elements its lists came from, for as long as the caller holds the snapshot. The design's [decisions not taken](docs/accepted/domql-design.md#decisions-not-taken) say what reopens it.

<a id="d66"></a>

## D66 — A refresh takes new samples where it is asked to, and delivering an equal result needs nothing new

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `refreshAsync({ resample: true })` has every maintained observation the watch's last evaluation read take a new sample, and evaluates once each has arrived ([A3](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-api-and-host)). A maintained observation type offers `resampleAsync()` to take one; one offering none is read as it stands. A failure to take one rejects the refresh with `DOMQL5022`. A refresh also takes a `signal`, which cancels its wait alone. `rebaseline` is declined.
- **Why:**
  - The browser reports an intersection after it lays a frame out, so a frame watch evaluates before the report of that frame, and a refresh after a load reads the sentinel where it was before the load: a refreshed `true` would start another load. A browser test proves the stale read and the new sample.
  - Only the observation knows how to take a sample anew, so it is the observation type's to offer; the `intersection` type observes its element again, which the browser always reports. A type whose sample is computed as it is read is current already, and offers none.
  - A shared observation takes one new sample for every watch holding it, so a refresh never makes another watch's member pending again.
  - A refresh that may wait for the browser should be cancellable, as `readyAsync` and `evaluateAsync` are.
- **Declined:** `refreshAsync({ rebaseline: true })`, a refresh that delivers an equal result. A caller that needs the result whatever it is reads `snapshot` once the refresh settles, the snapshot the next change set is computed against, so delivering it again would add a second way to do one thing.

<a id="d67"></a>

## D67 — An instant scroll answers at once, and a hidden document scrolls instantly

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** A scroll is instant where its behavior is `"instant"`, or `"auto"` where every box it may move computes `scroll-behavior: auto`, and it answers as the browser's method returns, waiting for no animation frame. For the window that box is the root element, whose `scroll-behavior` the viewport takes; for `scrollIntoView`, every scroll container among the element's flat-tree ancestors and the viewport. In a hidden document DOMQL asks the browser for an instant scroll whatever the behavior.
- **Why:**
  - A script audit found that where the browser's scroll method answers no promise, an instant scroll was answered after the frames the stillness check waits for, about three frames, though the browser had finished it as its method returned; a caller revealing items by the keyboard felt the delay. Chromium 156 answers a promise that settles at once for an instant scroll, as a probe measured, so the frames were waited for only in browsers whose methods answer none.
  - `scrollIntoView` under `"auto"` moves each scroll container that holds the element as its own `scroll-behavior` says, so it is instant only where every one of them, and the viewport, is; reading each ancestor's style costs little beside the scroll, and a smooth one anywhere waits as before. A body whose overflow goes to the viewport scrolls nothing of its own, and is left out.
  - A hidden document lays out no frame, so a smooth scroll there neither animates nor reports holding still, and its answer would wait until the document is shown. No one sees the animation, so the scroll is asked for as instant and answers at once. Headless Chromium keeps its document visible even with its window minimized, so a test reports the document hidden in its place.
- **Declined:**
  - Treating `"auto"` as smooth for `scrollIntoView` wherever any ancestor might be, which keeps the delay for the common case of no smooth box.
  - Waiting for `scrollend` in a hidden document, which fires nothing where nothing moves, as [D35](#d35) found.
  - Finishing at once a smooth scroll the document is hidden during: it resumes as the document is shown, and answers once it has ended, as any smooth scroll does.

<a id="d68"></a>

## D68 — A module is loaded on request through a loader by its name, before a query importing it is carried out

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `domql.registerModuleLoader(name, load)` registers the loader of a module by its name, and `domql.loadModulesAsync(modules)` loads, and registers, every module named that the instance doesn't hold yet: those a query object, a definition or a text imports, or those a list names ([A4](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-api-and-host)). A load under way is shared, a module held is never loaded again, and a failed load leaves nothing registered. No operation loads a module itself: a request importing a module that has a loader and is not loaded yet is refused with `DOMQL3007`.
- **Why:**
  - A host that receives queries from elsewhere, as across an interop boundary, knows which modules each needs only from its imports, and registers a module's code when a query first names it. A loader by name, kept by the instance, lets every library register its own modules' loaders independently, and the host load what any query imports without a table of its own.
  - Sharing a load under way and skipping what is held makes loading safe to ask for before every query, where a host's own `import()` and registration would race two queries naming one module into a second registration, which Nexo refuses.
  - `run` starts its execution before it returns, and `executeAsync` invokes its implementation within its call, keeping their order and the user's activation, so loading inside an operation would break both; the caller awaits the load first, and a forgotten load is refused with a code of its own at the import, rather than as a module Nexo doesn't know.
  - A loader that fails, or answers a module of another name, is reported at the module, with the failure as its cause; the next load asks the loader again, since a failed network fetch may succeed later.
  - Two auditors counted it a convenience, since a host can `import()` and register a module itself; it is built all the same, since the consumer's plan treats it as blocking and the races above are the host's to get wrong otherwise.
- **Declined:**
  - One loader for every module, given each name, which every library registering modules would have to share.
  - Loading inside `evaluateAsync` and `executeAsync`, which would make an execution's order and activation depend on whether its module was loaded yet.
  - Modules a module depends on, loaded by DOMQL from its declarations: a loader loads them first itself, through `loadModulesAsync`, since only it knows what its module names.

<a id="d69"></a>

## D69 — What DOMQL delivers reaches its handlers in the order it happens, across handles

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** An occurrence reaches every subscription listening before `deliver` returns, an event of `on` within its dispatch, and a watch's change as its evaluation completes; `run`, `update`, `dispose` and `executeAsync` take effect within their calls. So handlers hear what happens in the order it happens across handles, subscriptions and owners, and calls to several handles take effect in the order they are made ([A5](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-api-and-host)). The C# half's bounded queue, which never coalesces and fails on overflow, waits with it ([D46](#d46)).
- **Why:**
  - One press can dismiss one owner's scope and act on another's, and the host must hear the dismissal first, since the order of activations decides which scope takes precedence. DOMQL already delivered synchronously ([D51](#d51)), so the order holds; the specification now promises it across handles, and tests prove it for two owners, a slow handler among them, a watch's change after the occurrences of its task, and updates to several handles.
  - A caller that forwards across a boundary keeps the order by sending in the order its handlers are called, through one queue of its own; its bounds and transport are the caller's, as keeping a copy of a result has them.
  - That queue sends each as it is queued. A Blazor Web App of its own, Server and WebAssembly, flushed an editor's content on blur, through an occurrence a handler forwarded, beside a button's `@onclick`. Sent at once, the flush reached .NET before the click in every run. Through a queue that sent each only once .NET had completed the one before, an earlier flush still in flight held it back, and the click overtook it in every run. In either form, a .NET handler that awaits before applying lets the click run first, so an action that must see the content waits for it to be applied, which is the host's.
- **Declined:** A queue of DOMQL's own in JavaScript, which would delay every handler for a guarantee the synchronous delivery already gives.

<a id="d70"></a>

## D70 — Each target of a rendered element is the framework's or an owned write's, and a kept value yields to another holder

*November 2, 2026 · Superseded in part by [D83](#d83): a kept value yielding to any change within the two frames · Superseded in part by [D94](#d94): a committed position's holding, ended once the framework applied the commit*

- **Kind:** Contract.
- **Decision:** Ownership against a framework that renders the same elements ([A10](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-api-and-host)) is exclusive by target: each attribute, class, inline style property and text holds one value, the framework's or the latest owned write's. Owned writes gain `ownText({ value, restore, keep })`, which writes the data of the element's one text node in place. A holder that keeps its value writes it again against a patch, and yields to a writer that writes its own again in answer, within the two frames after, until an update writes the holder's again. Geometry a gesture commits is held with `restore = false` and ended once the framework has applied the commit. Module code holds what it writes through owned writes it runs with `env.domql`.
- **Why:**
  - A framework writes a whole `class` or `style` attribute as it renders, dropping a class or a property it doesn't know, but writes it once, when its own render changes; keeping the value against that patch, before paint, as [D63](#d63) has it, is no fight. A writer that keeps a value of its own, as module code holding the document's `lang` during a navigation does, writes again in answer to every write, and two such writers would alternate once a frame without end, so the holder yields: the consumer's correction asked that keeping never fight another holder. Tests prove both, in the simulated document and in Chromium, with an answer in a microtask and one in a frame of another instance's own.
  - A framework holds the text nodes it rendered and edits them later by reference; writing an element's `textContent` replaces its node and breaks that bookkeeping, so the text is written into the node the element holds, and an element holding other nodes is refused rather than cleared.
  - A committed position must stand as the gesture's holding ends and until the framework renders it, which `restore = false` and the occurrence's [acknowledgment](#d50) already give; keeping it during the commit undoes a render of the old position that comes before the commit is applied.
  - Module code writes natively, so it reaches the same holders by running an owned write through `env.domql`, as any caller does, rather than through a second API that would split one target's holders between two.
- **Declined:**
  - An isolated layer per component, as a stylesheet rule each, which a framework's inline style overrides anyway, and which CSS can't compose for one property; a class per component already isolates what each writes, and holders already hand a target back as each ends.
  - Refusing a second holder of a target, an exclusive owner enforced, which would break a replacement that starts before it disposes, as [D48](#d48) found for behaviors.
  - Telling a holder from a patch by the value it writes, which a class's presence can't tell; the time of the answer does, for every kind of target.
  - An owned-write tool of the environment's own for module code, which `env.domql` already reaches.

<a id="d71"></a>

## D71 — A subscription carries out its reactions inside each event's delivery, and hands their results to its handler

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `subscribe` takes `reactions`, a list of query objects each ending in a once execution ([A7](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-api-and-host)). For each event it projects, the subscription carries them out in their order, inside the event's delivery and before calling its handler, each bound to its own values and `event`, the event's projected value, for the subscription's owner. The handler's ready event carries `reactions`, a promise of each one's result, settling as `executeAsync`'s does. An event whose projection fails is reacted to by none. Several executions in one crossing are executions carried out in one task, which keep their order ([D64](#d64)).
- **Why:**
  - Writing the clipboard, sharing and playing need the user's activation, and selecting a field's text on focus must come before anything else runs, so a caller across a boundary, which hears the event only after a round trip, can't carry them out in time. A browser test proves a reaction runs inside a click's dispatch, with its activation, before the handler.
  - A route of a module's router delivers every action of a scope through one source, so a reaction reads the event's value, as `execute({ command = event.action })` does, rather than one subscription per action, which no source can filter.
  - The event is the trigger, so its handler hears of it first, with promises of the reactions' results that settle after it; a caller forwarding the event and then each result keeps every result after the event that triggered it, as the consumer's correction asked.
  - A reaction is a once execution like any other, so its result, failure and validation are `executeAsync`'s, its failure confined to its own promise.
  - In five paired rounds, projecting an event and making a small query measured within noise.
- **Declined:**
  - Reactions after the handler, which would leave the handler no promise of their results with the event.
  - Refusing as the subscription starts a reaction that would fail at every event: a reaction reading `event` resolves only once an event binds it, so it is resolved, and fails, as each event binds it, as `executeAsync` would.
  - A batch operation for several executions, which carrying them out in one task already orders.

<a id="d72"></a>

## D72 — A watch answers the element a list item came from, beside its result, never in it

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `watch.sourceOf(...path)` answers the reference the list item at the path in the watch's snapshot descends from, its provenance, as the element a row was projected from, and null where it descends from data or null, where no projection built its list, where the path reaches no item, and before the first snapshot ([A8](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-api-and-host)). A selected view answers it for a path relative to its part. A path ending at anything but a list's item is refused with `DOMQL2016`.
- **Why:**
  - A handler in the browser that lays out what a watch measured, as a gutter aligning its rows to the blocks of an editor, writes to the elements the items came from; the watch already knows each, from the provenance Nexo records to match items, so the caller needs no second query and no index of its own.
  - A result holds data alone, so it crosses a boundary and is compared as data; an element in it would break both, so the reference is asked for beside the result, and a caller across a boundary never meets one.
  - Asking the watch, rather than finding the element in every event's arguments, costs nothing for the events no handler asks about. It reads the snapshot the watch has now, which a handler has before it awaits anything, as it has `sender.snapshot`.
- **Declined:**
  - Elements in the result, or in a parallel structure in each event's arguments, which would cost for every event and every listener.
  - The immediate input of a projection, where an item came through several, rather than its provenance, the element the first projection read, which is what a handler writes to.

<a id="d73"></a>

## D73 — Delivery options: a delayed schedule a refresh flushes, reporting on parts, and a throttle that keeps the latest

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** A watch takes `schedule: 'delayed'` with a `delay`, evaluating once the delay has passed with no invalidation, and `reportOn`, the parts whose change alone has a snapshot reported, whole ([A9](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-api-and-host)). A subscription takes `throttle`, handing its handler at most one event each interval, the latest, a failed event never dropped, and the acknowledgment of a dropped occurrence rejecting with `DOMQL5024`. The early flush of a delayed watch is `refreshAsync()`. A subscription delivered by animation frame stays declined.
- **Why:**
  - An editor serializes its content once a burst of typing ends, so the delay restarts at each change and defers the evaluation itself, not only its delivery, as the consumer's correction asked. Its early flush, as the editor losing focus, evaluates now instead of at the schedule, which is what `refreshAsync()` already does; a caller refreshes in that event's handler, inside its dispatch.
  - An editor's state is reported as its selection changes, carrying its content too, so a watch compares the parts it reports on and reports the whole snapshot; a snapshot it doesn't report isn't kept, so the next is compared with the last reported, and live state's change sets stay relative to what its caller holds.
  - An inspector of every input decision shows the latest, so a throttle keeps the latest event of each interval and hands the first at once; every event is still projected in its dispatch, since what it reads is read then. A failure is never dropped, since nothing else would report it, and it hands over the event held before it, so order holds.
  - A subscription with reactions hands its handler every event its reactions ran for, so it takes no throttle, rather than leave the promises of dropped events' reactions to no one.
  - A frame would deliver events away from their dispatch, losing its moment and the user's activation, while a throttle paces by an interval and what a frame renders reads the latest value itself.
  - In twelve paired rounds against the commit before it, evaluating a small query, refreshing watches of 100 and 1,000 rows and projecting an event each measured within noise, their medians from 6% faster to 8% slower and every range crossing zero.
- **Declined:**
  - `flushOn`, a subscription that flushes a delayed watch, which a refresh in the caller's handler already does; the design's [decisions not taken](docs/accepted/domql-design.md#decisions-not-taken) say what reopens it.
  - A maximum wait for the delayed schedule, which no consumer asked for.
  - A subscription delivered by animation frame, as above.

<a id="d74"></a>

## D74 — An execution's lifetime is anchored to its element by its caller, with a watch of `attached`

*November 2, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `run({ anchor })`, a continuous execution disposed once its element has left the document a frame later ([A6](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#planned-api-and-host)), is declined. A caller watches `element.attached` and disposes the execution, and the watch, once it reads false, as the library guide shows.
- **Why:**
  - The composition is a few lines, every part of it DOMQL's already: `attached` follows the element through every shadow root, a watch scheduled by frame evaluates once the task that moved the element has ended, so a framework that removes and inserts it in one task leaves its execution running, and `dispose` ends both.
  - Built in, the option would hold the same observation for every execution, and decide for every caller how long a move may take; a caller that needs a longer grace, or none, chooses its schedule.
  - The consumer's survey found the host builds it from a watch of `attached`, and counts it optional.
- **Declined:** The option itself; the design's [decisions not taken](docs/accepted/domql-design.md#decisions-not-taken) say what reopens it.

<a id="d75"></a>

## D75 — DOMQL enters the beta at `1.0.0-beta.1`, with the C# half waiting for its design

*November 2, 2026 · Superseded in part by [D79](#d79): each version advancing for its own reason, for the specification version · Superseded in part by [D100](#d100): what may break before the release candidate · Superseded in part by [D106](#d106): its stage, the beta, and the numbering of later versions · Superseded in part by [D119](#d119): the C# half waiting for its design*

- **Kind:** Process.
- **Decision:** DOMQL enters its beta. The specification and the runtime both take `1.0.0-beta.1`. Later betas number on from it, `1.0.0-beta.N`, each version advancing for its own reason as before. The C# half (A1) and A5's queue wait for their design, as [D46](#d46) records.
- **The contract:** it is that of `1.0.0-alpha.318`, unchanged. The version advances because its promise does:
  - No breaking redesign is planned.
  - The limitations are documented: the C# half in the status's [outline](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#the-c-half), the [deferred work](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#deferred), and the design's [decisions not taken](docs/accepted/domql-design.md#decisions-not-taken), each saying what would reopen it.
  - A later version that breaks what this one allows says how to migrate, beside the break, in the [version history](VERSION-HISTORY.md).
- **The packages:** the sources declare `1.0.0-beta.1` before it is published, since it is the version due at publication. The [changelog](CHANGELOG.md) records each release, and the gate holds its newest entry, and both READMEs, to the versions the sources declare. The runtime is no longer numbered by the commit count, so CI checks out the gated commit alone.
- **Why:**
  - Every planned capability is implemented or declined but A1 and A5's queue. What callers use today, the JavaScript half, is complete.
  - The C# half is a client of that contract. It maps results onto records, drives the operations the JavaScript half offers, and carries across the boundary the order that half already keeps ([D69](#d69)). The questions D46 leaves open are its own: a host's own transport, records a field discriminates, and checking text without a parser in .NET. Should its design need more of the JavaScript half, that is an addition, which a beta allows.
  - Nexo holds the same stance: it is in its beta, as its [decisions](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/decisions.md#d27) record, while its tooling waits for its design, as its [status](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/features-status.md#tooling) records.
  - A caller reads `domql.info.versions` to learn what it can rely on. A beta runtime implementing an alpha specification would promise a stability its contract's version denies.
- **Declined:**
  - Waiting for the C# half. Its design has not started, and the JavaScript half would go without a promise until it ends.
  - A bare `1.0.0-beta` for the specification, as the release plan named it. Its second beta would then be `1.0.0-beta.1`, the name the first package already carries, for another contract.
  - Moving the runtime to the beta and keeping the specification at `1.0.0-alpha.318`. The promise is the contract's, and the specification's version names the contract.
  - An empty changelog until the first change after the beta, as the plan named it. The first release is itself an entry, and the gate can check only an entry that exists.
  - Giving the private `package.json` a version now. No npm package is made from it yet; it takes the runtime version when the npm package is made, as the status's [packages](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#packages) set out.

<a id="d76"></a>

## D76 — DOMQL moves to Nexo's language `1.0.0-beta.40`, following its result paths

*November 3, 2026 · In force*

- **Kind:** Contract.
- **Decision:** DOMQL builds against Nexo's `8129205`, its language `1.0.0-beta.40`, and its specification advances to `1.0.0-beta.2`. A selection steps into a dictionary and a pair as Nexo's result paths do, through a dictionary's `entries` and a pair's `key` and `value`.
- **Why:**
  - Nexo's maintenance sweep, its `1.0.0-beta.21` to `1.0.0-beta.40`, fixed faults a query and a module could meet: stack overflows, a hang, unsound typing of `Any`, and texts that read otherwise than they were written.
  - A selection checks its path with Nexo's `typeAt` and reads it with `valueAt`, which now step into the form a result holds a dictionary or a pair in, so a selection reaches every part a result holds.
  - Each break the move brings is one a beta allows with guidance: the [version history](VERSION-HISTORY.md#v1-0-0-preview-1) gives each its migration.
- **Declined:**
  - Staying on `1.0.0-beta.20`, which would keep the faults the sweep fixed.
  - Refusing a path into a dictionary or a pair in DOMQL's own check, as the specification said. A result holds them as `entries` and `key` and `value`, as a change set addresses them, so a selection that can't reach them would be the one operation that can't.

<a id="d77"></a>

## D77 — DOMQL builds against Nexo's releases

*November 3, 2026 · Superseded in part by [D109](#d109): the release pinned in `nexo.release`, and the tree the build extracts*

- **Kind:** Process.
- **Decision:** `nexo.release` pins a release of Nexo, `1.0.0-beta.1` first, and the build extracts the tree of its tag, `v1.0.0-beta.1`, where `nexo.commit` pinned a commit. Every link into Nexo names that tag, so the links move with the pin, `main` among the links it replaces. A link to another commit is a record of the past.
- **Why:**
  - Nexo now advances its language once per release and cuts each release as a signed tag, as its [D66](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/decisions.md#d66) records, so a release is what DOMQL can rely on.
  - A commit pin named one fix, and moving it rewrote a hash in 81 places across 21 documents.
  - A link to Nexo's `main` changes under DOMQL's documents, unseen.
- **Declined:** Waiting for Nexo's packages on a registry, which would keep DOMQL on a commit until they are published; the packages remain the next step, as [consuming the language](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#consuming-nexo) sets out.

<a id="d78"></a>

## D78 — The gate checks every link a document gives

*November 3, 2026 · Superseded in part by [D109](#d109): reading the pinned release from `.nexo`*

- **Kind:** Process.
- **Decision:** A test reads every document and checks each link it gives: to DOMQL's own documents, and into Nexo. A link into Nexo names the release `nexo.release` pins, read from `.nexo`, which holds its tree, or a commit the test names as a record of the past, read from the Nexo checkout's history; CI checks out Nexo's whole history for it. Each link's document must be there, and its anchor too, an `<a id>` or a heading's as GitHub writes it.
- **Why:**
  - Moving the pin rewrote 89 links into Nexo, each checked by a script outside the gate, so a broken one could reach `main`.
  - Nexo renames a section when its subject changes, and a link at the release DOMQL pins must reach what that release holds.
- **Declined:** Allowing a link to any of Nexo's commits, which would let a link meant to follow the pin stay behind it unnoticed.

<a id="d79"></a>

## D79 — A specification version collects the changes between two releases

*November 3, 2026 · In force*

- **Kind:** Process.
- **Decision:**
  - DOMQL's specification version advances at most once per release, as Nexo's language version does. The first change to DOMQL's contract after a release opens the next version's entry, which reads *Unreleased*, and each later change joins it. The release that first implements a version dates it.
  - A release is a signed tag, `v` and its version, on the commit that dates its changelog entry. Its packages are published from that tag.
  - `1.0.0-beta.2` is the first version collected so. The versions before it stand as they were declared.
- **Why:**
  - A version a caller relies on is one a release fixes, and DOMQL's version history and Nexo's language history now follow one rule, as Nexo's [D66](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/decisions.md#d66) records.
  - It narrows [D75](#d75)'s rule that each version advances for its own reason: the specification version's reason is now a release whose contract changed.
- **Declined:** Dating a release when its packages are published, which leaves a caller nothing to pin until a registry holds them; DOMQL's packages wait for Nexo's anyway.
- **Supersedes:** in part, [D75](#d75): each version advancing for its own reason, for the specification version

<a id="d80"></a>

## D80 — 1.0 waits for six requirements, and no new feature comes before it

*November 3, 2026 · Superseded in part by [D100](#d100): what may reopen a decision before the release candidate*

- **Kind:** Process.
- **Decision:**
  - DOMQL is 1.0 once it runs on Nexo's 1.0, its contracts are settled, the C# half is decided, its packages are published, Forma's scripts run on it, and a release candidate breaks nothing, as [what 1.0 requires](CONTRIBUTING.md#what-1-0-requires) sets out.
  - Until then, a change fixes, explains, speeds up or documents, or meets a requirement. A feature lands only where Forma's scripts need it, as a decision records.
- **Why:**
  - The beta promised no breaking redesign, but said nothing about when breaks end.
  - DOMQL's contract holds Nexo's language, so it can be no more settled than Nexo, which waits for its own 1.0 as its [D67](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/decisions.md#d67) records.
  - The planned capabilities came from reading Forma's scripts, so running them is the test of DOMQL's contract.
- **Declined:**
  - Making the C# half a requirement, which would hold 1.0 for a design the owner hasn't decided is needed.
  - Refusing every feature without exception, which would hold 1.0 for the one its own requirement, Forma's scripts, turns out to need.

<a id="d81"></a>

## D81 — A version history entry leads with examples of what changed

*November 3, 2026 · In force*

- **Kind:** Process.
- **Decision:** From `1.0.0-beta.1` on, each entry of the [version history](VERSION-HISTORY.md) leads with examples of what its version changed: a query's in a `domql` block, a caller's or a module's in a `js` block. Each line's comment says what it does at that version and what it did before. The entry's list follows them as the reference. Each example is run at its version when its entry is written; the gate doesn't run them.
- **Why:**
  - The list states each change precisely, but a caller migrating needs the line to write.
  - Nexo's language history follows the same rule, as its [D70](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/decisions.md#d70) records, and running its examples found what `1.0.0-beta.2`'s entry here misstated: a chain's limit counts terms, and a grouped chain is written `a + b + (c + d)`.
- **Declined:** Running the history's examples in the gate, which would make a record of the past change with later versions.

<a id="d82"></a>

## D82 — A query declares its bindings' types

*November 3, 2026 · In force*

- **Kind:** Contract.
- **Decision:** `domql.query(text, bindings, { types })` declares the type of a top-level binding by its notation, which Nexo's `createBindings` binds as its [declared types](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/spec/runtime/bindings.md#runtime-bindings) do. Every binding made from the query keeps the types, `with`'s, an execution's update and a reaction's, and the query keeps a copy of them.
- **Why:**
  - It is the feature the 1.0 freeze allows, as [D80](#d80) records: replacing Forma's scripts needs it. Forma's input router binds its routes as `List<FormaInput.Route>` and its overrides as a dictionary of structures, and its culture coordinator binds its starting state as a structure. Data typed from itself is of no module's type, so each was refused (NEXO3042), and routes whose families carry different fields could not be bound at all.
  - Nexo already captures data as a declared type, a map as a dictionary and a set as a list, and checks it, so DOMQL passes the types through and adds no rule of its own.
  - The types belong to the query, as its text does, so rebinding it never drops them.
- **Declined:**
  - Writing the data into the query's text, which makes a new definition for each value and resolves each anew.
  - A parameter declared `Any` and every binding normalized to one shape, which gives up the checks a declared type makes.
  - Types given to `with` alone, which would let one query bind the same parameter as two types.

<a id="d83"></a>

## D83 — A kept value yields only to a writer restoring its own

*November 3, 2026 · Superseded in part by [D94](#d94): its rules for a writer DOMQL doesn't run, a heuristic rather than a guarantee*

- **Kind:** Contract.
- **Decision:** A holder that keeps its value yields to another writer only where that writer's answer, within the two frames after DOMQL wrote the value again, restores the attribute or the text the target is part of as the writer left it. A write that leaves anything else is a patch, as a framework's render is, and the holder writes its value again, however soon it comes. This refines [D70](#d70), which yielded to any change within those frames.
- **Why:**
  - Replacing Forma's scripts holds classes on elements Blazor renders: a window's `is-dragging`, a drop zone's active class, a selection bar's active class. A component's class can change as it activates and again as it takes focus, two renders a frame or so apart. A Chromium test rendering the element a frame after DOMQL wrote the class again, then again, showed the holder yield to the second render and lose the class and the property for the rest of the gesture.
  - A framework writes an attribute only as its own render changes it, so it never writes the value it wrote just before. A writer keeping a value of its own, as module code holding `lang` does, restores that value. The whole attribute, a class list or a style declaration, tells the two apart, where the class's presence, which [D70](#d70) declined to judge by, can't.
  - The specification already called the other holder a writer that "writes its own value again in answer"; the implementation judged by the time of the answer alone.
  - In a Blazor Web App of its own, a component wrote its whole `class` with `setAttribute`, and only as its rendered value changed. Renders of a press's `pointerdown` and `focusin` handlers landed in one frame, which D70 already kept. Once the focus handler awaited 20 or 40 ms, its render came one or two frames after DOMQL's correction, and before this decision `is-dragging` was lost in 8 to 20 of 20 presses, Server and WebAssembly; after it, in none.
- **Since:** these rules are a heuristic beside a writer DOMQL doesn't run, as [D94](#d94) records.
- **Declined:**
  - A longer or shorter window, which only moves the render that is lost.
  - Yielding after several answers in a row, which still loses the class to a burst of renders during a press.
  - Judging by the class's presence or the property's value alone, which a render and a holder change alike.
- **Cost:** a writer that answers with a new value each time, as code animating the property a holder keeps does, is written against once a frame until the holding ends or is updated. Two such writers of one target is a conflict in the page; the holder that should give way holds with `keep = false`.
- **Supersedes:** in part, [D70](#d70): a kept value yielding to any change within the two frames

<a id="d84"></a>

## D84 — A definition keeps the resolutions of its 16 bindings used most recently

*November 4, 2026 · In force*

- **Kind:** Implementation.
- **Decision:** DOMQL keeps a definition's resolutions by resolution key, the most recently used last, and lets go of the one used least recently beyond 16. An operation goes on holding the resolution it was made with.
- **Why:**
  - Nexo's resolution key holds every bound string, Boolean and null, since a string can select what a member reads. An owned write updated with a new position each frame, as Forma's anchored popover is, bound a string never bound before at each update, and DOMQL kept a resolution for each for as long as the text was in use. A Chromium probe of 20,000 such updates kept 75.7 MB, about 3.9 KB an update, and disposing the execution released none of it. With the bound, 40,000 updates level off at about 1 MB.
  - An operation holds its resolution through its evaluator, so the cache only shares one between operations made from the same text and key; letting one go changes nothing any operation reads.
  - In paired Chromium runs of 1,000 steps of two updates, the median of nine runs after three warm-ups, an update cycling through 900 strings, which the unbounded cache held all of, went from 15 µs to about 35 µs, since each now resolves anew. One binding a new string each time stayed about 35 µs, and one binding a number written with its unit in the text, `value = $"{x}px"`, about 12 µs.
- **Declined:**
  - Keying a resolution by the bindings whose values decided it. Nexo folds a bound value through conditions, `??`, `and`, `or`, comparisons and computed names, so telling which values decided a resolution means tracking each use in Nexo, for about 20 µs an update a number binding saves today.
  - Releasing a resolution once no operation holds it, through weak references, which would make a repeated evaluation resolve anew whenever the collector ran between two.
  - A bound by the page's memory rather than by count, which no browser API offers to a script.

<a id="d85"></a>

## D85 — A holding that keeps its value keeps its observer through its updates

*November 4, 2026 · In force*

- **Kind:** Implementation.
- **Decision:** A holding that keeps its value keeps its one mutation observer through every update that holds the same target and keeps it still, and makes a new one only where an update moves it to another target or changes `keep`. DOMQL's own write leaves the observer nothing overwritten to answer, so the update's write costs a callback that returns at once.
- **Why:** A Chromium profile of an owned write updated each frame, as an anchored popover's `left` and `top` are, gave 18% of an update to creating its observer again. In paired runs of 1,000 steps of two updates, the median of nine after three warm-ups, an update binding a number went from 12.9 µs to 10.7 µs and 12.1 µs, and one binding a new string from 37.1 µs to 33.4 µs and 31.6 µs; one that keeps no value, which holds no observer, stayed within the runs' spread.
- **Declined:** An observer for each element, shared by its holdings, which would route every holding's callback through one and save nothing an update pays.

<a id="d86"></a>

## D86 — A watch promises its result, not how much of its query it evaluates

*November 4, 2026 · Superseded in part by [D95](#d95): what a watch wakes for, every read a full evaluation makes*

- **Kind:** Contract.
- **Decision:** Each time a watch evaluates, its result is the one a full evaluation of its query would give, and how much of the query it evaluates again to reach it is DOMQL's. A member's implementation is called as often as an evaluation needs it, never on a promise of one call each time. DOMQL still evaluates the whole query.
- **Why:**
  - 1.0 requires each deferred item and decision not taken to land without a break. Reviewing them found one promise that would make one a break: a watch "evaluates its whole query each time", so evaluating only what changed, the deferred incremental evaluation, would have broken a module counting on a call at each evaluation. Every other item lands as an addition or within the implementation.
  - A member already reads alone, and may already keep its result until its observations fire, so no correct module depends on the number of calls.
- **Since:** a watch wakes for every read a full evaluation makes, as [D95](#d95) records.
- **Declined:**
  - Adopting incremental evaluation now, which no workload has shown a need for, as the deferred item records.
  - Keeping the promise, which would leave incremental evaluation for 2.0.

<a id="d87"></a>

## D87 — A state is a property, read without a call

*November 4, 2026 · In force*

- **Kind:** Contract, approved by the owner.
- **Decision:**
  - DOMQL moves to Nexo's language `1.0.0-beta.41`, whose release is Nexo's `1.0.0-beta.2`, and follows its rule that a property names what its receiver is, has or is in, and a function does work, as Nexo's [D77](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/decisions.md#d77) records.
  - Every state DOMQL declares is a Boolean property, read without a call, `it.checked`: an element's `disabled`, `readonly`, `textEditable`, `focused`, `focusWithin`, `displayed`, `focusable`, `hovered`, `popoverOpen`, `checked`, `indeterminate` and `autofilled`, the document's `visible` and `focused`, the window's `canShare` and `hasClipboard`, and the ARIA view's `checked` and `disabled`. Each was a Boolean function.
  - Five take new names as they become properties:

    | Before | Now |
    | --- | --- |
    | Element `hover()` | `hovered` |
    | Element `focus()` | `focused` |
    | Document `focus()` | `focused` |
    | Window `share()` | `canShare` |
    | Window `clipboard()` | `hasClipboard` |

  - A member that takes an argument stays a function, whatever it answers: `contains(other)`, `hasPointerCapture(pointerId)`, `intersects`, `overlaps`, `matches`, and the indexers `class[…]` and `media[…]`.
- **Why:**
  - The owner's call, following Nexo's: a state is something the receiver is in, and `checked()` read as though checking were done.
  - A state was a function only so a query could pass it by reference, `where(Domql.checked)`, where a body reads as well, `where(it.checked)`.
  - Each new name says what the property reads. `hover` and `focus` are verbs, and `focus` names the execution that moves focus, which [D88](#d88) gives it. `share` and `clipboard` named the API, where the property says whether the window can share or has a clipboard.
  - Nexo's NEXO3017 writes the property to read where a query calls one, so each query that breaks is told what to write, and the [version history](VERSION-HISTORY.md#v1-0-0-preview-1) says how to migrate.
- **Declined:**
  - Keeping the functions beside the properties, which would give one state two members.
  - Keeping the old names as properties, `it.hover` and `it.focus`, which read as verbs, and where `focus` is the name the execution that moves focus takes.

<a id="d88"></a>

## D88 — An action is a function named by its verb

*November 4, 2026 · In force*

- **Kind:** Contract, approved by the owner.
- **Decision:**
  - Each built-in execution is a function named by the verb it carries out, called with its parentheses whether or not it takes an argument:

    | Before | Now |
    | --- | --- |
    | `takeFocus` | `focus` |
    | `writeClipboard` | `writeToClipboard` |
    | `readClipboard` | `readFromClipboard` |
    | `writeValue` | `replaceValue` |
    | `writeSelection({ start, end })` | `select({ start, end })` |

  - An execution that wrote a state one way or the other by a Boolean argument is two executions, each taking nothing and answering whether it changed the element: `writeMuted(muted)` is `mute()` and `unmute()`, and `writeIndeterminate(indeterminate)` is `markIndeterminate()` and `clearIndeterminate()`.
  - The implementations keep their keys' names in step with the declarations', and carry each out as before.
- **Why:**
  - With states as properties ([D87](#d87)), the member that does something is the function, so its name says what it does: `focus()` moves focus, and `focused` reads where it is.
  - A Boolean argument hid which way the call went; `mute()` reads as what it does, where `writeMuted(true)` read as writing a state.
  - `replaceValue` says the call answers the value it replaced, and `select` is the platform's own verb for a text control's selection, as the document selection's `select` is.
- **Declined:**
  - `check(true)` for the mixed state, which would set the mixed state through checking, where the DOM keeps `indeterminate` apart from `checked`.
  - Keeping `writeMuted(muted)` and `writeIndeterminate(indeterminate)` beside the pairs, which would give one change two members.

<a id="d89"></a>

## D89 — A query runs directly, in one call, or through a query object

*November 4, 2026 · In force*

- **Kind:** Contract, approved by the owner.
- **Decision:** A query runs in one of two ways: directly, in one call, or through the query object `domql.query` makes. Each operation that runs a query is an operation of `domql` too, taking the query's text or definition and its bindings first: `domql.evaluate`, `evaluateAsync`, `watch`, `executeAsync` and `run` take `(source, bindings, options)`, and `domql.subscribe` takes `(source, bindings, handler, options)`. Each is exactly the query object's operation on the query `domql.query` makes: its options hold the query's `types` beside the operation's own, which the operation is given without it. An operation answering a promise makes its query within it, so a request it can't make rejects it.
- **Why:**
  - The owner's call: a request carried out once, as `field.focus()` or a dialog's focus trap, made a query object only to call one method on it, `domql.query('field.focus()', { field }).executeAsync()`.
  - Every operation, not the executions alone, so the rule is one to remember: whatever a query object runs, `domql` runs directly.
  - It costs what making the query does, since Nexo keeps the definitions of the texts parsed most recently and DOMQL the resolutions of each definition.
  - An operation answering a promise reports every failure by rejecting it, a request it can't make among them, so a caller handles one path.
- **Declined:**
  - Shortcuts for the executions alone, which the owner's examples named, leaving the reader to remember which operations have one.
  - Options of the query and of the operation as two arguments, `(source, bindings, queryOptions, options)`, since the query's take one key, `types`, which no operation takes.
  - `with`, `select` and `resolve` on `domql`, which make or read a query object rather than run a query.

<a id="d90"></a>

## D90 — The focus is followed into every open shadow root it is within

*November 4, 2026 · In force*

- **Kind:** Contract, closing a gap between the specification and the runtime.
- **Decision:** A new observation type, `focus`, follows where the focus is in a document. It listens to the document and to every open shadow root the focus is within, moving its listeners as the focus moves, and observes the trees the focused element stands in, so the element's removal is heard. `focused`, `focusWithin`, `activeElement` and a selector testing `:focus`, `:focus-within` or `:focus-visible` all observe through it.
- **Why:**
  - A review found the gap. `activeElement` reads through open shadow roots ([D12](#d12)), but its watch heard `focusin` and `focusout` at the document alone. A focus move between two elements of one root reaches no further than that root, since its target and its related target both retarget to the root's host, so a watch kept reporting where the focus had been while a fresh read answered where it was.
  - The specification already said removing the focused element changes these members. Firefox and WebKit fire no event for it, so the runtime now observes the removal itself.
  - Between a `focusout` and the next `focusin`, the focus rests on the body. A root keeps its listener until the focus settles on an element, so the `focusin` inside it is still heard.
- **Tested** in Chromium, Firefox and WebKit: a move inside one root, across nested roots and back, a move made by script, and the focused element removed, each watched and read afresh. Before the change, three of the four cases failed in Chromium.
- **Declined:**
  - Listening in the capture phase at the document, which hears no more: the event's path stops at the root.
  - Listening to every shadow root in the document, which costs a listener for each, whether the focus goes there or not.
- **Supersedes:** in part, [D12](#d12): how a move of the focus is heard; [D26](#d26): how a selector testing focus hears it move

<a id="d91"></a>

## D91 — A box's style says which way its axes run, and an offset stays within its range

*November 4, 2026 · In force*

- **Kind:** Contract.
- **Decision:** Which way a box's scroll axes run is read from its style alone: its writing mode and direction, a reversed `flex-direction` along a flex container's main axis, and `flex-wrap: wrap-reverse` along its cross axis, each reversal undoing another. `scroll` and the scrolls of [D35](#d35) both read it. An offset is held between 0 and `extent - viewport`, so a position past either end reads as that end.
- **Why:**
  - A review found two faults. A reversed axis was recognized only once its position was below 0, so at exactly 0 a `column-reverse` list took `scrollTo({ block = 40 })` as a scroll to `+40`, which the browser held at its origin. And `scroll` read the position without its sign, so an elastic overscroll bouncing past the start of a reversed axis read as progress into the content.
  - A position can't say which way an axis runs: a reversed axis reads 0 at its origin, and a normal one reads below 0 while it bounces past its start.
- **Tested** in Chromium, Firefox and WebKit: a `column-reverse` list scrolled from 0, read back, scrolled by more and returned to 0, a `row-reverse` list under LTR and under RTL, a `wrap-reverse` container's cross axis, and a normal list. Before the change, the three reversed cases failed in Chromium.
- **Declined:**
  - Probing an axis by writing a position and reading it back, which scrolls the box and fires its `scroll` event.
  - Keeping a position below 0 as a sign of a reversed axis beside the style, which misreads a normal axis's overscroll.
- **Supersedes:** in part, [D9](#d9): its offset, held within its range rather than read without its sign, and which way an axis runs, read from the box's style; [D35](#d35): which way an axis runs, read from the box's style alone

<a id="d92"></a>

## D92 — What engines decide differently is tested in each engine

*November 4, 2026 · In force*

- **Kind:** Process.
- **Decision:** The gate's browser run tests what browser engines decide differently in Chromium, Firefox and WebKit, through `tests/vitest.engines.config.js`, beside the tests of layout it runs in Chromium alone. A test belongs there where its result is an engine's: where a focus event inside a shadow root reaches, which events removing the focused element fires, where a box's scroll origin lies.
- **Why:**
  - The review asked that the focus and scrolling cases run in all three engines, and running them found differences a Chromium-only run hides. WebKit focuses no button on a click, as Safari doesn't. Firefox snaps a scroll position to the device's pixels, −39.82 for −40. Chromium fires `focusout` as the focused element is removed, which Firefox and WebKit don't.
  - Running every browser test in every engine would triple the gate's browser run for layout no engine decides differently.
- **Declined:** WebKit and Firefox for every browser test, until a test of layout needs them.

<a id="d93"></a>

## D93 — A delivery inside a handler reaches every subscription first, and an acknowledgment rejects at the first failure

*November 4, 2026 · In force*

- **Kind:** Contract, narrowing a guarantee the specification overstated.
- **Decision:** Delivering is synchronous and depth-first. An occurrence a handler delivers while it handles another reaches every subscription before the delivery around it calls its next handler, so a later subscription hears the nested occurrence first: A1, A2, B2, B1. Consecutive deliveries keep their order for every subscription. A throttled subscription hands its handler the latest ready occurrence instead, and one made during a delivery hears from the next. An acknowledgment rejects with the first failure as it happens, while others may still be applying the occurrence.
- **Why:**
  - A review exercised the delivery with two subscribers and found the trace A1, A2, B2, B1, where the specification said each subscription hears occurrences in the order they are delivered. The runtime is right for a synchronous delivery, which must call every handler before `deliver` returns; the promise was wrong.
  - A caller deciding whether to deliver again reads the acknowledgment, so it must know a rejection says nothing of the other subscriptions.
  - Tests now hold both: the nested trace, consecutive order, and a rejection while another handler is still applying.
- **Declined:** Queueing a nested delivery until the outer one ends, which would make `deliver` answer before its handlers ran, and break handling inside the native dispatch ([D51](#d51)).

<a id="d94"></a>

## D94 — An outside writer is judged by a heuristic, and a committed position is let go of once its host confirms the render

*November 4, 2026 · In force*

- **Kind:** Contract, narrowing [D83](#d83) and [D70](#d70).
- **Decision:**
  - D83's rules for a writer DOMQL doesn't run, a value written again in answer and a render within two frames, are a heuristic: a framework replaying a class string and an independent writer defending it make the same mutations. Two of DOMQL's own holdings hand a target over exactly, through the holder stack.
  - A position a gesture commits is held with `restore = false` until its host confirms that the framework's render of the committed value has reached the page, as by a command to the behavior after that render. The occurrence's acknowledgment says only that its handler applied it, which may be no more than asking for the render.
- **Why:** A review found both overstated. D83's measured improvement beside Blazor stands, but it can't be a guarantee about writers it can't tell apart. And a handler that only queued a render had acknowledged an earlier step than the geometry reaching the page, so ending the holding on the acknowledgment could show a frame of the old position.
- **Declined:** A general protocol for outside writers to announce themselves, which no framework speaks.
- **Supersedes:** in part, [D70](#d70): a committed position's holding, ended once the framework applied the commit; [D83](#d83): its rules for a writer DOMQL doesn't run, a heuristic rather than a guarantee

<a id="d95"></a>

## D95 — A watch wakes for what a full evaluation would follow

*November 4, 2026 · In force*

- **Kind:** Contract, strengthening [D86](#d86).
- **Decision:** A watch's result at each evaluation is a full evaluation's, and it also wakes for every read a full evaluation makes: a local its result never uses, and the condition of a branch whose result stays the same. A member that keeps a history for each watch behaves as under a full evaluation.
- **Why:** "The same result as a full evaluation" left out what a consumer relies on as much: which later changes wake the watch. [D19](#d19)'s `let edited = panel.text` before a geometry read exists to have an edit read the geometry again. An optimizer could give today's geometry, drop the unused local, and miss tomorrow's edit. Two tests now hold it through what a watch reports: a member whose observation misses a value is read anew after an edit an unused local reads, and after a branch's condition changes while its result stays equal.
- **Declined:** Promising every member is evaluated each time, which would close incremental evaluation off.
- **Supersedes:** in part, [D86](#d86): what a watch wakes for, every read a full evaluation makes

<a id="d96"></a>

## D96 — `focusable` answers whether an element can take focus, never Tab's order

*November 4, 2026 · In force*

- **Kind:** Contract, correcting [D14](#d14).
- **Decision:** `focusable` reads whether an element can take focus, as HTML's focusable areas decide. Whether the Tab key reaches it, and in what order, is sequential focus navigation, which a module that navigates focus owns. DOMQL suggests no formula for it.
- **Why:** D14 declined a `tabbable()` by suggesting `it.focusable() and (it["tabindex"] ?? "0") != "-1"`. A review found that formula accepts `tabindex="-2"`, which keeps an element out of the Tab order as `-1` does, and the browser's order counts more than `tabindex` besides.
- **Declined:** A corrected formula, which would still not be the browser's order.
- **Supersedes:** in part, [D14](#d14): the formula it suggested for Tab's reach

<a id="d97"></a>

## D97 — Three selections follow three contracts

*November 4, 2026 · In force*

- **Kind:** Record, correcting [D20](#d20).
- **Decision:** D20 is read as three contracts:
  - **An element's `selection` and `hasSelection`,** a text control's or an editable element's, are observable.
  - **The document's `selection`** is partly observable: the nodes holding the selection removed from a shadow tree collapse it unobserved.
  - **A live `Range`'s members** are partly observable: a range other than the selection's that the page's code moves, and a change inside a shadow tree, are missed.
- **Why:** D20 declined "keeping `selection` and `hasSelection` partly observable" while its own reasons left the document's selection partly observable, as the declaration says. A review found the record read as if every selection were observable. The specification already states each; the record now names which is which.
- **Supersedes:** in part, [D20](#d20): which of the selections are observable

<a id="d98"></a>

## D98 — A transient measurement's read is synchronous and writes nothing

*November 4, 2026 · In force*

- **Kind:** Contract, completing [D55](#d55).
- **Decision:** The `read` of `measureUnder` is a synchronous measurement that writes nothing. A class it adds is undone with the rest of the attribute, and a promise it answers is answered after the class is gone. A measurement of another class nested inside one restores the attribute as it found it, and a `read` that throws leaves it restored.
- **Why:** The runtime restores the whole class attribute after the read and drains that element's class records, so a class the read added was lost without a word. A review asked that the contract say so, and that restoration after a failure and a nested measurement be tested. Tests now hold all three.
- **Declined:** Keeping a class the read writes, which would have the measurement's own class records drained beside a write a watch needs to hear.

<a id="d99"></a>

## D99 — A module's state per document is one for each copy of its code

*November 4, 2026 · In force*

- **Kind:** Contract, qualifying [D57](#d57).
- **Decision:** A module keeps its state per document in a `WeakMap` of its code's own, so it is one across every instance of DOMQL that registers that copy of the code. Two copies, bundled apart, are two modules with a map each. A service the whole document shares, as one routing its input or coordinating its culture, is loaded once to coordinate.
- **Why:** D57 said "one across every instance", which a review found true only for one copy of the code.
- **Declined:** A registry global to the page, which no consumer needs to coordinate two copies.
- **Supersedes:** in part, [D57](#d57): one state across every instance, now one for each copy of the module's code

<a id="d100"></a>

## D100 — Until the release candidate, a fault, an ambiguity or a measured cost may reopen a decision

*November 4, 2026 · In force*

- **Kind:** Process, revising [D75](#d75) and [D80](#d80).
- **Decision:** Until `1.0.0-rc.1`, a decision may be replaced where a demonstrated fault, an ambiguous public contract or a measured cost that grows with a page justifies it, whether or not Forma has met it. Its version's entry says how to migrate, and Forma moves with it. From `1.0.0-rc.1` on, nothing breaks before 2.0. Forma's scripts running on DOMQL stays a requirement of 1.0.
- **Why:** A review asked that DOMQL keep a demanding first consumer without making it the only reason to change. This review is the case: the focus gap and the reversed axis were faults Forma's scripts hadn't hit yet.
- **Declined:** Changing only what Forma meets, which would carry a fault a second consumer finds into 1.0.
- **Supersedes:** in part, [D75](#d75): what may break before the release candidate; [D80](#d80): what may reopen a decision before the release candidate

<a id="d101"></a>

## D101 — Retained memory is reported apart from allocation

*November 4, 2026 · In force*

- **Kind:** Process, refining [D45](#d45).
- **Decision:** A measurement of a change reports the memory it retains apart from what it allocates, and a cache's bound, as D84's 16, stays the implementation's setting, never a caller's guarantee.
- **Why:** D84 showed why: cycling through strings it had kept became slower, yet the bound ended growth that outlived disposal, 75.7 MB retained after 20,000 distinct strings against a plateau near 1 MB. Read together, the two numbers would have hidden the fix.

<a id="d102"></a>

## D102 — A transient measurement drains only the observers that could record its class

*November 5, 2026 · In force*

- **Kind:** Implementation, measured.
- **Decision:** `MutationObservers` keeps each observer by the nodes it observes in a way that records a class's change: attributes observed, with no filter or one naming `class`. A measurement drains only those watching the element itself, or an ancestor with `subtree`, and every other observer keeps its normal delivery.
- **Why:** A review's workload found a measurement walking and draining every observer its window runs, growing with them: 2 ms a measurement beside a watch of 10,000 rows, an observer a row, so fitting 20 columns took 40 ms and allocated 28 MB.
- **Measured** in five paired rounds against the commit before it, in Chromium:
  - 101, 1,001 and 10,001 observers: a measurement reading a width took 72 → 50.5, 246 → 50.5 and 1,997 → 50.5 µs, and allocated 14.6 KB → 0.7 KB, 142 KB → 0.7 KB and 1.41 MB → 0.6 KB.
  - No observer: unchanged, 46.5 → 47.0 µs, within the noise.
  - Retained memory once a 10,000-row watch is disposed: 628 → 632 KB, within the noise, and both plateau over 40 watches.
- **Declined:** Two first forms that allocated per measurement where no observer watched, a set of candidates and an iterator, which cost 200–370 bytes there.

<a id="d103"></a>

## D103 — An unheard or dropped occurrence rejects with an error made once

*November 5, 2026 · In force*

- **Kind:** Implementation, measured.
- **Decision:** A behavior keeps one rejected promise for each running instance and source while no subscription hears it, `DOMQL5017`, made on the first unheard occurrence, marked handled, and let go of as a subscription starts listening or the instance ends. A throttled subscription makes its `DOMQL5024` failure once for the call it projects through. Each rejection keeps its code, message and location.
- **Why:** A review's workload found an occurrence no subscription hears costing about 4.5 times one that a subscription applies, and a throttled subscription about 5 times an unthrottled one: almost all of it was a `NexoError` made for each, its stack written as Nexo makes it.
- **Measured** in five paired rounds against the commit before it, in Chromium: a move no subscription hears 13.95 → 0.20 µs and 4,661 → 244 bytes; one a subscription throttles 16.38 → 3.15 µs and 7,593 → 3,248 bytes; four subscriptions, one throttled and one slow, 24.80 → 10.38 µs. One unthrottled subscription is unchanged, within the noise, and so is the memory a run and disposal of 1,000 to 6,000 behaviors retains.
- **Declined:** A rejection without a stack, which would differ from every other failure Nexo and DOMQL raise.

<a id="d104"></a>

## D104 — An update finds its location only where a failure needs it

*November 5, 2026 · In force*

- **Kind:** Implementation, measured.
- **Decision:** A continuous execution's preparation carries its resolution and its pointer, and its handle finds the location only for an update's failure and once as an instance starts, for its start's failures and its `deliver`.
- **Why:** A review's drag workload found every update finding a location only a failure reads, about 9% of a numeric update.
- **Measured** in five paired rounds against the commit before it, in Chromium: an owned write's update binding a number 10.95 → 9.95 µs, every pair 7.3% to 12.7% faster, and 5,196 → 4,971 bytes; one binding a new string 2.7% faster, within the noise. The drag's frame time is unchanged, within its noise.
- **Declined:** A getter finding it on first read, which allocated its closure and accessor on every update, 6% more a numeric step.

<a id="d105"></a>

## D105 — One subscription's acknowledgment is the delivery's

*November 5, 2026 · In force*

- **Kind:** Implementation, measured.
- **Decision:** Where one subscription hears an occurrence, `deliver` answers that subscription's acknowledgment itself, fulfilled with nothing as the occurrence is applied or rejected with its failure, as joining it alone with `Promise.all` would. Two or more are still joined.
- **Why:** A review's workload found the join costing about 13 to 15% of an occurrence one subscription hears, the most common delivery.
- **Measured** in five paired rounds against the commit before it, in Chromium: a move one subscription hears 3.00 → 2.38 µs and 2,938 → 2,493 bytes, one delivered as it is 2.25 → 1.75 µs, one with a slow handler 3.83 → 3.30 µs; four subscriptions unchanged, within the noise, and so are the acknowledgments outstanding and the memory retained.

<a id="d106"></a>

## D106 — DOMQL leaves the beta for the preview

*November 5, 2026 · Superseded in part by [D122](#d122): the rules DOMQL follows, FormaUI Versioning's*

- **Kind:** Process, approved.
- **Decision:** DOMQL follows [FormaUI Versioning `v1.0.0-preview.1`](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/README.md), whose [stages](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/docs/versions.md#stages) are preview, release candidate and stable. Its first release leaves the beta: the runtime, `1.0.0-beta.1`, and the specification, `1.0.0-beta.2`, both unreleased, take `1.0.0-preview.1`, which SemVer orders after every beta, and so do the changelog's and the version history's unreleased entries. Later previews number on from it, `1.0.0-preview.N`.
- **Why:**
  - The owner's call: every FormaUI project versions by one set of rules, and those rules name no beta.
  - The preview's promise is the beta's, as [D75](#d75) and [D100](#d100) set it: a decision may be replaced until `1.0.0-rc.1`, a break says how to migrate, and from `1.0.0-rc.1` on nothing breaks before 2.0. Only the name changes.
  - DOMQL has never been released, so no tag or published version carries a beta.
- **Declined:** Keeping the betas until the release candidate, which would leave DOMQL outside the rules Nexo and Forma follow.
- **Supersedes:** in part, [D75](#d75): its stage, the beta, and the numbering of later versions

<a id="d107"></a>

## D107 — DOMQL releases by FormaUI Versioning's path

*November 5, 2026, its promotion replaced by the release command, and `main`'s `Promotion` check by the rule that only the admins update `main`, by [D136](#d136) · Superseded in part by [D110](#d110): its declining of an npm package · Superseded in part by [D122](#d122): the rules DOMQL follows, FormaUI Versioning's · Superseded in part by [D123](#d123): the pushes and pull requests each gate runs on · Superseded in part by [D136](#d136): its promotion, and `main`'s `Promotion` check*

- **Kind:** Process, approved.
- **Decision:** DOMQL follows [FormaUI Versioning `v1.0.0-preview.1`](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/README.md) for its branches, commits, releases and packages, as it does for its stages ([D106](#d106)). [Contributing](CONTRIBUTING.md#versions-and-releases) states what the rules leave to DOMQL.
  - **Branches.** `dev` holds the integrated work, `candidate` the release's candidate, and `main` the latest release, advancing only by promotion. `dev` and `main` require `ci.yml`'s `Gate`, and `main` the `Promotion` check too, as Nexo's do.
  - **Gates.** The fast gate, `./build.ps1 -Browser`, runs on every push but `main`'s and on every pull request. The full gate, `./build.ps1 -Browser -Full`, runs on a push to `candidate`: it packs the package and its symbols, checks each against the files `scripts/packages` lists, installs the package outside the repository from a local feed, and keeps them for the release.
  - **Releases.** A pull request into `main` runs Versioning's promotion check, and a release tag's push its release check. `release.yml` then publishes the package the full gate built, attached to the tag's GitHub release with its digest, to nuget.org through trusted publishing, from the `release` environment, which only `v*` tags deploy to.
  - **Packages.** The NuGet package records its source through Source Link, ships its symbols, links its release notes to its changelog entry and validates itself. DOMQL publishes no npm package until it consumes Nexo's published packages, and a package of DOMQL's that depends on Nexo's names the lowest Nexo version it works with, since Versioning asks an exact version only of a package of the same project.
  - **Links.** A document links into Versioning at its release's tag, and a workflow calls its actions by that release's commit, with the tag beside it; the link test holds every one to one release.
- **Why:**
  - The owner's call: every FormaUI project releases by one set of rules, and works the same way.
  - Verifying the package as consumers receive it found it delivering the build's `global.json` to every consumer as content.
  - The bundle carries Nexo inside it, so the NuGet package needs nothing of Nexo's published, and DOMQL's first release need not wait for Nexo's.
- **Declined:**
  - Publishing an npm package now, whose sources import `@formaui-net/nexo` by name and would need DOMQL's bundle to stop carrying the language, the work [consuming the language](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#consuming-nexo) plans.
  - Keeping `publish.ps1` beside the full gate: one command packs and verifies what a release publishes.

<a id="d108"></a>

## D108 — DOMQL builds against Nexo's first preview

*November 5, 2026 · Superseded in part by [D109](#d109): the pin in `nexo.release` · Superseded in part by [D114](#d114): the Nexo release DOMQL builds against*

- **Kind:** Contract, approved.
- **Decision:** `nexo.release` pins Nexo's release `1.0.0-preview.1`, of language `1.0.0-preview.1`, and DOMQL's documents link to Nexo's at its tag. DOMQL's `1.0.0-preview.1` describes DOMQL on that language, so `domql.format` writes an empty line between a body's last local and its `return`, as Nexo's [D83](https://github.com/FormaUI/Nexo/blob/v1.0.0-preview.5/docs/decisions.md#d83) records.
- **Why:**
  - DOMQL's first release runs on a released Nexo, and Nexo's first preview is its newest release.
  - The language changed nothing a query relies on: a body's canonical text changes, and reads back as the same definition.
- **Declined:** Releasing DOMQL on Nexo's `1.0.0-beta.2`, a stage FormaUI Versioning no longer names, beside a DOMQL in its preview.

<a id="d109"></a>

## D109 — DOMQL builds against Nexo's npm package

*November 5, 2026 · Superseded in part by [D114](#d114): the version of Nexo's package DOMQL depends on*

- **Kind:** Process, approved.
- **Decision:** DOMQL depends on `@formaui-net/nexo` from npm at `^1.0.0-preview.1`, the lowest version it works with, as [D107](#d107) sets out, and its lock installs that release; a test holds the two to one version. `nexo.release`, and the tree the build extracted into `.nexo` ([D77](#d77)), are gone. CI checks Nexo out at the release's tag, and the link test reads Nexo's documents there, from the checkout's history ([D78](#d78)). `NEXO_SOURCE` links a Nexo checkout's working tree in the package's place, as it linked `.nexo`.
- **Why:**
  - Nexo's packages are published from its `1.0.0-preview.1`, so the step D77 left for them can be taken.
  - DOMQL's npm package declares Nexo's as a dependency, which `file:.nexo` can't be: a consumer has no `.nexo`.
  - The tests run against the package a consumer installs, as [consuming the language](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#consuming-nexo) plans, whose integrity the lock records as Nexo's release published it.
  - The release is named where npm reads it, `package.json` and its lock. `nexo.release` named it a third time, and the lock's entry for `.nexo` had stayed at `1.0.0-beta.1`, unseen.
- **Declined:**
  - Keeping `file:.nexo` and rewriting the dependency as the package is packed, so the repository would never state the dependency its package declares.
  - Keeping `nexo.release` beside the lock, a third file naming one release.
- **Supersedes:** in part, [D77](#d77): the release pinned in `nexo.release`, and the tree the build extracts; [D78](#d78): reading the pinned release from `.nexo`; [D108](#d108): the pin in `nexo.release`

<a id="d110"></a>

## D110 — DOMQL publishes its sources to npm

*November 5, 2026 · In force*

- **Kind:** Process, approved.
- **Decision:** `@formaui-net/domql` holds DOMQL's ES module sources and their declarations, `src/domql.d.ts`, which import Nexo from `@formaui-net/nexo`, the dependency it declares at the lowest version DOMQL works with ([D109](#d109)). It carries the runtime version from `1.0.0-preview.2` on, and `release.yml` publishes it under its stage's dist-tag through trusted publishing, as Nexo's is. The bundle, with Nexo inside it, stays the NuGet package's. It replaces what [D107](#d107) declined.
  - **Verification.** The full gate packs it, checks its files, and installs it into a Node project with Nexo's package from npm, which resolves a query, finds DOMQL's `NexoError` to be Nexo's own, and type-checks against the declarations.
- **Why:**
  - The owner's call: DOMQL is on npm as Nexo is, and being on both feeds, tested as consumers install them, is what 1.0 requires.
  - Nexo's npm package is published, so DOMQL's depends on it rather than carrying the language: a host that installs both loads one Nexo, and catches one `NexoError`.
  - Sources are what Nexo's npm package ships, and what a bundler or an import map resolves. The bundle is the NuGet package's build output.
  - `1.0.0-preview.1` is released, and a release's packages are fixed once it's published, as FormaUI Versioning's [publication](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/docs/releases.md#publication) sets out, so the npm package is the next release's.
- **Declined:**
  - Shipping the bundle on npm: it carries Nexo inside it, so a host that installs Nexo too would load two, each with its own `NexoError`.
  - Publishing an npm package of `1.0.0-preview.1` from another commit, which would give a fixed release a package its full gate never built.
  - Waiting for the NuGet package to depend on Nexo's as well, which changes how a .NET application serves the language, and which [the roadmap](docs/roadmap.md#8-the-nuget-package-depends-on-nexos) plans on its own.
  - Moving npm's `latest` to a preview, so the package's page shows it rather than the deprecated placeholder that holds `latest` until 1.0: a pre-release would become the default install, which [FormaUI Versioning's publication](https://github.com/FormaUI/Versioning/blob/v1.0.0-preview.1/docs/packages.md#publication) forbids. npm's page shows the version `latest` names, so it shows the placeholder's deprecation, as `npm install @formaui-net/domql` warns, naming `@preview`.
- **Supersedes:** in part, [D107](#d107): its declining of an npm package

<a id="d111"></a>

## D111 — `size` is the box as drawn, and `layoutSize` the box as laid out

*November 30, 2026 · Superseded in part by [D117](#d117): `layoutSize` of a box of no size*

- **Kind:** Contract, correcting a fault; a feature Forma's scripts need, as [what 1.0 requires](CONTRIBUTING.md#what-1-0-requires) allows.
- **Decision:**
  - `size` stays the border box as it is drawn, transforms applied, as `rect` measures it, and is partly observable. It misses a transform or an animation, its own or an ancestor's, and the size of an inline box.
  - `layoutSize`, a new member, is the border box as layout gives it, along the writing mode's axes: `LogicalSize { inline, block }`. It reads a maintained observation of its own, `layoutSize`, which samples the browser's resize observation, so it is observable. It is null where the element is laid out as no one box, or, as [D117](#d117) records, as a box of no size, and pending until the browser's first report. Chromium, Firefox and WebKit each make one for a box of any size, a hidden or a detached element included, as they lay the page out, so an element of a hidden document waits until the document is shown, as one `intersects` reads does.
- **Why:**
  - `size` read `getClientRects()`, the box as drawn, but its one observation was the resize observer, which reports the box as laid out. A transform changed `size` with nothing observing it, while the specification called it observable. In Chromium, a watch of `size` stayed at 200×50 after `scale(0.5)`, where a refresh read 100×25.
  - Forma's stepper reads a box's size from C# to decide whether its steps' names fit. It needs the size layout gives the box, along its writing mode, which no member answered.
  - A maintained member waits for the browser's first report, so a watch's first snapshot is the size as laid out. A script that read the box as drawn first, then corrected it, sent a wrong size and a second crossing under a transform.
- **Breaks:** a watch of `size` is refused unless it accepts partial observation (`DOMQL3003`). It migrates by accepting partial observation, or by watching `layoutSize`, where the size as laid out is what it needs.
- **Declined:**
  - Making `size` the box as laid out. A synchronous read can't give the untransformed, fractional border box for every box, and `size` would then disagree with `rect`.
  - A maintained `size`. `evaluate` would answer null for it until the browser's first report, breaking every synchronous read of it.

<a id="d112"></a>

## D112 — `autofilled` follows an animation the page starts on a filled field

*November 30, 2026 · In force*

- **Kind:** Contract, extending [D17](#d17); a feature Forma's scripts need.
- **Decision:** `autofilled` also observes `animationstart` and `animationcancel` on its field. A page whose style starts an animation on a field as the browser fills or empties it, as a rule for `:autofill` naming one does, is then followed. It stays partly observable: a fill with no event and no such animation is still missed.
- **Why:**
  - Forma now watches whether a field is autofilled from C#, to render its filled state. It relies on its own stylesheet's animation on `:autofill`, the one signal a browser gives for a fill it makes as the page loads.
  - The observation reads only what the page's own style already does, so DOMQL still writes no stylesheet, as D17 requires. In Node, a watch of a field whose `:autofill` match changed with each animation reported `[false, true, false]`.
- **Declined:** an observation of DOMQL's own that writes the animation rule into the page, which D17 declined.

<a id="d113"></a>

## D113 — An event source can be answered

*November 30, 2026 · In force*

- **Kind:** Contract, extending [D50](#d50); a feature Forma's scripts need.
- **Decision:**
  - An event source may declare `answers`, the type of an answer, written as a declared binding's type is. DOMQL keeps it beside the source's request kind and gives Nexo the declaration without it.
  - Each subscription's handler answers an occurrence with what it returns, or with what the promise it returns fulfils with.
  - `deliver`'s promise fulfils, once every subscription has applied the occurrence, with the first subscription's answer, captured as the declared type through DOMQL's registry, as a binding of that type is. The other subscriptions' answers are not taken, so a subscription that only observes, answering nothing, fails no delivery.
  - An answer the type refuses rejects with `DOMQL5025`, located at the subscription, and goes to the window's error reporting. `answers` on anything but an event source, or other than a string, is refused with `DOMQL4016` as the module is created.
  - A notation that names no type is refused as the first answer is captured, with `DOMQL5025`: Nexo reads a binding's type only where a value is bound, so creating the module checks no more than that it is a string.
- **Why:**
  - Forma's culture coordinator now asks .NET for a page's address in a culture before it navigates, and waits for the value. As an occurrence and a command answering it, that was a second crossing and a correlation of its own. As one answered delivery, it is the one round trip it is today.
  - The acknowledgment already settled as the handler's promise did; carrying its value adds no new path, only the value.
  - The first subscription's answer is deterministic, since subscriptions are called in the order they subscribed.
- **Declined:**
  - A command the subscriber sends back. It needs an identity for each question, and a second crossing.
  - Every subscription's answer, as a list. No caller asks several subscribers one question, and a list would make every answer's type a list.
  - An untyped answer. A behavior would check what .NET sends itself, where DOMQL captures every other value that crosses into a module by its declared type.

<a id="d114"></a>

## D114 — DOMQL builds against Nexo `1.0.0-preview.4`

*November 30, 2026, its pin moved to Nexo's `1.0.0-preview.5` by [D137](#d137) · Superseded in part by [D137](#d137): the version of Nexo's package DOMQL depends on*

- **Kind:** Contract, approved with the start-up DOMQL's modules and queries prepare ahead of time.
- **Decision:** DOMQL depends on `@formaui-net/nexo` at `^1.0.0-preview.4`, which its lock installs, and its documents link to Nexo's at that tag. DOMQL's `1.0.0-preview.2` describes DOMQL on Nexo's language `1.0.0-preview.3`, which `domql.info.versions.language` reports.
- **Why:**
  - Nexo's `1.0.0-preview.3` and `1.0.0-preview.4` check a module, its registration and a script once, ahead of time, and record the checks in a manifest a host keeps. DOMQL's start can't read one from a release without them.
  - The language changes nothing a query relies on: a refusal of `root` says more, and the rest is Nexo's runtime, which DOMQL uses as a host.
- **Declined:** Waiting for Nexo's next language. Nothing DOMQL needs is waiting there.
- **Supersedes:** in part, [D108](#d108): the Nexo release DOMQL builds against; [D109](#d109): the version of Nexo's package DOMQL depends on

<a id="d115"></a>

## D115 — DOMQL creates its own module under a manifest its build makes

*November 30, 2026 · In force*

- **Kind:** Implementation, approved with the start-up DOMQL's modules and queries prepare ahead of time.
- **Decision:**
  - DOMQL's sources hold `ModuleManifest`, the manifest `nexo.prepare` makes of DOMQL's own module, of the contents its dispatch table gives Nexo.
  - `scripts/module-manifest.mjs` writes it, run as `npm run manifest`, and a test fails while it differs from the one the module's declarations give.
  - DOMQL creates its module and its registry under it as it is imported.
- **Why:**
  - Every start made the checks of DOMQL's module and of its registration, which its declarations alone decide, so its build can make them once.
  - In Chromium, cold, over four alternating rounds of 11 runs, DOMQL's import took about 33.5 ms where it took 43. The first query's resolution and the first registrations took about 2 ms more, as Nexo resolves notations as they are first read. A start took about 50.5 ms where it took 58.
  - Nexo reads a manifest of another implementation as holding no module, so a host that installs a later Nexo beside DOMQL's npm package starts as it did, every check made.
- **Declined:**
  - Writing the manifest as the bundle is built. The npm package ships the sources, which must hold it.
  - Preparing the module at import. It makes the very checks it would save.

<a id="d116"></a>

## D116 — A host prepares its modules and queries ahead of time

*November 30, 2026 · In force*

- **Kind:** Contract; a feature Forma's scripts need, approved with the start-up DOMQL's modules and queries prepare ahead of time.
- **Decision:**
  - `domql.prepare(modules, options)` answers the manifest Nexo makes of the modules given, as `domql.createModule` takes them, registered after DOMQL's own, and of the queries `options.scripts` gives, as `domql.query` takes them, each text read with `Domql` supplied.
  - `domql.createModule`, `domql.registerModule` and `domql.registerModuleLoader` take Nexo's options, `manifest`, and give them to Nexo as they are.
  - `domql.query` takes `manifest` beside `types`, reads its text from it and its resolutions, and every query `with` makes keeps it. An operation run directly takes it beside `types`.
  - A query given to `prepare` with `imports` of its own is refused with `DOMQL2021`, since `domql.query` supplies `Domql` and reads none. `prepare` refuses a module declaring observation targets with `DOMQL4008`, as `registerModule` does.
- **Why:**
  - Forma's scripts start on every page, and replacing them asks DOMQL to start as fast. Once DOMQL's own module is prepared ([D115](#d115)), a host's modules and its first queries are most of what a start checks.
  - In Chromium, cold, over four alternating rounds of 11 runs, a host's first query took about 5.6 ms where it took 11.6, and its module, a subscription and a run about 3.2 ms where they took 5.4: 8.8 ms after DOMQL's import, where it was 17.
  - The manifest is Nexo's, under Nexo's name, so a host reads one contract. DOMQL adds only what it supplies: its own module first, and the import `Domql`.
- **Declined:**
  - DOMQL keeping the manifests it is given, so a query names none. A page holding several libraries' manifests would leave DOMQL to choose among them.
  - Naming the option `moduleManifest`, as DOMQL's own module's is named. DOMQL gives the option to Nexo as it is, under Nexo's name.
  - Compiling prepared queries to JavaScript. That waits for a measured need, as the start-up's direction set.

<a id="d117"></a>

## D117 — A box of no size has no `layoutSize`

*November 30, 2026 · In force*

- **Kind:** Contract, correcting a fault in [D111](#d111) before its release.
- **Decision:** `layoutSize` is null for a box of no size, 0 by 0, as it is where the element is laid out as no one box.
- **Why:**
  - A resize observer reports a change of size alone, and measures a box of no size as it measures no box. A box of no size that is hidden, detached, made inline, or shown again resizes nothing it reports.
  - In Chromium, a watch of an empty, absolutely positioned element stayed at `{ inline: 0, block: 0 }` after `display: none` and after it was detached, where a new evaluation read null.
  - Read alike, the two are no change, so `layoutSize` stays observable, as D111 needs it to be.
- **Declined:**
  - Partly observable `layoutSize`. Every watch of it would have to accept partial observation, which is what D111 made it to spare.
  - Observing styles and attachment beside the resize observer. A stylesheet's rule hides a box with no observer reporting it, and observing every mutation of the tree would cost every watch of a size.
- **Supersedes:** in part, [D111](#d111): `layoutSize` of a box of no size

<a id="d118"></a>

## D118 — A connection carries DOMQL across a boundary

*December 1, 2026 · In force*

- **Kind:** Contract, meeting [what 1.0 requires](CONTRIBUTING.md#what-1-0-requires) of the C# half, by the owner's direction that DOMQL's transport is the one its hosts use.
- **Decision:**
  - `domql.connect(deliver)` opens a [connection](spec/connections.md). A host sends requests in batches, and each batch is answered once the task that carried it out has ended.
  - A request that settles in that task answers final: a watch with its snapshot, an execution or an evaluation with its value. One still waiting answers pending, and its result is delivered.
  - The deliveries of one task cross in one call. A watch's next delivery waits for the acknowledgment of its last, what arises meanwhile joined. An event never waits.
  - A query crosses as its text once, and by its key after. Owners are strings, numbers or null, and generations are the host's.
  - Where earlier batches have left 4,096 deliveries unacknowledged, the next batch closes the connection with `DOMQL5026`; one task of many deliveries crosses whole.
- **Why:**
  - A host that calls once for each operation pays a call for each registration of a render. One batch for a turn pays one, whatever it starts.
  - Answering at the task's end carries each watch's first snapshot, and each execution that settles at once, in the batch's own answer, with no call back.
  - An event behind an acknowledgment was overtaken by a click ([D69](#d69)). Change sets compose ([D65](#d65)), so a watch that waits loses nothing.
  - A host's message holds no object twice, so an owner it can name again is a string or a number.
  - A host that acknowledges nothing would otherwise hold every occurrence. Closing fails explicitly, as A5 asks.
- **Declined:**
  - A batch answered once every request settles. A slow execution would hold every watch's first snapshot.
  - Every result as a delivery. An execution that settles at once would take two calls.
  - A reference for each operation, which the host disposes in a call of its own.

<a id="d119"></a>

## D119 — The .NET half is DOMQL's own host of a connection

*December 1, 2026 · Superseded by [D120](#d120)*

- **Moved** to [DOMQL.NET](https://github.com/FormaUI/DOMQL.NET), a project of its own, by [D120](#d120), whose records hold it as their D1.
- **Kind:** Contract, replacing [D46](#d46) by the owner's direction that DOMQL's transport is the one its hosts use.
- **Decision:**
  - The .NET half ships in the NuGet package. `AddDomql` registers one `DomqlConnection` for each scope, through its `IJSRuntime`.
  - Each turn's requests cross in one call, as the turn ends on its synchronization context.
  - A watch keeps its copy as JSON, applies each change set by DOMQL's rules before it acknowledges the batch, and calls its handler after, one call at a time, with the latest result.
  - An event's handler completes before its batch is acknowledged, and its answer answers the event source.
  - A query maps its result onto a type through the serializer: source-generated type information, the serializer's options, or the JSON itself.
  - Beyond 16 KB, a batch of deliveries crosses as a stream. `RefreshAsync` refreshes every watch once a host's connection to the browser resumes.
- **Why:**
  - D46 left three questions to the owner's design:
    - **A host with a transport of its own.** The owner's direction answers it: DOMQL's is the transport.
    - **Records a field discriminates.** The serializer's polymorphism reads them, by the field the query names first.
    - **Text checked without a parser in .NET.** The browser checks it, as the first request makes it there. A host's build checks its queries ahead of time with `domql.prepare` ([D116](#d116)).
  - Acknowledging once a change set is applied keeps a slow handler from holding the next one, and no handler sees a copy partly applied.
  - The conformance corpus, `tests/_conformance/change-sets.json`, holds each case's previous result, its change set and the result they give. DOMQL's JavaScript applier and the .NET half's pass all 19.
  - A delivery may reach .NET before its request's answer, so a watch holds its deliveries until its answer arrives.
- **Declined:**
  - `TryQuery`, checking text in .NET. A second parser would have to agree with Nexo's at every release.
  - Acknowledging a watch's change once its handler completes. A slow handler would hold every change after it.
  - A reconnection hook in the package. It would tie the package to one way of hosting .NET; `RefreshAsync` is the host's to call.
- **Supersedes:** in part, [D46](#d46): the C# half's wait for its design; [D75](#d75): the C# half waiting for its design

<a id="d120"></a>

## D120 — The .NET half is a project of its own

*December 1, 2026 · In force*

- **Kind:** Process, by the owner's direction.
- **Decision:**
  - The .NET half moves to [DOMQL.NET](https://github.com/FormaUI/DOMQL.NET), a repository of its own, with its own solution, workspace, gate, records and package, `formaui-net.DOMQL.NET`. Its types keep the namespace `Domql`.
  - DOMQL keeps the [connection](spec/connections.md), which any host across a boundary speaks, and the change sets' conformance corpus, which is part of its contract and which DOMQL.NET's tests read.
  - DOMQL's NuGet package goes back to the bundle alone, with no dependency on Microsoft.JSInterop, and its gate runs no C# tests. The codes the .NET half reports, `DOMQL5028` to `DOMQL5030`, stay reserved for it.
- **Why:**
  - DOMQL is a JavaScript library. Its gate, its package and its records had grown a .NET project, a C# test step and a dependency a JavaScript host never uses.
  - The .NET half versions apart from DOMQL: a change to its API is no change to DOMQL's contract.
- **Declined:** Moving the connection too. DOMQL would keep no API for a host across a boundary, and DOMQL.NET would reach into DOMQL's internals.
- **Supersedes:** [D119](#d119)

<a id="d121"></a>

## D121 — A watch a host acts on with events can wait for no acknowledgment

*December 3, 2026 · In force*

- **Kind:** Contract: a feature Forma's scripts need, as [what 1.0 requires](CONTRIBUTING.md#what-1-0-requires) allows, refining [D118](#d118)'s pacing.
- **Decision:**
  - A connection's watch request may set `waitForAcknowledgment` to false. Each change of that watch then crosses with the task it happened in, joined to none, as an event does.
  - A watch waits for its acknowledgments unless its request says otherwise, as [D118](#d118) set out; null or absent, it waits. An update keeps what the request said. A `waitForAcknowledgment` that is neither true, false nor null is refused with `DOMQL2023`.
  - A batch the host rejects leaves either kind of watch waiting until it is refreshed. Each refresh and update starts an epoch of the watch's, so the rejection of a delivery sent before it, which a watch that waits for none may have in flight, suspends nothing.
  - Its deliveries count toward the connection's limit of 4,096 unacknowledged, as events do.
- **Why:**
  - A watch's change waits while the one before it is unacknowledged, and an event never waits. So an event could reach the host before a change the page made ahead of it. Focus moved twice, then a key pressed: the host heard the first move, the key, then the second move.
  - Forma's design asks that a press or a key act on where the focus went, so its host sends every state of focus in the order it is measured, each as it happens. DOMQL's connection is that host now ([D118](#d118)), so it carries the same order.
  - Projecting the focus into each event would serve the events a host subscribes to, not one it hears by another route, as a framework's own click.
  - The name says what the option turns off, as `acceptPartialObservation` says what it turns on, and spells acknowledgment out, as the specification does.
  - The cost is the host's choice: a delivery for each change, for the watches that need their order.
- **Declined:**
  - Every event carrying the changes waiting before it. Every watch would cross with each event of a drag, so pacing would end where a slow host needs it most.
  - Waiting for none by default. A watch nothing acts on in order would cost a delivery for each change.
  - `paced`, the name first given, which names the specification's section rather than what a host turns off; and `waitForAck`, which abbreviates the term the specification spells out.
  - A name for the effect, as `ordered`, which would say nothing of the delivery each change costs.

<a id="d122"></a>

## D122 — DOMQL follows Dev Workflows

*December 5, 2026, its cancelling of a run in progress set by [D136](#d136), and its own publishing steps replaced by [D139](#d139) · Superseded in part by [D123](#d123): the release DOMQL follows, and the occasions CI runs on · Superseded in part by [D136](#d136): a newer run on a ref cancelling the one in progress · Superseded in part by [D139](#d139): its own publishing steps · Superseded in part by [D141](#d141): where its records are kept*

- **Kind:** Process, approved.
- **Decision:** DOMQL follows [Dev Workflows `v1.0.0-preview.8`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.8/README.md), which FormaUI Versioning became, in place of Versioning's `v1.0.0-preview.1` ([D106](#d106), [D107](#d107)). [Contributing](CONTRIBUTING.md#versions-and-releases) states what its rules leave to DOMQL.
  - **Its rules** are Dev Workflows' documents at the release's tag, and DOMQL's `CLAUDE.md` keeps what is particular to DOMQL. A session commits an approved task's changes once their checks pass, and pushes `dev` once their affected set has, as its [permissions](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.8/docs/permissions.md) set out, where a session left each change for the maintainer to commit.
  - **Its actions** are called by the release's commit, with the tag beside it, and a document links into Dev Workflows at the release's tag; the link test holds every one to one release. A link into Versioning is a record of the past, at `v1.0.0-preview.1`.
  - **CI runs what a change reaches.** A first job works out the parts a change reaches through Dev Workflows' `reach`, counted from the newest commit `ci.yml` passed on: the documents' checks run where a change reaches the documents alone, and the fast gate where it reaches the library. A push to `candidate` and a dispatched run reach every part. A last job, `Gate`, gives the run's one status, which the rulesets require. A newer run on a ref cancels the one in progress, and a run dispatched by hand states its reason.
  - **Its records** are the decisions, here, and the [features status](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md), which holds its roadmap and its [requests](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#requests).
  - **Planned:** the nightly run, a Linux tier on the development machine, and the runs' budgets, each in the [roadmap](docs/roadmap.md#the-work) with what it needs.
- **Why:**
  - The owner's call: every project follows one release of Dev Workflows, and takes each preview in a change of its own.
  - A required check whose workflow a path filter skips never reports, so the filter is each job's, and one job gives the status.
- **Declined:**
  - Running the documents' checks beside the fast gate where a change reaches both. The unit tests hold them, so they would run twice.
  - Publishing through Dev Workflows' `publish-packages`. `release.yml` runs from the tag's commit, so a fault in a publishing step no release has run would wait for the next version to be fixed; DOMQL's own steps publish each package past what its feed holds, npm's under the dist-tag of its stage, as `publish-packages` does.
- **Supersedes:** in part, [D106](#d106): the rules DOMQL follows, FormaUI Versioning's; [D107](#d107): the rules DOMQL follows, FormaUI Versioning's

<a id="d123"></a>

## D123 — DOMQL follows Dev Workflows' preview.9, and CI runs on four occasions

*December 5, 2026, its nightly issues filed through Dev Workflows' action by [D124](#d124), and its rule for a decision's links replaced by [D136](#d136) · Superseded in part by [D124](#d124): the release DOMQL follows, and how the nightly run files its issues · Superseded in part by [D136](#d136): its rule for a decision's links*

- **Kind:** Process, approved.
- **Decision:** DOMQL follows [Dev Workflows `v1.0.0-preview.9`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.9/README.md) in place of its `v1.0.0-preview.8` ([D122](#d122)).
  - **CI runs on four occasions:** a push of `candidate` or of an integration branch, the nightly schedule where `dev` moved since the gate last passed on it, and a dispatch with its reason, each running the full gate; an outside contributor's pull request runs the fast gate. A push to `dev` or to a fix or feature branch runs nothing, its gate having run before the push, and meets `Gate` on `dev` through the admins' bypass.
  - **The nightly run** checks `dev`, counting its change through `reach` from the commit its last passing run checked, runs only the parts the change reaches, and files each part that fails as an issue labeled `nightly`, or joins the one open for it.
  - **Links.** A document links into Dev Workflows at the release DOMQL follows, and a record of the past, a decision or a changelog entry, at the release it was made under.
- **Why:** The owner's call, as in [D122](#d122), and a CI that runs only where nobody ran the gate, which a push's affected set does before it.
- **Declined:** Building the nightly run's issues from each failing test. A job's failure names its log, which names the tests, so one issue for each part that fails is enough to find them, and a failing test's name would have to be read from each runner's output.
- **Supersedes:** in part, [D107](#d107): the pushes and pull requests each gate runs on; [D122](#d122): the release DOMQL follows, and the occasions CI runs on

<a id="d124"></a>

## D124 — DOMQL takes Dev Workflows' preview.11

*December 8, 2026, its nightly issues replaced by the CI watcher's reports, and the schedule's concurrency group by each event's own, by [D136](#d136) · Superseded in part by [D125](#d125): the release DOMQL follows · Superseded in part by [D136](#d136): its nightly issues, and the schedule's concurrency group*

- **Kind:** Process, approved.
- **Decision:** DOMQL follows [Dev Workflows `v1.0.0-preview.11`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.11/README.md) in place of its `v1.0.0-preview.9` ([D123](#d123)), and takes `v1.0.0-preview.10`'s changes with it.
  - **The nightly run** files its issues through Dev Workflows' `nightly-issues`, in place of DOMQL's own step, which it generalizes. Its concurrency group is the schedule's own, so a run dispatched on `main` never cancels it. `reach` checks a commit a scheduled run failed on once, with one retry for a run that was cancelled or failed in the infrastructure.
  - **A release run in progress** is never cancelled: a newer run for the tag waits for it to end, so neither feed holds part of a release.
  - **A long-term line's branch,** `release/X.Y`, runs the full gate on its push, and its run keeps the packages, as `candidate`'s does.
  - **The kinds of release:** DOMQL takes up the monthly and the long-term releases at its `1.0.0`.
  - **`CLAUDE.md`** leaves out what the working rules now state: a failure never swallowed, and a cache's validity and release. It keeps DOMQL's error codes.
- **Why:** The owner's call: every project follows one release of Dev Workflows, and takes each preview in a change of its own.
- **Declined:**
  - Publishing daily builds before `1.0.0`, which the release allows. DOMQL's consumers take its previews, released when a change is ready, and a daily build would add a feed nobody installs from.
  - Dev Workflows' `documents` check in place of DOMQL's link test. The link test runs among the unit tests. It checks the links into Nexo at its pinned release, and holds every link into Dev Workflows and every pin to the one release DOMQL follows, which the shared check doesn't.
- **Supersedes:** in part, [D123](#d123): the release DOMQL follows, and how the nightly run files its issues

<a id="d125"></a>

## D125 — DOMQL takes Dev Workflows' preview.12

*December 8, 2026 · Superseded by [D126](#d126)*

- **Kind:** Process, approved.
- **Decision:** DOMQL follows [Dev Workflows `v1.0.0-preview.12`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.12/README.md) in place of its `v1.0.0-preview.11` ([D124](#d124)). The release changes only the tooling's `Start-VisibleRun`, which writes the command's own exit code, so a failed run held in a run slot reads as failed. Nothing in DOMQL migrates.
- **Why:** The owner's call: every project follows one release of Dev Workflows, and takes each preview in a change of its own.
- **Supersedes:** in part, [D124](#d124): the release DOMQL follows

<a id="d126"></a>

## D126 — DOMQL takes Dev Workflows' preview.13

*December 8, 2026 · Superseded by [D127](#d127)*

- **Kind:** Process, approved.
- **Decision:** DOMQL follows [Dev Workflows `v1.0.0-preview.13`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.13/README.md) in place of its `v1.0.0-preview.12` ([D125](#d125)). The release changes only the CI watcher, which runs from Dev Workflows' own repository, so nothing in DOMQL changes or migrates.
- **Why:** The owner's call: every project follows one release of Dev Workflows, and takes each preview in a change of its own.
- **Supersedes:** [D125](#d125)

<a id="d127"></a>

## D127 — DOMQL takes Dev Workflows' preview.14

*December 9, 2026 · Superseded in part by [D129](#d129): the release DOMQL follows*

- **Kind:** Process, approved.
- **Decision:** DOMQL follows [Dev Workflows `v1.0.0-preview.14`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.14/README.md) in place of its `v1.0.0-preview.13` ([D126](#d126)). The release adds the [SDK taker](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.14/README.md#the-sdk-taker), which takes each new patch of the .NET SDK a project pins into its `dev` through an integration run, and the rulesets command's `-TakerApp`, which lets the taker's App bypass the rule that asks `dev` for a pull request. No rule DOMQL follows changes, so nothing migrates. DOMQL takes its SDK patches through the taker once what [the status](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#sdk-patches) names is in place.
- **Why:**
  - The owner's call: every project follows one release of Dev Workflows, and takes each preview in a change of its own.
  - CI then builds with the SDK patch a machine taking Microsoft's updates has, with no take by hand.
- **Supersedes:** [D126](#d126)

<a id="d128"></a>

## D128 — DOMQL rolls forward to the SDK's latest patch

*December 9, 2026 · In force*

- **Kind:** Process, approved.
- **Decision:** `nuget/global.json` pins the .NET SDK 11.0.101, the newest patch of the 11.0.1xx feature band, in place of its release candidate, 11.0.100-rc.3.26522.148, and sets `rollForward` to `latestPatch` in place of `disable`: a development machine builds with the pin or with a later patch of the band it holds. CI installs exactly the pin, alone in a folder of its own, so only a commit that moves the pin changes the SDK CI builds with.
- **Why:**
  - An update of the development machine replaced its .NET SDKs with 11.0.101 on December 9, 2026, and every build failed with "A compatible .NET SDK was not found" until the pin moved.
  - Dev Workflows asks a project that takes its patches through the [SDK taker](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.14/README.md#the-sdk-taker) to roll forward to the latest patch, as [D127](#d127) plans, and the taker's integration run tries a new patch only where CI builds with the pin.
- **Declined:**
  - Keeping `disable` with the pin moved: the next update that replaces a patch fails every build again.
  - CI installing the SDK from `nuget/global.json` itself: setup-dotnet installs the newest patch of the band for a pin that rolls forward, so a new patch would change a result with no commit.

<a id="d129"></a>

## D129 — DOMQL takes Dev Workflows' preview.15

*December 9, 2026 · Superseded by [D131](#d131)*

- **Kind:** Process, approved.
- **Decision:** DOMQL follows [Dev Workflows `v1.0.0-preview.15`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.15/README.md) in place of its `v1.0.0-preview.14` ([D127](#d127)). The release changes only the [SDK taker](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.15/README.md#the-sdk-taker): it reads every `global.json` on `dev`, at any depth, and its new action `sdk-locks` keeps the lock files a patch moves, so the taker makes its commit again with them. No rule DOMQL follows changes, so nothing migrates. It answers [R1](REQUESTS.md#r1), so the taker reads `nuget/global.json`; DOMQL keeps no lock files, so it needs no `sdk-locks`.
- **Why:** The owner's call: every project follows one release of Dev Workflows, and takes each preview in a change of its own.
- **Supersedes:** in part, [D127](#d127): the release DOMQL follows

<a id="d130"></a>

## D130 — The SDK taker's App bypasses the organization's Pull requests ruleset

*December 9, 2026 · In force*

- **Kind:** Process, approved.
- **Decision:** Once the SDK taker's App exists, it bypasses the organization's Pull requests ruleset, which the rulesets command checks for it with `-TakerApp`. That's the one ruleset asking DOMQL's `dev` for a pull request, since DOMQL's own rulesets ask for none. The ruleset reaches every FormaUI repository, and its bypass acts only where the App is installed.
- **Why:** The owner's call. The organization's ruleset asks every repository's `dev` for a pull request, and the taker fast-forwards `dev` once its integration run passes, so without the bypass it takes no patch. The organization's Branch history ruleset needs no bypass: GitHub signs the taker's commits, and they reach `dev` by fast-forward.
- **Declined:** Leaving the organization's ruleset as it is: the taker couldn't fast-forward `dev` in any repository.

<a id="d131"></a>

## D131 — DOMQL takes Dev Workflows' preview.16

*December 9, 2026 · Superseded by [D132](#d132)*

- **Kind:** Process, approved.
- **Decision:** DOMQL follows [Dev Workflows `v1.0.0-preview.16`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.16/README.md) in place of its `v1.0.0-preview.15` ([D129](#d129)). The release changes only the [SDK taker](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.16/README.md#the-sdk-taker): its action `sdk-locks` takes the repository's checkout as `path`, and its example reads the SDK pin into a variable of its own, as DOMQL's full workflow already does. DOMQL keeps no lock files, so it runs no `sdk-locks`, and nothing migrates.
- **Why:** The owner's call: every project follows one release of Dev Workflows, and takes each preview in a change of its own.
- **Supersedes:** [D129](#d129)

<a id="d132"></a>

## D132 — DOMQL takes Dev Workflows' preview.17

*December 9, 2026 · Superseded in part by [D133](#d133): where DOMQL turns the taker on · Superseded in part by [D136](#d136): the release DOMQL follows*

- **Kind:** Process, approved.
- **Decision:** DOMQL follows [Dev Workflows `v1.0.0-preview.17`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.17/README.md) in place of its `v1.0.0-preview.16` ([D131](#d131)). The release's [SDK taker](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.17/README.md#the-sdk-taker) takes patches only into a repository that holds `.github/sdk-taker.json` on `dev`, so DOMQL adds the file, holding `{}`, and its patches come through the taker, as [D127](#d127) planned: the taker's App is installed on DOMQL's repository, and the rulesets hold with it as a bypass, as [D130](#d130) records. The release check finds the full gate's run as soon as it passes, and the rulesets command names the App on the organization's ruleset rather than counting it as a difference. A request DOMQL answers names the release the owner plans to answer it in, as the release's [requests](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.17/docs/requests.md#filing-a-request) set out, and the features status's [requests](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md#requests) say so. DOMQL keeps no lock file an SDK patch moves, and no container files, so nothing else migrates.
- **Why:** The owner's call: every project follows one release of Dev Workflows, and takes each preview in a change of its own.
- **Supersedes:** [D131](#d131)

<a id="d133"></a>

## D133 — DOMQL names its automation jobs in dev-workflows.json

*December 10, 2026 · In force*

- **Kind:** Process.
- **Decision:** DOMQL keeps `dev-workflows.json` at its repository's root, which Dev Workflows' automation reads in place of `.github/sdk-taker.json`. The file turns on the SDK taker, and the CI watcher with `ci.yml`'s nightly schedule at a period of a day. It names no `rulesets`, so the automation's setup command leaves DOMQL's rulesets as they are. `.github/sdk-taker.json` stays until Dev Workflows retires the taker that reads it, as [D134](#d134) records.
- **Why:** Dev Workflows moved the CI watcher and the SDK taker into the maintainer's automation, whose setup command takes a repository without the file out of the App's installation. That would end the taker DOMQL takes, as [D132](#d132) records. The file names what DOMQL already has: `ci.yml`'s nightly schedule on `dev`, and the taker.
- **Declined:** Leaving the schedule out until a release brings `ci.yml`'s schedule to `main`, which would take a change of its own then. With the schedule named, the watcher reports once that `ci.yml` has never run on its schedule, which is true until that release, and the first scheduled run ends the report. Naming `rulesets`: the setup command would then change DOMQL's rulesets, which waits for the owner's word.
- **Supersedes:** in part, [D132](#d132): where DOMQL turns the taker on

<a id="d134"></a>

## D134 — DOMQL drops the old SDK taker's opt-in

*December 10, 2026 · In force*

- **Kind:** Process.
- **Decision:** DOMQL drops `.github/sdk-taker.json`, which turned on the [SDK taker](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-preview.17/README.md#the-sdk-taker) that ran in Dev Workflows' own repository. Dev Workflows turned that taker off on December 10, 2026, and the taker in its automation reads `dev-workflows.json` instead, as [D133](#d133) records, so DOMQL's SDK patches still come through it.
- **Why:** D133 kept the file only until Dev Workflows turned off the taker that reads it. With that taker off, nothing reads the file.
- **Declined:** Keeping the file in case Dev Workflows turns the old taker back on. Dev Workflows moved the taker to its automation, which serves DOMQL through `dev-workflows.json`.

<a id="d135"></a>

## D135 — A commit's scope names an area of DOMQL

*December 11, 2026 · In force*

- **Kind:** Process, approved.
- **Decision:** a commit's scope names the area of DOMQL the change belongs to, in DOMQL's own vocabulary, as `watches`, and is left out where the change spans DOMQL, as [Dev Workflows' commits](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/commits.md) set out. The commits Dev Workflows' commands make follow the same rule.
- **Why:** The owner's call: Dev Workflows changes only in ways that serve every project alike, so its commands write commits by its own rule. A scope that names the whole project departs from that rule in every commit, and tells a reader nothing the repository doesn't.
- **Declined:** Keeping the scope `domql` on every commit, with the commits Dev Workflows' commands make as exceptions.

<a id="d136"></a>

## D136 — DOMQL takes Dev-Workflows 1.0.0-rc.1

*December 15, 2026, by the maintainer, the release it follows replaced by [D139](#d139) · Superseded in part by [D139](#d139): the release DOMQL follows*

- **Kind:** Process, approved: the maintainer had every project take the release whole.
- **Decision:** DOMQL follows [Dev-Workflows `v1.0.0-rc.1`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.1/README.md) in place of its `v1.0.0-preview.17` ([D132](#d132)), migrating as each release between them says, in one commit, after `checks.yml` landed in a commit of its own. It carries `v1.0.0-preview.27`'s rules, skills, tooling and rulesets, with its own version labels.
  - **Releases.** A release is the candidate's commit DOMQL's known consumers tested, which the [release command](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/README.md#the-release-command) moves `main` to and tags, with no promotion pull request. `ci.yml`'s run on a push to `candidate` keeps a record of the commit, the version it declares and each package's digest, through `actions/gate-record` run in DOMQL's checkout, and the release command and the release check hold the release to it. It replaces [D107](#d107)'s promotion and `main`'s `Promotion` check: `promotion.yml` is removed, and the ruleset named Promotion, applied with the release's definitions once the take lands, lets only the admins update `main`.
  - **The checks.** `ci.yml`'s documents and library jobs moved into `checks.yml`, which `ci.yml` calls with the commit and the parts that run: at its own commit, and on the nightly run at `dev`, so the nightly run takes `dev`'s checks as `dev` holds them when the run starts. `checks.yml` landed on `dev` before the `ci.yml` that calls it, since GitHub loads a called workflow even where its job is skipped.
  - **CI's reports.** Dev-Workflows' [CI watcher](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/README.md#the-ci-watcher), which `dev-workflows.json` turns on, reports a failed run once, naming its failed jobs, in an issue labeled `ci-watch`, so the nightly run files no issue of its own, in place of [D124](#d124)'s `nightly-issues`.
  - **Concurrency.** A run cancels only the run in progress of the same event on the same ref, `${{ github.workflow }}-${{ github.event_name }}-${{ github.ref }}`, so a run dispatched on `candidate` leaves the push run the release needs to finish. It replaces [D122](#d122)'s rule that a newer run on a ref cancels the one in progress, and [D124](#d124)'s concurrency group of the schedule's own, since the event's name sets the schedule's runs apart.
  - **Links.** A link in a decision or a changelog entry moves with each take where its sentence states what holds now, and keeps its release where it tells what happened or belongs to a superseded decision, as [taking a release](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/requests.md#taking-a-release) sets out, in place of [D123](#d123)'s record of the past at the release it was made under. The link test holds every other link to the release DOMQL follows, and the take's review holds those in the decisions and the changelog.
  - **The name** is written Dev-Workflows, with its hyphen, in every document but the decision record's entries before this one, which keep the name as they wrote it.
- **Why:** The maintainer's call: every project takes `1.0.0-rc.1` whole, in one commit. Dev-Workflows' release holds a DOMQL release to the commit its consumers tested and the packages its gate built, by digest, and the releases between carry what that builds on: the checks taken from `dev`, the watcher's reports, and the concurrency that lets a release's push run finish. Dev-Workflows' rule now decides a link in a decision or a changelog entry by its sentence, which replaces [D123](#d123)'s rule.
- **Declined:**
  - Taking `v1.0.0-preview.18` to `v1.0.0-rc.1` one at a time: each would be a change of its own, and DOMQL needed none of them before this one.
  - Keeping `actions/nightly-issues` beside the watcher, which would report each nightly failure twice.
- **Supersedes:** in part, [D107](#d107): its promotion, and `main`'s `Promotion` check; [D122](#d122): a newer run on a ref cancelling the one in progress; [D123](#d123): its rule for a decision's links; [D124](#d124): its nightly issues, and the schedule's concurrency group; [D132](#d132): the release DOMQL follows

<a id="d137"></a>

## D137 — DOMQL builds against Nexo `1.0.0-preview.5`

*December 15, 2026, by the maintainer · In force*

- **Kind:** Process, approved.
- **Decision:** DOMQL depends on `@formaui-net/nexo` at `^1.0.0-preview.5`, which its lock installs, in place of [D114](#d114)'s `^1.0.0-preview.4`, and its documents link to Nexo's at that tag. The manifest of DOMQL's own module is made on that release, and the runtime declares `1.0.0-preview.6`.
- **Why:**
  - The maintainer's call.
  - `^1.0.0-preview.4` lets npm install Nexo's `1.0.0-preview.5` beside DOMQL's npm package. On it, the manifest of DOMQL's own module, made on `1.0.0-preview.4`, is another implementation's, so that package checks DOMQL's module at every start.
  - The take fixes a failure DOMQL meets, so DOMQL needs it, as [taking a release](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/docs/requests.md#taking-a-release) sets out. `^1.0.0-preview.5` lets npm install each later Nexo release the same way, so each one Nexo publishes brings the failure back until DOMQL takes it, and is one DOMQL needs by the same rule.
  - Nexo's `1.0.0-preview.5` changes nothing a query relies on: its language is `1.0.0-preview.3`, as `1.0.0-preview.4`'s is, and its API is unchanged.
- **Declined:**
  - Staying on `1.0.0-preview.4` until a Nexo release carries something DOMQL needs. DOMQL's npm package would check its own module at every start meanwhile.
  - Pinning Nexo exactly, `1.0.0-preview.5`, which would keep the manifest current. A package of DOMQL's names the lowest Nexo version it works with, as [contributing](CONTRIBUTING.md#versions-and-releases) sets out, and npm would install a second Nexo beside a host's own, each with its own `NexoError`, which [D110](#d110) declined.
- **Supersedes:** in part, [D114](#d114): the version of Nexo's package DOMQL depends on

<a id="d138"></a>

## D138 — DOMQL takes Dev-Workflows 1.0.0-rc.3, not 1.0.0-rc.2

*December 17, 2026, by the maintainer, and carried out by [D139](#d139) · In force*

- **Kind:** Process, approved: the maintainer chose the release Nexo, DOMQL and DOMQL.NET take next.
- **Decision:** DOMQL stays on Dev-Workflows `1.0.0-rc.1`, which [D136](#d136) took, until `1.0.0-rc.3` is released, then takes `1.0.0-rc.3` whole, in one commit. A DOMQL release cut before then takes `1.0.0-rc.2` first. DOMQL leaves `1.0.0-rc.3`'s per-package versions off, so its two packages keep the runtime version, as the [changelog](CHANGELOG.md) states.
- **Why:**
  - `1.0.0-rc.2` fixes a security flaw in what DOMQL uses: on `1.0.0-rc.1`, the candidate and release commands run the git hooks the clone configures, its fsmonitor hook included. A project takes a release that fixes such a flaw, as [taking a release](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/docs/requests.md#taking-a-release) sets out. The flaw matters only while a release is cut, and none is pending.
  - `1.0.0-rc.3` carries the same fix, so one take serves both releases.
  - Per-package versions publish only the packages a release changed, so one of DOMQL's packages could move to a version the other never carries.
- **Declined:**
  - Taking `1.0.0-rc.2` now, and `1.0.0-rc.3` again soon after.
  - Turning per-package versions on, which would break the rule that both packages carry the runtime version.

<a id="d139"></a>

## D139 — DOMQL takes Dev-Workflows 1.0.0-rc.3

*December 20, 2026, by the maintainer, as [D138](#d138) planned; its jobs' timeout by a session; its `release` environment's rules replaced by [D140](#d140) · Superseded in part by [D140](#d140): its `release` environment's rules · Superseded in part by [D141](#d141): the release DOMQL follows, and its jobs' timeout*

- **Kind:** Process, approved: the maintainer had DOMQL take `1.0.0-rc.3` once it was released.
- **Decision:** DOMQL follows [Dev-Workflows `1.0.0-rc.3`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/README.md) in place of `1.0.0-rc.1` ([D136](#d136)), taken whole, in one commit. Its rules and skills change only the release they name.
  - **The release workflow.** `release.yml` is the release's [release workflow](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.3/README.md#the-release-workflow) template, which the install command renders from the `release` that `dev-workflows.json` gives:
    - the full gate in `ci.yml`, and the runtime version `src/Versions.mjs` declares;
    - the `packages` artifact, and the `release` environment;
    - `soyeyalon`, the nuget.org account whose trusted-publishing policy names the workflow, which the repository variable `NUGET_USER` gave before.

    The release check holds the file to the template, so it changes through the template alone. Dev-Workflows' `publish-packages` publishes both packages, in place of DOMQL's own steps, which [D122](#d122) kept. It pushes the NuGet package with its symbols, and publishes the npm package under the dist-tag of the version's stage, as DOMQL's steps did. An alpha is released by its tag alone, with no package, where DOMQL's steps refused it.
  - **Its jobs end at 60 minutes;** DOMQL's release job had no timeout.
  - **One version for both packages:** `dev-workflows.json` gives no `packageVersioning`, so both packages carry the runtime version.
  - **The destinations are nuget.org and npm,** since `dev-workflows.json` gives no `publishing`.
  - **One publication at a time:** each job runs in the concurrency group `dev-workflows-publish`, which queues every run and cancels none, in place of a group for each tag.
  - **The `release` environment admits `v*` tags alone,** which the release check accepts. The fill needs `main` admitted too, and this `release.yml` on `main`, which the next release brings. Admitting `main` is a repository setting, which waits for the maintainer, and so is removing `NUGET_USER`, which nothing reads now.
  - **npm's `dist-tag`.** A version whose stage's dist-tag names a newer one is published under a temporary dist-tag, which the run removes through `npm dist-tag`. npm's trusted publisher allows `npm publish` alone. Only a patch of an older line meets this, so the publisher allows `npm dist-tag` before DOMQL's first long-term line.
- **Why:**
  - The maintainer's call, which [D138](#d138) records. `1.0.0-rc.3` carries `1.0.0-rc.2`'s fix: the candidate and release commands run none of the clone's git hooks.
  - The release check of `1.0.0-rc.3` refuses a release workflow written by hand, so taking the release moves `release.yml` onto its template, and its publishing onto `publish-packages`.
  - [D122](#d122)'s reason still holds: a fault in `publish-packages` at the pinned commit is fixed only in DOMQL's next version. A run that fails runs again for the same tag and publishes what each feed lacks, so such a fault delays a release rather than splitting it.
  - `publish-packages` waits up to ten minutes for a registry's lookup, and a run looks up each feed more than once, so a timeout must leave room for several lookups.
- **Declined:**
  - Staying on `1.0.0-rc.1` to keep DOMQL's own publishing steps. DOMQL would lose `1.0.0-rc.2`'s fix, and every release after it.
  - Leaving the timeout out, which lets a run that stalls hold the release's concurrency group for GitHub's six hours.
- **Supersedes:** in part, [D122](#d122): its own publishing steps; [D136](#d136): the release DOMQL follows

<a id="d140"></a>

## D140 — The `release` environment admits `main`

*December 22, 2026, by the maintainer · In force*

- **Kind:** Process, approved: the maintainer had the `release` environment admit `main`, and the `NUGET_USER` variable removed, in Nexo, DOMQL and DOMQL.NET.
- **Decision:** The `release` environment's deployment rules admit the branch `main` and the tags `v*`, and nothing else, in place of [D139](#d139)'s `v*` tags alone. The repository holds no `NUGET_USER` variable, which nothing has read since D139 moved the account into `dev-workflows.json`.
- **Why:**
  - The release workflow's fill runs from a dispatch on `main`, in the `release` environment, so it runs only where the environment admits `main`. It now waits only for the next release, which brings this `release.yml` to `main`.
  - The release check accepts an environment that admits the default branch, the `v*` tags or both, and nothing else.
  - Only an organization admin moves `main`, as the `Promotion` ruleset holds, so a run on `main` runs only what an admin put there.
- **Declined:** Keeping `v*` tags alone, which leaves the fill unable to run.
- **Supersedes:** in part, [D139](#d139): its `release` environment's rules

<a id="d141"></a>

## D141 — DOMQL takes Dev-Workflows 1.0.0-rc.6 and its documentation standard

*December 25, 2026, by the maintainer; how the gate runs the check, and the jobs' time limits, by a session · In force*

- **Kind:** Process, approved: the maintainer had Nexo, DOMQL and DOMQL.NET take Dev-Workflows `1.0.0-rc.6`, each adopting the documentation standard in the same commit, one commit for each repository.
- **Decision:** DOMQL follows [Dev-Workflows `1.0.0-rc.6`](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/README.md) in place of `1.0.0-rc.3` ([D139](#d139)), migrating as each release between them says, and holds its documents to its [documentation standard](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/records.md#the-documentation-standard):
  - **The records:** this record is `DECISIONS.md`, at the root, each entry's line ending with its force, with an [index](#index) by area. The requests are [`REQUESTS.md`](REQUESTS.md), and the design is [`docs/accepted/domql-design.md`](docs/accepted/domql-design.md), which the maintainer accepted as it stands on December 26, 2026, since the standard puts a design in `docs/accepted/` only once a decision records its acceptance.
  - **The roadmap and the catalog,** in place of the features status, whose last copy is at [`ddf3eaa`](https://github.com/FormaUI/DOMQL/blob/ddf3eaac661c0443347243763b2bc2018da87129/docs/features-status.md). The [roadmap](docs/roadmap.md) holds where DOMQL stands and what comes next, a row for each release measured between its tags. The [catalog](docs/catalog.md) holds the feature tables, and the versions the implementation follows, which the version-alignment test reads. The planned capabilities, each implemented or declined, and the migration to Nexo, which is done, stay in that last copy, which the entries that cite them link.
  - **What 1.0 requires,** and what a change before it may do, are in [contributing](CONTRIBUTING.md#what-1-0-requires), and where each requirement stands is in the roadmap.
  - **The check:** the gate runs `scripts/Test-DocumentStandard.ps1` after the script tests, which runs Dev-Workflows' `Test-DocumentStandard` from the checkout of the release `CLAUDE.md` names, the one the link test reads. CI's documents job runs it beside the documents' checks.
  - **The READMEs the packages ship,** the repository's in the npm package and the library guide in the NuGet package, link into DOMQL at the tag of the version they ship with, `v1.0.0-preview.6`, which the sources declare since [D137](#d137), in place of `main` or a relative path. A relative link in either names an anchor of its own alone. The link test holds them there, and reads a link at that tag as this commit holds it until the tag is cut, and from the tag once it is. It reads a link at `ddf3eaa` from DOMQL's history, so CI checks DOMQL out with its history.
  - **CI:** a push to `candidate` works out the parts its change reaches, counted from the newest commit it holds that the workflow passed on, as `1.0.0-rc.5` has it, and still runs every check. The library's job, the full gate, which holds the documents' checks and packs, verifies and records the packages, runs on every push to `candidate` or to a long-term line's branch, whatever the change reaches, since the release publishes them.
  - **The release workflow's jobs** end at 120 minutes, Dev-Workflows' default where `dev-workflows.json` gives no `timeoutMinutes`, in place of 60.
  - **Every CI job stops at a time limit,** as [each job stops at a time limit](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/verification.md#each-job-stops-at-a-time-limit) sets out, where `ci.yml`'s and `checks.yml`'s jobs had none. `checks.yml`'s `Library` ends at 40 minutes, about twice its longest passing run of the recent ones, 19.2 minutes, 17.7 of them installing the browsers' system libraries; it took 2.4 to 3 minutes otherwise. `Plan`, `Gate` and `Documents` end at 10, the least a limit may be, since each takes under a minute.
- **Why:**
  - Dev-Workflows `1.0.0-rc.5` holds every repository to the standard, and `1.0.0-rc.6` fixes its documents action, which GitHub failed to load.
  - DOMQL's own tests check its links and examples, and its CI calls no documents action, so the gate runs the standard's check beside them, on the machine and in CI alike. A process of its own keeps the module it imports out of the gate's.
  - A package's README is read where it's installed, so a relative link, or one at `main`, reaches no document or another version's.
  - A registry can take an hour to list a package it accepted, which `publish-packages` waits for, so a job of 60 minutes could end a release still pushing. Leaving the timeout out no longer means GitHub's six hours, which [D139](#d139) declined.
  - A CI job with no limit runs for GitHub's six hours once it stops making progress. Twice the longest passing run leaves room for a slow runner, as the library's slow install was, and ends a stalled run within the hour.
- **Declined:**
  - Staying on `1.0.0-rc.3` until DOMQL needs a later release.
  - Checking the standard through Dev-Workflows' documents action in CI alone, which a push to `dev`, which runs nothing in CI, would pass unchecked.
  - One limit every job of a workflow shares: `checks.yml`'s would be the library's 40 minutes, which lets a stalled documents job run four times as long as its own limit.
  - Retiring the planned capabilities' identifiers, which the entries from D1 on name, into rows of the roadmap: each is done, and the last copy keeps them where those entries link.
- **Supersedes:** in part, [D6](#d6): where the capabilities are listed by identifier, now the features status's last copy; [D122](#d122): where its records are kept; [D139](#d139): the release DOMQL follows, and its jobs' timeout

<a id="d142"></a>

## D142 — The cleanup runs as a session starts

*December 25, 2026, by the maintainer · In force*

- **Kind:** Process, approved: the maintainer's word on the cleanup's first listing.
- **Decision:** A session runs Dev-Workflows' `Remove-Leftover` in DOMQL as it starts, without `-WhatIf`, as [Leftovers](https://github.com/AlonSoft-net/Dev-Workflows/blob/v1.0.0-rc.6/docs/agents.md#leftovers) sets out.
  - **Its first listing,** with `-WhatIf`, found no leftover, since nothing had registered `.sandbox`'s items: each was new, its window counting from the first run that registers it. A week after that run, each item that neither a `.keep` file, the tooling's folders nor the worktree rule keeps is a leftover once nothing was written in it, so a measurement's baseline lives as long as the measurement that compares against it.
  - **What stays:** the worktree slots `.sandbox/worktrees/gate` and `.sandbox/worktrees/domql-release`, each locked with the reason it's kept, and the link to Nexo's checkout beside them, `.sandbox/worktrees/formaui-net.Nexo`, which its `.keep` keeps, since the gate's snapshot finds Nexo beside it.
  - **The worktree `.sandbox/worktrees/observers`** holds the shared-observer experiment, which the design records as measured and declined among its [decisions not taken](docs/accepted/domql-design.md#decisions-not-taken). It holds changes it never committed, so the cleanup never removes it, and it's removed by hand, on the maintainer's word of December 25, 2026.
- **Why:** The design keeps the experiment's measurement and why it was declined, so its worktree holds nothing a later session needs.
- **Declined:** Keeping the experiment's worktree, which nothing reads.

## Decisions by area

### The DOM's vocabulary

- [D117 — A box of no size has no `layoutSize`](#d117)
- [D112 — `autofilled` follows an animation the page starts on a filled field](#d112)
- [D111 — `size` is the box as drawn, and `layoutSize` the box as laid out](#d111)
- [D97 — Three selections follow three contracts](#d97)
- [D96 — `focusable` answers whether an element can take focus, never Tab's order](#d96)
- [D91 — A box's style says which way its axes run, and an offset stays within its range](#d91)
- [D90 — The focus is followed into every open shadow root it is within](#d90)
- [D87 — A state is a property, read without a call](#d87)
- [D56 — Continuous measurement is an observation of each frame, held only while it is needed](#d56)
- [D26 — A selector is observed for what it reads, across its tree](#d26)
- [D25 — `files` answers what a file input holds, without content](#d25)
- [D24 — `sizeLimits` answers lengths in pixels, and no conversion of `px`](#d24)
- [D23 — `location`, `shortcutModifier`, and no `documentElement`](#d23)
- [D22 — Siblings, `index` and `contains`, and no `follows`](#d22)
- [D21 — An editable element's `selection` is the document's, in its text](#d21)
- [D20 — The document selection, and what a browser test settled of it](#d20)
- [D18 — `playback` is a structured member of elements](#d18)
- [D17 — `autofilled()` without an autofill observation](#d17)
- [D16 — `classes`, `inlineStyle` and `localName`](#d16)
- [D15 — `text` and `html` read a subtree, and no `hasText`](#d15)
- [D14 — `displayed()` and `focusable()`, and no visibility function](#d14)
- [D13 — `direction` is what `dir` decides](#d13)
- [D12 — `activeElement` is the focused element, through open shadow roots](#d12)
- [D11 — The `children` target follows its child list itself](#d11)
- [D10 — `scrollContainer` finds what the user can scroll](#d10)
- [D9 — `scroll` is logical, its offset measured from its scroll origin](#d9)
- [D8 — Measurements of layout compare within a twentieth of a pixel](#d8)
- [D5 — No flat-tree parent](#d5)

### Events

- [D33 — A key's members, and the members every event carries](#d33)
- [D32 — Presentation, animation, loading and media events](#d32)
- [D31 — Editing events, an edit's kind empty where an input event names none](#d31)
- [D30 — The focus events are each a `FocusEvent`](#d30)
- [D29 — Touch, wheel and drag events, and the members DOMQL reads for an event](#d29)
- [D28 — A click and a pointer event share `PointerEvent`, its pointer null where it carries none](#d28)
- [D27 — `on` listens in the capture phase through a `Listening` option](#d27)
- [D2 — `on` stays passive](#d2)

### Executions

- [D94 — An outside writer is judged by a heuristic, and a committed position is let go of once its host confirms the render](#d94)
- [D88 — An action is a function named by its verb](#d88)
- [D83 — A kept value yields only to a writer restoring its own](#d83)
- [D70 — Each target of a rendered element is the framework's or an owned write's, and a kept value yields to another holder](#d70)
- [D67 — An instant scroll answers at once, and a hidden document scrolls instantly](#d67)
- [D44 — A file's source is built in, an owned write of `src`](#d44)
- [D43 — The document's selection places itself](#d43)
- [D42 — `dispatch` dispatches a custom event and answers whether it was cancelled](#d42)
- [D41 — No cookie writes](#d41)
- [D40 — The browser's facilities answer how the browser took the request](#d40)
- [D39 — A form control's writes answer what they changed, and nothing of other elements](#d39)
- [D38 — Owned writes hold one target each, and say whether they restore and keep it](#d38)
- [D37 — Pointer capture answers whether the element holds it](#d37)
- [D36 — The top layer's executions answer whether they changed it](#d36)
- [D35 — Scrolls are logical, and answer once they have ended](#d35)
- [D34 — Built-in executions, and `takeFocus` answering whether focus landed](#d34)
- [D1 — Platform changes are built in, policies are modules'](#d1)

### Extension modules and behaviors

- [D113 — An event source can be answered](#d113)
- [D99 — A module's state per document is one for each copy of its code](#d99)
- [D98 — A transient measurement's read is synchronous and writes nothing](#d98)
- [D93 — A delivery inside a handler reaches every subscription first, and an acknowledgment rejects at the first failure](#d93)
- [D61 — A kept function ends as the execution that keeps it ends](#d61)
- [D60 — Nested options holding an element are Nexo's structured values](#d60)
- [D59 — A null argument skips a host call only where its parameter propagates null](#d59)
- [D58 — A member's history is its holder's, keyed by the operation's environment](#d58)
- [D57 — A module's state per document is its own, one across every instance](#d57)
- [D55 — A transient measurement drains DOMQL's own observers, and is no member's](#d55)
- [D54 — Module code reaches its DOMQL instance, and executes nothing while a query is evaluated](#d54)
- [D53 — Module code observes and schedules through DOMQL's own, a frame's writes before its reads](#d53)
- [D52 — A behavior's state is read by its module's members, which a `behavior` observation keeps current](#d52)
- [D51 — Delivering is synchronous, and never throws into the listener that delivers](#d51)
- [D50 — `deliver` answers a promise that settles once each subscription applied the occurrence](#d50)
- [D49 — A behavior's event sources are DOMQL's, and hear every instance for their owner on their receiver](#d49)
- [D48 — A command reaches the latest instance of its behavior, and fails where none runs](#d48)
- [D47 — Every operation is carried out for an owner, which its implementations receive](#d47)
- [D3 — A behavior's occurrences are its module's event sources](#d3)

### Queries, watches and delivery

- [D116 — A host prepares its modules and queries ahead of time](#d116)
- [D95 — A watch wakes for what a full evaluation would follow](#d95)
- [D89 — A query runs directly, in one call, or through a query object](#d89)
- [D86 — A watch promises its result, not how much of its query it evaluates](#d86)
- [D82 — A query declares its bindings' types](#d82)
- [D74 — An execution's lifetime is anchored to its element by its caller, with a watch of `attached`](#d74)
- [D73 — Delivery options: a delayed schedule a refresh flushes, reporting on parts, and a throttle that keeps the latest](#d73)
- [D72 — A watch answers the element a list item came from, beside its result, never in it](#d72)
- [D71 — A subscription carries out its reactions inside each event's delivery, and hands their results to its handler](#d71)
- [D69 — What DOMQL delivers reaches its handlers in the order it happens, across handles](#d69)
- [D68 — A module is loaded on request through a loader by its name, before a query importing it is carried out](#d68)
- [D66 — A refresh takes new samples where it is asked to, and delivering an equal result needs nothing new](#d66)
- [D65 — A host coalesces change sets by concatenating them](#d65)
- [D64 — Executions carried out in one task keep their order](#d64)
- [D63 — A frame watch handles inside the frame, after the frame's writes, and owned writes keep their values there](#d63)
- [D62 — An immediate watch handles a mutation in its delivery's checkpoint](#d62)
- [D19 — A query follows what its members miss through a body's local](#d19)
- [D4 — A query writes its imports](#d4)

### Connections and .NET

- [D121 — A watch a host acts on with events can wait for no acknowledgment](#d121)
- [D120 — The .NET half is a project of its own](#d120)
- [D118 — A connection carries DOMQL across a boundary](#d118)
- [D46 — The C# half waits for its design](#d46)

### The language DOMQL runs on

- [D137 — DOMQL builds against Nexo `1.0.0-preview.5`](#d137)
- [D114 — DOMQL builds against Nexo `1.0.0-preview.4`](#d114)
- [D109 — DOMQL builds against Nexo's npm package](#d109)
- [D108 — DOMQL builds against Nexo's first preview](#d108)
- [D77 — DOMQL builds against Nexo's releases](#d77)
- [D76 — DOMQL moves to Nexo's language `1.0.0-beta.40`, following its result paths](#d76)
- [D7 — A host call's request is read from Nexo's candidates](#d7)

### Implementation

- [D115 — DOMQL creates its own module under a manifest its build makes](#d115)
- [D105 — One subscription's acknowledgment is the delivery's](#d105)
- [D104 — An update finds its location only where a failure needs it](#d104)
- [D103 — An unheard or dropped occurrence rejects with an error made once](#d103)
- [D102 — A transient measurement drains only the observers that could record its class](#d102)
- [D101 — Retained memory is reported apart from allocation](#d101)
- [D85 — A holding that keeps its value keeps its observer through its updates](#d85)
- [D84 — A definition keeps the resolutions of its 16 bindings used most recently](#d84)
- [D45 — An optimization stays only where paired runs show it helps](#d45)

### Process

- [D142 — The cleanup runs as a session starts](#d142)
- [D141 — DOMQL takes Dev-Workflows 1.0.0-rc.6 and its documentation standard](#d141)
- [D140 — The `release` environment admits `main`](#d140)
- [D139 — DOMQL takes Dev-Workflows 1.0.0-rc.3](#d139)
- [D138 — DOMQL takes Dev-Workflows 1.0.0-rc.3, not 1.0.0-rc.2](#d138)
- [D136 — DOMQL takes Dev-Workflows 1.0.0-rc.1](#d136)
- [D135 — A commit's scope names an area of DOMQL](#d135)
- [D134 — DOMQL drops the old SDK taker's opt-in](#d134)
- [D133 — DOMQL names its automation jobs in dev-workflows.json](#d133)
- [D132 — DOMQL takes Dev Workflows' preview.17](#d132)
- [D130 — The SDK taker's App bypasses the organization's Pull requests ruleset](#d130)
- [D128 — DOMQL rolls forward to the SDK's latest patch](#d128)
- [D127 — DOMQL takes Dev Workflows' preview.14](#d127)
- [D124 — DOMQL takes Dev Workflows' preview.11](#d124)
- [D123 — DOMQL follows Dev Workflows' preview.9, and CI runs on four occasions](#d123)
- [D122 — DOMQL follows Dev Workflows](#d122)
- [D110 — DOMQL publishes its sources to npm](#d110)
- [D107 — DOMQL releases by FormaUI Versioning's path](#d107)
- [D106 — DOMQL leaves the beta for the preview](#d106)
- [D100 — Until the release candidate, a fault, an ambiguity or a measured cost may reopen a decision](#d100)
- [D92 — What engines decide differently is tested in each engine](#d92)
- [D81 — A version history entry leads with examples of what changed](#d81)
- [D80 — 1.0 waits for six requirements, and no new feature comes before it](#d80)
- [D79 — A specification version collects the changes between two releases](#d79)
- [D78 — The gate checks every link a document gives](#d78)
- [D75 — DOMQL enters the beta at `1.0.0-beta.1`, with the C# half waiting for its design](#d75)
- [D6 — A consumer's analysis lives with the consumer](#d6)
