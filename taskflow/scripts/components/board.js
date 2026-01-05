/**
 * Board Component
 * Renders and manages the Kanban board
 */

const Board = {
    container: null,
    searchQuery: '',
    activeTagFilters: [],

    /**
     * Initialize the board
     */
    init() {
        this.container = document.getElementById('kanban-board');
        this.setupEventListeners();
        this.render();
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Search
        const searchInput = document.getElementById('search-input');
        searchInput?.addEventListener('input', (e) => {
            this.searchQuery = e.target.value;
            this.render();
        });

        // Quick add
        document.getElementById('quick-add-btn')?.addEventListener('click', () => {
            if (window.TaskModal) TaskModal.open();
        });

        document.getElementById('empty-add-btn')?.addEventListener('click', () => {
            if (window.TaskModal) TaskModal.open();
        });

        // Subscribe to store changes
        Store.subscribe(() => {
            this.render();
            if (window.Charts) Charts.updateDashboard();
            if (window.DoorLogin) DoorLogin.updateFilterTags();
        });
    },

    /**
     * Render the board
     */
    render() {
        if (!this.container) return;

        const columns = Store.getColumns();
        let tasks = Store.getState().board.tasks;

        // Apply search filter
        if (this.searchQuery) {
            tasks = Store.searchTasks(this.searchQuery);
        }

        // Apply tag filters
        if (this.activeTagFilters.length > 0) {
            tasks = tasks.filter(task => 
                this.activeTagFilters.some(tag => task.tags?.includes(tag))
            );
        }

        // Check if empty
        const emptyState = document.getElementById('empty-state');
        if (Store.getState().board.tasks.length === 0) {
            emptyState?.classList.remove('hidden');
            this.container.classList.add('hidden');
        } else {
            emptyState?.classList.add('hidden');
            this.container.classList.remove('hidden');
        }

        // Render columns
        this.container.innerHTML = columns.map(column => {
            const columnTasks = tasks.filter(task => task.status === column.id);
            return this.renderColumn(column, columnTasks);
        }).join('');

        // Initialize drag and drop
        this.initializeDragDrop();

        // Make cards focusable
        this.container.querySelectorAll('.task-card').forEach(card => {
            card.setAttribute('tabindex', '0');
            DragDrop.makeDraggable(card, card.dataset.taskId);
        });
    },

    /**
     * Render a column
     */
    renderColumn(column, tasks) {
        return `
            <div class="column" data-column-id="${column.id}" role="list" aria-label="${column.name}">
                <div class="column-header">
                    <div class="column-title">
                        <span class="column-dot" style="background-color: ${column.color}"></span>
                        <span>${column.name}</span>
                    </div>
                    <span class="column-count">${tasks.length}</span>
                </div>
                <div class="column-content">
                    <div class="column-cards">
                        ${tasks.map(task => Card.render(task)).join('')}
                    </div>
                    <button class="add-card-btn" data-column="${column.id}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 5v14M5 12h14"/>
                        </svg>
                        Add task
                    </button>
                </div>
            </div>
        `;
    },

    /**
     * Initialize drag and drop for cards
     */
    initializeDragDrop() {
        // Add card buttons
        this.container.querySelectorAll('.add-card-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const columnId = btn.dataset.column;
                if (window.TaskModal) {
                    TaskModal.open(null, columnId);
                }
            });
        });

        // Card click handlers
        this.container.querySelectorAll('.task-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('.task-action-btn')) return;
                const taskId = card.dataset.taskId;
                if (window.TaskModal) TaskModal.open(taskId);
            });

            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.target.closest('.task-action-btn')) {
                    const taskId = card.dataset.taskId;
                    if (window.TaskModal) TaskModal.open(taskId);
                }
            });
        });

        // Action buttons
        this.container.querySelectorAll('.task-action-btn.edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = btn.closest('.task-card').dataset.taskId;
                if (window.TaskModal) TaskModal.open(taskId);
            });
        });

        this.container.querySelectorAll('.task-action-btn.delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = btn.closest('.task-card').dataset.taskId;
                const task = Store.getTaskById(taskId);
                if (task && confirm(`Delete "${task.title}"?`)) {
                    Store.deleteTask(taskId);
                    if (window.Toast) Toast.show('Task deleted', 'info');
                    if (window.Buddy) Buddy.sulk();
                }
            });
        });

        // Complete button (tick)
        this.container.querySelectorAll('.task-action-btn.complete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const card = btn.closest('.task-card');
                if (card && window.Card) {
                    Card.handleAction(card, 'complete');
                    if (window.Buddy) Buddy.smile();
                }
            });
        });
    },

    /**
     * Filter by tags
     */
    filterByTags(tags) {
        this.activeTagFilters = tags;
        this.render();
    },

    /**
     * Clear all filters
     */
    clearFilters() {
        this.searchQuery = '';
        this.activeTagFilters = [];
        const searchInput = document.getElementById('search-input');
        if (searchInput) searchInput.value = '';
        
        document.querySelectorAll('.filter-tag.active').forEach(tag => {
            tag.classList.remove('active');
        });
        
        this.render();
    }
};

// Make available globally
window.Board = Board;