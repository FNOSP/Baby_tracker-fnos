const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(
    path.resolve(__dirname, '../../source/static/js/theme-preference.js'),
    'utf8',
);

function makeClassList(...tokens) {
    const set = new Set(tokens);
    return {
        contains: token => set.has(token),
        toggle(token, force) {
            if (force === undefined) {
                if (set.has(token)) set.delete(token);
                else set.add(token);
            } else if (force) {
                set.add(token);
            } else {
                set.delete(token);
            }
            return set.has(token);
        },
    };
}

function makeElement(className) {
    return {
        className,
        classList: makeClassList(className),
        attrs: new Map(),
        setAttribute(name, value) {
            this.attrs.set(name, String(value));
        },
        getAttribute(name) {
            return this.attrs.has(name) ? this.attrs.get(name) : null;
        },
    };
}

function createHarness({ stored = null, prefersDark = true } = {}) {
    const attrs = new Map();
    const root = {
        setAttribute(name, value) {
            attrs.set(name, String(value));
        },
        removeAttribute(name) {
            attrs.delete(name);
        },
        getAttribute(name) {
            return attrs.has(name) ? attrs.get(name) : null;
        },
    };

    const icons = ['auto', 'light', 'dark'].map(mode => {
        const classes = [`theme-icon-${mode}`];
        if (mode !== 'auto') classes.push('hidden');
        return Object.assign(makeElement(classes.join(' ')), {
            classList: makeClassList(...classes),
        });
    });
    const labels = ['auto', 'light', 'dark'].map(mode => {
        const classes = [`theme-label-${mode}`];
        if (mode !== 'auto') classes.push('hidden');
        return Object.assign(makeElement(classes.join(' ')), {
            classList: makeClassList(...classes),
        });
    });
    const toggles = [makeElement('theme-toggle'), makeElement('fab-item')];
    const meta = Object.assign(makeElement('meta'), { attrs: new Map([['content', '#0a0f1a']]) });

    const mediaListeners = [];
    const media = {
        matches: prefersDark,
        addEventListener(type, listener) {
            if (type === 'change') mediaListeners.push(listener);
        },
        emit(dark) {
            this.matches = dark;
            mediaListeners.forEach(listener => listener({ matches: dark }));
        },
    };

    const store = new Map();
    if (stored !== null) store.set('theme', stored);
    const localStorage = {
        getItem: key => (store.has(key) ? store.get(key) : null),
        setItem: (key, value) => store.set(key, String(value)),
        removeItem: key => store.delete(key),
    };

    const windowListeners = new Map();
    const toasts = [];
    const events = [];
    const window = {
        matchMedia: () => media,
        localStorage,
        showToast: message => toasts.push(message),
        addEventListener(type, listener) {
            if (!windowListeners.has(type)) windowListeners.set(type, []);
            windowListeners.get(type).push(listener);
        },
    };

    const document = {
        documentElement: root,
        readyState: 'complete',
        querySelectorAll(selector) {
            if (selector === '[data-theme-toggle]') return toggles;
            const classMatch = /^\.(theme-(?:icon|label)-(?:auto|light|dark))$/.exec(selector);
            if (!classMatch) return [];
            return [...icons, ...labels].filter(node => node.classList.contains(classMatch[1]));
        },
        getElementById(id) {
            return id === 'theme-color-meta' ? meta : null;
        },
        addEventListener() {},
        dispatchEvent(event) {
            events.push(event);
            return true;
        },
    };

    vm.runInNewContext(source, {
        window,
        document,
        CustomEvent: class CustomEvent {
            constructor(type, init = {}) {
                this.type = type;
                this.detail = init.detail;
            }
        },
    });

    return {
        api: window.ThemePreference,
        root,
        meta,
        icons,
        toggles,
        toasts,
        events,
        media,
        storage: {
            get: key => (store.has(key) ? store.get(key) : null),
            has: key => store.has(key),
            emit(key, value) {
                if (value === null) store.delete(key);
                else store.set(key, String(value));
                (windowListeners.get('storage') || []).forEach(listener => listener({ key, newValue: value }));
            },
        },
        visibleIcon() {
            return icons.find(icon => !icon.classList.contains('hidden'))?.className.match(/theme-icon-(\w+)/)?.[1];
        },
    };
}

test('defaults to automatic mode and follows a dark system', () => {
    const harness = createHarness({ prefersDark: true });

    assert.equal(harness.api.getMode(), 'auto');
    assert.equal(harness.api.getTheme(), 'dark');
    assert.equal(harness.root.getAttribute('data-theme-mode'), 'auto');
    assert.equal(harness.root.getAttribute('data-theme'), null);
    assert.equal(harness.meta.getAttribute('content'), '#0a0f1a');
    assert.equal(harness.visibleIcon(), 'auto');
    assert.match(harness.toggles[0].getAttribute('aria-label'), /自动（跟随系统）/);
    assert.equal(harness.toggles[1].getAttribute('title'), harness.toggles[0].getAttribute('title'));
    assert.equal(harness.storage.has('theme'), false);
});

