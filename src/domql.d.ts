/**
 * The types of DOMQL's public API, shipped beside domql.js.
 */

/** How a request will be carried out, which resolution checks it against. */
export interface DomqlResolveOptions {
    /** Whether the query will be watched. */
    watch?: boolean;
    /** Whether a watch accepts members whose changes its observations only partly cover. */
    acceptPartialObservation?: boolean;
}

/** How a query is evaluated once. */
export interface DomqlEvaluateOptions {
    /** The window `Domql.window` stands for, and whose document `Domql.document` stands for; by default the environment's. */
    window?: Window;
    /** Who carries the request out, any value, which every implementation it reaches receives as `env.owner`; null, the owner every operation that names none shares, by default. */
    owner?: unknown;
}

/** How a query is evaluated once, waiting for its maintained members. */
export interface DomqlEvaluateAsyncOptions extends DomqlEvaluateOptions {
    /** Cancels the evaluation, which then rejects with the signal's reason. */
    signal?: AbortSignal;
}

/** How a query is watched, its events carrying each snapshot whole. */
export interface DomqlWatchOptions {
    /**
     * When an evaluation follows a change: at the next animation frame, once however many observations fired (the default); without waiting for an animation frame, in a microtask the first invalidation queues, which
     * the invalidations received before it begins share; or, `delayed`, once its `delay` has passed with no invalidation, which `refreshAsync` ends early.
     */
    schedule?: 'frame' | 'immediate' | 'delayed';
    /** How long the delayed schedule waits with no invalidation before it evaluates, in milliseconds above 0; the delayed schedule takes one, and another takes none. */
    delay?: number;
    /** The parts whose change alone has a snapshot reported, whole, each a field's name or a list of path items; a snapshot it doesn't report is not kept. */
    reportOn?: readonly (string | readonly DomqlPathItem[])[];
    /** What the watch's events carry: each snapshot whole, the default. */
    updateStrategy?: 'snapshot';
    /** Whether the watch accepts a member whose observations only partly cover its changes; a watch over one without it is a validation error. */
    acceptPartialObservation?: boolean;
    /** Disposes the watch when it aborts; one already aborted answers a watch that is disposed and starts nothing. */
    signal?: AbortSignal;
    /** The window `Domql.window` stands for, and whose document `Domql.document` stands for; by default the environment's. */
    window?: Window;
    /** Who watches, any value, which every implementation the watch reaches receives as `env.owner`; null by default. */
    owner?: unknown;
}

/** How a query is watched when its result is kept as live state: one object the watch keeps current in place, which keeps its identity. */
export interface DomqlLiveStateWatchOptions extends Omit<DomqlWatchOptions, 'updateStrategy'> {
    /** Keeps one object current in place; the result must be an object or a list that is never null. */
    updateStrategy: 'liveState';
}

/** How a subscription is listened to, or an execution carried out once or run. */
export interface DomqlOperationOptions {
    /** The window `Domql.window` stands for, and whose document `Domql.document` stands for; by default the environment's. */
    window?: Window;
    /** Who carries the request out, any value, which every implementation it reaches receives as `env.owner`, for whom a continuous execution runs, and whose running behavior a command reaches; null by default. */
    owner?: unknown;
    /** Ends what the operation started when it aborts; one already aborted starts nothing. */
    signal?: AbortSignal;
}

/** How a subscription is listened to. */
export interface DomqlSubscribeOptions extends DomqlOperationOptions {
    /**
     * Once executions carried out as each event is heard, inside its delivery and before the handler is called with it, in their order, each bound to its own values and `event`, the event's projected value, for the
     * subscription's owner; the handler's ready event carries a promise of each one's result.
     */
    reactions?: readonly DomqlQuery[];
    /** The interval the handler hears at most one event in, the latest, in milliseconds above 0; an event a later one replaced while it was held is dropped. A subscription with reactions takes none. */
    throttle?: number;
}

/** How a listener of a handle's events listens. */
export interface DomqlListenOptions {
    /** Stops the listener when it aborts; one already aborted answers a listener that is stopped. */
    signal?: AbortSignal;
}

/** How a watch is refreshed. */
export interface DomqlRefreshOptions {
    /** Whether every maintained observation the last evaluation read takes a new sample first, the evaluation waiting until each has arrived; false by default. */
    resample?: boolean;
    /** Cancels the refresh's wait alone, rejecting it with the signal's reason; the watch goes on. */
    signal?: AbortSignal;
}

/** A listener: it listens from the call that answered it until it is disposed. */
export interface DomqlEventListener {
    /** `ready` while it listens, and `disposed` once it is ended. */
    readonly status: 'ready' | 'disposed';
    /** Stops listening and prevents any new handler call; a handler already running may finish. Disposing again does nothing. */
    dispose(): void;
}

/** What an event of a result carries: the result, or the failure that produced none. */
export type DomqlResultArgs<T> =
    | { readonly status: 'ready'; readonly value: T }
    | { readonly status: 'failed'; readonly error: unknown };

/** What a subscription's event carries: its projected result, with a promise of each reaction's result where the subscription has reactions, or the failure that produced none. */
export type DomqlEventArgs<T> =
    | { readonly status: 'ready'; readonly value: T; readonly reactions?: readonly Promise<unknown>[] }
    | { readonly status: 'failed'; readonly error: unknown };

/** What a live-state watch's change event carries: the object kept current, the immutable snapshot it was brought to and the change set just applied, empty in a listener's first event; or the failure that produced none. */
export type DomqlLiveStateArgs<T> =
    | { readonly status: 'ready'; readonly liveState: DomqlReadOnly<T>; readonly snapshot: T; readonly changes: readonly DomqlChangeOperation[] }
    | { readonly status: 'failed'; readonly error: unknown };

/** What an error event carries: a failure that belongs to no result. */
export interface DomqlErrorArgs {
    readonly error: unknown;
}

/** The handle of a continuous execution the caller ran: it runs from the call that ran it until it is disposed. */
export interface DomqlExecutionHandle {
    /** `ready` while it runs, and `disposed` once it is ended. */
    readonly status: 'ready' | 'disposed';
    /** Replaces the bindings the execution runs with, whole. A failure throws and leaves the execution running as it was; bindings that select another execution are refused. */
    update(bindings: DomqlBindings): void;
    /** Listens to the failures the execution reports while it runs. */
    subscribe(eventName: 'error', handler: (sender: DomqlExecutionHandle, args: DomqlErrorArgs) => unknown, options?: DomqlListenOptions): DomqlEventListener;
    /** Ends the execution, stops its listeners and leaves its module registered. Disposing again does nothing. */
    dispose(): void;
}

