/**
 * Connection — DOMQL's operations carried across a boundary as messages: the requests a host sends in batches, each answered as its batch's task ends, and the deliveries DOMQL sends back, those of one task together,
 * each watch's paced by the acknowledgment of the one before it, unless its request waits for no acknowledgment
 */

import { NexoError } from '@formaui-net/nexo';

/** The requests a connection carries out, by the name each gives in `request`. */
const REQUESTS = new Set(['evaluate', 'execute', 'watch', 'subscribe', 'run', 'update', 'refresh', 'dispose', 'release', 'load']);

/** The requests that start a handle, which names it. */
const STARTING = new Set(['evaluate', 'execute', 'watch', 'subscribe', 'run', 'load']);

/** The options a watch request gives its watch; the strategy is the connection's, which keeps the host's copy by change sets. */
const WATCH_OPTIONS = ['schedule', 'delay', 'reportOn', 'acceptPartialObservation'];

/** The options a subscription request gives its subscription; its reactions are requests of the connection's own form. */
const SUBSCRIBE_OPTIONS = ['throttle', 'reactions'];

/** The deliveries earlier batches may leave unacknowledged; a batch sent while that many wait closes the connection, since a host that acknowledges none would otherwise hold every occurrence. */
const OUTSTANDING_LIMIT = 4096;

export class Connection {
    /** The DOMQL instance whose operations the connection carries out. */
    #domql;

    /** The host's receiver of deliveries: `deliver(deliveries)` answers a promise of one answer for each delivery, which settles once the host has applied them. */
    #deliver;

    /** The window the connection's operations run in. */
    #window;

    /** Each query a request made, by the key the host gave it, which later requests name it by; kept until the connection closes. @type {Map<string | number, object>} */
    #queries = new Map();

    /** Each handle a request started that has not ended, by the id the host gave it. @type {Map<string | number, object>} */
    #handles = new Map();

    /** The deliveries of the current task, in the order they happened, sent together as it ends. @type {object[]} */
    #queue = [];

    #isFlushScheduled = false;

    /** The deliveries sent whose acknowledgment has not settled. */
    #outstanding = 0;

    #isClosed = false;

    /**
     * @param {object} domql The DOMQL instance whose operations it carries out.
     * @param {(deliveries: object[]) => Promise<unknown[]>} deliver The host's receiver of deliveries.
     * @param {{ window?: Window }} [options]
     */
    constructor(domql, deliver, { window = globalThis.window } = {}) {
        this.#domql = domql;
        this.#deliver = deliver;
        this.#window = window;
    }

    /** Whether the connection has closed: by `close`, or as a host that acknowledged nothing let its deliveries pass their limit. */
    get isClosed() {
        return this.#isClosed;
    }

