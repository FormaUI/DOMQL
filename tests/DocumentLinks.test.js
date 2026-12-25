import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** The folders that hold no document of DOMQL's: Git's, dependencies, build outputs, the browser CI installs, and the sandbox Git ignores. */
const SKIPPED = new Set(['.git', '.sandbox', '.playwright', '.vs', '.idea', 'artifacts', 'bin', 'node_modules', 'obj', 'wwwroot']);

/** The kinds of file a link into Nexo may stand in; a document's own links are read in Markdown alone. */
const LINKING = new Set(['.md', '.js', '.mjs', '.ts', '.ps1', '.yml', '.json']);

/** The release of Nexo DOMQL builds against, the version of Nexo's package the lock installs, and the tag that names it. */
const release = JSON.parse(readFileSync(resolve(root, 'package-lock.json'), 'utf8')).packages['node_modules/@formaui-net/nexo'].version;
const tag = `v${release}`;

/** A link into Nexo's repository at a ref: the ref, the file's path in it, and the anchor in that file, if one is given. */
const NEXO_LINK = /https:\/\/github\.com\/FormaUI\/Nexo\/blob\/([^/\s)]+)\/([^#\s)'"`>]+)(?:#([^\s)'"`>]+))?/g;

/** Every file under the repository's root that may hold a link, by its path from the root. */
const filesOf = folder =>
    readdirSync(resolve(root, folder), { withFileTypes: true }).flatMap(entry => {
        const path = join(folder, entry.name);

        if (entry.isDirectory()) {
            return SKIPPED.has(entry.name) ? [] : filesOf(path);
        }

        return LINKING.has(extname(entry.name)) ? [path] : [];
    });

/** The text of each file the tests read, by its path from the root, read once and held until the run ends, since no file changes while the tests read them. */
const texts = new Map();
const textOf = file => {
    if (!texts.has(file)) {
        texts.set(file, readFileSync(resolve(root, file), 'utf8'));
    }

    return texts.get(file);
};

/** The lines of a text outside its fenced code blocks, each with its number. */
const proseOf = text => {
    let fenced = false;

    return text.split(/\r?\n/).flatMap((line, index) => {
        if (/^\s*(```|~~~)/.test(line)) {
            fenced = !fenced;

            return [];
        }

        return fenced ? [] : [{ line, number: index + 1 }];
    });
};

/** The anchor GitHub gives a heading: its text in lower case, a link's text alone, every character but a letter, a mark, a digit, a connector, a space or a hyphen removed, and each space a hyphen. */
const slugOf = heading =>
    heading
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
        .replace(/ /g, '-');

/** The anchors of a Markdown text: each `<a id>` it gives, and each heading's, a repeated heading's numbered as GitHub numbers it. */
const anchorsOf = text => {
    const anchors = new Set();
    const seen = new Map();

    proseOf(text).forEach(({ line }) => {
        [...line.matchAll(/<a\s+(?:id|name)="([^"]+)"/g)].forEach(([, id]) => anchors.add(id));

        const heading = line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);

        if (heading) {
            const slug = slugOf(heading[1]);
            const count = seen.get(slug) ?? 0;

            anchors.add(count === 0 ? slug : `${slug}-${count}`);
            seen.set(slug, count + 1);
        }
    });

    return anchors;
};

/** The Nexo checkout whose history holds the release's tag and the commits a record of the past names: the one `NEXO_SOURCE` names, or the one beside this repository. */
const nexoCheckout = process.env.NEXO_SOURCE ? resolve(process.env.NEXO_SOURCE) : resolve(root, '..', 'formaui-net.Nexo');

/** Files of Nexo's as refs hold them, each `ref:path`, read from the checkout's history by one `git cat-file --batch`; a file a ref doesn't hold reads as undefined. */
const readNexoFiles = keys => {
    const output = execFileSync('git', ['-C', nexoCheckout, 'cat-file', '--batch'], { input: keys.map(key => `${key}\n`).join(''), stdio: ['pipe', 'pipe', 'ignore'], maxBuffer: 256 * 1024 * 1024 });
    const files = new Map();
    let offset = 0;

    keys.forEach(key => {
        const end = output.indexOf(10, offset);
        // A found object's header is its name, its type and its size, and its content follows; a missing one's is its name and `missing`, and nothing follows.
        const [, type, size] = output.toString('utf8', offset, end).split(' ');

        offset = end + 1;
        if (size === undefined) {
            files.set(key, undefined);

            return;
        }

        files.set(key, type === 'blob' ? output.toString('utf8', offset, offset + Number(size)) : undefined);
        offset += Number(size) + 1;
    });

    return files;
};

/** Every file of Nexo's a document links to, as its ref holds it, read together the first time one is asked for, since one process reading them all costs far less than one for each; a tag and a commit never change, so each is read once for the run. */
let nexoFiles;
const nexoFileAt = (ref, path) => {
    const key = `${ref}:${path}`;

    nexoFiles ??= readNexoFiles([...new Set(filesOf('.').flatMap(file => [...textOf(file).matchAll(NEXO_LINK)].map(([, linkRef, linkPath]) => `${linkRef}:${linkPath}`)))]);

    return nexoFiles.has(key) ? nexoFiles.get(key) : readNexoFiles([key]).get(key);
};

/** The commits of Nexo's that a record of DOMQL's past links to, each with what it holds; every other link names the pinned release, so it moves when the pin does. */
const RECORDED = new Map([
    ['0e98b3e118d1dc448a8040c4a6f236088b108a7b', 'Lexica, which DOMQL moved its language into on October 19, 2026'],
    ['c9db3adc838ab8d16a6aa1626ce6df5a61b50f79', "Nexo's checklist of DOMQL's migration, before it was removed once done"],
]);

/** What is wrong with a link into Nexo, or undefined where nothing is: a ref other than the pinned release or a recorded commit, a file the ref doesn't hold, or an anchor its file doesn't give. */
const nexoProblemOf = (ref, path, anchor) => {
    if (ref !== tag && !RECORDED.has(ref)) {
        return `names ${ref}, where a link names the release DOMQL builds against, ${tag}, or a commit a record of the past names`;
    }

    const text = nexoFileAt(ref, path);

    if (text === undefined) {
        return `names ${path}, which Nexo's ${ref} does not hold`;
    }

    return anchor !== undefined && extname(path) === '.md' && !anchorsOf(text).has(decodeURIComponent(anchor)) ? `names #${anchor}, which ${path} at ${ref} does not give` : undefined;
};

/** The anchors of each of DOMQL's documents a link names, read once for the run, since no document changes while the tests read them. */
const ownAnchors = new Map();
const ownAnchorsOf = file => {
    if (!ownAnchors.has(file)) {
        ownAnchors.set(file, anchorsOf(readFileSync(file, 'utf8')));
    }

    return ownAnchors.get(file);
};

/** A link into DOMQL's own repository by its address, its owner and name in any case, as GitHub reads them: the ref, the path in it, a file's or a folder's, and the anchor in that file, if one is given. A query, such as an image's `?raw=true`, is left out. */
const OWN_ADDRESS = /^https:\/\/github\.com\/FormaUI\/DOMQL\/(?:blob|tree|raw)\/([^/#?]+)\/?([^#?]*)(?:\?[^#]*)?(?:#(.+))?$/i;

/** The release being made, by the version the npm package declares: a document that ships links into DOMQL at its tag. */
const RELEASE = `v${JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')).version}`;

/** Whether the release's tag is cut: a link at a tag that is reaches the documents as its history holds them, and one at the tag of the release being made, before it's cut, as this commit holds them. */
const RELEASED = (() => {
    try {
        execFileSync('git', ['-C', root, 'rev-parse', '--verify', '--quiet', `refs/tags/${RELEASE}^{commit}`], { stdio: 'ignore' });

        return true;
    } catch {
        return false;
    }
})();

/** The commits of DOMQL's own that a record of the past links to, each with what it holds; every other link into DOMQL by its address names the release being made. */
const RECORDED_OWN = new Map([['ddf3eaac661c0443347243763b2bc2018da87129', 'the features status, before the roadmap and the catalog replaced it']]);

/** The text of one of DOMQL's documents as a ref holds it, read from DOMQL's history, or undefined where the ref holds none; a tag and a commit never change, so each is read once for the run. */
const ownTexts = new Map();
const ownTextAt = (ref, path) => {
    const key = `${ref}:${path}`;

    if (!ownTexts.has(key)) {
        try {
            ownTexts.set(key, execFileSync('git', ['-C', root, 'cat-file', '-p', key], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 }));
        } catch {
            ownTexts.set(key, undefined);
        }
    }

    return ownTexts.get(key);
};

/** What is wrong with a link into DOMQL by its address, or undefined where nothing is: a ref other than the release being made or a recorded commit, a file the ref doesn't hold, or an anchor its Markdown doesn't give. */
const ownAddressProblemOf = (ref, path, anchor) => {
    if (ref !== RELEASE && !RECORDED_OWN.has(ref)) {
        return `names ${ref}, where a link into DOMQL by its address names the release being made, ${RELEASE}, or a commit a record of the past names`;
    }

    if (ref === RELEASE && !RELEASED) {
        return ownProblemOf('.', anchor === undefined ? path : `${path}#${anchor}`);
    }

    const text = ownTextAt(ref, path);

    if (text === undefined) {
        return `names ${path}, which DOMQL's ${ref} does not hold`;
    }

    return anchor !== undefined && extname(path) === '.md' && !anchorsOf(text).has(decodeURIComponent(anchor)) ? `names #${anchor}, which ${path} at ${ref} does not give` : undefined;
};

/** What is wrong with a link from a document to another of DOMQL's, or undefined where nothing is: a file that is not there, or an anchor its Markdown doesn't give. A link by its address is checked at the ref it names. */
const ownProblemOf = (file, target) => {
    const address = target.match(OWN_ADDRESS);

    if (address !== null) {
        return ownAddressProblemOf(...address.slice(1));
    }

    const [path, anchor] = decodeURIComponent(target).split('#');
    const linked = path === '' ? resolve(root, file) : resolve(root, dirname(file), path);

    if (!existsSync(linked)) {
        return `names ${path}, which is not there`;
    }

    return anchor !== undefined && extname(linked) === '.md' && !ownAnchorsOf(linked).has(anchor) ? `names #${anchor}, which ${relative(root, linked).replaceAll('\\', '/')} does not give` : undefined;
};

/** Each problem found in a file's links, as where the link stands and what is wrong with it, from the links found by line and the check of each. */
const reportOf = (file, found, problemOf) =>
    found.flatMap(({ number, link }) => {
        const problem = problemOf(link);

        return problem === undefined ? [] : [`${file.replaceAll('\\', '/')}:${number}: ${problem}`];
    });

/** What is wrong with each link into Nexo a file gives, in prose or in code. */
const nexoProblemsOf = file => {
    const lines = textOf(file).split(/\r?\n/);
    const found = lines.flatMap((line, index) => [...line.matchAll(NEXO_LINK)].map(link => ({ number: index + 1, link })));

    return reportOf(file, found, ([, ref, path, anchor]) => nexoProblemOf(ref, path, anchor));
};

/** Each link a Markdown document gives to another of DOMQL's, by its address or relatively, inline or as a reference's definition, outside its code, with the number of the line that gives it. */
const ownLinksOf = file =>
    proseOf(textOf(file)).flatMap(({ line, number }) =>
        [...line.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)|^\[[^\]]+\]:\s*(\S+)/g)]
            .map(([, inline, reference]) => inline ?? reference)
            .filter(target => OWN_ADDRESS.test(target) || !/^[a-z]+:/i.test(target))
            .map(link => ({ number, link })),
    );

/** What is wrong with each link a Markdown document gives to another of DOMQL's. */
const ownProblemsOf = file => reportOf(file, ownLinksOf(file), target => ownProblemOf(file, target));

/** The documents the packages ship, read where they're installed: each links into DOMQL by its address, at the release being made, and relatively only to an anchor of its own. */
const SHIPPED = ['README.md', join('nuget', 'README.md')];

/** A link into Dev-Workflows' documents, by the tag of the release it names. */
const DEV_WORKFLOWS_ADDRESS = /https:\/\/github\.com\/AlonSoft-net\/Dev-Workflows\/blob\/([^/]+)\//g;

/** A path into the checkout of a Dev-Workflows release the tooling installs, as a command runs from it, by the release's tag. */
const DEV_WORKFLOWS_CHECKOUT = /~\/\.dev-workflows\/(v[^/\s]+)\//g;

/** An action of Dev-Workflows' a workflow calls, by the commit it pins and the release its comment names. */
const DEV_WORKFLOWS_ACTION = /uses: AlonSoft-net\/Dev-Workflows\/\S+@(\S+) # (\S+)/g;

/** The decisions and the changelog, whose links into Dev-Workflows move with each take where a link's sentence states what holds now, and keep their release where it tells what happened or belongs to a superseded decision, as Dev-Workflows' taking a release sets out; the take's review holds them, since no check can tell the cases apart. */
const RECORDS = new Set(['CHANGELOG.md', 'DECISIONS.md']);

/** The commit a Dev-Workflows release's tag names, read from the history of a checkout at that release: the one `DEV_WORKFLOWS_SOURCE` names, or the one the tooling installs, `~/.dev-workflows/<tag>`. */
const devWorkflowsCommitOf = tag => {
    const checkout = process.env.DEV_WORKFLOWS_SOURCE ? resolve(process.env.DEV_WORKFLOWS_SOURCE) : join(homedir(), '.dev-workflows', tag);

    try {
        return execFileSync('git', ['-C', checkout, 'rev-parse', '--verify', '--quiet', `refs/tags/${tag}^{commit}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    } catch (error) {
        throw new Error(`Dev-Workflows' ${tag} can't be read from ${checkout}, the checkout DEV_WORKFLOWS_SOURCE names or the tooling installs for that release: ${error.stderr?.trim() || 'it holds no such tag'}`, { cause: error });
    }
};

/** A link into FormaUI Versioning's documents, which Dev-Workflows' were, by the tag of the release it names. */
const VERSIONING_ADDRESS = /https:\/\/github\.com\/FormaUI\/Versioning\/blob\/([^/]+)\//g;

/** The release of FormaUI Versioning DOMQL followed, which a record of the past links to. */
const VERSIONING_RELEASE = 'v1.0.0-preview.1';

describe('the links of DOMQL\'s documents', () => {
    const files = filesOf('.');

    it('reach Nexo at the release DOMQL builds against, or at the commit a record of the past names, each file and anchor there', () => {
        const linking = files.filter(file => textOf(file).includes('https://github.com/FormaUI/Nexo/blob/'));

        expect(linking.length).toBeGreaterThan(10);
        expect(linking.flatMap(nexoProblemsOf)).toEqual([]);
    });

    it('reach each document and anchor of DOMQL\'s they name, as this commit holds them, at the release being made as its tag holds them once it is cut, or as a commit a record of the past names holds them', () => {
        expect(files.filter(file => extname(file) === '.md').flatMap(ownProblemsOf)).toEqual([]);
    });

    it('link into DOMQL from a document that ships by its address, at the release being made, the version package.json declares, and relatively only to an anchor of its own', () => {
        SHIPPED.forEach(file => {
            const links = ownLinksOf(file);

            expect(links.filter(({ link }) => OWN_ADDRESS.test(link)).length).toBeGreaterThan(0);
            expect(links.filter(({ link }) => !link.startsWith('#') && link.match(OWN_ADDRESS)?.[1] !== RELEASE).map(({ link, number }) => `${file.replaceAll('\\', '/')}:${number}: ${link}`)).toEqual([]);
        });
    });

    it('name one release of Dev-Workflows, the one DOMQL follows, outside the decisions and the changelog: a document by its tag, a command by its checkout, and a workflow by the commit its tag names, with the tag beside it', () => {
        const tags = files.filter(file => !RECORDS.has(file)).flatMap(file => [...textOf(file).matchAll(DEV_WORKFLOWS_ADDRESS), ...textOf(file).matchAll(DEV_WORKFLOWS_CHECKOUT)].map(([, tag]) => tag));
        const actions = readdirSync(resolve(root, '.github/workflows')).flatMap(name => [...textOf(join('.github/workflows', name)).matchAll(DEV_WORKFLOWS_ACTION)].map(([, commit, tag]) => ({ commit, tag })));
        const [tag] = tags;

        expect(new Set(tags)).toEqual(new Set([tag]));
        expect(actions.length).toBeGreaterThan(0);

        const commit = devWorkflowsCommitOf(tag);

        actions.forEach(action => expect(action).toEqual({ commit, tag }));
    });

    it('name FormaUI Versioning only as a record of the past, at the release DOMQL followed, and call none of its actions', () => {
        const tags = files.flatMap(file => [...textOf(file).matchAll(VERSIONING_ADDRESS)].map(([, tag]) => tag));
        const calling = readdirSync(resolve(root, '.github/workflows')).filter(name => textOf(join('.github/workflows', name)).includes('uses: FormaUI/Versioning/'));

        expect(new Set(tags)).toEqual(new Set([VERSIONING_RELEASE]));
        expect(calling).toEqual([]);
    });

    it('read a heading\'s anchor as GitHub writes it, a repeated heading\'s numbered', () => {
        expect([...anchorsOf('# Nexo `1.0` and DOMQL\n\n## Queries\n\n## Queries\n\n<a id="d76"></a>\n\n```md\n## Not a heading\n```')]).toEqual(['nexo-10-and-domql', 'queries', 'queries-1', 'd76']);
        expect(slugOf('[Selecting](queries.md) a result')).toBe('selecting-a-result');
    });
});
