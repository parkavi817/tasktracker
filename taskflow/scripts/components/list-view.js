/**
 * List View Component
 * Renders tasks in a list format
 */

const ListView = {
    container: null,

    /**
     * Initialize list view
     */
    init() {
        this.container = document.getElementById('task-list');
        this.render();
    },

    /**
     * Render the list view
     */
    render() {
        if (!this.container) return;

        const columns = Store.getColumns();
        const tasks = Store.getState().board.tasks;

        // Group tasks by status
        const grouped = {};
        columns.forEach(column => {
            grouped[column.id] = {
                column,
                tasks: tasks.filter(t => t.status === column.id)
            };
        });

        this.container.innerHTML = columns.map(column => {
            const group = grouped[column.id];
            if (group.tasks.length === 0) return '';

            return `
                <div class="list-group">
                    <div class="list-group-header">
                        <span class="column-dot" style="background-color: ${column.color}"></span>
                        <span class="list-group-title">${column.name}</span>
                        <span class="list-group-count">${group.tasks.length}</span>
                    </div>
                    ${group.tasks.map(task => this.renderListItem(task)).join('')}
                </div>
            `;
        }).join('');

        // Add click handlers
        this.container.querySelectorAll('.list-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.classList.contains('list-checkbox')) return;
                const taskId = item.dataset.taskId;
                if (window.TaskModal) TaskModal.open(taskId);
            });
        });

        // Checkbox handlers
        this.container.querySelectorAll('.list-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const taskId = checkbox.closest('.list-item').dataset.taskId;
                const task = Store.getTaskById(taskId);
                
                if (task) {
                    if (checkbox.checked) {
                        Store.moveTask(taskId, 'done');
                        if (window.Toast) Toast.show('Task completed! 🎉', 'success');
                        
                        // Check milestone
                        const milestone = Store.checkMilestone();
                        if (milestone) {
                            setTimeout(() => {
                                if (window.Confetti) Confetti.trigger();
                                if (window.Toast) Toast.show(`🎉 Milestone: ${milestone} tasks completed!`, 'success');
                            }, 500);
                        }
                    } else {
                        Store.moveTask(taskId, 'todo');
                    }
                    this.render();
                }
            });
        });
    },

    /**
     * Render a single list item
     */
    renderListItem(task) {
        const dueStatus = Card.getDueStatus(task.due);
        
        return `
            <div class="list-item${task.completed ? ' completed' : ''}" data-task-id="${task.id}">
                <input 
                    type="checkbox" 
                    class="list-checkbox" 
                    ${task.completed ? 'checked' : ''}
                    aria-label="Mark ${Card.escapeHtml(task.title)} as ${task.completed ? 'incomplete' : 'complete'}"
                >
                <div class="list-item-content">
                    <span class="list-item-title">${Card.escapeHtml(task.title)}</span>
                    <div class="list-item-meta">
                        <span class="list-priority-badge ${task.priority}">${task.priority}</span>
                        ${task.due ? `
                            <span class="task-due ${dueStatus.class}">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <rect x="3" y="4" width="18" height="18" rx="2"/>
                                    <path d="M16 2v4M8 2v4M3 10h18"/>
                                </svg>
                                ${dueStatus.text}
                            </span>
                        ` : ''}
                        ${task.tags?.slice(0, 2).map(tag => 
                            `<span class="task-tag">${Card.escapeHtml(tag)}</span>`
                        ).join('') || ''}
                    </div>
                </div>
                <div class="list-item-actions">
                    <button class="task-action-btn edit" aria-label="Edit task">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;
    }
};

// Make available globally
window.ListView = ListView;