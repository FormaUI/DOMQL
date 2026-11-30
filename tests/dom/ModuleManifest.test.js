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

        const { Manifest } = await import('#nexo/language/vocabulary/Manifest.mjs');
        const entryOf = vi.spyOn(Manifest, 'entryOf');

        try {
            await import('#domql/domql.js');

            expect(entryOf.mock.calls.map(([manifest, name]) => [manifest, name])).toEqual([[ModuleManifest, 'Domql'], [ModuleManifest, 'Domql']]);
            expect(entryOf.mock.results.map(({ value }) => value)).toEqual([ModuleManifest.modules[0], ModuleManifest.modules[0]]);
        } finally {
            entryOf.mockRestore();
        }
    });
});
