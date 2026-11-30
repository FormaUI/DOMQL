/**
 * module-manifest — the manifest Nexo makes of DOMQL's own module, written into the module DOMQL creates its module and registry under
 */

import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BrowserModule } from '../src/dom/BrowserModule.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Where DOMQL's sources hold the manifest. */
export const moduleManifestPath = resolve(root, 'src', 'dom', 'ModuleManifest.mjs');

/** The text of the module holding the manifest Nexo makes of DOMQL's own module, as the Nexo DOMQL builds against makes it. */
export function moduleManifestText() {
    return [
        '/**',
        " * ModuleManifest — the manifest Nexo makes of DOMQL's own module, which DOMQL creates its module and registry under; written by scripts/module-manifest.mjs",
        ' */',
        '',
        `export const ModuleManifest = Object.freeze(${JSON.stringify(BrowserModule.prepare())});`,
        '',
    ].join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const text = moduleManifestText();
    const current = await readFile(moduleManifestPath, 'utf8').catch(() => null);

    if (current === text) {
        console.log(`${moduleManifestPath} is current`);
    } else {
        await writeFile(moduleManifestPath, text);
        console.log(`Wrote the manifest of DOMQL's own module to ${moduleManifestPath}`);
    }
}
