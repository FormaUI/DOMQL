const badges = {
    types: [{
        name: 'BadgeElements',
        kind: 'extension',
        target: 'Domql.Element',
        members: [{
            name: 'badge',
            kind: 'property',
            result: 'String?',
            updates: { changes: 'observable', reads: 'fresh', observations: [{ type: 'mutation', of: 'receiver', attributes: ['data-badge'] }] },
            impl: ({ receiver: element }) => element.getAttribute('data-badge')
        }]
    }]
};

// At build time: the module and the query, checked once, as a manifest kept as JSON.
const manifest = domql.prepare([{ name: 'Badges', contents: badges }], {
    scripts: [{ script: 'import Badges\npanel:badge ?? "none"', types: { panel: 'Domql.Element' } }]
});

// At the page's start: the same module and query, from the manifest.
domql.registerModule(domql.createModule('Badges', badges, { manifest }), { manifest });
domql.query('import Badges\npanel:badge ?? "none"', { panel }, { manifest }).evaluate();
// 'none'