test('follows a light system by default', () => {
    const harness = createHarness({ prefersDark: false });

    assert.equal(harness.api.getMode(), 'auto');
    assert.equal(harness.api.getTheme(), 'light');
    assert.equal(harness.root.getAttribute('data-theme'), 'light');
    assert.equal(harness.meta.getAttribute('content'), '#f1f5f9');
    assert.equal(harness.visibleIcon(), 'auto');
});

test('clicking cycles auto to light to dark and back to auto', () => {
    const harness = createHarness({ prefersDark: true });

    assert.equal(harness.api.cycle(), 'light');
    assert.equal(harness.root.getAttribute('data-theme-mode'), 'light');
    assert.equal(harness.root.getAttribute('data-theme'), 'light');
    assert.equal(harness.storage.get('theme'), 'light');
    assert.equal(harness.visibleIcon(), 'light');
    assert.equal(harness.toasts.at(-1), '主题：亮色');

    assert.equal(harness.api.cycle(), 'dark');
    assert.equal(harness.root.getAttribute('data-theme-mode'), 'dark');
    assert.equal(harness.root.getAttribute('data-theme'), null);
    assert.equal(harness.storage.get('theme'), 'dark');
    assert.equal(harness.visibleIcon(), 'dark');
    assert.equal(harness.toasts.at(-1), '主题：暗色');

    assert.equal(harness.api.cycle(), 'auto');
    assert.equal(harness.root.getAttribute('data-theme-mode'), 'auto');
    assert.equal(harness.root.getAttribute('data-theme'), null);
    assert.equal(harness.storage.has('theme'), false);
    assert.equal(harness.visibleIcon(), 'auto');
    assert.equal(harness.toasts.at(-1), '主题：自动（跟随系统）');
    assert.equal(harness.events.length, 3);
    assert.equal(harness.events[0].type, 'baby-tracker:theme-mode-changed');
    assert.deepEqual({ ...harness.events[1].detail }, { mode: 'dark', theme: 'dark' });
});

test('system changes only re-theme the page while in automatic mode', () => {
    const harness = createHarness({ prefersDark: false });
    assert.equal(harness.root.getAttribute('data-theme'), 'light');

    harness.media.emit(true);
    assert.equal(harness.root.getAttribute('data-theme'), null);
    assert.equal(harness.api.getMode(), 'auto');

    harness.api.setMode('light');
    harness.media.emit(true);
    harness.media.emit(false);
    assert.equal(harness.api.getMode(), 'light');
    assert.equal(harness.root.getAttribute('data-theme'), 'light');

    harness.api.setMode('dark');
    harness.media.emit(false);
    assert.equal(harness.root.getAttribute('data-theme'), null);
    assert.equal(harness.api.getMode(), 'dark');

    harness.api.setMode('auto');
    assert.equal(harness.root.getAttribute('data-theme'), 'light');
    harness.media.emit(true);
    assert.equal(harness.root.getAttribute('data-theme'), null);
});

test('restores saved explicit preferences and falls back on unknown values', () => {
    const light = createHarness({ stored: 'light', prefersDark: true });
    assert.equal(light.api.getMode(), 'light');
    assert.equal(light.root.getAttribute('data-theme'), 'light');
    assert.equal(light.visibleIcon(), 'light');

    const dark = createHarness({ stored: 'dark', prefersDark: false });
    assert.equal(dark.api.getMode(), 'dark');
    assert.equal(dark.root.getAttribute('data-theme'), null);
    assert.equal(dark.visibleIcon(), 'dark');

    const unknown = createHarness({ stored: 'sepia', prefersDark: true });
    assert.equal(unknown.api.getMode(), 'auto');
    assert.equal(unknown.root.getAttribute('data-theme'), null);
});

test('other tabs stay in sync through storage events', () => {
    const harness = createHarness({ prefersDark: true });

    harness.storage.emit('theme', 'light');
    assert.equal(harness.api.getMode(), 'light');
    assert.equal(harness.root.getAttribute('data-theme'), 'light');

    harness.storage.emit('theme', 'dark');
    assert.equal(harness.api.getMode(), 'dark');
    assert.equal(harness.root.getAttribute('data-theme'), null);

    harness.storage.emit('theme', null);
    assert.equal(harness.api.getMode(), 'auto');

    harness.storage.emit('unrelated', 'light');
    assert.equal(harness.api.getMode(), 'auto');
});