    /**
     * Carries out the requests given, in order, and answers a promise of their answers, one for each, in order, which settles once the task that carried them out has ended: an answer the task settled is final, and
     * one it left waiting answers `{ pending: true }`, its result reaching the host as a delivery of its handle.
     * @param {object[]} requests
     * @returns {Promise<object[]>}
     */
    requestAsync(requests) {
        if (!Array.isArray(requests)) {
            return Promise.reject(NexoError.structure('DOMQL2023', 'A connection is sent a list of requests', {}));
        }

        const answers = requests.map(request => this.#carryOut(request));

        // The task's microtasks settle what they settle, which a message posted to the window's own channel runs after; an answer still waiting then is delivered once it settles.
        return this.#afterTask().then(() => answers.map(answer => (typeof answer === 'function' ? answer() : answer)));
    }

    /** Ends every handle the connection started, and refuses every request after it. Closing again does nothing. */
    close() {
        if (this.#isClosed) {
            return;
        }

        this.#isClosed = true;

        for (const handle of [...this.#handles.values()]) {
            this.#end(handle);
        }

        const closed = NexoError.evaluation('DOMQL5027', 'The connection is closed, and delivers nothing more', {});

        this.#queue.splice(0).forEach(({ failed }) => failed(closed));
    }

    /** The answer to one request: final, or a function that answers once the task has ended. */
    #carryOut(request) {
        try {
            if (this.#isClosed) {
                throw NexoError.evaluation('DOMQL5027', 'The connection is closed, and carries out no request', {});
            }

            if (request === null || typeof request !== 'object' || !REQUESTS.has(request.request)) {
                throw NexoError.structure('DOMQL2023', `A request names what it asks for, as request: 'watch', and this one names ${Connection.#quote(request?.request ?? null)}`, {});
            }

            if (STARTING.has(request.request)) {
                this.#refuseHandleId(request.handle);
            }

            switch (request.request) {
                case 'evaluate': {
                    const query = this.#queryOf(request);
                    const owner = this.#ownerOf(request);

                    return this.#settleLater(request.handle, owner, () => query.evaluateAsync({ owner, window: this.#window }));
                }
                case 'execute': {
                    const query = this.#queryOf(request);
                    const owner = this.#ownerOf(request);

                    return this.#settleLater(request.handle, owner, () => query.executeAsync({ owner, window: this.#window }));
                }
                case 'load':
                    return this.#settleLater(request.handle, this.#ownerOf(request), () => this.#domql.loadModulesAsync(request.modules));
                case 'watch':
                    return this.#watch(request);
                case 'subscribe':
                    return this.#subscribe(request);
                case 'run':
                    return this.#run(request);
                case 'update':
                    return this.#update(request);
                case 'refresh':
                    return this.#refresh(request);
                case 'dispose':
                    return this.#dispose(request);
                default:
                    return this.#release(request);
            }
        } catch (error) {
            return { error: Connection.#errorOf(error) };
        }
    }

    /** Starts a handle of the owner whose operation answers a promise, answered by its value where the task settles it, and otherwise pending, its result delivered once it settles. */
    #settleLater(id, owner, operate) {
        const handle = { id, kind: 'settling', owner, generation: 0 };
        let outcome = null;

        this.#handles.set(id, handle);

        Promise.resolve().then(operate).then(value => { outcome = { value: value ?? null }; }, error => { outcome = { error: Connection.#errorOf(error) }; }).then(() => {
            if (this.#handles.get(id) !== handle) {
                return;
            }

            if (handle.isAnswered) {
                this.#enqueue({ handle: id, ...outcome });
            }

            this.#handles.delete(id);
        });

        return () => {
            handle.isAnswered = true;

            return outcome ?? { pending: true };
        };
    }

    /**
     * Starts a watch of live state, whose first snapshot answers the request where the task gave it one, and whose every later change is delivered: paced by the acknowledgment of the one before it, or, where the
     * request's `waitForAcknowledgment` is false, with the task it happened in, as an event is. A null or absent `waitForAcknowledgment` waits.
     */
    #watch(request) {
        const wait = request.waitForAcknowledgment ?? true;

        if (typeof wait !== 'boolean') {
            throw NexoError.structure('DOMQL2023', `A watch request's waitForAcknowledgment is true, false or null, and this one is ${Connection.#quote(wait)}`, {});
        }

        const handle = {
            id: request.handle, kind: 'watch', owner: this.#ownerOf(request), generation: Connection.#generationOf(request), request, watch: null,
            waitsForAcknowledgment: wait, epoch: 0, isAnswered: false, isWholeNext: false, isSuspended: false, unacknowledged: 0, waiting: [],
        };

        this.#startWatch(handle, request);
        this.#handles.set(handle.id, handle);

        return () => this.#baselineOf(handle);
    }

    /** Starts the handle's watch with the request's query, bindings and options, listening to its changes. */
    #startWatch(handle, request) {
        const options = Connection.#pick(request.options, WATCH_OPTIONS);
        const watch = this.#queryOf(request).watch({ ...options, updateStrategy: 'liveState', owner: handle.owner, window: this.#window });

        handle.watch = watch;
        handle.isAnswered = false;
        watch.subscribe('change', (sender, args) => this.#changed(handle, watch, args));
    }

    /**
     * The answer a watch request or update is given as its task ends: the snapshot it has; or pending, its first snapshot delivered whole, with the failure of its first evaluation where that failed, since the watch
     * runs on and a later evaluation may succeed. A request refused answers `{ error }` alone, and starts no handle.
     */
    #baselineOf(handle) {
        handle.isAnswered = true;
        handle.waiting = [];

        if (handle.watch.status === 'ready') {
            return { snapshot: handle.watch.snapshot };
        }

        handle.isWholeNext = true;

        return handle.watch.status === 'failed' ? { pending: true, error: Connection.#errorOf(handle.watch.error) } : { pending: true };
    }

    /** A watch's change or failure: nothing before its request is answered, whose answer holds the snapshot then current, and afterwards a delivery, joined to the one waiting where one waits. */
    #changed(handle, watch, args) {
        if (handle.watch !== watch || !handle.isAnswered) {
            return;
        }

        if (args.status === 'failed') {
            this.#pace(handle, { error: Connection.#errorOf(args.error) });

            return;
        }

        if (handle.isWholeNext) {
            handle.isWholeNext = false;
            this.#pace(handle, { snapshot: args.snapshot });

            return;
        }

        if (args.changes.length > 0) {
            this.#pace(handle, { changes: args.changes, snapshot: args.snapshot });
        }
    }

