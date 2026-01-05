/**
 * Shortcuts Drawer Component
 * Displays keyboard shortcuts
 */

const ShortcutsDrawer = {
    drawer: null,
    isOpen: false,

    /**
     * Initialize shortcuts drawer
     */
    init() {
        this.drawer = document.getElementById('shortcuts-drawer');
        this.setupEventListeners();
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Toggle button
        document.getElementById('shortcuts-toggle')?.addEventListener('click', () => {
            this.toggle();
        });

        // Close button
        this.drawer?.querySelector('.shortcuts-close')?.addEventListener('click', () => {
            this.close();
        });

        // Backdrop click
        this.drawer?.querySelector('.shortcuts-backdrop')?.addEventListener('click', () => {
            this.close();
        });

        // Escape key
        this.drawer?.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.close();
            }
        });
    },

    /**
     * Toggle drawer
     */
    toggle() {
        if (this.isOpen) {
            this.close();
        } else {
            this.open();
        }
    },

    /**
     * Open drawer
     */
    open() {
        if (!this.drawer) return;
        
        this.drawer.hidden = false;
        this.isOpen = true;
        
        // Focus for accessibility
        requestAnimationFrame(() => {
            this.drawer.querySelector('.shortcuts-close')?.focus();
        });

        // Trap focus
        this.trapFocus();
    },

    /**
     * Close drawer
     */
    close() {
        if (!this.drawer) return;
        
        this.drawer.hidden = true;
        this.isOpen = false;
    },

    /**
     * Trap focus within drawer
     */
    trapFocus() {
        const focusableElements = this.drawer?.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (!focusableElements || focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        this.drawer?.addEventListener('keydown', (e) => {
            if (e.key !== 'Tab') return;

            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                }
            } else {
                if (document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        });
    }
};

// Make available globally
window.ShortcutsDrawer = ShortcutsDrawer;