/** A value seen through read-only types all the way down, as the live state a watch keeps is to the caller that holds it. */
export type DomqlReadOnly<T> = T extends readonly (infer I)[] ? readonly DomqlReadOnly<I>[] : T extends object ? { readonly [K in keyof T]: DomqlReadOnly<T[K]> } : T;

/** One operation of a change set: a JSON Patch operation limited to replace, add, remove and move, whose paths are JSON Pointers into the result. */
export type DomqlChangeOperation =
    | { readonly op: 'replace' | 'add'; readonly path: string; readonly value: unknown }
    | { readonly op: 'remove'; readonly path: string }
    | { readonly op: 'move'; readonly from: string; readonly path: string };

/** A path item: the name of a field, or a list index that is a whole number and not negative. */
export type DomqlPathItem = string | number;

/** What every watch has: the handle of a query kept current. */
interface DomqlWatchBase<T> {
    /** `pending` until the first snapshot is available, `ready` while the watch has a current one, `failed` after an evaluation fails, and `disposed` once it is ended. */
    readonly status: 'pending' | 'ready' | 'failed' | 'disposed';
    /** The last successful immutable snapshot, undefined before the first, so a result that is null is told apart from none yet. */
    readonly snapshot: T | undefined;
    /** The latest evaluation failure, cleared by the next success; null where there is none. */
    readonly error: unknown;
    /** Waits for a successful ready state and answers its snapshot; it rejects where an evaluation fails while it waits or the watch is disposed, and its signal cancels the wait alone. */
    readyAsync(options?: DomqlListenOptions): Promise<T>;
    /**
     * Evaluates now, and settles once the evaluation has completed and the event it produced, if any, has been raised; where it resamples, every maintained observation the last evaluation read takes a new sample first.
     * It raises no event where the result is unchanged, so a caller that needs the result whatever it is reads `snapshot` once it settles.
     */
    refreshAsync(options?: DomqlRefreshOptions): Promise<void>;
    /**
     * The reference the list item at the path in `snapshot` descends from, as the element a row was projected from, which a handler in the browser writes to; null where it descends from data or from null, where no
     * projection built its list, where the path reaches no item, and before the first snapshot. The path ends at an item's index.
     */
    sourceOf(...path: DomqlPathItem[]): object | null;
    /** Ends the watch: cancels what it scheduled, disposes every observation session and stops every listener, its views' included. */
    dispose(): void;
}

/** A watch whose events carry each snapshot whole. */
export interface DomqlWatch<T = unknown> extends DomqlWatchBase<T> {
    /** Listens to each result: a snapshot that differs, or a failed evaluation; a listener that subscribes once the watch has a result receives it first. */
    subscribe(eventName: 'change', handler: (sender: DomqlWatch<T>, args: DomqlResultArgs<T>) => unknown, options?: DomqlListenOptions): DomqlEventListener;
    /** Listens to the failures that belong to no result, such as a handler that throws. */
    subscribe(eventName: 'error', handler: (sender: DomqlWatch<T>, args: DomqlErrorArgs) => unknown, options?: DomqlListenOptions): DomqlEventListener;
    /** A selected view: a part of the watch's result, which shares its evaluation, and whose path is checked against the result's type at once. */
    select<U = unknown>(...path: DomqlPathItem[]): DomqlSelectedView<U>;
}

/** A watch that keeps its result as live state. */
export interface DomqlLiveStateWatch<T = unknown> extends DomqlWatchBase<T> {
    /** The object the watch keeps current, the same from the first result on; undefined before it. The caller reads it and never writes it. */
    readonly liveState: DomqlReadOnly<T> | undefined;
    /** Listens to each result: the object brought up to date, or a failed evaluation; a listener that subscribes once the watch has a result receives it first, with no changes. */
    subscribe(eventName: 'change', handler: (sender: DomqlLiveStateWatch<T>, args: DomqlLiveStateArgs<T>) => unknown, options?: DomqlListenOptions): DomqlEventListener;
    /** Listens to the failures that belong to no result, such as a handler that throws. */
    subscribe(eventName: 'error', handler: (sender: DomqlLiveStateWatch<T>, args: DomqlErrorArgs) => unknown, options?: DomqlListenOptions): DomqlEventListener;
}

/** A part of a snapshot watch's result: it belongs to the running watch, starts no evaluation of its own and needs no disposal. */
export interface DomqlSelectedView<T = unknown> {
    /** The watch's status. */
    readonly status: 'pending' | 'ready' | 'failed' | 'disposed';
    /** The part of the watch's last successful snapshot, undefined before the first. */
    readonly snapshot: T | undefined;
    /** The watch's latest evaluation failure, cleared by the next success. */
    readonly error: unknown;
    /** A smaller part. */
    select<U = unknown>(...path: DomqlPathItem[]): DomqlSelectedView<U>;
    /** The reference the list item at the path, relative to the part, descends from, as the watch's `sourceOf` answers it. */
    sourceOf(...path: DomqlPathItem[]): object | null;
    /** Listens to the part: raised where it changed, and after a failed evaluation; the sender is the owning watch. */
    subscribe(eventName: 'change', handler: (sender: DomqlWatch, args: DomqlResultArgs<T>) => unknown, options?: DomqlListenOptions): DomqlEventListener;
    /** Waits for the watch's successful ready state and answers the part. */
    readyAsync(options?: DomqlListenOptions): Promise<T>;
}

/** A DOMQL definition: the JSON document that records a query's meaning, its expression tree with the version of its format and its imports, `Domql` among them, without the values its parameters are bound to. */
export interface DomqlDefinition {
    readonly version: number;
    /** The query's imports, those its text writes and `Domql`, which DOMQL supplies, each once, in order of the local name it gives. */
    readonly imports: readonly DomqlImport[];
    readonly expression: DomqlDefinitionNode;
}

/** An import, as a definition records it: its registered module, the local name of the one type it imports where it imports one, and its alias where it gives a local name other than its own. */
export interface DomqlImport {
    readonly module: string;
    readonly type?: string;
    readonly alias?: string;
}

/**
 * A property access, the member a call names, or a named indexer's name: its receiver, its name or a computed property access's expression, and whether it is optional; an extension access's first name holds
 * `extension`, and each later name `continues`.
 */
export interface DomqlDefinitionMemberAccess {
    readonly kind: 'memberAccess';
    readonly receiver: DomqlDefinitionNode;
    readonly name: string | DomqlDefinitionNode;
    readonly optional?: true;
    readonly extension?: true;
    readonly continues?: true;
}

