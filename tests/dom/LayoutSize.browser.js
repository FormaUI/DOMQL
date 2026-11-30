import { afterEach, beforeEach, describe, it, expect } from 'vitest';
import { domql } from '#domql/domql.js';

/** Adds an element with the style to the document, which a real browser lays out. */
const add = (style, parent = document.body) => {
    const element = document.createElement('div');

    element.style.cssText = style;
    parent.append(element);

    return element;
};

/** The size layout gives a box, which each engine's resize observer reports, its first report included, in Chromium, Firefox and WebKit. */
describe('layoutSize in a browser', () => {
    beforeEach(() => {
        document.body.style.margin = '0';
    });

    afterEach(() => {
        document.body.innerHTML = '';
    });

    describe('the size layout gives a box', () => {
        // Settles once the browser has laid out and painted twice, so a resize observer has reported what changed; a test ends with it, so the next one starts no observation while the browser still delivers
        // the resize observer's reports, which it would report as undelivered.
        const afterLayout = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

        it('is its border box along the axes of its writing mode, as the resize observer measures it, pending until its first report', async () => {
            const box = add('width: 120px; height: 40px; padding: 10px; border: 2px solid');
            const vertical = add('writing-mode: vertical-rl; width: 40px; height: 300px');

            expect(await domql.query('{ box = box.layoutSize, vertical = vertical.layoutSize }', { box, vertical }).evaluateAsync()).toEqual({
                box: { inline: 144, block: 64 }, vertical: { inline: 300, block: 40 },
            });
            await afterLayout();
        });

        it('leaves a transform aside, which changes the size a box is drawn at, and so a watch of size, which misses it, but not its layout', async () => {
            const box = add('width: 200px; height: 50px; transform-origin: 0 0');

            box.style.transform = 'scale(0.5)';

            expect(await domql.query('{ drawn = box.size, laidOut = box.layoutSize }', { box }).evaluateAsync()).toEqual({
                drawn: { width: 100, height: 25 }, laidOut: { inline: 200, block: 50 },
            });
            await afterLayout();
        });

        it('is null where the element is no one box: detached, not rendered, or an inline box of text, but an inline image and an SVG shape are one', async () => {
            const hidden = add('display: none; width: 30px; height: 30px');
            const span = document.createElement('span');
            const image = document.createElement('img');
            const drawing = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

            span.textContent = 'words that flow';
            image.style.cssText = 'display: inline; width: 16px; height: 12px';
            drawing.innerHTML = '<rect width="40" height="10"></rect>';
            document.body.append(span, image, drawing);

            const shape = drawing.firstElementChild;

            expect(await domql.query('{ detached = detached.layoutSize, hidden = hidden.layoutSize, span = span.layoutSize, image = image.layoutSize, shape = shape.layoutSize }', { detached: document.createElement('div'), hidden, span, image, shape }).evaluateAsync()).toEqual({
                detached: null, hidden: null, span: null, image: { inline: 16, block: 12 }, shape: { inline: 40, block: 10 },
            });
            await afterLayout();
        });

        it('is null for a box of no size, which a resize observer tells from no box by no report, so a watch follows a box as it stops and starts being laid out', async () => {
            const sentinel = add('position: absolute');
            const snapshots = [];
            const watch = domql.query('sentinel.layoutSize', { sentinel }).watch({ schedule: 'immediate' });

            watch.subscribe('change', (sender, args) => snapshots.push(args.value));
            await watch.readyAsync();
            await afterLayout();
            sentinel.style.display = 'none';
            await afterLayout();
            sentinel.style.display = '';
            await afterLayout();
            sentinel.style.width = '30px';
            sentinel.style.height = '10px';
            await afterLayout();
            sentinel.remove();
            await afterLayout();
            watch.dispose();

            expect(snapshots).toEqual([null, { inline: 30, block: 10 }, null]);
            expect(await domql.query('sentinel.layoutSize', { sentinel }).evaluateAsync()).toBeNull();
            await afterLayout();
        });

        it('is watched from the size laid out first, under a transform too, and follows each resize, with no partial observation to accept', async () => {
            const box = add('width: 200px; height: 50px; transform: scale(0.5)');
            const snapshots = [];
            const watch = domql.query('box.layoutSize', { box }).watch({ schedule: 'immediate' });

            watch.subscribe('change', (sender, args) => snapshots.push(args.value));
            await watch.readyAsync();

            // Ready settles inside the resize observer's report, so the box is resized once the browser has delivered it.
            await afterLayout();
            box.style.width = '240px';
            await afterLayout();
            box.style.transform = 'scale(2)';
            await afterLayout();
            watch.dispose();

            expect(snapshots).toEqual([{ inline: 200, block: 50 }, { inline: 240, block: 50 }]);
        });
    });
});
