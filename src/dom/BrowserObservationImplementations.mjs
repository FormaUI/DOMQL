/**
 * BrowserObservationImplementations — the functions that start the DOM vocabulary's types of observation in a browser
 */

import { FocusChain } from './FocusChain.mjs';
import { MutationObservers } from './MutationObservers.mjs';
import { Selectors } from './Selectors.mjs';

/**
 * A request to observe: the observation type, the target, and the arguments the observation gave, with each argument it names resolved to its value.
 * @typedef {{ type: string, target: any, arguments: Record<string, any> }} ObservationRequest
 */

/**
 * What a started observation offers: how to stop it and, for a maintained observation, its latest sample.
 * @typedef {{ stop: () => void, sample?: () => { pending: boolean, value: unknown } }} Observation
 */

export class BrowserObservationImplementations {
    /**
     * Each implementation starts an observation: it reads the request, the function to call when something may have changed, and the environment, from one object by name. Its mutation observers are DOMQL's own, which
     * a set of implementations counts among those of no other set.
     * @type {Record<string, (input: { request: ObservationRequest, notify: () => void, env: { window: Window } }) => Observation>}
     */
    static get implementations() {
        return BrowserObservationImplementations.implementationsWith({ mutationObservers: new MutationObservers() });
    }

    /**
     * The implementations, whose mutation observers are counted among those given, the ones one instance of DOMQL runs, which a transient measurement drains.
     * @param {{ mutationObservers: MutationObservers }} dependencies
     */
    static implementationsWith({ mutationObservers }) {
        return {
            observeResize: BrowserObservationImplementations.#observeResize,
            observeMutation: input => BrowserObservationImplementations.#observeMutation(input, mutationObservers),
            observeAttachment: input => BrowserObservationImplementations.#observeAttachment(input, mutationObservers),
            observeIntersection: BrowserObservationImplementations.#observeIntersection,
            observeLayoutSize: BrowserObservationImplementations.#observeLayoutSize,
            observeMedia: BrowserObservationImplementations.#observeMedia,
            observePixelRatio: BrowserObservationImplementations.#observePixelRatio,
            observeEvents: BrowserObservationImplementations.#observeEvents,
            observeFocus: input => BrowserObservationImplementations.#observeFocus(input, mutationObservers),
            observeVisibility: BrowserObservationImplementations.#observeVisibility,
            observeNavigation: BrowserObservationImplementations.#observeNavigation,
            observeSelector: input => BrowserObservationImplementations.#observeSelector(input, mutationObservers),
            observeFrame: BrowserObservationImplementations.#observeFrame,
        };
    }

    /**
     * The size of an element, as its border box or its content box, of a document's root element, or of the window, its layout viewport, which a scrollbar appearing or going resizes with no `resize` of the window, so its
     * visual viewport's is heard too. Its `client` box is DOMQL's combined mode: the client box changes where either the border box or the content box does, so it observes both, one native observer each, since an observer
     * watches an element for one box; one that fails to start lets go of the one started before it.
     */
    static #observeResize({ request: { target, arguments: { box = 'border-box' } }, notify, env: { window } }) {
        // A document's size is its root element's, and a document without one has nothing to observe.
        if (target?.nodeType === 9) {
            const root = target.documentElement;

            return root === null ? { stop: () => {} } : BrowserObservationImplementations.#observeResize({ request: { target: root, arguments: { box } }, notify, env: { window } });
        }

        if (target === window) {
            const listeners = [BrowserObservationImplementations.#listen(target, ['resize'], false, notify)];

            if (window.visualViewport) {
                listeners.push(BrowserObservationImplementations.#listen(window.visualViewport, ['resize'], false, notify));
            }

            return { stop: () => listeners.forEach(listener => listener.stop()) };
        }

        const observers = [];

        try {
            for (const observedBox of box === 'client' ? ['border-box', 'content-box'] : [box]) {
                observers.push(BrowserObservationImplementations.#observeBox(target, observedBox, notify, window));
            }
        } catch (error) {
            observers.forEach(observer => observer.disconnect());

            throw error;
        }

        return { stop: () => observers.forEach(observer => observer.disconnect()) };
    }

    /** A native observer of one box of an element, which reports the element once it starts to observe it, no change. */
    static #observeBox(target, box, notify, window) {
        let isStarted = false;
        const observer = new window.ResizeObserver(() => {
            if (isStarted) {
                notify();
            }

            isStarted = true;
        });

        try {
            observer.observe(target, { box });
        } catch (error) {
            observer.disconnect();

            throw error;
        }

        return observer;
    }

    /** The attributes, the children and the text of a node, and of its descendants where it says so. */
    static #observeMutation({ request: { target, arguments: { attributes = false, childList = false, subtree = false, characterData = false } }, notify, env: { window } }, mutationObservers) {
        const options = { attributes: attributes !== false, childList, subtree, characterData };

        if (Array.isArray(attributes)) {
            options.attributeFilter = attributes;
        }

        if (!options.attributes && !childList && !characterData) {
            throw new TypeError('A mutation observation observes attributes, children or text');
        }

        const observer = mutationObservers.create(window, () => notify());

        observer.observe(target, options);

        return { stop: () => observer.disconnect() };
    }