/** A node of a definition. */
export type DomqlDefinitionNode =
    | { readonly kind: 'literal'; readonly value: string | number | boolean | null }
    | { readonly kind: 'scriptParameter'; readonly name: string }
    | { readonly kind: 'it' }
    | { readonly kind: 'root' }
    /** A module's namespace, by the local name the query's imports give it, the receiver of a member read or called through it alone, as `Domql.window` reads DOMQL's window. */
    | { readonly kind: 'namespace'; readonly name: string }
    | { readonly kind: 'local'; readonly name: string }
    | DomqlDefinitionMemberAccess
    /** A call: of the member its callee names, or of the function the local its callee names holds. */
    | { readonly kind: 'call'; readonly callee: DomqlDefinitionMemberAccess | { readonly kind: 'local'; readonly name: string }; readonly arguments: readonly DomqlDefinitionNode[] }
    | { readonly kind: 'indexerAccess'; readonly receiver: DomqlDefinitionNode; readonly argument: DomqlDefinitionNode; readonly optional?: true }
    | { readonly kind: 'object'; readonly context?: DomqlDefinitionNode; readonly locals?: readonly DomqlDefinitionLocal[]; readonly objectFields: readonly DomqlDefinitionObjectField[] }
    /** A list a collection expression writes: its items in order. */
    | { readonly kind: 'list'; readonly items: readonly DomqlDefinitionNode[] }
    /** A dictionary a collection expression writes: its entries in the order written, each its key's string and its value. */
    | { readonly kind: 'dictionary'; readonly entries: readonly { readonly key: string; readonly value: DomqlDefinitionNode }[] }
    | { readonly kind: 'optionalChain'; readonly chain: DomqlDefinitionNode }
    | { readonly kind: 'coalescing'; readonly value: DomqlDefinitionNode; readonly fallback: DomqlDefinitionNode }
    | { readonly kind: 'not'; readonly operand: DomqlDefinitionNode }
    | { readonly kind: 'function'; readonly parameters: readonly string[]; readonly body: DomqlDefinitionNode; readonly arrow?: true }
    | { readonly kind: 'body'; readonly locals: readonly DomqlDefinitionLocal[]; readonly result: DomqlDefinitionNode }
    | { readonly kind: 'do'; readonly body: DomqlDefinitionNode }
    | { readonly kind: 'interpolatedString'; readonly parts: readonly ({ readonly kind: 'text'; readonly value: string } | { readonly kind: 'expression'; readonly expression: DomqlDefinitionNode })[] }
    | { readonly kind: 'comparison'; readonly operands: readonly DomqlDefinitionNode[]; readonly operators: readonly ('<' | '<=' | '>' | '>=')[] }
    | { readonly kind: 'arithmetic'; readonly operator: '+' | '-' | '*' | '/' | '%'; readonly left: DomqlDefinitionNode; readonly right: DomqlDefinitionNode }
    | { readonly kind: 'arithmeticNegation'; readonly operand: DomqlDefinitionNode }
    | { readonly kind: 'fromEndIndex'; readonly offset: DomqlDefinitionNode }
    | { readonly kind: 'range'; readonly start?: DomqlDefinitionNode; readonly end?: DomqlDefinitionNode }
    | { readonly kind: 'cast'; readonly type: string; readonly operand: DomqlDefinitionNode }
    | { readonly kind: 'conversion'; readonly type: string; readonly operand: DomqlDefinitionNode }
    | { readonly kind: 'try'; readonly operand: DomqlDefinitionNode }
    | { readonly kind: 'equality'; readonly left: DomqlDefinitionNode; readonly right: DomqlDefinitionNode }
    | { readonly kind: 'conditional'; readonly condition?: DomqlDefinitionNode; readonly binding?: { readonly name: string; readonly value: DomqlDefinitionNode }; readonly consequent: DomqlDefinitionNode; readonly alternative: DomqlDefinitionNode }
    | { readonly kind: 'and' | 'or'; readonly operands: readonly DomqlDefinitionNode[] };

/** A local of a body or an object expression: its name, which a `local` node uses, and the value it names, never output. */
export interface DomqlDefinitionLocal {
    readonly name: string;
    readonly value: DomqlDefinitionNode;
}

/** An object field of an object expression: its name, always written, and its value. */
export interface DomqlDefinitionObjectField {
    readonly name: string;
    readonly value: DomqlDefinitionNode;
}

/** The values supplied by parameter name, each typed from the value itself, or as its query declares it. */
export interface DomqlBindings {
    [name: string]: unknown;
}

/** The options a query takes: those its bindings take, as Nexo's `createBindings` takes them, and the manifest it is read from. */
export interface DomqlQueryOptions {
    /**
     * The type of each top-level binding it names, by its notation, a module's type qualified where another of its name would hide it, as `{ routes: 'List<Forma.Route>' }`. Data is captured as that type, a map as a
     * dictionary and a set as a list, and a reference holds to the type's contract. Every binding of the query keeps the types, `with`'s, an update's and a reaction's among them.
     */
    readonly types?: Readonly<Record<string, string>>;
    /** A manifest `domql.prepare` made, which the query's text is read from and its resolutions read from where it holds them, or null; every query `with` makes keeps it. */
    readonly manifest?: NexoManifest | null;
}

/**
 * A query object: a request's definition and the values its parameters are bound to, through which every operation on it is carried out.
 * It belongs to the DOMQL instance that made it; another instance makes it again from its definition and a plain object of bindings.
 */
export interface DomqlQuery<T = unknown> {
    /** The immutable definition, without its bindings. */
    readonly definition: DomqlDefinition;
    /** The type of the result the query produces, for TypeScript alone: the caller's type argument asserts it, and no query holds it. */
    readonly [domqlResult]?: { result(value: T): void };
    /** A new query object with the same definition, bound to these bindings, which replace the old ones whole, each of the type the query declares for it. */
    with(bindings: DomqlBindings): DomqlQuery<T>;
    /** The request validated against the vocabulary and typed, without evaluating anything. */
    resolve(options?: DomqlResolveOptions): DomqlResolvedDefinition;
    /** A part of the query's result, whose path's shape is checked at once and its fit when an operation resolves the query. */
    select<U = unknown>(...path: DomqlPathItem[]): DomqlSelection<U>;
    /** Evaluates the query once, synchronously, answering detached, immutable data; a maintained member that needs a sample fails it. */
    evaluate(options?: DomqlEvaluateOptions): T;
    /** Evaluates the query once, waiting for its maintained members, and answers a promise of detached, immutable data. */
    evaluateAsync(options?: DomqlEvaluateAsyncOptions): Promise<T>;
    /** Starts a watch of the query, whose events carry each snapshot whole. */
    watch(options?: DomqlWatchOptions): DomqlWatch<T>;
    /** Starts a watch of the query that keeps its result as live state. */
    watch(options: DomqlLiveStateWatchOptions): DomqlLiveStateWatch<T>;
    /** Listens to the subscription's event source from the call on, and answers the event listener; the handler receives it and each event's result, or the failure that capturing or projecting the event raised. */
    subscribe(handler: (sender: DomqlEventListener, args: DomqlEventArgs<T>) => unknown, options?: DomqlSubscribeOptions): DomqlEventListener;
    /** Carries out the once execution the query ends in, and answers a promise of its result. A signal that aborts rejects with its reason; DOMQL never undoes what the execution changed. */
    executeAsync(options?: DomqlOperationOptions): Promise<T>;
    /** Runs the continuous execution the query ends in, which has started once the call returns, and answers its handle. */
    run(options?: DomqlOperationOptions): DomqlExecutionHandle;
}

