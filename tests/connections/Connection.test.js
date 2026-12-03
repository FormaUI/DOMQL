import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';

/** The error a call throws. */
const getError = call => {
    try {
        call();
    } catch (error) {
        return error;
    }

    throw new Error('The call threw nothing');
};

/** Settles once the current task and those it queued at once have run: a mutation observed, a watch evaluated, its delivery flushed. */
const nextTask = () => new Promise(resolve => setTimeout(resolve, 0));

describe('a connection', () => {
    // Each test loads its own copy of DOMQL, with a registry of its own.
    let isolated;
    let panel;
    let presses;
    let finish;
    let marks;
    let host;

    /**
     * A module of an event source answered with a String?, `presses()`, whose deliver the tests keep; a property, `fragile`, that fails while its element is marked broken; a once execution, `later()`, that settles as the tests finish it; and a continuous execution, `mark(tone)`,
     * whose instances the tests keep.
     */
    const deskModule = () => isolated.createModule('Desk', {
        types: [{
            name: 'DeskElements', kind: 'extension', target: 'Domql.Element',
            members: [
                {
                    name: 'presses', kind: 'function', invokedBy: 'host', requestKind: 'subscription', result: 'Number', answers: 'String?',
                    impl: ({ deliver }) => {
                        presses = deliver;

                        return { stop: () => { presses = null; } };
                    },
                },
                {
                    name: 'fragile', kind: 'property', result: 'Number',
                    updates: { changes: 'observable', reads: 'fresh', observations: [{ type: 'mutation', of: 'receiver', attributes: ['data-broken'] }] },
                    impl: ({ receiver }) => {
                        if (receiver.hasAttribute('data-broken')) {
                            throw new Error('broken');
                        }

                        return 1;
                    },
                },
                { name: 'later', kind: 'function', invokedBy: 'host', requestKind: 'execution', executionMode: 'once', result: 'Number', impl: () => new Promise(resolve => { finish = resolve; }) },
                {
                    name: 'mark', kind: 'function', invokedBy: 'host', requestKind: 'execution', executionMode: 'continuous', arguments: 'positional',
                    parameters: [{ name: 'tone', kind: 'value', type: 'String', required: true }],
                    impl: ({ args: { tone }, env, reportError }) => {
                        const instance = { tone, owner: env.owner, isDisposed: false, reportError, update: (receiver, next) => { instance.tone = next.tone; }, dispose: () => { instance.isDisposed = true; } };

                        marks.push(instance);

                        return instance;
                    },
                },
            ],
        }],
    });

    /**
     * A host: the connection it opened, the batches of deliveries it received, in order, and what settles each, its answers given or one null for each delivery; a batch it rejects rejects its promise.
     */
    const openHost = () => {
        const batches = [];
        const settlers = [];
        const connection = isolated.connect(deliveries => new Promise((resolve, reject) => {
            batches.push(deliveries);
            settlers.push({ resolve: answers => resolve(answers ?? deliveries.map(() => null)), reject });
        }), { window });

        return { connection, batches, settle: (index, answers) => settlers[index].resolve(answers), reject: (index, error) => settlers[index].reject(error) };
    };

    const count = { key: 'count', text: '{ count = panel.children.count }' };
    const immediately = { schedule: 'immediate' };

    beforeEach(async () => {
        vi.resetModules();
        ({ domql: isolated } = await import('#domql/domql.js'));
        document.body.innerHTML = '<div id="panel"><b></b></div>';
        panel = document.getElementById('panel');
        presses = null;
        finish = null;
        marks = [];
        isolated.registerModule(deskModule());
        host = openHost();
    });

    afterEach(() => {
        host.connection.close();
        document.body.innerHTML = '';
    });

    it('is refused a deliver that is no function', () => {
        expect(getError(() => isolated.connect('deliver'))).toMatchObject({ kind: 'structure', code: 'DOMQL2022' });
    });

    it('answers a batch\'s requests in order once its task has ended: a watch with its snapshot, an execution and an evaluation with their values, each malformed request with its own failure', async () => {
        const answers = await host.connection.requestAsync([
            { request: 'watch', handle: 1, owner: 'a', query: count, bindings: { panel }, options: immediately },
            { request: 'watch', handle: 2, owner: 'a', query: 'count', bindings: { panel }, options: immediately },
            { request: 'execute', handle: 3, owner: 'a', query: { key: 'focus', text: 'panel.focus()' }, bindings: { panel } },
            { request: 'evaluate', handle: 4, query: { key: 'n', text: 'panel.children.count' }, bindings: { panel } },
            { request: 'watch', handle: 5, query: 'unknown' },
            { request: 'copy', handle: 6 },
            { request: 'watch', handle: 1, query: 'count', bindings: { panel } },
            { request: 'watch', handle: 7, owner: { name: 'a' }, query: 'count', bindings: { panel } },
            { request: 'watch', handle: 8, query: { key: 'broken', text: 'panel {' } },
            { request: 'watch', handle: 9, query: 'count', bindings: { panel }, waitForAcknowledgment: 'no' },
            { request: 'watch', handle: 10, query: 'count', bindings: { panel }, waitForAcknowledgment: 1n },
            { request: 'watch', handle: 11, query: 'count', bindings: { panel }, waitForAcknowledgment: null },
        ]);

        expect(answers.slice(0, 4)).toEqual([{ snapshot: { count: 1 } }, { snapshot: { count: 1 } }, { value: true }, { value: 1 }]);
        expect(answers.slice(4, 11).map(({ error }) => [error.code, error.kind])).toEqual([
            ['DOMQL2024', 'structure'], ['DOMQL2023', 'structure'], ['DOMQL2025', 'structure'], ['DOMQL2025', 'structure'], ['NEXO1051', 'syntax'], ['DOMQL2023', 'structure'], ['DOMQL2023', 'structure'],
        ]);
        expect(answers[10].error.message).toContain('a bigint');
        expect(answers[11]).toEqual({ snapshot: { count: 1 } });
        expect(answers[8].error.location).toMatchObject({ line: 1 });
    });

    it('sends the deliveries of one task together, in the order they happened, each watch\'s change set from the snapshot before it', async () => {
        await host.connection.requestAsync([
            { request: 'watch', handle: 1, query: count, bindings: { panel }, options: immediately },
            { request: 'watch', handle: 2, query: 'count', bindings: { panel }, options: immediately },
        ]);

        panel.append(document.createElement('i'));
        await nextTask();

        expect(host.batches).toEqual([[
            { handle: 1, generation: 0, changes: [{ op: 'replace', path: '/count', value: 2 }] },
            { handle: 2, generation: 0, changes: [{ op: 'replace', path: '/count', value: 2 }] },
        ]]);
    });

    it('holds a watch\'s next delivery until the host has applied the one before it, joining the change sets meanwhile into one, or into its snapshot whole where that is shorter', async () => {
        await host.connection.requestAsync([{ request: 'watch', handle: 1, query: count, bindings: { panel }, options: immediately }]);

        panel.append(document.createElement('i'));
        await nextTask();
        panel.append(document.createElement('u'));
        await nextTask();
        panel.append(document.createElement('s'));
        await nextTask();

        expect(host.batches).toHaveLength(1);

        host.settle(0);
        await nextTask();

        // Two replacements of the count are longer than the snapshot that holds the latest.
        expect(host.batches[1]).toEqual([{ handle: 1, generation: 0, snapshot: { count: 4 } }]);
    });

    it('delivers a subscription\'s events as they happen, never behind a watch\'s, each answered with the host\'s answer, which answers the source', async () => {
        await host.connection.requestAsync([
            { request: 'watch', handle: 1, query: count, bindings: { panel }, options: immediately },
            { request: 'subscribe', handle: 2, owner: 'a', query: { key: 'presses', text: 'import Desk\npanel:presses()' }, bindings: { panel } },
        ]);

        panel.append(document.createElement('i'));
        await nextTask();

        const first = presses(1);
        const second = presses(2);

        await nextTask();

        expect(host.batches.map(batch => batch.map(({ handle, event, changes }) => (event ?? changes?.length) && [handle, event ?? 'changes']))).toEqual([[[1, 'changes']], [[2, 1], [2, 2]]]);

        host.settle(1, ['one', 'two']);

        expect(await Promise.all([first, second])).toEqual(['one', 'two']);
    });

    it('delivers each change of a watch that waits for no acknowledgment with the task it happened in, joined to none, so the host hears it in order with the events after it, as it can\'t a paced watch\'s', async () => {
        await host.connection.requestAsync([
            { request: 'watch', handle: 1, query: count, bindings: { panel }, options: immediately, waitForAcknowledgment: false },
            { request: 'watch', handle: 2, query: 'count', bindings: { panel }, options: immediately },
            { request: 'subscribe', handle: 3, owner: 'a', query: { key: 'presses', text: 'import Desk\npanel:presses()' }, bindings: { panel } },
        ]);

        panel.append(document.createElement('i'));
        await nextTask();
        panel.append(document.createElement('u'));
        await nextTask();
        presses(1);
        await nextTask();

        const sent = () => host.batches.map(batch => batch.map(({ handle, event, changes, snapshot }) => [handle, event ?? changes?.[0].value ?? snapshot.count]));

        // The other watch's second change waits for the host to apply its first, so the press crosses before it.
        expect(sent()).toEqual([[[1, 2], [2, 2]], [[1, 3]], [[3, 1]]]);

        host.settle(0);
        await nextTask();

        expect(sent().slice(3)).toEqual([[[2, 3]]]);

        // A batch the host rejected leaves the watch waiting, joining what arises, until it is refreshed.
        host.reject(1, new Error('lost'));
        await nextTask();
        panel.append(document.createElement('s'));
        await nextTask();

        expect(sent().slice(4)).toEqual([]);

        await host.connection.requestAsync([{ request: 'refresh', handle: 1 }]);
        await nextTask();

        expect(host.batches.slice(4)).toEqual([[{ handle: 1, generation: 0, snapshot: { count: 4 } }]]);
    });

    it('lets a batch the host rejects after a refresh or an update suspend no watch that waits for no acknowledgment, which an update keeps', async () => {
        await host.connection.requestAsync([{ request: 'watch', handle: 1, query: count, bindings: { panel }, options: immediately, waitForAcknowledgment: false }]);

        const counts = () => host.batches.map(batch => batch.map(({ generation, changes, snapshot }) => [generation, changes?.[0].value ?? snapshot.count]));

        panel.append(document.createElement('i'));
        await nextTask();
        panel.append(document.createElement('u'));
        await nextTask();

        // The first batch is rejected, the watch refreshed, and only then the second rejected: the refresh resumed the watch, and the late rejection leaves it resumed.
        host.reject(0, new Error('lost'));
        await nextTask();
        await host.connection.requestAsync([{ request: 'refresh', handle: 1 }]);
        await nextTask();
        host.reject(1, new Error('lost'));
        await nextTask();
        panel.append(document.createElement('s'));
        await nextTask();

        expect(counts()).toEqual([[[0, 2]], [[0, 3]], [[0, 3]], [[0, 4]]]);

        // An update keeps the watch's waiting, whatever it gives, and a rejection of a batch sent before it suspends nothing.
        await host.connection.requestAsync([{ request: 'update', handle: 1, generation: 1, bindings: { panel }, options: immediately, waitForAcknowledgment: true }]);
        host.reject(3, new Error('lost'));
        await nextTask();
        panel.append(document.createElement('b'));
        await nextTask();
        panel.append(document.createElement('q'));
        await nextTask();

        expect(counts().slice(4)).toEqual([[[1, 5]], [[1, 6]]]);
    });

    it('answers an execution still waiting as its task ends as pending, and delivers its value once it settles', async () => {
        const [answer] = await host.connection.requestAsync([{ request: 'execute', handle: 1, query: { key: 'later', text: 'import Desk\npanel:later()' }, bindings: { panel } }]);

        expect(answer).toEqual({ pending: true });

        finish(7);
        await nextTask();

        expect(host.batches).toEqual([[{ handle: 1, value: 7 }]]);
    });

    it('answers a watch whose first evaluation fails as pending with that failure, and delivers its first success whole', async () => {
        panel.setAttribute('data-broken', '');

        const [answer] = await host.connection.requestAsync([{ request: 'watch', handle: 1, query: { key: 'fragile', text: 'import Desk\n{ value = panel:fragile }' }, bindings: { panel }, options: immediately }]);

        expect(answer).toEqual({ pending: true, error: expect.objectContaining({ kind: 'evaluation', message: expect.stringContaining('broken') }) });

        panel.removeAttribute('data-broken');
        await nextTask();

        expect(host.batches).toEqual([[{ handle: 1, generation: 0, snapshot: { value: 1 } }]]);
    });

    it('runs a continuous execution for its owner, updates it in place, delivers what it reports, and ends it as it is disposed', async () => {
        const mark = { key: 'mark', text: 'import Desk\npanel:mark(tone)' };

        expect(await host.connection.requestAsync([{ request: 'run', handle: 1, owner: 'a', query: mark, bindings: { panel, tone: 'warm' } }])).toEqual([{}]);
        expect(marks.map(({ tone, owner }) => [tone, owner])).toEqual([['warm', 'a']]);
        expect(await host.connection.requestAsync([{ request: 'update', handle: 1, generation: 1, bindings: { panel, tone: 'cold' } }])).toEqual([{}]);
        expect(marks.map(({ tone }) => tone)).toEqual(['cold']);

        marks[0].reportError(new Error('out of ink'));
        await nextTask();

        // A failure the execution reports is its own, so it crosses as its message alone.
        expect(host.batches).toEqual([[{ handle: 1, generation: 1, error: { message: 'out of ink' } }]]);
        expect(await host.connection.requestAsync([{ request: 'dispose', handle: 1 }])).toEqual([{}]);
        expect(marks[0].isDisposed).toBe(true);
    });

    it('watches anew with an update\'s bindings, its snapshot the answer and its deliveries at the update\'s generation', async () => {
        const other = document.createElement('div');

        other.append(document.createElement('b'), document.createElement('b'));
        document.body.append(other);
        await host.connection.requestAsync([{ request: 'watch', handle: 1, query: count, bindings: { panel }, options: immediately }]);

        expect(await host.connection.requestAsync([{ request: 'update', handle: 1, generation: 1, bindings: { panel: other } }])).toEqual([{ snapshot: { count: 2 } }]);

        panel.append(document.createElement('i'));
        other.append(document.createElement('i'));
        await nextTask();

        expect(host.batches).toEqual([[{ handle: 1, generation: 1, changes: [{ op: 'replace', path: '/count', value: 3 }] }]]);
    });

    it('delivers a watch\'s snapshot whole as it is refreshed, changed or not, and resumes one whose delivery the host rejected', async () => {
        await host.connection.requestAsync([{ request: 'watch', handle: 1, query: count, bindings: { panel }, options: immediately }]);

        panel.append(document.createElement('i'));
        await nextTask();
        host.reject(0, new Error('the host lost the delivery'));
        await nextTask();
        panel.append(document.createElement('u'));
        await nextTask();

        expect(host.batches).toHaveLength(1);

        await host.connection.requestAsync([{ request: 'refresh' }]);
        await nextTask();

        expect(host.batches[1]).toEqual([{ handle: 1, generation: 0, snapshot: { count: 3 } }]);
    });

    it('ends every handle of an owner as it is released, and every handle as it closes, answering each request after it with DOMQL5027', async () => {
        await host.connection.requestAsync([
            { request: 'watch', handle: 1, owner: 'a', query: count, bindings: { panel }, options: immediately },
            { request: 'run', handle: 2, owner: 'a', query: { key: 'mark', text: 'import Desk\npanel:mark(tone)' }, bindings: { panel, tone: 'warm' } },
            { request: 'subscribe', handle: 3, owner: 'b', query: { key: 'presses', text: 'import Desk\npanel:presses()' }, bindings: { panel } },
        ]);

        expect(await host.connection.requestAsync([{ request: 'release', owner: 'a' }])).toEqual([{}]);

        panel.append(document.createElement('i'));
        await nextTask();

        expect(marks[0].isDisposed).toBe(true);
        expect(host.batches).toEqual([]);
        expect(presses).not.toBeNull();

        host.connection.close();

        expect(presses).toBeNull();
        expect(host.connection.isClosed).toBe(true);
        expect((await host.connection.requestAsync([{ request: 'watch', handle: 4, query: count }]))[0].error).toMatchObject({ code: 'DOMQL5027' });
    });

    it('makes an execution\'s query as its request is carried out, so a later request of the batch names it by its key', async () => {
        const answers = await host.connection.requestAsync([
            { request: 'evaluate', handle: 1, query: count, bindings: { panel } },
            { request: 'watch', handle: 2, query: 'count', bindings: { panel }, options: immediately },
        ]);

        expect(answers).toEqual([{ value: { count: 1 } }, { snapshot: { count: 1 } }]);
    });

    it('delivers nothing of a result that settles after its handle ended, and leaves a handle that took its id alone', async () => {
        const later = { key: 'later', text: 'import Desk\npanel:later()' };

        expect(await host.connection.requestAsync([{ request: 'execute', handle: 1, query: later, bindings: { panel } }])).toEqual([{ pending: true }]);
        await host.connection.requestAsync([{ request: 'dispose', handle: 1 }, { request: 'watch', handle: 1, query: count, bindings: { panel }, options: immediately }]);

        finish(7);
        await nextTask();
        panel.append(document.createElement('i'));
        await nextTask();

        expect(host.batches).toEqual([[{ handle: 1, generation: 0, changes: [{ op: 'replace', path: '/count', value: 2 }] }]]);
        expect(await host.connection.requestAsync([{ request: 'refresh', handle: 1 }])).toEqual([{}]);
    });

    it('fails each delivery it drops as it closes, so an event\'s acknowledgment settles', async () => {
        await host.connection.requestAsync([{ request: 'subscribe', handle: 1, query: { key: 'presses', text: 'import Desk\npanel:presses()' }, bindings: { panel } }]);

        const pressed = presses(1);

        host.connection.close();

        // Closing ends the subscription first, which rejects the acknowledgment it hadn't settled.
        await expect(pressed).rejects.toMatchObject({ kind: 'evaluation', code: 'DOMQL5017' });
        expect(host.batches).toEqual([]);
    });

    it('sends one task\'s deliveries whole, however many, where earlier batches left none unacknowledged', async () => {
        await host.connection.requestAsync([{ request: 'subscribe', handle: 1, query: { key: 'presses', text: 'import Desk\npanel:presses()' }, bindings: { panel } }]);

        for (let index = 0; index < 5000; index++) {
            presses(index);
        }

        await nextTask();

        expect(host.batches.map(batch => batch.length)).toEqual([5000]);
        expect(host.connection.isClosed).toBe(false);
    });

    it('ends an owner\'s pending execution as the owner is released, and no other owner\'s', async () => {
        const later = { key: 'later', text: 'import Desk\npanel:later()' };

        await host.connection.requestAsync([{ request: 'execute', handle: 1, owner: 'a', query: later, bindings: { panel } }]);
        await host.connection.requestAsync([{ request: 'release', owner: null }]);
        await host.connection.requestAsync([{ request: 'release', owner: 'a' }]);

        finish(1);
        await nextTask();

        expect(host.batches).toEqual([]);
        expect(await host.connection.requestAsync([{ request: 'watch', handle: 1, query: count, bindings: { panel }, options: immediately }])).toEqual([{ snapshot: { count: 1 } }]);
    });

    it('delivers again a watch whose delivery the host rejected once it is updated, and a refresh\'s failure once', async () => {
        await host.connection.requestAsync([{ request: 'watch', handle: 1, query: { key: 'fragile', text: 'import Desk\n{ value = panel:fragile, count = panel.children.count }' }, bindings: { panel }, options: immediately }]);

        panel.append(document.createElement('i'));
        await nextTask();
        host.reject(0, new Error('the host lost the delivery'));
        await nextTask();
        await host.connection.requestAsync([{ request: 'update', handle: 1, generation: 1, bindings: { panel } }]);
        panel.append(document.createElement('u'));
        await nextTask();

        expect(host.batches[1]).toEqual([{ handle: 1, generation: 1, changes: [{ op: 'replace', path: '/count', value: 3 }] }]);

        host.settle(1);
        panel.setAttribute('data-broken', '');
        await nextTask();
        host.settle(2);
        await nextTask();

        // The attribute's change failed the evaluation once; the refresh evaluates again, and its failure is delivered once, as its change, not again as its rejection.
        const before = host.batches.length;

        await host.connection.requestAsync([{ request: 'refresh', handle: 1 }]);
        await nextTask();
        host.batches.slice(before).forEach((_, index) => host.settle(before + index));
        await nextTask();

        expect(host.batches.slice(before).flat().filter(delivery => delivery.error !== undefined)).toHaveLength(1);
    });

    it('opens with options of null as with none', () => {
        const connection = isolated.connect(() => Promise.resolve([]), null);

        expect(connection.isClosed).toBe(false);
        connection.close();
    });

    it('closes rather than hold more deliveries than its limit while the host acknowledges none, reporting DOMQL5026 to the window', async () => {
        const reported = [];

        window.reportError = error => reported.push(error.code);
        await host.connection.requestAsync([{ request: 'subscribe', handle: 1, query: { key: 'presses', text: 'import Desk\npanel:presses()' }, bindings: { panel } }]);

        for (let index = 0; index < 4097; index++) {
            presses(index);
            await Promise.resolve();
        }

        await nextTask();
        delete window.reportError;

        // The window hears it from the connection, and from the subscription whose event it refused.
        expect(reported.length).toBeGreaterThan(0);
        expect(reported.every(code => code === 'DOMQL5026')).toBe(true);
        expect(host.connection.isClosed).toBe(true);
    });
});
