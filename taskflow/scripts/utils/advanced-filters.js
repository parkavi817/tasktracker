/**
 * Advanced Filtering System
 * Provides smart collections, saved filters, and advanced search
 */

const AdvancedFilters = {
    // Predefined smart collections
    smartCollections: {
        'my-day': {
            name: 'My Day',
            icon: '📅',
            description: 'Tasks due today',
            filter: (tasks) => {
                const today = new Date().toISOString().split('T')[0];
                return tasks.filter(t => t.due === today && !t.completed);
            }
        },
        'overdue': {
            name: 'Overdue',
            icon: '⚠️',
            description: 'Tasks past their due date',
            filter: (tasks) => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return tasks.filter(t => {
                    if (!t.due || t.completed) return false;
                    const dueDate = new Date(t.due);
                    dueDate.setHours(0, 0, 0, 0);
                    return dueDate < today;
                });
            }
        },
        'this-week': {
            name: 'This Week',
            icon: '📆',
            description: 'Tasks due this week',
            filter: (tasks) => {
                const today = new Date();
                const weekEnd = new Date(today);
                weekEnd.setDate(weekEnd.getDate() + 7);
                
                return tasks.filter(t => {
                    if (!t.due || t.completed) return false;
                    const dueDate = new Date(t.due);
                    return dueDate >= today && dueDate <= weekEnd;
                });
            }
        },
        'high-priority': {
            name: 'High Priority',
            icon: '🔴',
            description: 'High priority tasks',
            filter: (tasks) => tasks.filter(t => t.priority === 'high' && !t.completed)
        },
        'completed': {
            name: 'Completed',
            icon: '✅',
            description: 'All completed tasks',
            filter: (tasks) => tasks.filter(t => t.completed)
        },
        'no-due-date': {
            name: 'No Due Date',
            icon: '📌',
            description: 'Tasks without a due date',
            filter: (tasks) => tasks.filter(t => !t.due && !t.completed)
        }
    },

    // User-saved filters
    savedFilters: [],

    /**
     * Initialize advanced filters
     */
    init() {
        this.loadSavedFilters();
        this.setupFilterUI();
    },

    /**
     * Load saved filters from localStorage
     */
    loadSavedFilters() {
        try {
            const saved = localStorage.getItem('taskflow_saved_filters');
            this.savedFilters = saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error('Error loading saved filters:', e);
            this.savedFilters = [];
        }
    },

    /**
     * Save filters to localStorage
     */
    saveSavedFilters() {
        try {
            localStorage.setItem('taskflow_saved_filters', JSON.stringify(this.savedFilters));
        } catch (e) {
            console.error('Error saving filters:', e);
        }
    },

    /**
     * Create a new saved filter
     */
    createFilter(name, criteria) {
        const filter = {
            id: `filter-${Date.now()}`,
            name,
            criteria,
            createdAt: new Date().toISOString()
        };
        this.savedFilters.push(filter);
        this.saveSavedFilters();
        return filter;
    },

    /**
     * Delete a saved filter
     */
    deleteFilter(filterId) {
        this.savedFilters = this.savedFilters.filter(f => f.id !== filterId);
        this.saveSavedFilters();
    },

    /**
     * Apply filter criteria to tasks
     */
    applyFilter(tasks, criteria) {
        return tasks.filter(task => {
            // Status filter
            if (criteria.status && task.status !== criteria.status) return false;

            // Priority filter
            if (criteria.priority && task.priority !== criteria.priority) return false;

            // Completion filter
            if (criteria.completed !== undefined && task.completed !== criteria.completed) return false;

            // Date range filter
            if (criteria.dateFrom || criteria.dateTo) {
                if (!task.due) return false;
                const taskDate = new Date(task.due);
                if (criteria.dateFrom && taskDate < new Date(criteria.dateFrom)) return false;
                if (criteria.dateTo && taskDate > new Date(criteria.dateTo)) return false;
            }

            // Tag filter
            if (criteria.tags && criteria.tags.length > 0) {
                if (!task.tags || !criteria.tags.some(tag => task.tags.includes(tag))) return false;
            }

            // Search text filter
            if (criteria.search) {
                const searchLower = criteria.search.toLowerCase();
                const titleMatch = task.title.toLowerCase().includes(searchLower);
                const descMatch = task.description && task.description.toLowerCase().includes(searchLower);
                if (!titleMatch && !descMatch) return false;
            }

            return true;
        });
    },

    /**
     * Get smart collection by ID
     */
    getSmartCollection(collectionId) {
        return this.smartCollections[collectionId];
    },

    /**
     * Apply smart collection filter
     */
    applySmartCollection(tasks, collectionId) {
        const collection = this.getSmartCollection(collectionId);
        if (!collection) return tasks;
        return collection.filter(tasks);
    },

    /**
     * Advanced search with multiple criteria
     */
    advancedSearch(tasks, query) {
        const criteria = this.parseSearchQuery(query);
        return this.applyFilter(tasks, criteria);
    },

    /**
     * Parse natural language search query
     * Examples: "priority:high status:todo", "tag:work", "due:today"
     */
    parseSearchQuery(query) {
        const criteria = {};
        const parts = query.split(' ');

        parts.forEach(part => {
            if (part.includes(':')) {
                const [key, value] = part.split(':');
                switch (key.toLowerCase()) {
                    case 'priority':
                        criteria.priority = value.toLowerCase();
                        break;
                    case 'status':
                        criteria.status = value.toLowerCase();
                        break;
                    case 'tag':
                        criteria.tags = [value];
                        break;
                    case 'due':
                        if (value === 'today') {
                            const today = new Date().toISOString().split('T')[0];
                            criteria.dateFrom = today;
                            criteria.dateTo = today;
                        } else if (value === 'week') {
                            const today = new Date();
                            criteria.dateFrom = today.toISOString().split('T')[0];
                            const weekEnd = new Date(today);
                            weekEnd.setDate(weekEnd.getDate() + 7);
                            criteria.dateTo = weekEnd.toISOString().split('T')[0];
                        }
                        break;
                    case 'completed':
                        criteria.completed = value === 'true';
                        break;
                }
            } else {
                // Regular text search
                criteria.search = part;
            }
        });

        return criteria;
    },

    /**
     * Setup filter UI
     */
    setupFilterUI() {
        const filterContainer = document.getElementById('smart-collections');
        if (!filterContainer) return;

        // Render smart collections
        Object.entries(this.smartCollections).forEach(([id, collection]) => {
            const btn = document.createElement('button');
            btn.className = 'smart-collection-btn';
            btn.dataset.collection = id;
            btn.innerHTML = `
                <span class="collection-icon">${collection.icon}</span>
                <span class="collection-name">${collection.name}</span>
            `;
            btn.title = collection.description;
            btn.addEventListener('click', () => this.selectCollection(id));
            filterContainer.appendChild(btn);
        });
    },

    /**
     * Select a smart collection
     */
    selectCollection(collectionId) {
        // Update UI
        document.querySelectorAll('.smart-collection-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-collection="${collectionId}"]`)?.classList.add('active');

        // Apply filter
        const tasks = Store.getState().board.tasks;
        const filtered = this.applySmartCollection(tasks, collectionId);

        // Dispatch event for other components to listen
        const event = new CustomEvent('filterChanged', {
            detail: { collectionId, tasks: filtered }
        });
        document.dispatchEvent(event);
    },

    /**
     * Get filter statistics
     */
    getFilterStats(tasks) {
        return {
            total: tasks.length,
            completed: tasks.filter(t => t.completed).length,
            overdue: tasks.filter(t => {
                if (!t.due || t.completed) return false;
                return new Date(t.due) < new Date();
            }).length,
            highPriority: tasks.filter(t => t.priority === 'high' && !t.completed).length,
            dueToday: tasks.filter(t => {
                if (!t.due || t.completed) return false;
                return t.due === new Date().toISOString().split('T')[0];
            }).length
        };
    }
};

// Make available globally
window.AdvancedFilters = AdvancedFilters;