/** A part of a query's result: it belongs to the query, and every operation on it starts work of its own on the whole query. */
export interface DomqlSelection<T = unknown> {
    /** A smaller part. */
    select<U = unknown>(...path: DomqlPathItem[]): DomqlSelection<U>;
    /** Evaluates the whole query once, synchronously, answering the part. */
    evaluate(options?: DomqlEvaluateOptions): T;
    /** Evaluates the whole query once, waiting for its maintained members, answering a promise of the part. */
    evaluateAsync(options?: DomqlEvaluateAsyncOptions): Promise<T>;
    /** Starts a watch of the whole query whose snapshots are the part, raised where the part changed. */
    watch(options?: DomqlWatchOptions): DomqlWatch<T>;
}

declare const domqlResult: unique symbol;
/** A query resolved against the registered vocabulary. */
export interface DomqlResolvedDefinition {
    readonly definition: DomqlDefinition;
    /** What the request asks for: a value, a subscription to an event source, or an execution. */
    readonly kind: 'value' | 'subscription' | 'execution';
    /** How an execution runs, once or continuously; null for a request of another kind. */
    readonly executionMode: 'once' | 'continuous' | null;
    /** The type of the request's result, in type notation, such as `Number?` or `List<Element>`; null for an execution that answers none. */
    readonly type: string | null;
    /** The declarations the request uses, operators among them, each with its declared name, null for an unnamed indexer, the name a message gives it, and where it is used. */
    readonly usedDeclarations: readonly { readonly declaration: object; readonly name: string | null; readonly qualifiedName: string; readonly pointer: string }[];
    /** The type a result path reaches, in type notation, refusing a path the type does not hold. */
    typeAt(path: readonly (string | number)[]): string;
    /** Where a JSON Pointer stands in the text the definition was read from. */
    getLocation(pointer: string): NexoLocation;
}

/**
 * Where something stands, by one group of attributes: in a query, `pointer`, a JSON Pointer into its definition, with `offset`, `line` and `column` where the definition was read from text; in a module, `module`, with `type`
 * where it concerns a declaration within a type, `declaration`, and `declarationKey`, the key it concerns; or in the bindings, `binding`. A failure that stands nowhere holds none.
 */
export interface NexoLocation {
    /** The node's JSON Pointer into the definition. */
    pointer?: string;
    offset?: number;
    line?: number;
    column?: number;
    binding?: string;
    module?: string;
    /** The type a declaration stands within. */
    type?: string;
    declaration?: string;
    /** The key of the declaration, or of the module, it concerns, as `updates.misses`. */
    declarationKey?: string;
}

/** A failure of Nexo or of DOMQL, in the stage it happened in, and where. Its `name` is `NexoError`. */
export declare class NexoError extends Error {
    private constructor();
    readonly name: 'NexoError';
    /** The code of the condition that failed: `NEXO` and four digits for Nexo's own, and `DOMQL` and four digits for DOMQL's. */
    readonly code: string;
    readonly kind: 'syntax' | 'structure' | 'validation' | 'module' | 'evaluation';
    readonly location: NexoLocation;
    /** A failure of what a caller gave: bindings, a definition's structure or a use of the API. */
    static structure(code: string, message: string, location: NexoLocation): NexoError;
    /** A query resolution finds does not fit its vocabulary or its types, before anything is evaluated. */
    static validation(code: string, message: string, location: NexoLocation): NexoError;
    /** A declaration breaking its contract, as a module refuses a declaration whose keys of its own break its rules. */
    static module(code: string, message: string, location: NexoLocation): NexoError;
    /** A failure while evaluating, with what caused it. */
    static evaluation(code: string, message: string, location: NexoLocation, options?: { cause?: unknown }): NexoError;
}

/** How a member changes. */
export type DomqlChangeCategory = 'constant' | 'observable' | 'partly-observable' | 'unobserved' | 'derived';

/** How a member reads. */
export type DomqlReadingMode = 'fresh' | 'maintained' | 'captured' | 'derived';

/** A reference to the argument a call gives for a parameter of the member. */
export interface DomqlArgumentReference {
    argument: string;
}

/** An argument of the member with a prefix joined to it, for a value parameter of type `String`, as `{ argument: 'name', prefix: 'aria-' }` names the attribute `aria-` and the name. */
export interface DomqlPrefixedArgumentReference extends DomqlArgumentReference {
    /** What is joined before the argument, a string no empty one. */
    prefix: string;
}

/** An argument an observation gives its observation type: a literal, a list of them, or an argument of the member, which can carry a prefix. */
export type DomqlObservationArgument = string | number | boolean | null | DomqlArgumentReference | DomqlPrefixedArgumentReference | DomqlObservationArgument[];

/** An observation that covers a member's changes: its type, what it observes, and the arguments its type takes. */
export interface DomqlObservationDeclaration {
    /** The name of the type of observation, which a module declares. */
    type: string;
    /** What it observes: the receiver; a target the module declaring its type declares, by its name, as DOMQL's `window`, `document`, `root` and `roots` are; or the argument of the member that names it. A module member has no receiver, and observes neither it nor a target found from it. */
    of: string | DomqlArgumentReference;
    [argument: string]: DomqlObservationArgument | undefined;
}

/** How a member changes and reads, the changes it misses, the tolerance it is compared within and the observations that cover its changes. */
export interface DomqlUpdates {
    changes: DomqlChangeCategory;
    reads: DomqlReadingMode;
    /** The changes a partly observable declaration's observations miss; required where it is partly observable, and refused otherwise. */
    misses?: string;
    /** How far a number it returns, or each number a structured result of it holds, may move before a host reports a different result; taken by a numeric or a structured result alone. */
    tolerance?: number;
    /** The observations that cover its changes, which an observable or partly observable declaration names and no other does. */
    observations?: DomqlObservationDeclaration[];
}

/** What an implementation of an observation type receives: the request it observes, the function it calls when something may have changed, and its window's observation environment. */
export interface DomqlObservationImplementationInput {
    readonly request: Readonly<Record<string, unknown>>;
    readonly notify: () => void;
    readonly env: DomqlObservationEnvironment;
}

