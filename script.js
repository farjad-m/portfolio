(() => {
    /* --------------------------
       Theme
       (initial data-theme is set by the inline head script,
       before first paint, so there is no flash)
    --------------------------- */
    const root = document.documentElement;
    const toggle = document.getElementById('theme-toggle');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
    const THEME_BG = { light: '#f4f7f6', dark: '#0f1413' };

    const readSaved = () => {
        try { return localStorage.getItem('theme'); } catch (e) { return null; }
    };

    const syncToggleUI = () => {
        const dark = root.getAttribute('data-theme') === 'dark';
        if (toggle) {
            toggle.setAttribute('aria-pressed', String(dark));
            toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
        }
        let meta = document.querySelector('meta[name="theme-color"]:not([media])');
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'theme-color';
            document.head.appendChild(meta);
        }
        meta.content = THEME_BG[dark ? 'dark' : 'light'];
    };

    const setTheme = (theme, persist) => {
        root.setAttribute('data-theme', theme);
        if (persist) {
            try { localStorage.setItem('theme', theme); } catch (e) { }
        }
        syncToggleUI();
    };

    if (toggle) {
        toggle.addEventListener('click', () => {
            setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
        });
    }

    // Follow the OS if the visitor never expressed a preference here
    systemDark.addEventListener('change', (e) => {
        if (!readSaved()) setTheme(e.matches ? 'dark' : 'light', false);
    });

    syncToggleUI();

    /* --------------------------
       Email copy
    --------------------------- */
    const copyBtn = document.querySelector('.copy-btn');

    if (copyBtn) {
        if (!(navigator.clipboard && navigator.clipboard.writeText)) {
            copyBtn.hidden = true;
        } else {
            const label = copyBtn.querySelector('.copy-btn-label');
            let revertTimer;

            copyBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(copyBtn.dataset.email).then(() => {
                    copyBtn.classList.add('is-copied');
                    label.textContent = 'Copied';
                    clearTimeout(revertTimer);
                    revertTimer = setTimeout(() => {
                        copyBtn.classList.remove('is-copied');
                        label.textContent = 'Copy';
                    }, 2000);
                }).catch(() => {
                    // Clipboard unavailable: the mailto link next to the
                    // button remains the fallback.
                });
            });
        }
    }
})();
