/**
 * Card Component
 * Renders individual task cards with all interactions and states
 */

const Card = {
    /**
     * Render a task card
     * @param {Object} task - The task object to render
     * @returns {string} HTML string for the card
     */
    render(task) {
        const dueStatus = this.getDueStatus(task.due);
        const priorityLabel = this.getPriorityLabel(task.priority);
        const tagsHtml = this.renderTags(task.tags);
        const completedClass = task.completed ? ' completed' : '';
        const priorityClass = task.priority || 'medium';

        return `
            <article 
                class="task-card${completedClass}" 
                data-task-id="${task.id}"
                data-priority="${priorityClass}"
                role="listitem"
                tabindex="0"
                aria-label="${this.escapeHtml(task.title)}${task.completed ? ' (completed)' : ''}"
                aria-describedby="task-desc-${task.id}"
                draggable="true"
                aria-grabbed="false"
            >
                <div class="task-priority ${priorityClass}" aria-hidden="true" title="${priorityLabel} priority"></div>
                
                <div class="task-content">
                    <div class="task-header">
                        <h3 class="task-title${completedClass}">
                            ${this.escapeHtml(task.title)}
                        </h3>
                        ${task.completed ? '<span class="task-completed-badge" aria-hidden="true">✓</span>' : ''}
                    </div>
                    
                    ${task.description ? `
                        <p class="task-description" id="task-desc-${task.id}">
                            ${this.escapeHtml(task.description)}
                        </p>
                    ` : '<span id="task-desc-${task.id}" class="visually-hidden">No description</span>'}
                    
                    <div class="task-meta">
                        <div class="task-tags" role="list" aria-label="Tags">
                            ${tagsHtml}
                        </div>
                        
                        ${task.due ? `
                            <div class="task-due ${dueStatus.class}" aria-label="Due ${dueStatus.text}">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                                    <rect x="3" y="4" width="18" height="18" rx="2"/>
                                    <path d="M16 2v4M8 2v4M3 10h18"/>
                                </svg>
                                <span>${dueStatus.text}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                <div class="task-actions" role="group" aria-label="Task actions">
                    <button 
                        class="task-action-btn complete" 
                        aria-label="${task.completed ? 'Mark as incomplete' : 'Mark as complete'}"
                        data-action="complete"
                        title="${task.completed ? 'Mark as incomplete' : 'Mark as complete'}"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            ${task.completed 
                                ? '<path d="M3 12h18"/>' 
                                : '<polyline points="20 6 9 17 4 12"/>'
                            }
                        </svg>
                    </button>
                    <button 
                        class="task-action-btn edit" 
                        aria-label="Edit task"
                        data-action="edit"
                        title="Edit task"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button 
                        class="task-action-btn delete" 
                        aria-label="Delete task"
                        data-action="delete"
                        title="Delete task"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            <line x1="10" y1="11" x2="10" y2="17"/>
                            <line x1="14" y1="11" x2="14" y2="17"/>
                        </svg>
                    </button>
                </div>
                
                <div class="task-drag-handle" aria-hidden="true">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="9" cy="5" r="1.5"/>
                        <circle cx="15" cy="5" r="1.5"/>
                        <circle cx="9" cy="12" r="1.5"/>
                        <circle cx="15" cy="12" r="1.5"/>
                        <circle cx="9" cy="19" r="1.5"/>
                        <circle cx="15" cy="19" r="1.5"/>
                    </svg>
                </div>
            </article>
        `;
    },

    /**
     * Render a compact card for calendar view
     * @param {Object} task - The task object
     * @returns {string} HTML string
     */
    renderCompact(task) {
        return `
            <div 
                class="calendar-task ${task.priority || 'medium'}" 
                data-task-id="${task.id}"
                role="button"
                tabindex="0"
                aria-label="${this.escapeHtml(task.title)}"
            >
                ${this.escapeHtml(task.title)}
            </div>
        `;
    },

    /**
     * Render a list item card
     * @param {Object} task - The task object
     * @returns {string} HTML string
     */
    renderListItem(task) {
        const dueStatus = this.getDueStatus(task.due);
        const completedClass = task.completed ? ' completed' : '';

        return `
            <div 
                class="list-item${completedClass}" 
                data-task-id="${task.id}"
                role="listitem"
                tabindex="0"
            >
                <label class="list-checkbox-wrapper">
                    <input 
                        type="checkbox" 
                        class="list-checkbox" 
                        ${task.completed ? 'checked' : ''}
                        aria-label="Mark ${this.escapeHtml(task.title)} as ${task.completed ? 'incomplete' : 'complete'}"
                    >
                    <span class="list-checkbox-custom">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                            <polyline points="20 6 9 17 4 12"/>
                        </svg>
                    </span>
                </label>
                
                <div class="list-item-content">
                    <span class="list-item-title">${this.escapeHtml(task.title)}</span>
                    <div class="list-item-meta">
                        <span class="list-priority-badge ${task.priority || 'medium'}">
                            ${this.getPriorityLabel(task.priority)}
                        </span>
                        ${task.due ? `
                            <span class="task-due ${dueStatus.class}">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <rect x="3" y="4" width="18" height="18" rx="2"/>
                                    <path d="M16 2v4M8 2v4M3 10h18"/>
                                </svg>
                                ${dueStatus.text}
                            </span>
                        ` : ''}
                        ${this.renderTags(task.tags?.slice(0, 2))}
                    </div>
                </div>
                
                <div class="list-item-actions">
                    <button class="task-action-btn edit" aria-label="Edit task" data-action="edit">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button class="task-action-btn delete" aria-label="Delete task" data-action="delete">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;
    },

    /**
     * Render tags
     * @param {Array} tags - Array of tag strings
     * @param {number} limit - Maximum tags to show
     * @returns {string} HTML string
     */
    renderTags(tags, limit = 3) {
        if (!tags || tags.length === 0) return '';

        const visibleTags = tags.slice(0, limit);
        const remainingCount = tags.length - limit;

        let html = visibleTags.map(tag => `
            <span class="task-tag" role="listitem" data-tag="${this.escapeHtml(tag)}">
                ${this.escapeHtml(tag)}
            </span>
        `).join('');

        if (remainingCount > 0) {
            html += `<span class="task-tag more">+${remainingCount}</span>`;
        }

        return html;
    },

    /**
     * Get due date status
     * @param {string} due - ISO date string
     * @returns {Object} { class, text, isOverdue, isSoon }
     */
    getDueStatus(due) {
        if (!due) {
            return { class: '', text: '', isOverdue: false, isSoon: false };
        }

        const dueDate = new Date(due);
        const today = new Date();
        
        // Reset time to compare dates only
        today.setHours(0, 0, 0, 0);
        dueDate.setHours(0, 0, 0, 0);

        const diffTime = dueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
            const daysOverdue = Math.abs(diffDays);
            return { 
                class: 'overdue', 
                text: daysOverdue === 1 ? 'Yesterday' : `${daysOverdue} days ago`,
                isOverdue: true,
                isSoon: false
            };
        } else if (diffDays === 0) {
            return { 
                class: 'soon', 
                text: 'Today',
                isOverdue: false,
                isSoon: true
            };
        } else if (diffDays === 1) {
            return { 
                class: 'soon', 
                text: 'Tomorrow',
                isOverdue: false,
                isSoon: true
            };
        } else if (diffDays <= 3) {
            return { 
                class: 'soon', 
                text: `In ${diffDays} days`,
                isOverdue: false,
                isSoon: true
            };
        } else if (diffDays <= 7) {
            return { 
                class: '', 
                text: `In ${diffDays} days`,
                isOverdue: false,
                isSoon: false
            };
        } else {
            return { 
                class: '', 
                text: this.formatDate(dueDate),
                isOverdue: false,
                isSoon: false
            };
        }
    },

    /**
     * Get priority label
     * @param {string} priority - Priority level
     * @returns {string} Human readable label
     */
    getPriorityLabel(priority) {
        const labels = {
            high: 'High',
            medium: 'Medium',
            low: 'Low'
        };
        return labels[priority] || 'Medium';
    },

    /**
     * Get priority color
     * @param {string} priority - Priority level
     * @returns {string} CSS color variable
     */
    getPriorityColor(priority) {
        const colors = {
            high: 'var(--danger)',
            medium: 'var(--warning)',
            low: 'var(--success)'
        };
        return colors[priority] || colors.medium;
    },

    /**
     * Format date for display
     * @param {Date} date - Date object
     * @returns {string} Formatted date string
     */
    formatDate(date) {
        const now = new Date();
        const isThisYear = date.getFullYear() === now.getFullYear();

        if (isThisYear) {
            return date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric' 
            });
        } else {
            return date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: 'numeric'
            });
        }
    },

    /**
     * Format relative time
     * @param {string} dateString - ISO date string
     * @returns {string} Relative time string
     */
    formatRelativeTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        
        return this.formatDate(date);
    },

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        if (!text) return '';
        
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Truncate text with ellipsis
     * @param {string} text - Text to truncate
     * @param {number} maxLength - Maximum length
     * @returns {string} Truncated text
     */
    truncate(text, maxLength = 100) {
        if (!text || text.length <= maxLength) return text;
        return text.substring(0, maxLength).trim() + '...';
    },

    /**
     * Handle card action button clicks
     * @param {HTMLElement} card - The card element
     * @param {string} action - The action type
     */
    handleAction(card, action) {
        const taskId = card.dataset.taskId;
        if (!taskId) return;

        switch (action) {
            case 'complete':
                this.toggleComplete(taskId);
                break;
            case 'edit':
                if (window.TaskModal) {
                    TaskModal.open(taskId);
                }
                break;
            case 'delete':
                this.confirmDelete(taskId);
                break;
        }
    },

    /**
     * Toggle task completion
     * @param {string} taskId - Task ID
     */
    toggleComplete(taskId) {
        const task = Store.getTaskById(taskId);
        if (!task) return;

        if (task.completed) {
            // Move back to todo
            Store.moveTask(taskId, 'todo');
            if (window.Toast) Toast.show('Task marked as incomplete', 'info');
        } else {
            // Move to done
            Store.moveTask(taskId, 'done');
            if (window.Toast) Toast.show('Task completed! 🎉', 'success');

            // Check for milestone
            const milestone = Store.checkMilestone();
            if (milestone) {
                setTimeout(() => {
                    if (window.Confetti) Confetti.trigger();
                    if (window.Toast) {
                        Toast.show(`🎉 Milestone reached: ${milestone} tasks completed!`, 'success');
                    }
                    if (window.Buddy) {
                        Buddy.celebrate(`You've completed ${milestone} tasks!`);
                    }
                }, 500);
            }

                    }

        // Trigger animation on the card
        this.animateCompletion(taskId, !task.completed);
    },

    /**
     * Confirm and delete task
     * @param {string} taskId - Task ID
     */
    confirmDelete(taskId) {
        const task = Store.getTaskById(taskId);
        if (!task) return;

        const confirmed = confirm(`Delete "${task.title}"?\n\nThis action cannot be undone.`);
        
        if (confirmed) {
            // Animate removal
            const card = document.querySelector(`[data-task-id="${taskId}"]`);
            if (card) {
                card.style.animation = 'slideOutRight 0.3s ease-out forwards';
                card.addEventListener('animationend', () => {
                    Store.deleteTask(taskId);
                    if (window.Toast) Toast.show('Task deleted', 'info');
                }, { once: true });
            } else {
                Store.deleteTask(taskId);
                if (window.Toast) Toast.show('Task deleted', 'info');
            }
        }
    },

    /**
     * Animate completion state change
     * @param {string} taskId - Task ID
     * @param {boolean} isCompleting - Whether completing or uncompleting
     */
    animateCompletion(taskId, isCompleting) {
        const card = document.querySelector(`[data-task-id="${taskId}"]`);
        if (!card) return;

        // Check for reduced motion
        if (Store.getState()?.settings?.reducedMotion) return;

        if (isCompleting) {
            // Completion animation
            card.style.animation = 'taskComplete 0.5s ease-out';
            
            // Add checkmark burst effect
            this.createCompletionBurst(card);
        } else {
            // Uncomplete animation
            card.style.animation = 'taskUncomplete 0.3s ease-out';
        }

        card.addEventListener('animationend', () => {
            card.style.animation = '';
        }, { once: true });
    },

    /**
     * Create completion burst effect
     * @param {HTMLElement} card - Card element
     */
    createCompletionBurst(card) {
        const rect = card.getBoundingClientRect();
        const burst = document.createElement('div');
        burst.className = 'completion-burst';
        burst.style.cssText = `
            position: fixed;
            left: ${rect.left + rect.width / 2}px;
            top: ${rect.top + rect.height / 2}px;
            pointer-events: none;
            z-index: 1000;
        `;

        // Create particles
        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('span');
            particle.className = 'burst-particle';
            const angle = (i / 8) * Math.PI * 2;
            const distance = 30 + Math.random() * 20;
            particle.style.cssText = `
                position: absolute;
                width: 6px;
                height: 6px;
                background: var(--success);
                border-radius: 50%;
                transform: translate(-50%, -50%);
                animation: burstParticle 0.5s ease-out forwards;
                --tx: ${Math.cos(angle) * distance}px;
                --ty: ${Math.sin(angle) * distance}px;
            `;
            burst.appendChild(particle);
        }

        document.body.appendChild(burst);
        setTimeout(() => burst.remove(), 600);
    },

    /**
     * Setup card event listeners
     * @param {HTMLElement} container - Container with cards
     */
    setupEventListeners(container) {
        if (!container) return;

        // Card clicks
        container.querySelectorAll('.task-card').forEach(card => {
            // Main card click (edit)
            card.addEventListener('click', (e) => {
                if (e.target.closest('.task-action-btn') || e.target.closest('.task-drag-handle')) {
                    return;
                }
                const taskId = card.dataset.taskId;
                if (window.TaskModal) TaskModal.open(taskId);
            });

            // Keyboard enter
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.target.closest('.task-action-btn')) {
                    e.preventDefault();
                    const taskId = card.dataset.taskId;
                    if (window.TaskModal) TaskModal.open(taskId);
                }
            });

            // Action buttons
            card.querySelectorAll('.task-action-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const action = btn.dataset.action;
                    this.handleAction(card, action);
                });
            });
        });

        // Tag clicks for filtering
        container.querySelectorAll('.task-tag:not(.more)').forEach(tag => {
            tag.addEventListener('click', (e) => {
                e.stopPropagation();
                const tagName = tag.dataset.tag;
                if (tagName && window.Board) {
                    Board.filterByTags([tagName]);
                    
                    // Update filter UI
                    const filterTag = document.querySelector(`.filter-tag[data-tag="${tagName}"]`);
                    if (filterTag) {
                        document.querySelectorAll('.filter-tag').forEach(t => t.classList.remove('active'));
                        filterTag.classList.add('active');
                    }
                }
            });
        });
    }
};

// Make available globally
window.Card = Card;