/** A type of observation: what its observations provide, and the implementation that starts one. */
export interface DomqlObservationTypeDeclaration {
    name: string;
    /** A signal that a result may have changed, or a sampled value a member reads. */
    contract: 'invalidation' | 'maintained';
    /** The arguments that belong to the identity of an observation, beside its target. */
    identity?: string[];
    /** Whether equivalent requests share one observation; one that is not shared is kept for each of its host's evaluations alone. */
    shared?: boolean;
    /**
     * Starts an observation, and answers an object whose `stop` ends it and, for a maintained one, whose `sample` answers its latest sample as `{ pending, value }`, pending until the first arrives. A maintained one whose
     * sample can lag behind the page offers `resampleAsync`, which takes a new sample and answers a promise that settles once it has arrived; one that offers none is read as it stands.
     */
    impl?: (input: DomqlObservationImplementationInput) => { stop(): void; sample?(): { pending: boolean; value?: unknown }; resampleAsync?(): Promise<unknown> };
}

/** A target a module's observation types observe besides the receiver and an argument of the member, which DOMQL's own module alone declares. */
export interface DomqlObservationTargetDeclaration {
    /** Its name, which an observation's `of` gives, and never `receiver`. */
    name: string;
    /** Whether it is found from the receiver, so a module member observes none of it, or independent of it, the default. */
    from?: 'receiver';
    /** Whether it is several targets, each observed alike, which a maintained observation never observes, or one, the default. */
    count?: 'many';
}

/** What an implementation of an operator receives: the value, never null, and `reject`. */
export interface DomqlOperatorImplementationInput {
    readonly value: unknown;
    /**
     * Rejects the value, which the operator does not cast or convert, with a reason that is a diagnostic string. It throws a signal private to Nexo and to this attempt at the operator,
     * so it never returns and the implementation stops where it calls it, unlike a promise's `reject`. Any other exception it throws, and a value not of its destination, is a fault.
     */
    reject(reason: string): never;
}

/** A parameter of a member. */
export interface DomqlParameterDeclaration {
    name: string;
    /**
     * A value; an expression, a body of each item, written as an expression evaluated against it or as a function of it; a predicate, an expression of any value whose truthiness the implementation receives; or a function: an arrow function, a function a name holds, a module's function
     * by reference or an implicit body, which a function the evaluator invokes calls while its own invocation lasts, and a host call keeps until the execution keeping it ends.
     */
    kind: 'value' | 'expression' | 'predicate' | 'function';
    /** The parameter's type, in DOMQL's notation; a predicate's is `Boolean`, what the implementation receives, and a function parameter's the type of its function's result. */
    type: string;
    /** The types its function is called with, in order, in DOMQL's notation; only a function parameter declares them. */
    parameterTypes?: string[];
    required: boolean;
    default?: unknown;
    /** Whether the argument names something the vocabulary resolves before any evaluation; a fixed parameter is a value parameter of type `String`. */
    fixed?: boolean;
    /** What a fixed parameter names, and only a fixed one: a type, which a function's result writes as `@selected`, through the type selector `selector` names, as `on`'s type does through `event`. */
    selects?: 'type';
    /** The type selector a parameter that selects a type selects through. */
    selector?: string;
    /** Whether a null argument makes the call answer null, or is accepted; a function parameter leaves it out, since a function is never null. */
    nulls?: 'propagate' | 'accept';
    /** What an expression or a predicate argument is evaluated against. */
    context?: 'item';
    /** What the member does where an optional argument is left out, said in words for its documentation. */
    omitted?: string;
}

/** An observation module code holds: its observation type, what it observes, and the arguments its type takes. */
export interface DomqlObservationRequest {
    readonly type: string;
    readonly target: object;
    readonly [argument: string]: unknown;
}

/** An observation module code holds, until it stops it. */
export interface DomqlHeldObservation {
    /** Lets the observation go; the last holder stops it. */
    stop(): void;
    /** A maintained observation's latest sample, pending until its first arrives. */
    sample?(): { readonly pending: boolean; readonly value?: unknown };
}

/** When in an animation frame a callback runs: among its writes, before every read of the frame, or among its reads, the evaluations of the watches scheduled by frame among them. */
export interface DomqlFrameOptions {
    phase?: 'write' | 'read';
}

/** A callback asked for in an animation frame. */
export interface DomqlFrameRequest {
    /** Withdraws the callback, unless it has run. */
    cancel(): void;
}

/** What a transient measurement applies: one class. */
export interface DomqlMeasureOptions {
    class: string;
}

/** What module code observes, schedules and measures through, DOMQL's own for the window, and the instance of DOMQL it reaches. */
export interface DomqlObservationEnvironment {
    /** The window the observation belongs to. */
    readonly window: Window;
    /** Its document. */
    readonly document: Document;
    /** The instance of DOMQL the environment belongs to; an operation it carries out runs in the global window unless its `window` option names another. */
    readonly domql: Domql;
    /** Holds an observation through the window's own, notifying as it reports a change, a mutation at mutation delivery. */
    observe(request: DomqlObservationRequest, notify: () => void): DomqlHeldObservation;
    /** Runs the callback in the window's next animation frame, given its time, among its writes by default, or its reads. */
    frame(callback: (time: number) => void, options?: DomqlFrameOptions): DomqlFrameRequest;
    /** Reads the element under a class it lacks, restoring its class attribute afterwards, which DOMQL's own observers never hear. */
    measureUnder<T>(element: Element, options: DomqlMeasureOptions, read: () => T): T;
}

/**
 * The environment of one operation, which every implementation it reaches receives as its `env`, the same from the operation's start to its end. Its `observe`, `frame` and `measureUnder` are refused while a query is
 * evaluated, since a member's implementation reads alone.
 */
export interface DomqlEnvironment extends DomqlObservationEnvironment {
    /** Who the operation is carried out for, null where it names none. */
    readonly owner: unknown;
}

/**
 * What a member's implementation receives, by name: its receiver, which a module member has none of, its arguments by parameter name, the environment, and what its kind adds. A host call's function argument is a function
 * it keeps and calls later, until the execution that keeps it ends.
 */