    /**
     * Whether a node is attached to its document, through every shadow root between them; a document is its own.
     * The window's document is observed too, since a node of another document, as a template's content is, is adopted by the one it is inserted into.
     */
    static #observeAttachment({ request: { target }, notify, env: { window } }, mutationObservers) {
        const rootsOf = () => {
            const roots = new Set([window.document, target.ownerDocument ?? target]);

            for (let node = target; ;) {
                const root = node.getRootNode();

                roots.add(root);

                // A shadow root is a document fragment with a host; an element at the top of a detached tree can have a host property of its own, as a link does.
                if (root.nodeType !== window.Node.DOCUMENT_FRAGMENT_NODE || root.host === undefined) {
                    return [...roots];
                }

                node = root.host;
            }
        };

        let isAttached = target.isConnected;
        let observedRoots = rootsOf();
        const observer = mutationObservers.create(window, () => {
            const roots = rootsOf();

            if (target.isConnected !== isAttached || roots.length !== observedRoots.length || roots.some((root, index) => root !== observedRoots[index])) {
                isAttached = target.isConnected;
                observeRoots(roots);
                notify();
            }
        });
        const observeRoots = roots => {
            observer.disconnect();
            observedRoots = roots;
            roots.forEach(root => observer.observe(root, { childList: true, subtree: true }));
        };

        observeRoots(observedRoots);

