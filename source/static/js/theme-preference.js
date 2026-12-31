// Theme preference controller.
// Follows the operating system's color scheme by default ("auto"), and lets
// the theme toggle cycle through auto, light, and dark on click.
(function () {
    'use strict';

    const STORAGE_KEY = 'theme';
    const MODES = ['auto', 'light', 'dark'];
    const DEFAULT_MODE = 'auto';
    const THEME_COLORS = { dark: '#0a0f1a', light: '#f1f5f9' };
    const MODE_LABELS = { auto: '自动（跟随系统）', light: '亮色', dark: '暗色' };
    const MODE_MESSAGES = { auto: '主题：自动（跟随系统）', light: '主题：亮色', dark: '主题：暗色' };

    const root = document.documentElement;
    const media = typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;
    let mode = readMode();

    function normalizeMode(value) {
        return MODES.includes(value) ? value : DEFAULT_MODE;
    }

    function readMode() {
        try {
            return normalizeMode(window.localStorage.getItem(STORAGE_KEY));
        } catch {
            return DEFAULT_MODE;
        }
    }

    function persistMode(value) {
        try {
            if (value === DEFAULT_MODE) window.localStorage.removeItem(STORAGE_KEY);
            else window.localStorage.setItem(STORAGE_KEY, value);
        } catch {
            // Storage can be unavailable in private or restricted contexts.
        }
    }

    function systemTheme() {
        // matchMedia is universally available in supported browsers; fall back
        // to the app's dark-first default when it is missing.
        if (!media) return 'dark';
        return media.matches ? 'dark' : 'light';
    }

    function resolveTheme(value) {
        const current = normalizeMode(value);
        return current === 'auto' ? systemTheme() : current;
    }

    function controlLabel() {
        return `主题：${MODE_LABELS[mode]}，点击切换`;
    }

    function syncControls() {
        document.querySelectorAll('[data-theme-toggle]').forEach(control => {
            control.setAttribute('aria-label', controlLabel());
            control.setAttribute('title', controlLabel());
        });
        MODES.forEach(item => {
            document.querySelectorAll(`.theme-icon-${item}`).forEach(icon => {
                icon.classList.toggle('hidden', item !== mode);
            });
            document.querySelectorAll(`.theme-label-${item}`).forEach(label => {
                label.classList.toggle('hidden', item !== mode);
            });
        });
    }

    function apply() {
        const theme = resolveTheme(mode);
        root.setAttribute('data-theme-mode', mode);
        if (theme === 'light') root.setAttribute('data-theme', 'light');
        else root.removeAttribute('data-theme');
        document.getElementById('theme-color-meta')?.setAttribute('content', THEME_COLORS[theme]);
        syncControls();
        return theme;
    }

    function setMode(nextMode, { persist = true, announce = false } = {}) {
        const normalized = normalizeMode(nextMode);
        const changed = normalized !== mode;
        mode = normalized;
        if (persist) persistMode(mode);
        apply();
        if (announce && typeof window.showToast === 'function') {
            window.showToast(MODE_MESSAGES[mode]);
        }
        if (changed) {
            document.dispatchEvent(new CustomEvent('baby-tracker:theme-mode-changed', {
                detail: { mode, theme: resolveTheme(mode) },
            }));
        }
        return mode;
    }

    function cycle() {
        const index = MODES.indexOf(mode);
        return setMode(MODES[(index + 1) % MODES.length], { announce: true });
    }

    function handleSystemChange() {
        if (mode !== 'auto') return;
        apply();
    }

    function handleStorage(event) {
        if (event.key !== STORAGE_KEY && event.key !== null) return;
        mode = readMode();
        apply();
    }

    apply();

    if (media) {
        if (typeof media.addEventListener === 'function') media.addEventListener('change', handleSystemChange);
        else if (typeof media.addListener === 'function') media.addListener(handleSystemChange);
    }
    window.addEventListener('storage', handleStorage);
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', syncControls, { once: true });
    } else {
        syncControls();
    }

    window.ThemePreference = {
        STORAGE_KEY,
        MODES,
        getMode: () => mode,
        getTheme: () => resolveTheme(mode),
        setMode,
        cycle,
        sync: syncControls,
    };
})();