export interface DomqlMemberImplementationInput {
    readonly receiver?: unknown;
    readonly args: Readonly<Record<string, unknown>>;
    readonly env: DomqlEnvironment;
    /** A member that reads maintained values: its observations' latest samples, in the order its declaration names them. */
    readonly samples?: readonly unknown[];
    /**
     * An event source: the function each event is handed to, `deliver(event)`. A continuous execution: the function each occurrence is handed to, `deliver(source, value)`, by the name of its module's event source. Each
     * answers a promise that settles once each subscription has applied what it delivered, fulfilled with the first subscription's answer where the event source declares `answers`, and with undefined otherwise, and never throws.
     */
    readonly deliver?: {
        (event: unknown): Promise<unknown>;
        (source: string, value: unknown): Promise<unknown>;
    };
    /** A once execution: the signal that aborts it. */
    readonly signal?: AbortSignal;
    /** A command, or a member reading the state a behavior offers: the running instance of its behavior, for its owner on its receiver, as the behavior's implementation answered it, null for a member where none runs. */
    readonly instance?: any;
    /** A continuous execution: where a failure while it runs is reported. */
    readonly reportError?: (error: unknown) => void;
    /** A continuous execution: says that the state it offers may have changed, so a watch reading it through a member evaluates again. */
    readonly notify?: () => void;
}

/**
 * A property, a function, an indexer or an operator a module declares, each taking the keys it needs alone: within a type, whose receiver the type is, within an extension, whose receiver its target is, or among the module's
 * `members`, a module member, which takes no receiver and is read through its module's namespace. A property answers a value, and a function the evaluator invokes its result. A function the host invokes is a host call DOMQL
 * carries out by its request kind: an event source answers an object whose `stop` ends the listening; a once execution its result or a promise of it; and a continuous execution an object whose `update(receiver, args)` applies
 * new arguments and whose `dispose` ends it.
 */
export interface DomqlMemberDeclaration {
    /** Its name, and the type parameters it declares in angle brackets after it; left out for an unnamed indexer, which brackets after its receiver invoke. */
    name?: string;
    /**
     * A property, read by its name, as what its receiver is, has or is in, a state among them, `it.checked`; a function, called, as a member that does work or takes arguments, `it.focus()`; or an indexer, given its
     * one key in brackets, after its name, `it.style["color"]`, or, unnamed, after its receiver, `it["data-key"]`.
     */
    kind: 'property' | 'function' | 'indexer';
    /** Who invokes a function: the evaluator, the default, or DOMQL as the host, a host call that takes value parameters alone and no updates. */
    invokedBy?: 'evaluator' | 'host';
    /** The request a host call makes: a subscription to an event source, or an execution. */
    requestKind?: 'subscription' | 'execution';
    /** How an execution runs: once, answering its result, or continuously, until it is updated or disposed. */
    executionMode?: 'once' | 'continuous';
    /**
     * A command, a once execution, an event source of occurrences, or a member the evaluator invokes reading the state a behavior offers: the continuous execution of its module whose running instance it reaches, by its name.
     * An event source of occurrences declares no `impl` and no parameters.
     */
    behavior?: string;
    /**
     * An event source: the type its subscription answers each event with, in type notation, written as a declared binding's type is, as `String?` or `Culture.Destination?`. The acknowledgment its `deliver` answers fulfils
     * with the first subscription's answer, its handler's return or what the promise it returns fulfils with, captured as that type.
     */
    answers?: string;
    /** The form its arguments take where it has parameters, an optional one included: one for each parameter, in order, the required ones before the optional ones, or one options object whose fields supply them; a function alone takes it. */
    arguments?: 'positional' | 'options';
    /** Its parameters; a property takes none. */
    parameters?: DomqlParameterDeclaration[];
    /** The type of its result, in DOMQL's notation: an event source's the type of each event it delivers, `@selected` where its type is selected; a once execution's the type of its result; and a continuous execution declares none. */
    result?: string;
    /** How it changes and reads; a property and a function the evaluator invokes take it, and a host call refuses it. */
    updates?: DomqlUpdates;
    /** What carries it out, given one object it reads by name; a member without one is resolved against and never invoked. */
    impl?: (input: DomqlMemberImplementationInput) => unknown;
    /** Whether it is available within its declaring module alone, `false` where left out. */
    internal?: boolean;
}

/** An operator a type or an extension declares: a cast, which `as` invokes, or a conversion, which `to` invokes, to its result from a value of its receiver's type. */
export interface DomqlOperatorDeclaration {
    kind: 'operator';
    name: 'cast' | 'convert';
    /** Its destination, in DOMQL's notation. */
    result: string;
    /** Casts or converts the value, reading nothing else, or rejects it; a cast without one answers its value. */
    impl?: (input: DomqlOperatorImplementationInput) => unknown;
    /** Whether it is available within its declaring module alone, `false` where left out. */
    internal?: boolean;
}

/** A reference type a module declares: its name, its supertype, whether it is abstract, the membership a value of it passes, and its own members. */
export interface DomqlReferenceTypeDeclaration {
    name: string;
    kind: 'reference';
    /** Whether the value belongs to the type, answered synchronously, changing nothing. */
    isInstance(value: unknown): boolean;
    supertype?: string;
    abstract?: boolean;
    import?: string[];
    members?: (DomqlMemberDeclaration | DomqlOperatorDeclaration)[];
    internal?: boolean;
}

/** A structured type a module declares, a type of immutable data: its data shape is the properties it declares without `updates`, each naming its value's type as its `result`. */
export interface DomqlStructuredTypeDeclaration {
    name: string;
    kind: 'structured';
    import?: string[];
    members?: (DomqlMemberDeclaration | DomqlOperatorDeclaration)[];
    internal?: boolean;
}

/** An extension a module declares among its types: the members it adds to its one target, as `Domql.Element`, a type another module owns, which its members take as their receiver and a query reads with `:`. */
export interface DomqlExtensionDeclaration {
    /** Its local name, and the type parameters its target and its members share. */
    name: string;
    kind: 'extension';
    /** The type its members extend, never `Any` or nullable: a foreign type qualified, one of Nexo's own, or a parameter it declares. */
    target: string;
    members?: (DomqlMemberDeclaration | DomqlOperatorDeclaration)[];
    internal?: boolean;
}

/** A type a module declares, of the kind it says, or an extension it declares among its types. */
export type DomqlTypeDeclaration = DomqlReferenceTypeDeclaration | DomqlStructuredTypeDeclaration | DomqlExtensionDeclaration;

/** A mapping of one key of a type selector to the type it maps to, as an event type is a key of DOMQL's selector `event`. */
export interface DomqlMappingDeclaration {
    /** The type selector the key belongs to. */
    selector: string;
    /** The key, any string, as a fixed argument gives it. */
    key: string;
    /** The type the key maps to, in DOMQL's notation. */
    type: string;
}

/** What a module declares. */
export interface DomqlModuleContents {
    /** Its recognition of a host's value: the name of the most specific of its own reference types the value is of, or null. */
    typeOf?(value: unknown): string | null;
    /** The reference types and the structured types it declares, and its extensions. */
    types?: DomqlTypeDeclaration[];
    /** Its module members, read through its namespace, which take no receiver. */
    members?: DomqlMemberDeclaration[];
    /** The type selectors it declares, each by its name alone. */
    typeSelectors?: { name: string }[];
    /** The keys it maps for type selectors, its own or a module's registered before it, each once in its selector. */
    mappings?: DomqlMappingDeclaration[];
    /** The types of observation it declares. */
    observationTypes?: DomqlObservationTypeDeclaration[];
}

