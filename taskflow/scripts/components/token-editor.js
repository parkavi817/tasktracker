/**
 * Token Editor Component
 * Design system playground for customizing tokens
 */

const TokenEditor = {
    panel: null,
    isOpen: false,
    customTokens: {},

    /**
     * Initialize token editor
     */
    init() {
        this.panel = document.getElementById('token-editor');
        this.loadSavedTokens();
        this.setupEventListeners();
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Toggle button
        document.getElementById('token-editor-toggle')?.addEventListener('click', () => {
            this.toggle();
        });

        // Close button
        this.panel?.querySelector('.token-editor-close')?.addEventListener('click', () => {
            this.close();
        });

        // Color inputs
        this.panel?.querySelectorAll('.token-color').forEach(input => {
            input.addEventListener('input', (e) => {
                this.updateToken(e.target.dataset.token, e.target.value);
            });
        });

        // Range inputs
        this.panel?.querySelectorAll('.token-range').forEach(input => {
            input.addEventListener('input', (e) => {
                const token = e.target.dataset.token;
                const value = e.target.value + 'px';
                this.updateToken(token, value);
                
                // Update display value
                const valueDisplay = e.target.nextElementSibling;
                if (valueDisplay) {
                    valueDisplay.textContent = value;
                }
            });
        });

        // Select inputs
        this.panel?.querySelectorAll('.token-select').forEach(select => {
            select.addEventListener('change', (e) => {
                this.updateToken(e.target.dataset.token, e.target.value);
            });
        });

        // Preset buttons
        this.panel?.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.applyPreset(btn.dataset.preset);
            });
        });

        // Reset button
        document.getElementById('reset-tokens')?.addEventListener('click', () => {
            this.resetTokens();
        });

        // Save button
        document.getElementById('save-tokens')?.addEventListener('click', () => {
            this.saveTokens();
        });

        // Click outside to close
        document.addEventListener('click', (e) => {
            if (this.isOpen && 
                !this.panel?.contains(e.target) && 
                !e.target.closest('#token-editor-toggle')) {
                this.close();
            }
        });
    },

    /**
     * Toggle panel
     */
    toggle() {
        if (this.isOpen) {
            this.close();
        } else {
            this.open();
        }
    },

    /**
     * Open panel
     */
    open() {
        if (!this.panel) return;
        
        this.panel.hidden = false;
        this.isOpen = true;
        
        // Focus first input
        requestAnimationFrame(() => {
            this.panel.querySelector('input, select')?.focus();
        });
    },

    /**
     * Close panel
     */
    close() {
        if (!this.panel) return;
        
        this.panel.hidden = true;
        this.isOpen = false;
    },

    /**
     * Update a single token
     */
    updateToken(token, value) {
        document.documentElement.style.setProperty(token, value);
        this.customTokens[token] = value;
    },

    /**
     * Apply a preset theme
     */
    applyPreset(presetName) {
        const presets = {
            default: {
                '--primary': '#6366f1',
                '--accent': '#ec4899',
                '--bg': '#f8fafc',
                '--surface': '#ffffff',
                '--text': '#1e293b',
                '--radius-card': '12px',
                '--radius-btn': '8px'
            },
            vibrant: {
                '--primary': '#8b5cf6',
                '--accent': '#f43f5e',
                '--bg': '#faf5ff',
                '--surface': '#ffffff',
                '--text': '#4c1d95',
                '--radius-card': '16px',
                '--radius-btn': '12px'
            },
            minimal: {
                '--primary': '#171717',
                '--accent': '#525252',
                '--bg': '#fafafa',
                '--surface': '#ffffff',
                '--text': '#171717',
                '--radius-card': '4px',
                '--radius-btn': '4px'
            },
            warm: {
                '--primary': '#ea580c',
                '--accent': '#dc2626',
                '--bg': '#fffbeb',
                '--surface': '#ffffff',
                '--text': '#78350f',
                '--radius-card': '20px',
                '--radius-btn': '20px'
            }
        };

        const preset = presets[presetName];
        if (!preset) return;

        Object.entries(preset).forEach(([token, value]) => {
            this.updateToken(token, value);
            
            // Update input values
            const input = this.panel?.querySelector(`[data-token="${token}"]`);
            if (input) {
                if (input.type === 'color') {
                    input.value = value;
                } else if (input.type === 'range') {
                    input.value = parseInt(value);
                    const valueDisplay = input.nextElementSibling;
                    if (valueDisplay) valueDisplay.textContent = value;
                }
            }
        });

        if (window.Toast) {
            Toast.show(`Applied ${presetName} preset`, 'success');
        }
    },

    /**
     * Reset tokens to default
     */
    resetTokens() {
        // Remove custom properties
        Object.keys(this.customTokens).forEach(token => {
            document.documentElement.style.removeProperty(token);
        });
        
        this.customTokens = {};
        Persistence.remove('taskflow-tokens-v1');

        // Reset input values
        this.applyPreset('default');

        if (window.Toast) {
            Toast.show('Tokens reset to default', 'info');
        }
    },

    /**
     * Save tokens to localStorage
     */
    saveTokens() {
        Persistence.saveTokens(this.customTokens);
        
        if (window.Toast) {
            Toast.show('Design tokens saved!', 'success');
        }
    },

    /**
     * Load saved tokens
     */
    loadSavedTokens() {
        const savedTokens = Persistence.loadTokens();
        
        if (savedTokens) {
            this.customTokens = savedTokens;
            Object.entries(savedTokens).forEach(([token, value]) => {
                document.documentElement.style.setProperty(token, value);
                
                // Update input values
                const input = this.panel?.querySelector(`[data-token="${token}"]`);
                if (input) {
                    if (input.type === 'color') {
                        input.value = value;
                    } else if (input.type === 'range') {
                        input.value = parseInt(value);
                        const valueDisplay = input.nextElementSibling;
                        if (valueDisplay) valueDisplay.textContent = value;
                    }
                }
            });
        }
    }
};

// Make available globally
window.TokenEditor = TokenEditor;