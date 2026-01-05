/**
 * Column Component
 * Handles column-specific logic
 */

const Column = {
    /**
     * Get column color class
     */
    getColorClass(columnId) {
        const colorMap = {
            'todo': 'var(--column-todo)',
            'in-progress': 'var(--column-progress)',
            'review': 'var(--column-review)',
            'done': 'var(--column-done)'
        };
        return colorMap[columnId] || 'var(--primary)';
    },

    /**
     * Get column icon
     */
    getIcon(columnId) {
        const icons = {
            'todo': `<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>`,
            'in-progress': `<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83"/>`,
            'review': `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`,
            'done': `<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>`
        };
        return icons[columnId] || icons['todo'];
    },

    /**
     * Animate task completion
     */
    animateCompletion(cardElement) {
        if (!cardElement) return;

        const reducedMotion = Store.getState()?.settings?.reducedMotion;
        if (reducedMotion) return;

        cardElement.style.animation = 'pulse 0.3s ease-out';
        cardElement.addEventListener('animationend', () => {
            cardElement.style.animation = '';
        }, { once: true });
    },

    /**
     * Get empty state message for column
     */
    getEmptyMessage(columnId) {
        const messages = {
            'todo': 'No tasks to do. Add one!',
            'in-progress': 'Nothing in progress',
            'review': 'Nothing to review',
            'done': 'Complete some tasks!'
        };
        return messages[columnId] || 'No tasks';
    }
};

// Make available globally
window.Column = Column;