/** A vocabulary's declarations as data, each that runs code carrying its implementation. */
export interface DomqlModule {
    readonly name: string;
    readonly typeOf: ((value: unknown) => string | null) | undefined;
    readonly types: readonly Readonly<DomqlTypeDeclaration>[];
    readonly members: readonly DomqlMemberDeclaration[];
    readonly typeSelectors: readonly { readonly name: string }[];
    readonly mappings: readonly DomqlMappingDeclaration[];
    readonly observationTypes: readonly DomqlObservationTypeDeclaration[];
    readonly observationTargets: readonly DomqlObservationTargetDeclaration[];
}

/**
 * What `domql.prepare` answers, Nexo's manifest: plain data a host keeps as JSON and gives back as `manifest`. One that another implementation of Nexo made holds no module and no script, so every module created and
 * registered under it is checked, and every query resolved.
 */
export interface NexoManifest {
    /** The form of the manifest. */
    readonly format: number;
    /** The version of the Nexo implementation that made it. */
    readonly implementation: string;
    /** Each module it checked, in the order it registered them: its name, the digest of its contents, and the modules registered before it, by name and digest. */
    readonly modules: readonly { readonly name: string; readonly digest: string; readonly after: readonly { readonly name: string; readonly digest: string }[] }[];
    /** Each query it resolved, with its definition and its resolutions, as data. */
    readonly scripts: readonly object[];
}

/** The options of an operation that takes a manifest, as Nexo's takes them. */
export interface DomqlManifestOptions {
    /** A manifest `domql.prepare` made, whose checks the operation makes no more where it holds what is given, or null. */
    readonly manifest?: NexoManifest | null;
}

/** A module `domql.prepare` checks, as `createModule` takes it. */
export interface DomqlModuleToPrepare {
    readonly name: string;
    readonly contents: DomqlModuleContents;
}

/** A query `domql.prepare` resolves, as `domql.query` takes it, its text read with `Domql` supplied. */
export interface DomqlQueryToPrepare {
    /** Its text or its definition. */
    readonly script: string | DomqlDefinition;
    /** The values it is bound to. */
    readonly bindings?: DomqlBindings;
    /**
     * The type declared for a binding, by its name, as a notation: one given a value types it, as `domql.query`'s `types` declares one, and one given none stands for any value of its type, as `Domql.Element` stands for every
     * element; a `String` and a `Boolean` decide by their value, so a binding of either is given its value.
     */
    readonly types?: Readonly<Record<string, string>>;
}

/** The options of `domql.prepare`. */
export interface DomqlPrepareOptions {
    /** The queries it resolves against the modules. */
    readonly scripts?: readonly DomqlQueryToPrepare[];
}

/** A query a connection's request names: by the key an earlier request gave it, or as its text or its definition beside the key it goes by from then on. */
export type DomqlConnectionQuery =
    | string
    | number
    | { readonly key: string | number; readonly text: string; readonly types?: Readonly<Record<string, string>>; readonly manifest?: NexoManifest | null }
    | { readonly key: string | number; readonly definition: DomqlDefinition; readonly types?: Readonly<Record<string, string>>; readonly manifest?: NexoManifest | null };

/** What every request that names a handle gives: the handle, its owner, and the generation it is at. */
interface DomqlHandleRequest {
    /** The handle's id, a string or a number unique among the connection's running handles. */
    readonly handle: string | number;
    /** Who carries it out: a string, a number or null, which a release names again. */
    readonly owner?: string | number | null;
    /** The generation its deliveries carry, which a host drops a delivery of an earlier one by. */
    readonly generation?: number;
}

/** A request a host sends a connection, in a batch. */
export type DomqlConnectionRequest =
    | (DomqlHandleRequest & { readonly request: 'evaluate' | 'execute'; readonly query: DomqlConnectionQuery; readonly bindings?: DomqlBindings })
    | (DomqlHandleRequest & { readonly request: 'watch'; readonly query: DomqlConnectionQuery; readonly bindings?: DomqlBindings; readonly waitForAcknowledgment?: boolean | null; readonly options?: { readonly schedule?: 'frame' | 'immediate' | 'delayed'; readonly delay?: number; readonly reportOn?: readonly (readonly DomqlPathItem[])[]; readonly acceptPartialObservation?: boolean } })
    | (DomqlHandleRequest & { readonly request: 'subscribe'; readonly query: DomqlConnectionQuery; readonly bindings?: DomqlBindings; readonly options?: { readonly throttle?: number; readonly reactions?: readonly { readonly query: DomqlConnectionQuery; readonly bindings?: DomqlBindings }[] } })
    | (DomqlHandleRequest & { readonly request: 'run'; readonly query: DomqlConnectionQuery; readonly bindings?: DomqlBindings })
    | (DomqlHandleRequest & { readonly request: 'load'; readonly modules: readonly string[] })
    | (DomqlHandleRequest & { readonly request: 'update'; readonly bindings?: DomqlBindings; readonly options?: object })
    | { readonly request: 'refresh'; readonly handle?: string | number; readonly generation?: number; readonly resample?: boolean }
    | { readonly request: 'dispose'; readonly handle: string | number }
    | { readonly request: 'release'; readonly owner: string | number | null };

/** A failure as a connection carries it: the code, kind, message and location of one DOMQL or Nexo made, the message alone of any other. */
export interface DomqlConnectionError {
    readonly code?: string;
    readonly kind?: string;
    readonly message: string;
    readonly location?: NexoLocation;
}

/**
 * A request's answer, as its batch's task ends: a watch's snapshot; an evaluation's or an execution's value; pending, its result delivered once it settles, with the failure of a watch's first evaluation
 * where that failed; a refusal, which starts no handle; or nothing more to say.
 */
export type DomqlConnectionAnswer =
    | { readonly snapshot: unknown }
    | { readonly value: unknown }
    | { readonly pending: true; readonly error?: DomqlConnectionError }
    | { readonly error: DomqlConnectionError }
    | Record<string, never>;

/**
 * A delivery a connection sends its host, of one handle: a watch's snapshot whole, or the change set from the one before it; a subscription's event; the value an answer left pending; or a failure. A watch's
 * deliveries carry the generation they were made at.
 */
