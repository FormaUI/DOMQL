import { readFile } from 'node:fs/promises';
import { describe, it, expect, vi } from 'vitest';
import { nexo } from '@formaui-net/nexo';
import { moduleManifestPath, moduleManifestText } from '../../scripts/module-manifest.mjs';
import { ModuleManifest } from '#domql/dom/ModuleManifest.mjs';

describe('ModuleManifest', () => {
    it('is the manifest Nexo makes of DOMQL\'s own module, as npm run manifest writes it', async () => {
        expect(await readFile(moduleManifestPath, 'utf8'), 'The manifest of DOMQL\'s own module is not current: run npm run manifest from the repository root').toBe(moduleManifestText());
    });

    it('records DOMQL\'s module alone, registered first, as the Nexo DOMQL runs on made it', () => {
        expect(ModuleManifest).toMatchObject({ implementation: nexo.info.versions.implementation, scripts: [] });
        expect(ModuleManifest.modules).toEqual([{ name: 'Domql', digest: expect.any(String), after: [] }]);
    });

    it('is the one DOMQL creates its module and its registry under, each finding the module it records', async () => {
        vi.resetModules();

        // Nexo creates its own module and its value types as they are first read, each in a module of Nexo's name; reading them first
        // leaves the spy DOMQL's lookups alone, whether Nexo was evaluated before this test, as its package is, or with it, as a
        // checkout NEXO_SOURCE links is.
        const { Vocabulary } = await import('#nexo/language/vocabulary/Vocabulary.mjs');
        void Vocabulary.module;
        void Vocabulary.valueTypes;

        const { Manifest } = await import('#nexo/language/vocabulary/Manifest.mjs');
        const { ModuleManifest: manifest } = await import('#domql/dom/ModuleManifest.mjs');
        const entryOf = vi.spyOn(Manifest, 'entryOf');

        try {
            await import('#domql/domql.js');

            expect(entryOf.mock.calls.map(([, name]) => name)).toEqual(['Domql', 'Domql']);
            for (const [index, [used]] of entryOf.mock.calls.entries()) {
                expect(used).toBe(manifest);
                expect(entryOf.mock.results[index].value).toBe(manifest.modules[0]);
            }
        } finally {
            entryOf.mockRestore();
        }
    });
});
