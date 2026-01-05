/**
 * Drag and Drop Utilities
 * Handles mouse and keyboard-based drag and drop for tasks
 */

const DragDrop = {
    draggedElement: null,
    draggedTaskId: null,
    sourceColumn: null,
    placeholder: null,
    isDragging: false,

    /**
     * Initialize drag and drop
     */
    init() {
        this.setupEventListeners();
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        document.addEventListener('dragstart', this.handleDragStart.bind(this));
        document.addEventListener('dragend', this.handleDragEnd.bind(this));
        document.addEventListener('dragover', this.handleDragOver.bind(this));
        document.addEventListener('dragenter', this.handleDragEnter.bind(this));
        document.addEventListener('dragleave', this.handleDragLeave.bind(this));
        document.addEventListener('drop', this.handleDrop.bind(this));
    },

    /**
     * Handle drag start
     */
    handleDragStart(e) {
        const card = e.target.closest('.task-card');
        if (!card) return;

        this.isDragging = true;
        this.draggedElement = card;
        this.draggedTaskId = card.dataset.taskId;
        this.sourceColumn = card.closest('.column')?.dataset.columnId;

        // Set drag data
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', this.draggedTaskId);

        // Add visual feedback
        requestAnimationFrame(() => {
            card.classList.add('dragging');
            card.setAttribute('aria-grabbed', 'true');
        });

        // Create placeholder
        this.createPlaceholder(card);

        // Announce to screen readers
        this.announce(`Grabbed task: ${card.querySelector('.task-title')?.textContent}`);
    },

    /**
     * Handle drag end
     */
    handleDragEnd(e) {
        if (!this.isDragging) return;

        this.isDragging = false;

        if (this.draggedElement) {
            this.draggedElement.classList.remove('dragging');
            this.draggedElement.setAttribute('aria-grabbed', 'false');
        }

        this.removePlaceholder();
        this.removeAllDragOverStyles();

        this.draggedElement = null;
        this.draggedTaskId = null;
        this.sourceColumn = null;
    },

    /**
     * Handle drag over
     */
    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';

        const column = e.target.closest('.column');
        const cardContainer = e.target.closest('.column-cards');
        
        if (!cardContainer) return;

        const cards = [...cardContainer.querySelectorAll('.task-card:not(.dragging):not(.drag-placeholder)')];
        const mouseY = e.clientY;

        let insertBefore = null;

        for (const card of cards) {
            const rect = card.getBoundingClientRect();
            const midpoint = rect.top + rect.height / 2;

            if (mouseY < midpoint) {
                insertBefore = card;
                break;
            }
        }

        // Move placeholder
        if (this.placeholder) {
            if (insertBefore) {
                cardContainer.insertBefore(this.placeholder, insertBefore);
            } else {
                cardContainer.appendChild(this.placeholder);
            }
        }
    },

    /**
     * Handle drag enter
     */
    handleDragEnter(e) {
        e.preventDefault();
        const column = e.target.closest('.column');
        
        if (column) {
            column.classList.add('drag-over');
        }
    },

    /**
     * Handle drag leave
     */
    handleDragLeave(e) {
        const column = e.target.closest('.column');
        const relatedColumn = e.relatedTarget?.closest('.column');

        if (column && column !== relatedColumn) {
            column.classList.remove('drag-over');
        }
    },

    /**
     * Handle drop
     */
    handleDrop(e) {
        e.preventDefault();

        const column = e.target.closest('.column');
        if (!column) return;

        const targetColumnId = column.dataset.columnId;
        const cardContainer = column.querySelector('.column-cards');

        if (!this.draggedTaskId || !cardContainer) return;

        // Calculate new index
        const cards = [...cardContainer.querySelectorAll('.task-card:not(.dragging):not(.drag-placeholder)')];
        const placeholderIndex = this.placeholder 
            ? [...cardContainer.children].indexOf(this.placeholder)
            : cards.length;

        // Remove drag-over styles
        column.classList.remove('drag-over');

        // Move task in store
        Store.moveTask(this.draggedTaskId, targetColumnId, placeholderIndex);

        // Announce to screen readers
        const columnName = Store.getColumnById(targetColumnId)?.name || targetColumnId;
        this.announce(`Dropped task in ${columnName}`);

        // Trigger re-render
        if (window.Board) {
            Board.render();
        }

        // Check for milestones
        const milestone = Store.checkMilestone();
        if (milestone && targetColumnId === 'done') {
            this.celebrateMilestone(milestone);
        }
    },

    /**
     * Create placeholder element
     */
    createPlaceholder(card) {
        this.placeholder = document.createElement('div');
        this.placeholder.className = 'task-card drag-placeholder';
        this.placeholder.style.height = `${card.offsetHeight}px`;
        this.placeholder.setAttribute('aria-hidden', 'true');
    },

    /**
     * Remove placeholder
     */
    removePlaceholder() {
        if (this.placeholder && this.placeholder.parentNode) {
            this.placeholder.parentNode.removeChild(this.placeholder);
        }
        this.placeholder = null;
    },

    /**
     * Remove all drag-over styles
     */
    removeAllDragOverStyles() {
        document.querySelectorAll('.column.drag-over').forEach(col => {
            col.classList.remove('drag-over');
        });
    },

    /**
     * Announce to screen readers
     */
    announce(message) {
        const announcer = document.getElementById('aria-announcer') || this.createAnnouncer();
        announcer.textContent = message;
    },

    /**
     * Create ARIA announcer
     */
    createAnnouncer() {
        const announcer = document.createElement('div');
        announcer.id = 'aria-announcer';
        announcer.setAttribute('aria-live', 'polite');
        announcer.setAttribute('aria-atomic', 'true');
        announcer.className = 'visually-hidden';
        document.body.appendChild(announcer);
        return announcer;
    },

    /**
     * Celebrate milestone
     */
    celebrateMilestone(milestone) {
        if (window.Toast) {
            Toast.show(`🎉 Milestone reached! ${milestone} tasks completed!`, 'success');
        }
        if (window.Confetti) {
            Confetti.trigger();
        }
    },

    /**
     * Make element draggable
     */
    makeDraggable(element, taskId) {
        element.setAttribute('draggable', 'true');
        element.setAttribute('aria-grabbed', 'false');
        element.setAttribute('role', 'listitem');
        element.dataset.taskId = taskId;

        // Touch support
        this.addTouchSupport(element);
    },

    /**
     * Add touch support for mobile
     */
    addTouchSupport(element) {
        let touchStartY = 0;
        let touchStartX = 0;
        let isDragging = false;

        element.addEventListener('touchstart', (e) => {
            touchStartY = e.touches[0].clientY;
            touchStartX = e.touches[0].clientX;
        }, { passive: true });

        element.addEventListener('touchmove', (e) => {
            const touchY = e.touches[0].clientY;
            const touchX = e.touches[0].clientX;
            const deltaY = Math.abs(touchY - touchStartY);
            const deltaX = Math.abs(touchX - touchStartX);

            if (deltaY > 10 || deltaX > 10) {
                isDragging = true;
            }
        }, { passive: true });

        element.addEventListener('touchend', (e) => {
            if (!isDragging) {
                // It was a tap, not a drag
                const taskId = element.dataset.taskId;
                if (taskId && window.TaskModal) {
                    TaskModal.open(taskId);
                }
            }
            isDragging = false;
        });
    }
};

// Make available globally
window.DragDrop = DragDrop;