    /**
     * Sends a watch's delivery where none of its own is unacknowledged, and otherwise keeps it waiting, joined to those waiting already: a change set to the one before it, concatenated, as change sets compose, unless
     * the snapshot whole is shorter; a snapshot whole in place of all that waits, which it brings the host's copy past; and a failure after what came before it, in place of a failure waiting last. So the host hears a
     * watch's deliveries in the order they happened, every one it waits for joined in one batch. A watch that waits for no acknowledgment sends each delivery at once, joined to none. A watch whose delivery the host
     * rejected waits, joining what arises, until it is refreshed.
     */
    #pace(handle, delivery) {
        const { waiting } = handle;
        const last = waiting.at(-1);

        if (!handle.waitsForAcknowledgment && !handle.isSuspended) {
            waiting.push(delivery);
        } else if (delivery.snapshot !== undefined && delivery.changes === undefined) {
            waiting.splice(0, waiting.length, delivery);
        } else if (delivery.error !== undefined && last?.error !== undefined) {
            waiting[waiting.length - 1] = delivery;
        } else if (delivery.changes !== undefined && last?.changes !== undefined) {
            const changes = [...last.changes, ...delivery.changes];

            waiting[waiting.length - 1] = JSON.stringify(changes).length > JSON.stringify(delivery.snapshot).length ? { snapshot: delivery.snapshot } : { changes, snapshot: delivery.snapshot };
        } else {
            waiting.push(delivery);
        }