export type DomqlConnectionDelivery =
    | { readonly handle: string | number; readonly generation: number; readonly snapshot: unknown }
    | { readonly handle: string | number; readonly generation: number; readonly changes: readonly DomqlChangeOperation[] }
    | { readonly handle: string | number; readonly generation: number; readonly event: unknown }
    | { readonly handle: string | number; readonly value: unknown }
    | { readonly handle: string | number; readonly generation?: number; readonly error: DomqlConnectionError };

/** A connection: this instance's operations carried across a boundary as messages, for a host whose code runs elsewhere. */
export interface DomqlConnection {
    /** Whether it has closed, by `close`, or as its host acknowledged none of the deliveries its limit holds. */
    readonly isClosed: boolean;
    /** Carries out the requests in order, and answers a promise of their answers, in order, once the task that carried them out has ended. */
    requestAsync(requests: readonly DomqlConnectionRequest[]): Promise<readonly DomqlConnectionAnswer[]>;
    /** Ends every handle it started, and refuses every request after it. */
    close(): void;
}

/** The versions DOMQL reports, which change apart. */
export interface DomqlVersions {
    /** The DOMQL runtime release version, which the package and the bundle carry. */
    readonly runtime: string;
    /** The DOMQL specification version the implementation follows. */
    readonly specification: string;
    /** The language specification version the Nexo runtime DOMQL runs on follows, its `nexo.info.versions.language`. */
    readonly language: string;
}

/** Which build of DOMQL this is, and what it follows. */
export interface DomqlInfo {
    readonly versions: DomqlVersions;
}

/** DOMQL: makes query objects, formats requests, registers the modules that extend the vocabulary, and says which build it is and which specification it follows. */
export interface Domql {
    /** Which build this is, and which specification it follows. */
    readonly info: DomqlInfo;
    /** Makes a query object from a request's text, binding its parameters; it parses and checks the text, and evaluates nothing. */
    query<T = unknown>(text: string, bindings?: DomqlBindings, options?: DomqlQueryOptions): DomqlQuery<T>;
    /** Makes a query object from a request's definition, binding its parameters. */
    query<T = unknown>(definition: DomqlDefinition, bindings?: DomqlBindings, options?: DomqlQueryOptions): DomqlQuery<T>;
    /** Runs a query directly, once, answering its result: `domql.evaluate(text, bindings)` answers what `domql.query(text, bindings).evaluate()` does, the options holding the query's `types` beside the evaluation's own. */
    evaluate<T = unknown>(source: string | DomqlDefinition, bindings?: DomqlBindings, options?: DomqlQueryOptions & DomqlEvaluateOptions): T;
    /** Runs a query directly, once, waiting for its maintained members, as `query(source, bindings, { types }).evaluateAsync(options)` does; a text that isn't a valid query rejects it. */
    evaluateAsync<T = unknown>(source: string | DomqlDefinition, bindings?: DomqlBindings, options?: DomqlQueryOptions & DomqlEvaluateAsyncOptions): Promise<T>;
    /** Watches a query directly, as `query(source, bindings, { types }).watch(options)` does. */
    watch<T = unknown>(source: string | DomqlDefinition, bindings?: DomqlBindings, options?: DomqlQueryOptions & DomqlWatchOptions): DomqlWatch<T>;
    /** Watches a query's live state directly, as `query(source, bindings, { types }).watch(options)` does. */
    watch<T = unknown>(source: string | DomqlDefinition, bindings: DomqlBindings | undefined, options: DomqlQueryOptions & DomqlLiveStateWatchOptions): DomqlLiveStateWatch<T>;
    /** Subscribes to a subscription directly, as `query(source, bindings, { types }).subscribe(handler, options)` does. */
    subscribe<T = unknown>(source: string | DomqlDefinition, bindings: DomqlBindings | undefined, handler: (sender: DomqlEventListener, args: DomqlEventArgs<T>) => unknown, options?: DomqlQueryOptions & DomqlSubscribeOptions): DomqlEventListener;
    /** Makes the change a query ends in directly, once, as `query(source, bindings, { types }).executeAsync(options)` does; a text that isn't a valid query rejects it. */
    executeAsync<T = unknown>(source: string | DomqlDefinition, bindings?: DomqlBindings, options?: DomqlQueryOptions & DomqlOperationOptions): Promise<T>;
    /** Starts the change a query ends in directly, running until its handle ends it, as `query(source, bindings, { types }).run(options)` does. */
    run(source: string | DomqlDefinition, bindings?: DomqlBindings, options?: DomqlQueryOptions & DomqlOperationOptions): DomqlExecutionHandle;
    /** The canonical text of a request, given as its text, its definition or a query object: it parses and checks the structure, writes every import the definition records but `Domql`, which DOMQL supplies, needs no bindings, and formatting what it gives gives that again. */
    format(source: string | DomqlDefinition | DomqlQuery): string;
    /**
     * Checks modules and queries ahead of time, as a host's build does, answering the manifest it keeps as JSON: each module, as `createModule` takes it, created and registered after DOMQL's own with every check, and
     * each query resolved against them as `domql.query` resolves it, refusing what those refuse. Given back as `manifest`, it spares each operation the checks it records.
     */
    prepare(modules: readonly DomqlModuleToPrepare[], options?: DomqlPrepareOptions): NexoManifest;
    /** Creates a module from the vocabulary it declares, each declaration that runs code carrying its implementation; under the manifest `domql.prepare` made of the same contents, without the checks it records. */
    createModule(name: string, contents: DomqlModuleContents, options?: DomqlManifestOptions): DomqlModule;
    /** Registers a module's vocabulary, which every request resolved afterwards may use; one created under a manifest and registered under it, without the checks it records. */
    registerModule(module: DomqlModule, options?: DomqlManifestOptions): void;
    /** Registers the loader of a module loaded on request, by the module's name: `load` answers the module, or a promise of it, and registers nothing itself; the module is registered with the options given. */
    registerModuleLoader(name: string, load: () => DomqlModule | Promise<DomqlModule>, options?: DomqlManifestOptions): void;
    /**
     * Loads every module named that the instance doesn't hold yet, each through its loader, and registers it, settling once each named is registered: those a query object, a definition or a text imports, or those a
     * list names. A load already under way is shared.
     */
    loadModulesAsync(modules: DomqlQuery | DomqlDefinition | string | readonly string[]): Promise<void>;
    /**
     * Opens a connection that carries this instance's operations across a boundary as messages: the requests a host sends, in batches, and the deliveries `deliver` receives, those of one task together, whose
     * promise answers one answer for each, an event's the host's answer to it, and settles once the host has applied them. A watch's next delivery waits for that; an event never waits.
     */
    connect(deliver: (deliveries: readonly DomqlConnectionDelivery[]) => Promise<readonly unknown[]>, options?: { readonly window?: Window }): DomqlConnection;
}

export declare const domql: Domql;
