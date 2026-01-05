/**
 * Accessibility Settings Manager
 * Handles high contrast, dyslexia-friendly fonts, and other a11y features
 */

const AccessibilityManager = {
    settings: {
        highContrast: false,
        dyslexiaFont: false,
        largeText: false,
        reduceMotion: false,
        screenReaderMode: false,
        keyboardOnly: false
    },

    /**
     * Initialize accessibility manager
     */
    init() {
        this.loadSettings();
        this.detectSystemPreferences();
        this.applySettings();
        this.setupAccessibilityPanel();
        this.setupKeyboardNavigation();
    },

    /**
     * Load accessibility settings from localStorage
     */
    loadSettings() {
        try {
            const saved = localStorage.getItem('taskflow_a11y_settings');
            if (saved) {
                this.settings = { ...this.settings, ...JSON.parse(saved) };
            }
        } catch (e) {
            console.error('Error loading a11y settings:', e);
        }
    },

    /**
     * Save accessibility settings
     */
    saveSettings() {
        try {
            localStorage.setItem('taskflow_a11y_settings', JSON.stringify(this.settings));
        } catch (e) {
            console.error('Error saving a11y settings:', e);
        }
    },

    /**
     * Detect system preferences
     */
    detectSystemPreferences() {
        // Detect reduced motion preference
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.settings.reduceMotion = true;
        }

        // Detect high contrast preference
        if (window.matchMedia('(prefers-contrast: more)').matches) {
            this.settings.highContrast = true;
        }

        // Listen for changes
        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
            this.settings.reduceMotion = e.matches;
            this.applySettings();
        });

        window.matchMedia('(prefers-contrast: more)').addEventListener('change', (e) => {
            this.settings.highContrast = e.matches;
            this.applySettings();
        });
    },

    /**
     * Apply all accessibility settings
     */
    applySettings() {
        const html = document.documentElement;

        // High contrast
        if (this.settings.highContrast) {
            html.setAttribute('data-contrast', 'high');
        } else {
            html.removeAttribute('data-contrast');
        }

        // Dyslexia-friendly font
        if (this.settings.dyslexiaFont) {
            html.setAttribute('data-font', 'dyslexia');
            this.loadDyslexiaFont();
        } else {
            html.removeAttribute('data-font');
        }

        // Large text
        if (this.settings.largeText) {
            html.style.fontSize = '18px';
        } else {
            html.style.fontSize = '16px';
        }

        // Reduce motion
        if (this.settings.reduceMotion) {
            html.style.setProperty('--transition-duration', '0.01ms');
        } else {
            html.style.setProperty('--transition-duration', '0.3s');
        }

        // Screen reader mode
        if (this.settings.screenReaderMode) {
            html.setAttribute('data-sr-mode', 'true');
        } else {
            html.removeAttribute('data-sr-mode');
        }

        // Keyboard only mode
        if (this.settings.keyboardOnly) {
            html.setAttribute('data-keyboard-only', 'true');
            this.hideMousePointer();
        } else {
            html.removeAttribute('data-keyboard-only');
            this.showMousePointer();
        }

        this.saveSettings();
    },

    /**
     * Load dyslexia-friendly font
     */
    loadDyslexiaFont() {
        if (document.getElementById('dyslexia-font')) return;

        const link = document.createElement('link');
        link.id = 'dyslexia-font';
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap';
        document.head.appendChild(link);
    },

    /**
     * Hide mouse pointer for keyboard-only mode
     */
    hideMousePointer() {
        document.body.style.cursor = 'none';
    },

    /**
     * Show mouse pointer
     */
    showMousePointer() {
        document.body.style.cursor = 'auto';
    },

    /**
     * Toggle a specific setting
     */
    toggleSetting(setting) {
        if (this.settings.hasOwnProperty(setting)) {
            this.settings[setting] = !this.settings[setting];
            this.applySettings();
            return this.settings[setting];
        }
    },

    /**
     * Set a specific setting value
     */
    setSetting(setting, value) {
        if (this.settings.hasOwnProperty(setting)) {
            this.settings[setting] = value;
            this.applySettings();
        }
    },

    /**
     * Setup accessibility panel in UI
     */
    setupAccessibilityPanel() {
        const panel = document.createElement('div');
        panel.id = 'accessibility-panel';
        panel.className = 'accessibility-panel';
        panel.innerHTML = `
            <div class="a11y-header">
                <h3>Accessibility Settings</h3>
                <button class="a11y-close" aria-label="Close accessibility panel">×</button>
            </div>
            <div class="a11y-content">
                <div class="a11y-setting">
                    <label>
                        <input type="checkbox" id="high-contrast-toggle" ${this.settings.highContrast ? 'checked' : ''}>
                        <span>High Contrast</span>
                    </label>
                    <p class="a11y-desc">Increase color contrast for better visibility</p>
                </div>

                <div class="a11y-setting">
                    <label>
                        <input type="checkbox" id="dyslexia-font-toggle" ${this.settings.dyslexiaFont ? 'checked' : ''}>
                        <span>Dyslexia-Friendly Font</span>
                    </label>
                    <p class="a11y-desc">Use Atkinson Hyperlegible font</p>
                </div>

                <div class="a11y-setting">
                    <label>
                        <input type="checkbox" id="large-text-toggle" ${this.settings.largeText ? 'checked' : ''}>
                        <span>Large Text</span>
                    </label>
                    <p class="a11y-desc">Increase base font size</p>
                </div>

                <div class="a11y-setting">
                    <label>
                        <input type="checkbox" id="reduce-motion-toggle" ${this.settings.reduceMotion ? 'checked' : ''}>
                        <span>Reduce Motion</span>
                    </label>
                    <p class="a11y-desc">Minimize animations and transitions</p>
                </div>

                <div class="a11y-setting">
                    <label>
                        <input type="checkbox" id="screen-reader-toggle" ${this.settings.screenReaderMode ? 'checked' : ''}>
                        <span>Screen Reader Mode</span>
                    </label>
                    <p class="a11y-desc">Optimize for screen readers</p>
                </div>

                <div class="a11y-setting">
                    <label>
                        <input type="checkbox" id="keyboard-only-toggle" ${this.settings.keyboardOnly ? 'checked' : ''}>
                        <span>Keyboard Only</span>
                    </label>
                    <p class="a11y-desc">Navigate using keyboard only</p>
                </div>
            </div>
        `;

        document.body.appendChild(panel);

        // Setup event listeners
        document.getElementById('high-contrast-toggle')?.addEventListener('change', () => {
            this.toggleSetting('highContrast');
        });

        document.getElementById('dyslexia-font-toggle')?.addEventListener('change', () => {
            this.toggleSetting('dyslexiaFont');
        });

        document.getElementById('large-text-toggle')?.addEventListener('change', () => {
            this.toggleSetting('largeText');
        });

        document.getElementById('reduce-motion-toggle')?.addEventListener('change', () => {
            this.toggleSetting('reduceMotion');
        });

        document.getElementById('screen-reader-toggle')?.addEventListener('change', () => {
            this.toggleSetting('screenReaderMode');
        });

        document.getElementById('keyboard-only-toggle')?.addEventListener('change', () => {
            this.toggleSetting('keyboardOnly');
        });

        document.querySelector('.a11y-close')?.addEventListener('click', () => {
            this.closePanel();
        });
    },

    /**
     * Open accessibility panel
     */
    openPanel() {
        const panel = document.getElementById('accessibility-panel');
        if (panel) {
            panel.classList.add('open');
        }
    },

    /**
     * Close accessibility panel
     */
    closePanel() {
        const panel = document.getElementById('accessibility-panel');
        if (panel) {
            panel.classList.remove('open');
        }
    },

    /**
     * Setup keyboard navigation
     */
    setupKeyboardNavigation() {
        // Alt+A to open accessibility panel
        document.addEventListener('keydown', (e) => {
            if (e.altKey && e.key === 'a') {
                e.preventDefault();
                this.openPanel();
            }
        });

        // Tab key management for keyboard-only mode
        if (this.settings.keyboardOnly) {
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Tab') {
                    document.body.style.cursor = 'none';
                }
            });

            document.addEventListener('mousemove', () => {
                if (this.settings.keyboardOnly) {
                    document.body.style.cursor = 'none';
                }
            });
        }
    },

    /**
     * Announce message to screen readers
     */
    announce(message) {
        const announcer = document.getElementById('aria-announcer');
        if (announcer) {
            announcer.textContent = message;
        }
    }
};

// Make available globally
window.AccessibilityManager = AccessibilityManager;