        if ((handle.unacknowledged === 0 || !handle.waitsForAcknowledgment) && !handle.isSuspended) {
            this.#sendWaiting(handle);
        }
    }

    /**
     * Queues every delivery waiting of a watch, in order, each holding its change set, its snapshot or its failure, and the watch's own unacknowledged until the host settles them. A rejection suspends the watch only
     * where no refresh or update has come since the delivery was sent, as a host that rejects a batch late may, with a later one of the watch in flight.
     */
    #sendWaiting(handle) {
        const deliveries = handle.waiting.splice(0);
        const { epoch } = handle;

        handle.unacknowledged += deliveries.length;

        for (const { changes, snapshot, error } of deliveries) {
            const sent = { handle: handle.id, generation: handle.generation, ...(changes !== undefined ? { changes } : error !== undefined ? { error } : { snapshot }) };

            this.#enqueue(sent, () => this.#acknowledged(handle), () => {
                if (handle.epoch === epoch) {
                    handle.isSuspended = true;
                }

                this.#acknowledged(handle);
            });
        }
    }

    /** One of a watch's deliveries settled; once the last has, what waited since is sent, unless the host rejected one, or the watch has ended. */
    #acknowledged(handle) {
        handle.unacknowledged -= 1;

        if (handle.unacknowledged === 0 && !handle.isSuspended && handle.waiting.length > 0 && this.#handles.get(handle.id) === handle) {
            this.#sendWaiting(handle);
        }
    }

    /** Subscribes to an event source, each event delivered as it happens, never waiting for another, and answered with what the host answers it. */
    #subscribe(request) {
        const handle = { id: request.handle, kind: 'subscription', owner: this.#ownerOf(request), generation: Connection.#generationOf(request), request, listener: null };

        this.#startSubscription(handle, request);
        this.#handles.set(handle.id, handle);

        return {};
    }

    /** Starts the handle's subscription with the request's query, bindings and options, its reactions made as the connection makes a query. */
    #startSubscription(handle, request) {
        const { reactions, ...options } = Connection.#pick(request.options, SUBSCRIBE_OPTIONS);
        const made = reactions === undefined ? {} : { reactions: Array.isArray(reactions) ? reactions.map(reaction => this.#queryOf(reaction)) : reactions };

        handle.listener = this.#queryOf(request).subscribe((sender, args) => this.#occurred(handle, args), { ...options, ...made, owner: handle.owner, window: this.#window });
    }

    /** An event of a subscription, or its failure: delivered at once, and answered with the host's answer, which settles the event's acknowledgment. */
    #occurred(handle, args) {
        const delivery = args.status === 'ready' ? { handle: handle.id, generation: handle.generation, event: args.value } : { handle: handle.id, generation: handle.generation, error: Connection.#errorOf(args.error) };

        return new Promise((resolve, reject) => this.#enqueue(delivery, answer => resolve(answer ?? undefined), reject));
    }

    /** Runs a continuous execution, each failure it reports delivered as it happens. */
    #run(request) {
        const handle = { id: request.handle, kind: 'execution', owner: this.#ownerOf(request), generation: Connection.#generationOf(request), execution: null };

        handle.execution = this.#queryOf(request).run({ owner: handle.owner, window: this.#window });
        handle.execution.subscribe('error', (sender, { error }) => this.#enqueue({ handle: handle.id, generation: handle.generation, error: Connection.#errorOf(error) }));
        this.#handles.set(handle.id, handle);

        return {};
    }

    /**
     * Binds a handle anew, at the generation the request gives: an execution updated in place; a watch started again with the new bindings, its answer as a watch request's; and a subscription started again. Deliveries
     * the handle made before carry the generation before it.
     */
    #update(request) {
        const handle = this.#getHandle(request.handle, ['watch', 'subscription', 'execution']);

        if (handle.kind === 'execution') {
            handle.execution.update(this.#bindingsOf(request));
            handle.generation = Connection.#generationOf(request, handle.generation);

            return {};
        }

        const next = { ...handle.request, query: handle.request.query, bindings: request.bindings ?? {}, ...(request.options === undefined ? {} : { options: request.options }) };

        if (handle.kind === 'subscription') {
            const listener = handle.listener;

            this.#startSubscription(handle, next);
            listener.dispose();
            handle.request = next;
            handle.generation = Connection.#generationOf(request, handle.generation);

            return {};
        }

        const watch = handle.watch;

        this.#startWatch(handle, next);
        watch.dispose();
        handle.epoch += 1;
        handle.isSuspended = false;
        handle.request = next;
        handle.generation = Connection.#generationOf(request, handle.generation);
        handle.waiting = [];

        return () => this.#baselineOf(handle);
    }

    /**
     * Evaluates a watch now, or every watch the connection runs where the request names none, and delivers its snapshot whole once it has, changed or not, so a host that lost track of its copy has it again. A watch whose
     * delivery the host rejected delivers again from it.
     */
    #refresh(request) {
        const watches = request.handle === undefined ? [...this.#handles.values()].filter(handle => handle.kind === 'watch') : [this.#getHandle(request.handle, ['watch'])];

        for (const handle of watches) {
            const { watch } = handle;

            if (request.handle !== undefined) {
                handle.generation = Connection.#generationOf(request, handle.generation);
            }

            handle.isWholeNext = true;
            handle.epoch += 1;
            handle.isSuspended = false;
            handle.waiting = [];
            watch.refreshAsync({ resample: request.resample === true }).then(() => {
                // A refresh whose result is unchanged raises no change, so the snapshot it settled on is delivered whole.
                if (handle.watch === watch && handle.isWholeNext && watch.status === 'ready') {
                    handle.isWholeNext = false;
                    this.#pace(handle, { snapshot: watch.snapshot });
                }
            }, error => {
                // A failed evaluation raises its change, which delivered the failure already; a refresh that failed otherwise delivers its own.
                if (handle.watch === watch && !(watch.status === 'failed' && watch.error === error)) {
                    this.#pace(handle, { error: Connection.#errorOf(error) });
                }
            });
        }

        return {};
    }

    /** Ends a handle; one already ended, or never started, is ended already. */
    #dispose(request) {
        const handle = this.#handles.get(request.handle);

        if (handle !== undefined) {
            this.#end(handle);
        }

        return {};
    }

    /** Ends every handle of the owner the request names. */
    #release(request) {
        const owner = this.#ownerOf(request);

        for (const handle of [...this.#handles.values()].filter(candidate => candidate.owner === owner)) {
            this.#end(handle);
        }

        return {};
    }

    /** Ends a handle: its watch, subscription or execution disposed, and nothing more delivered of it. */
    #end(handle) {
        this.#handles.delete(handle.id);
        handle.waiting = [];
        handle.watch?.dispose();
        handle.listener?.dispose();
        handle.execution?.dispose();
    }

    /** Queues a delivery of the current task, sent with the others of the task as it ends; `settled` hears the host's answer to it, and `failed` its rejection. */
    #enqueue(delivery, settled = () => {}, failed = () => {}) {
        if (this.#isClosed) {
            failed(NexoError.evaluation('DOMQL5027', 'The connection is closed, and delivers nothing more', {}));

            return;
        }

        this.#queue.push({ delivery, settled, failed });

        if (!this.#isFlushScheduled) {
            this.#isFlushScheduled = true;
            queueMicrotask(() => this.#flush());
        }
    }

    /** Sends the task's deliveries to the host, together, in the order they happened. */
    #flush() {
        this.#isFlushScheduled = false;

        const entries = this.#queue.splice(0);

        if (entries.length === 0 || this.#isClosed) {
            return;
        }

        if (this.#outstanding >= OUTSTANDING_LIMIT) {
            const error = NexoError.evaluation('DOMQL5026', `The host has acknowledged none of the last ${OUTSTANDING_LIMIT} deliveries, so the connection closes rather than hold more`, {});

            entries.forEach(({ failed }) => failed(error));
            this.close();
            this.#reportError(error);

            return;
        }

        this.#outstanding += entries.length;

        let answered;

        try {
            answered = Promise.resolve(this.#deliver(entries.map(({ delivery }) => delivery)));
        } catch (error) {
            answered = Promise.reject(error);
        }

        answered.then(answers => {
            this.#outstanding -= entries.length;
            entries.forEach(({ settled }, index) => settled(Array.isArray(answers) ? answers[index] : undefined));
        }, error => {
            this.#outstanding -= entries.length;
            entries.forEach(({ failed }) => failed(error));
        });
    }

    /** Reports a failure that belongs to no handle to the window. */
    #reportError(error) {
        try {
            (this.#window?.reportError ?? (failure => console.error(failure)))(error);
        } catch {
            // A reporter failure ends nowhere else.
        }
    }

    /** Settles once the current task has ended, a message posted to a channel running after its microtasks; without a channel, a timer does. */
    #afterTask() {
        const Channel = this.#window?.MessageChannel ?? globalThis.MessageChannel;

        if (Channel === undefined) {
            return new Promise(resolve => setTimeout(resolve, 0));
        }

        return new Promise(resolve => {
            const channel = new Channel();

            channel.port1.onmessage = () => {
                channel.port1.close();
                resolve();
            };
            channel.port2.postMessage(null);
        });
    }

    /** The query a request names, bound to its bindings: one its key names, made by an earlier request, or one it makes from its text or its definition and keeps by its key. */
    #queryOf(request) {
        const { query } = request;
        let made;

        if (typeof query === 'string' || typeof query === 'number') {
            made = this.#queries.get(query);

            if (made === undefined) {
                throw NexoError.structure('DOMQL2024', `No request of this connection made the query ${JSON.stringify(query)}; the first request of a query gives its text or its definition beside its key`, {});
            }
        } else if (query !== null && typeof query === 'object' && (typeof query.key === 'string' || typeof query.key === 'number')) {
            made = this.#queries.get(query.key);

            if (made === undefined) {
                const options = Connection.#pick(query, ['types', 'manifest']);

                made = this.#domql.query(query.text ?? query.definition, {}, options);
                this.#queries.set(query.key, made);
            }
        } else {
            throw NexoError.structure('DOMQL2024', 'A request names its query by the key an earlier request gave it, or gives it as { key, text } or { key, definition }', {});
        }

        return made.with(this.#bindingsOf(request));
    }

    /** The bindings a request gives, none where it gives none. */
    #bindingsOf(request) {
        return request.bindings ?? {};
    }

    /** The owner a request names: a string, a number or null, which a release names again; any other is refused, since a host's message holds no object twice. */
    #ownerOf(request) {
        const owner = request.owner ?? null;

        if (owner !== null && typeof owner !== 'string' && typeof owner !== 'number') {
            throw NexoError.structure('DOMQL2025', 'A request names its owner as a string, a number or null, which a release names again', {});
        }

        return owner;
    }

    /** Refuses a handle id that is no string or number, or that names a handle still running. */
    #refuseHandleId(id) {
        if (typeof id !== 'string' && typeof id !== 'number') {
            throw NexoError.structure('DOMQL2025', 'A request that starts a handle names it, as handle: 1, by a string or a number', {});
        }

        if (this.#handles.has(id)) {
            throw NexoError.structure('DOMQL2025', `The handle ${JSON.stringify(id)} runs already; a request names a new handle by an id of its own`, {});
        }
    }

    /** The handle a request names, of one of the kinds given; one that isn't running is refused. */
    #getHandle(id, kinds) {
        const handle = this.#handles.get(id);

        if (handle === undefined || !kinds.includes(handle.kind)) {
            throw NexoError.structure('DOMQL2025', `No ${kinds.join(' or ')} of this connection runs as the handle ${JSON.stringify(id ?? null)}`, {});
        }

        return handle;
    }

    /** The generation a request gives, a whole number; the one the handle had where it gives none. */
    static #generationOf(request, current = 0) {
        return Number.isInteger(request.generation) ? request.generation : current;
    }

    /** The keys given of an object, those it holds alone. */
    static #pick(source, keys) {
        return source === null || typeof source !== 'object' ? {} : Object.fromEntries(keys.filter(key => Object.hasOwn(source, key)).map(key => [key, source[key]]));
    }

    /** A value as a refusal quotes it: as JSON, or by its type where JSON can't write it, as a BigInt or a cycle. */
    static #quote(value) {
        try {
            return JSON.stringify(value) ?? typeof value;
        } catch {
            return `a ${typeof value}`;
        }
    }

    /** A failure as a host reads it: its code, kind, message and location where DOMQL or Nexo made it, its message alone otherwise. */
    static #errorOf(error) {
        if (error instanceof NexoError) {
            return { code: error.code, kind: error.kind, message: error.message, location: error.location ?? {} };
        }

        return { message: error?.message ?? String(error) };
    }
}