        return { stop: () => observer.disconnect() };
    }

    /**
     * Whether the browser reports an element intersecting a root, or the window, grown by a margin; pending until the first report. It takes a new sample by observing the element again, which the browser reports once it
     * has laid out its next frame, whatever it reported before.
     */
    static #observeIntersection({ request: { target, arguments: { root = null, margin = 0 } }, notify, env: { window } }) {
        let latest = { pending: true, value: null };

        // The new sample asked for, which the next report answers, or null while none is.
        let resampling = null;
        const resampled = () => {
            resampling?.resolve();
            resampling = null;
        };
        const observer = new window.IntersectionObserver(entries => {
            latest = { pending: false, value: entries.at(-1).isIntersecting };
            resampled();
            notify();
        }, { root, rootMargin: `${margin}px` });

        observer.observe(target);

        return {
            stop: () => {
                observer.disconnect();
                resampled();
            },
            sample: () => latest,
            resampleAsync: () => {
                if (resampling === null) {
                    // A report the browser made before is no new sample, so it is taken now, and the one the new observation brings answers.
                    const reported = observer.takeRecords();

                    if (reported.length > 0) {
                        latest = { pending: false, value: reported.at(-1).isIntersecting };
                    }

                    const asked = {};

                    asked.promise = new Promise(resolve => {
                        asked.resolve = resolve;
                    });
                    resampling = asked;
                    observer.unobserve(target);
                    observer.observe(target);
                }

                return resampling.promise;
            },
        };
    }

    /**
     * The size layout gives an element's border box, along the axes of its writing mode, a transform aside, as the browser's resize observation measures it; pending until its first report, which the browser makes
     * once it has laid the element out. It takes a new sample by observing the element again, which the browser reports with its next layout, whatever it reported before.
     */
    static #observeLayoutSize({ request: { target }, notify, env: { window } }) {
        let latest = { pending: true, value: null };
        // The border box a report gives, one for the element's box, in a list as engines give it now, or alone, as some gave it before.
        const sampleOf = ({ borderBoxSize: sizes }) => {
            const box = sizes[0] ?? sizes;

            return { pending: false, value: { inline: box.inlineSize, block: box.blockSize } };
        };

        // The new sample asked for, which the next report answers, or null while none is.
        let resampling = null;
        const resampled = () => {
            resampling?.resolve();
            resampling = null;
        };
        const observer = new window.ResizeObserver(entries => {
            latest = sampleOf(entries.at(-1));
            resampled();
            notify();
        });

        try {
            observer.observe(target, { box: 'border-box' });
        } catch (error) {
            observer.disconnect();

            throw error;
        }

        return {
            stop: () => {
                observer.disconnect();
                resampled();
            },
            sample: () => latest,
            resampleAsync: () => {
                if (resampling === null) {
                    const asked = {};

                    asked.promise = new Promise(resolve => {
                        asked.resolve = resolve;
                    });
                    resampling = asked;
                    observer.unobserve(target);
                    observer.observe(target, { box: 'border-box' });
                }

                return resampling.promise;
            },
        };
    }

    /** Whether a media query matches. */
    static #observeMedia({ request: { arguments: { query } }, notify, env: { window } }) {
        const list = window.matchMedia(query);

        return BrowserObservationImplementations.#listen(list, ['change'], false, notify);
    }

    /** The device pixel ratio, which a media query on one ratio reports leaving. */
    static #observePixelRatio({ notify, env: { window } }) {
        let stop;
        const listenAtCurrentRatio = () => {
            const list = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
            const changed = () => {
                listenAtCurrentRatio();
                notify();
            };

            list.addEventListener('change', changed, { once: true });
            stop = () => list.removeEventListener('change', changed);
        };

        listenAtCurrentRatio();

        return { stop: () => stop() };
    }

    /** Events of the given types reaching the target, or the target in the capture phase. */
    static #observeEvents({ request: { target, arguments: { types, capture = false } }, notify }) {
        return BrowserObservationImplementations.#listen(target, types, capture, notify);
    }

    /** The focus moving in a document, through every open shadow root it moves within, and the focused element removed, which moves the focus away. */
    static #observeFocus({ request: { target }, notify, env: { window } }, mutationObservers) {
        return new FocusChain(target.ownerDocument ?? target, notify, mutationObservers, window);
    }

    /** Whether the document is visible. */
    static #observeVisibility({ request: { target }, notify }) {
        return BrowserObservationImplementations.#listen(target, ['visibilitychange'], false, notify);
    }

    /**
     * What a selector reads within a tree: the tree's structure and the attributes the selector tests, every attribute where it holds a pseudo-class whose reads are unknown; focus moving where it tests focus, followed
     * through the open shadow roots it moves within, as the `focus` observation follows it; and a popover's toggle, captured at the root since it does not bubble, where it tests `:popover-open`.
     */
    static #observeSelector({ request: { target, arguments: { selector } }, notify, env: { window } }, mutationObservers) {
        const { attributes, focus, popovers } = Selectors.readsOf(selector);
        const options = { childList: true, subtree: true };

        if (attributes === null) {
            options.attributes = true;
        } else if (attributes.length > 0) {
            options.attributes = true;
            options.attributeFilter = attributes;
        }

        const observer = mutationObservers.create(window, () => notify());
        const listeners = [];

        observer.observe(target, options);

        if (focus) {
            listeners.push(new FocusChain(target.ownerDocument ?? target, notify, mutationObservers, window));
        }

        if (popovers) {
            listeners.push(BrowserObservationImplementations.#listen(target, ['toggle'], true, notify));
        }

        return {
            stop: () => {
                observer.disconnect();
                listeners.forEach(listener => listener.stop());
            },
        };
    }

    /**
     * The window's URL: the Navigation API's current entry changing, which every navigation within the document and the history API change, or, in a browser without it, the window's `popstate` and `hashchange`,
     * which a change the history API makes fires neither of.
     */
    static #observeNavigation({ request: { target }, notify }) {
        const navigation = target.navigation;

        return navigation ? BrowserObservationImplementations.#listen(navigation, ['currententrychange'], false, notify) : BrowserObservationImplementations.#listen(target, ['popstate', 'hashchange'], false, notify);
    }

    /** Each animation frame, at the start of its writes, while it is held, so what reads it is evaluated again in that frame. */
    static #observeFrame({ notify, env }) {
        let request;
        const tick = () => {
            request = env.frame(tick);
            notify();
        };

        request = env.frame(tick);

        return { stop: () => request.cancel() };
    }

    static #listen(target, types, capture, notify) {
        const listener = () => notify();

        types.forEach(type => target.addEventListener(type, listener, capture));

        return { stop: () => types.forEach(type => target.removeEventListener(type, listener, capture)) };
    }
}
