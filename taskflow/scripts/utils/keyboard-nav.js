/**
 * Keyboard Navigation Utilities
 * Handles keyboard shortcuts and navigation
 */

const KeyboardNav = {
    shortcuts: new Map(),
    isModalOpen: false,
    goPrefix: false,
    goTimeout: null,

    /**
     * Initialize keyboard navigation
     */
    init() {
        this.registerDefaultShortcuts();
        this.setupEventListeners();
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
        document.addEventListener('focusin', this.handleFocusIn.bind(this));
    },

    /**
     * Register default shortcuts
     */
    registerDefaultShortcuts() {
        // Task management
        this.register('n', () => this.openNewTask(), 'Create new task');
        this.register('e', () => this.editSelectedTask(), 'Edit selected task');
        this.register('Delete', () => this.deleteSelectedTask(), 'Delete selected task');
        this.register('Backspace', () => this.deleteSelectedTask(), 'Delete selected task');

        // Navigation
        this.register('/', () => this.focusSearch(), 'Focus search');
        this.register('f', () => this.focusSearch(), 'Focus search');
        this.register('Escape', () => this.handleEscape(), 'Close modal/panel');

        // Views (with G prefix)
        this.register('g+b', () => this.switchView('kanban'), 'Go to Board view');
        this.register('g+l', () => this.switchView('list'), 'Go to List view');
        this.register('g+c', () => this.switchView('calendar'), 'Go to Calendar view');

        // Theme & Settings
        this.register('t', () => this.toggleTheme(), 'Toggle theme');
        this.register('d', () => this.toggleDesignEditor(), 'Open design editor');
        this.register('?', () => this.toggleShortcuts(), 'Show shortcuts');

        // Card navigation
        this.register('ArrowUp', () => this.navigateCards(-1), 'Move to previous card');
        this.register('ArrowDown', () => this.navigateCards(1), 'Move to next card');
        this.register('ArrowLeft', () => this.navigateColumns(-1), 'Move to previous column');
        this.register('ArrowRight', () => this.navigateColumns(1), 'Move to next column');

        // Card reordering (with modifier)
        this.register('Shift+ArrowUp', () => this.reorderCard(-1), 'Move card up');
        this.register('Shift+ArrowDown', () => this.reorderCard(1), 'Move card down');
        this.register('Shift+ArrowLeft', () => this.moveCardToColumn(-1), 'Move card to previous column');
        this.register('Shift+ArrowRight', () => this.moveCardToColumn(1), 'Move card to next column');
    },

    /**
     * Register a keyboard shortcut
     */
    register(key, callback, description = '') {
        this.shortcuts.set(key.toLowerCase(), { callback, description });
    },

    /**
     * Handle keydown events
     */
    handleKeyDown(e) {
        // Don't handle if typing in input
        if (this.isTyping(e.target)) {
            if (e.key === 'Escape') {
                e.target.blur();
            }
            return;
        }

        // Handle 'G' prefix for go commands
        if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey && !e.altKey) {
            this.goPrefix = true;
            clearTimeout(this.goTimeout);
            this.goTimeout = setTimeout(() => {
                this.goPrefix = false;
            }, 1000);
            return;
        }

        // Build shortcut key
        let shortcutKey = '';
        
        if (this.goPrefix) {
            shortcutKey = `g+${e.key.toLowerCase()}`;
            this.goPrefix = false;
        } else {
            if (e.ctrlKey || e.metaKey) shortcutKey += 'ctrl+';
            if (e.altKey) shortcutKey += 'alt+';
            if (e.shiftKey) shortcutKey += 'shift+';
            shortcutKey += e.key.toLowerCase();
        }

        // Also check without modifiers for simple keys
        const simpleKey = e.key.toLowerCase();

        // Look up shortcut
        const shortcut = this.shortcuts.get(shortcutKey) || 
                         (shortcutKey === simpleKey ? null : this.shortcuts.get(simpleKey));

        if (shortcut) {
            e.preventDefault();
            shortcut.callback();
        }
    },

    /**
     * Handle focus events for tracking selected card
     */
    handleFocusIn(e) {
        const card = e.target.closest('.task-card');
        if (card) {
            this.selectedCard = card;
            this.selectedTaskId = card.dataset.taskId;
        }
    },

    /**
     * Check if user is typing in an input
     */
    isTyping(target) {
        const tagName = target.tagName.toLowerCase();
        return (
            tagName === 'input' ||
            tagName === 'textarea' ||
            tagName === 'select' ||
            target.isContentEditable
        );
    },

    /**
     * Open new task modal
     */
    openNewTask() {
        if (window.TaskModal) {
            TaskModal.open();
        }
    },

    /**
     * Edit selected task
     */
    editSelectedTask() {
        if (this.selectedTaskId && window.TaskModal) {
            TaskModal.open(this.selectedTaskId);
        }
    },

    /**
     * Delete selected task
     */
    deleteSelectedTask() {
        if (this.selectedTaskId) {
            const task = Store.getTaskById(this.selectedTaskId);
            if (task && confirm(`Delete task "${task.title}"?`)) {
                Store.deleteTask(this.selectedTaskId);
                if (window.Board) Board.render();
                if (window.Toast) Toast.show('Task deleted', 'info');
            }
        }
    },

    /**
     * Focus search input
     */
    focusSearch() {
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.focus();
            searchInput.select();
        }
    },

    /**
     * Handle Escape key
     */
    handleEscape() {
        // Close modals/panels in order of priority
        const shortcuts = document.getElementById('shortcuts-drawer');
        const tokenEditor = document.getElementById('token-editor');
        const taskModal = document.getElementById('task-modal');
        const onboarding = document.getElementById('onboarding-modal');
        const buddyContent = document.getElementById('buddy-content');

        if (shortcuts && !shortcuts.hidden) {
            ShortcutsDrawer.close();
        } else if (taskModal && !taskModal.hidden) {
            TaskModal.close();
        } else if (tokenEditor && !tokenEditor.hidden) {
            TokenEditor.close();
        } else if (onboarding && !onboarding.hidden) {
            Onboarding.close();
        } else if (buddyContent && !buddyContent.hidden) {
            Buddy.close();
        }
    },

    /**
     * Switch view
     */
    switchView(view) {
        Store.setView(view);
        if (window.ViewToggle) {
            ViewToggle.setView(view);
        }
    },

    /**
     * Toggle theme
     */
    toggleTheme() {
        const newTheme = Store.toggleTheme();
        if (window.Toast) {
            Toast.show(`Switched to ${newTheme} mode`, 'info');
        }
    },

    /**
     * Toggle design editor
     */
    toggleDesignEditor() {
        if (window.TokenEditor) {
            TokenEditor.toggle();
        }
    },

    /**
     * Toggle shortcuts drawer
     */
    toggleShortcuts() {
        if (window.ShortcutsDrawer) {
            ShortcutsDrawer.toggle();
        }
    },

    /**
     * Navigate between cards
     */
    navigateCards(direction) {
        const cards = [...document.querySelectorAll('.task-card')];
        if (cards.length === 0) return;

        const currentIndex = this.selectedCard ? cards.indexOf(this.selectedCard) : -1;
        let newIndex = currentIndex + direction;

        if (newIndex < 0) newIndex = cards.length - 1;
        if (newIndex >= cards.length) newIndex = 0;

        cards[newIndex].focus();
    },

    /**
     * Navigate between columns
     */
    navigateColumns(direction) {
        if (!this.selectedCard) return;

        const columns = [...document.querySelectorAll('.column')];
        const currentColumn = this.selectedCard.closest('.column');
        const currentColumnIndex = columns.indexOf(currentColumn);
        
        let newColumnIndex = currentColumnIndex + direction;
        if (newColumnIndex < 0) newColumnIndex = columns.length - 1;
        if (newColumnIndex >= columns.length) newColumnIndex = 0;

        const newColumn = columns[newColumnIndex];
        const firstCard = newColumn.querySelector('.task-card');
        
        if (firstCard) {
            firstCard.focus();
        }
    },

    /**
     * Reorder card within column
     */
    reorderCard(direction) {
        if (!this.selectedTaskId) return;

        const success = Store.reorderTask(this.selectedTaskId, direction);
        if (success && window.Board) {
            Board.render();
            // Re-focus the card
            requestAnimationFrame(() => {
                const card = document.querySelector(`[data-task-id="${this.selectedTaskId}"]`);
                if (card) card.focus();
            });
        }
    },

    /**
     * Move card to adjacent column
     */
    moveCardToColumn(direction) {
        if (!this.selectedTaskId) return;

        const task = Store.getTaskById(this.selectedTaskId);
        if (!task) return;

        const columns = Store.getColumns();
        const currentColumnIndex = columns.findIndex(c => c.id === task.status);
        let newColumnIndex = currentColumnIndex + direction;

        if (newColumnIndex < 0 || newColumnIndex >= columns.length) return;

        const newColumn = columns[newColumnIndex];
        Store.moveTask(this.selectedTaskId, newColumn.id);

        if (window.Board) {
            Board.render();
            requestAnimationFrame(() => {
                const card = document.querySelector(`[data-task-id="${this.selectedTaskId}"]`);
                if (card) card.focus();
            });
        }

        if (window.Toast) {
            Toast.show(`Moved to ${newColumn.name}`, 'info');
        }
    },

    /**
     * Get all shortcuts for display
     */
    getAllShortcuts() {
        const shortcuts = [];
        this.shortcuts.forEach((value, key) => {
            shortcuts.push({
                key: key,
                description: value.description
            });
        });
        return shortcuts;
    }
};

// Make available globally
window.KeyboardNav = KeyboardNav;