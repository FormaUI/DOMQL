/**
 * BrowserModule — DOMQL's DOM vocabulary with its browser reads, executions and observations
 */

import { Behaviors } from './Behaviors.mjs';
import { BrowserExecutionImplementations } from './BrowserExecutionImplementations.mjs';
import { BrowserObservationImplementations } from './BrowserObservationImplementations.mjs';
import { BrowserVocabularyDeclarations } from './BrowserVocabularyDeclarations.mjs';
import { BrowserVocabularyImplementations } from './BrowserVocabularyImplementations.mjs';
import { DispatchTable } from './DispatchTable.mjs';
import { MutationObservers } from './MutationObservers.mjs';

export class BrowserModule {
    /**
     * The DOM module, whose members read the window and the document they are given, whose executions change them, and whose observation types start observations of them, the state of the behaviors running among them.
     * @param {{ behaviors?: Behaviors, mutationObservers?: MutationObservers, moduleManifest?: object | null }} [dependencies] The behaviors running in this instance of DOMQL, whose state the `behavior` observation
     * follows, and its mutation observers, which its observations and its owned writes run and a transient measurement drains, a module of its own having those of its own; and the manifest `prepare` made of it, which
     * the module is created under without the checks it records.
     */
    static create({ behaviors = new Behaviors(), mutationObservers = new MutationObservers(), moduleManifest = null } = {}) {
        return BrowserVocabularyDeclarations.createModule(BrowserModule.#implementationsOf(behaviors, mutationObservers), { moduleManifest });
    }

    /**
     * The manifest Nexo makes of the DOM module, every check of its declarations and of their registration made, which `create` creates it under without those checks; and of the modules given after it, each
     * `{ name, contents }` as the dispatch table's `createModule` takes them, and the scripts the options give, as the dispatch table's `prepare` makes it of them. What is no list of modules is left to Nexo.
     * @param {{ name: string, contents?: object }[]} [modules] The modules registered after it, in order.
     * @param {{ scripts?: object[] }} [options] The options Nexo's `prepare` takes.
     */
    static prepare(modules = [], options = undefined) {
        const contents = BrowserVocabularyDeclarations.contentsOf(BrowserModule.#implementationsOf(new Behaviors(), new MutationObservers()));

        return DispatchTable.prepare(Array.isArray(modules) ? [{ name: BrowserVocabularyDeclarations.moduleName, contents }, ...modules] : modules, options);
    }

    /** The module's implementations, by the key each declaration is carried out under. */
    static #implementationsOf(behaviors, mutationObservers) {
        return {
            ...BrowserVocabularyImplementations.implementations,
            ...BrowserExecutionImplementations.implementationsWith({ mutationObservers }),
            ...BrowserObservationImplementations.implementationsWith({ mutationObservers }),
            // The state the behaviors of a name offer on the target, which each instance's start, update, move and end tells, and its own notify.
            observeBehavior: ({ request: { target, arguments: { behavior } }, notify }) => behaviors.observe(behavior, target, notify),
        };
    }
}
