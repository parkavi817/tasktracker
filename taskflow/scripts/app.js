/**
 * TaskFlow - Main Application
 * Initializes all components and manages global functionality
 */

// ==================== TOAST NOTIFICATION SYSTEM ====================
const Toast = {
    container: null,

    init() {
        this.container = document.getElementById('toast-container');
        if (!this.container) {
            console.warn('Toast container not found in DOM');
        }
    },

    show(message, type = 'info', duration = 4000) {
        // Try to get container if not already set
        if (!this.container) {
            this.container = document.getElementById('toast-container');
        }
        
        if (!this.container) {
            console.warn('Toast container not found, cannot show message:', message);
            return;
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="toast-icon">
                ${this.getIcon(type)}
            </div>
            <span class="toast-message">${this.escapeHtml(message)}</span>
            <button class="toast-close" aria-label="Dismiss">&times;</button>
        `;

        // Close button handler
        const closeBtn = toast.querySelector('.toast-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.dismiss(toast);
            });
        }

        this.container.appendChild(toast);

        // Auto dismiss after duration
        setTimeout(() => {
            this.dismiss(toast);
        }, duration);
    },

    dismiss(toast) {
        if (!toast || !toast.parentNode) return;
        
        toast.classList.add('leaving');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 300);
    },

    getIcon(type) {
        const icons = {
            success: '✓',
            error: '✕',
            info: 'ℹ',
            warning: '⚠'
        };
        return icons[type] || icons.info;
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// ==================== CONFETTI EFFECT ====================
const Confetti = {
    colors: ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'],

    trigger() {
        const container = document.getElementById('confetti-container');
        if (!container) {
            console.warn('Confetti container not found');
            return;
        }

        // Check for reduced motion preference
        if (window.Store) {
            const state = Store.getState();
            if (state?.settings?.reducedMotion) {
                console.log('Reduced motion enabled, skipping confetti');
                return;
            }
        }

        const confettiCount = 50;

        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti-piece';
            confetti.style.cssText = `
                left: ${Math.random() * 100}vw;
                background: ${this.colors[Math.floor(Math.random() * this.colors.length)]};
                animation-delay: ${Math.random() * 0.5}s;
                animation-duration: ${2 + Math.random() * 2}s;
            `;
            container.appendChild(confetti);

            // Remove confetti piece after animation completes
            setTimeout(() => {
                if (confetti.parentNode) {
                    confetti.remove();
                }
            }, 5000);
        }
    }
};

// ==================== VIEW TOGGLE ====================
const ViewToggle = {
    buttons: null,
    views: null,
    currentView: 'kanban',

    init() {
        this.buttons = document.querySelectorAll('.view-btn');
        this.views = {
            kanban: document.getElementById('board-view'),
            list: document.getElementById('list-view'),
            calendar: document.getElementById('calendar-view')
        };

        if (this.buttons.length === 0) {
            console.warn('View toggle buttons not found');
            return;
        }

        this.setupEventListeners();
        
        // Set initial view from store or default to kanban
        const savedView = window.Store ? Store.getView() : 'kanban';
        this.setView(savedView);
        
        console.log('ViewToggle initialized');
    },

    setupEventListeners() {
        this.buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                if (view) {
                    this.setView(view);
                    if (window.Store) {
                        Store.setView(view);
                    }
                }
            });
        });
    },

    setView(view) {
        if (!view) return;
        
        this.currentView = view;

        // Update button states
        this.buttons.forEach(btn => {
            const isActive = btn.dataset.view === view;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-selected', String(isActive));
        });

        // Update view visibility
        Object.entries(this.views).forEach(([key, element]) => {
            if (!element) return;
            
            const isActive = key === view;
            element.hidden = !isActive;
            element.classList.toggle('active', isActive);
            
            // Re-render the active view
            if (isActive) {
                requestAnimationFrame(() => {
                    if (key === 'kanban' && window.Board) Board.render();
                    if (key === 'list' && window.ListView) ListView.render();
                    if (key === 'calendar' && window.CalendarView) CalendarView.render();
                });
            }
        });
    }
};

// ==================== TASK MODAL ====================
const TaskModal = {
    modal: null,
    form: null,
    currentTaskId: null,
    defaultStatus: 'todo',
    defaultDate: null,
    isInitialized: false,

    init() {
        if (this.isInitialized) {
            console.log('TaskModal already initialized');
            return;
        }

        this.modal = document.getElementById('task-modal');
        this.form = document.getElementById('task-form');
        
        if (!this.modal) {
            console.warn('Task modal element not found');
            return;
        }

        if (!this.form) {
            console.warn('Task form element not found');
            return;
        }
        
        this.setupEventListeners();
        this.setupCharCounters();
        this.isInitialized = true;
        
        console.log('TaskModal initialized successfully');
    },

    setupEventListeners() {
        // Close button (X) - support multiple selectors
        const closeBtn = document.getElementById('modal-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.close());
        }
        
        // Also support class-based close button
        const classCloseBtn = this.modal.querySelector('.modal-close');
        if (classCloseBtn && classCloseBtn !== closeBtn) {
            classCloseBtn.addEventListener('click', () => this.close());
        }

        // Cancel button
        const cancelBtn = document.getElementById('modal-cancel');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.close());
        }

        // Backdrop click - support multiple selectors
        const backdrop = document.getElementById('modal-backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', () => this.close());
        }
        
        const classBackdrop = this.modal.querySelector('.modal-backdrop');
        if (classBackdrop && classBackdrop !== backdrop) {
            classBackdrop.addEventListener('click', () => this.close());
        }

        // Form submit - PRIMARY HANDLER
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Form submit event triggered');
            this.save();
        });

        // Save button click - BACKUP HANDLER
        const saveBtn = document.getElementById('modal-save');
        if (saveBtn) {
            saveBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Save button click event triggered');
                this.save();
            });
        }

        // Prevent modal content click from closing modal
        const modalContent = this.modal.querySelector('.modal-content');
        if (modalContent) {
            modalContent.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        }

        // Global escape key handler
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal && !this.modal.hidden) {
                e.preventDefault();
                this.close();
            }
        });
    },

    setupCharCounters() {
        const titleInput = document.getElementById('task-title');
        const titleCount = document.getElementById('title-count');
        const descInput = document.getElementById('task-description');
        const descCount = document.getElementById('desc-count');

        if (titleInput && titleCount) {
            titleInput.addEventListener('input', () => {
                titleCount.textContent = String(titleInput.value.length);
            });
        }

        if (descInput && descCount) {
            descInput.addEventListener('input', () => {
                descCount.textContent = String(descInput.value.length);
            });
        }
    },

    open(taskId = null, defaultStatus = 'todo', defaultDate = null) {
        if (!this.modal) {
            console.error('Cannot open modal: modal element not found');
            Toast.show('Error: Could not open task form', 'error');
            return;
        }

        if (!this.form) {
            console.error('Cannot open modal: form element not found');
            Toast.show('Error: Could not open task form', 'error');
            return;
        }

        console.log('Opening TaskModal:', { taskId, defaultStatus, defaultDate });

        this.currentTaskId = taskId;
        this.defaultStatus = defaultStatus;
        this.defaultDate = defaultDate;

        // Get UI elements
        const titleEl = document.getElementById('modal-title');
        const subtitleEl = document.getElementById('modal-subtitle');
        const saveBtnText = document.getElementById('save-btn-text');
        const modalIcon = this.modal.querySelector('.modal-icon svg');

        if (taskId) {
            // EDIT MODE
            if (!window.Store) {
                console.error('Store not available');
                Toast.show('Error: Application not initialized', 'error');
                return;
            }

            const task = Store.getTaskById(taskId);
            if (!task) {
                console.error('Task not found:', taskId);
                Toast.show('Error: Task not found', 'error');
                return;
            }

            // Update UI for edit mode
            if (titleEl) titleEl.textContent = 'Edit Task';
            if (subtitleEl) subtitleEl.textContent = 'Update your task details';
            if (saveBtnText) saveBtnText.textContent = 'Save Changes';
            
            // Change icon to edit pencil
            if (modalIcon) {
                modalIcon.innerHTML = '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>';
            }

            // Populate form with task data
            this.populateForm(task);
        } else {
            // CREATE MODE
            // Update UI for create mode
            if (titleEl) titleEl.textContent = 'New Task';
            if (subtitleEl) subtitleEl.textContent = 'Add a new task to your board';
            if (saveBtnText) saveBtnText.textContent = 'Create Task';
            
            // Change icon to plus
            if (modalIcon) {
                modalIcon.innerHTML = '<path d="M12 5v14M5 12h14"/>';
            }

            // Reset and prepare form
            this.resetForm();
            
            // Set default status
            const statusSelect = document.getElementById('task-status');
            if (statusSelect) {
                statusSelect.value = defaultStatus;
            }
            
            // Set default date if provided
            if (defaultDate) {
                const dueInput = document.getElementById('task-due');
                if (dueInput) {
                    dueInput.value = defaultDate;
                }
            }
        }

        // Show modal
        this.modal.hidden = false;
        this.modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        // Focus on title input after modal is visible
        requestAnimationFrame(() => {
            const titleInput = document.getElementById('task-title');
            if (titleInput) {
                titleInput.focus();
            }
        });
    },

    close() {
        if (!this.modal) return;
        
        console.log('Closing TaskModal');
        
        // Hide modal
        this.modal.hidden = true;
        this.modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        
        // Reset state
        this.currentTaskId = null;
        this.resetForm();
    },

    resetForm() {
        if (this.form) {
            this.form.reset();
        }
        
        // Reset character counters
        const titleCount = document.getElementById('title-count');
        const descCount = document.getElementById('desc-count');
        
        if (titleCount) titleCount.textContent = '0';
        if (descCount) descCount.textContent = '0';

        // Reset priority to medium (default)
        const prioritySelect = document.getElementById('task-priority');
        if (prioritySelect) {
            prioritySelect.value = 'medium';
        }

        // Remove any error states
        const titleInput = document.getElementById('task-title');
        if (titleInput) {
            titleInput.classList.remove('error');
        }
    },

    populateForm(task) {
        if (!task) return;

        const fields = {
            'task-title': task.title || '',
            'task-description': task.description || '',
            'task-status': task.status || 'todo',
            'task-priority': task.priority || 'medium',
            'task-due': task.due || '',
            'task-tags': Array.isArray(task.tags) ? task.tags.join(', ') : (task.tags || '')
        };

        Object.entries(fields).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.value = value;
            }
        });

        // Update character counters
        const titleCount = document.getElementById('title-count');
        const descCount = document.getElementById('desc-count');
        
        if (titleCount) {
            titleCount.textContent = String((task.title || '').length);
        }
        if (descCount) {
            descCount.textContent = String((task.description || '').length);
        }
    },

    save() {
        console.log('TaskModal.save() called');
        
        // Get and validate title
        const titleInput = document.getElementById('task-title');
        const title = titleInput?.value?.trim();

        if (!title) {
            console.log('Validation failed: title is empty');
            
            if (titleInput) {
                titleInput.focus();
                titleInput.classList.add('error');
                
                // Apply shake animation
                titleInput.style.animation = 'shake 0.5s ease-in-out';
                titleInput.addEventListener('animationend', () => {
                    titleInput.style.animation = '';
                }, { once: true });
            }
            
            Toast.show('Please enter a task title', 'error');
            return;
        }

        // Remove error state if present
        if (titleInput) {
            titleInput.classList.remove('error');
        }

        // Gather all form data
        const taskData = {
            title: title,
            description: document.getElementById('task-description')?.value?.trim() || '',
            status: document.getElementById('task-status')?.value || 'todo',
            priority: document.getElementById('task-priority')?.value || 'medium',
            due: document.getElementById('task-due')?.value || null,
            tags: document.getElementById('task-tags')?.value || ''
        };

        console.log('Task data to save:', taskData);

        // Verify Store is available
        if (!window.Store) {
            console.error('Store is not available');
            Toast.show('Error: Application not properly initialized', 'error');
            return;
        }

        try {
            if (this.currentTaskId) {
                // UPDATE existing task
                console.log('Updating existing task:', this.currentTaskId);
                Store.updateTask(this.currentTaskId, taskData);
                Toast.show('Task updated successfully! ✏️', 'success');
            } else {
                // CREATE new task
                console.log('Creating new task');
                const newTask = Store.addTask(taskData);
                console.log('New task created:', newTask);
                Toast.show('Task created successfully! 🎉', 'success');

                // Check for milestone achievements
                if (typeof Store.checkMilestone === 'function') {
                    const milestone = Store.checkMilestone();
                    if (milestone) {
                        setTimeout(() => {
                            Confetti.trigger();
                            Toast.show(`🏆 Milestone: ${milestone} tasks completed!`, 'success');
                        }, 500);
                    }
                }
            }

            // Close the modal
            this.close();

            // Refresh all views
            console.log('Refreshing views after save...');
            
            if (window.Board && typeof Board.render === 'function') {
                Board.render();
            }
            if (window.ListView && typeof ListView.render === 'function') {
                ListView.render();
            }
            if (window.CalendarView && typeof CalendarView.render === 'function') {
                CalendarView.render();
            }
            if (window.Charts && typeof Charts.updateDashboard === 'function') {
                Charts.updateDashboard();
            }
            if (window.DoorLogin && typeof DoorLogin.updateFilterTags === 'function') {
                DoorLogin.updateFilterTags();
            }

            console.log('Task saved successfully');

        } catch (error) {
            console.error('Error saving task:', error);
            Toast.show('Failed to save task: ' + (error.message || 'Unknown error'), 'error');
        }
    }
};

// ==================== MAIN APPLICATION ====================
const App = {
    isInitialized: false,

    init() {
        if (this.isInitialized) {
            console.log('App already initialized');
            return;
        }

        console.log('=== Initializing TaskFlow ===');

        // Verify Store is loaded
        if (!window.Store) {
            console.error('CRITICAL: Store not found! Ensure store.js is loaded before app.js');
            document.body.innerHTML = `
                <div style="padding: 40px; text-align: center; font-family: sans-serif;">
                    <h1>⚠️ Application Error</h1>
                    <p>Failed to initialize TaskFlow. Please refresh the page.</p>
                    <p style="color: #666; font-size: 14px;">Error: Store module not loaded</p>
                </div>
            `;
            return;
        }

        // Initialize Store first (most critical)
        try {
            Store.init();
            console.log('✓ Store initialized');
        } catch (error) {
            console.error('Failed to initialize Store:', error);
            return;
        }

        // Initialize Toast system
        Toast.init();
        console.log('✓ Toast initialized');

        // Initialize utility modules (with error handling)
        if (window.DragDrop) {
            try {
                DragDrop.init();
                console.log('✓ DragDrop initialized');
            } catch (error) {
                console.warn('DragDrop initialization failed:', error);
            }
        }
        
        if (window.KeyboardNav) {
            try {
                KeyboardNav.init();
                console.log('✓ KeyboardNav initialized');
            } catch (error) {
                console.warn('KeyboardNav initialization failed:', error);
            }
        }

        // Initialize login/door component
        if (window.DoorLogin) {
            try {
                DoorLogin.init();
                console.log('✓ DoorLogin initialized');
            } catch (error) {
                console.warn('DoorLogin initialization failed:', error);
            }
        }

        // Initialize Task Modal
        try {
            TaskModal.init();
            console.log('✓ TaskModal initialized');
        } catch (error) {
            console.warn('TaskModal initialization failed:', error);
        }

        // Initialize Onboarding
        if (window.Onboarding) {
            try {
                Onboarding.init();
                console.log('✓ Onboarding initialized');
            } catch (error) {
                console.warn('Onboarding initialization failed:', error);
            }
        }

        // Initialize Buddy
        if (window.Buddy) {
            try {
                Buddy.init();
                console.log('✓ Buddy initialized');
            } catch (error) {
                console.warn('Buddy initialization failed:', error);
            }
        }

        // Initialize Token Editor
        if (window.TokenEditor) {
            try {
                TokenEditor.init();
                console.log('✓ TokenEditor initialized');
            } catch (error) {
                console.warn('TokenEditor initialization failed:', error);
            }
        }

        // Initialize Shortcuts Drawer
        if (window.ShortcutsDrawer) {
            try {
                ShortcutsDrawer.init();
                console.log('✓ ShortcutsDrawer initialized');
            } catch (error) {
                console.warn('ShortcutsDrawer initialization failed:', error);
            }
        }

        // Setup global event listeners
        this.setupGlobalListeners();
        console.log('✓ Global listeners set up');

        // Setup user menu
        this.setupUserMenu();
        console.log('✓ User menu set up');

        // Setup import/export functionality
        this.setupDataManagement();
        console.log('✓ Data management set up');

        this.isInitialized = true;
        console.log('=== TaskFlow initialized successfully! ✨ ===');
    },

    setupGlobalListeners() {
        // Theme toggle button
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                if (window.Store) {
                    const newTheme = Store.toggleTheme();
                    Toast.show(`Switched to ${newTheme} mode`, 'info');
                }
            });
        }

        // Quick add task button
        const quickAddBtn = document.getElementById('quick-add-btn');
        if (quickAddBtn) {
            quickAddBtn.addEventListener('click', () => {
                console.log('Quick add button clicked');
                TaskModal.open();
            });
        }

        // Empty state add task button
        const emptyAddBtn = document.getElementById('empty-add-btn');
        if (emptyAddBtn) {
            emptyAddBtn.addEventListener('click', () => {
                console.log('Empty state add button clicked');
                TaskModal.open();
            });
        }

        // Token editor toggle button
        const tokenEditorToggle = document.getElementById('token-editor-toggle');
        if (tokenEditorToggle) {
            tokenEditorToggle.addEventListener('click', () => {
                if (window.TokenEditor && typeof TokenEditor.toggle === 'function') {
                    TokenEditor.toggle();
                }
            });
        }

        // Shortcuts drawer toggle button
        const shortcutsToggle = document.getElementById('shortcuts-toggle');
        if (shortcutsToggle) {
            shortcutsToggle.addEventListener('click', () => {
                if (window.ShortcutsDrawer && typeof ShortcutsDrawer.toggle === 'function') {
                    ShortcutsDrawer.toggle();
                }
            });
        }

        // System theme preference changes
        const darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        darkModeMediaQuery.addEventListener('change', (e) => {
            // Only apply if user hasn't set a preference
            if (window.Store && window.Persistence) {
                const savedState = Persistence.loadState();
                if (!savedState?.board?.theme) {
                    Store.setTheme(e.matches ? 'dark' : 'light');
                }
            }
        });

        // Reduced motion preference changes
        const reducedMotionMediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        reducedMotionMediaQuery.addEventListener('change', (e) => {
            if (window.Store) {
                const currentState = Store.getState();
                Store.setState({
                    settings: { 
                        ...currentState.settings, 
                        reducedMotion: e.matches 
                    }
                });
            }
        });

        // Online status change
        window.addEventListener('online', () => {
            Toast.show('You\'re back online!', 'success');
        });

        // Offline status change
        window.addEventListener('offline', () => {
            Toast.show('You\'re offline. Don\'t worry, your data is saved locally!', 'info');
        });

        // Save state before page unload
        window.addEventListener('beforeunload', () => {
            if (window.Store && typeof Store.persist === 'function') {
                Store.persist();
            }
        });
    },

    setupUserMenu() {
        const avatarBtn = document.getElementById('user-avatar-btn');
        const dropdown = document.getElementById('user-dropdown');

        if (!avatarBtn || !dropdown) {
            // This is normal when on login screen
            return;
        }

        // Toggle dropdown on avatar click
        avatarBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = dropdown.classList.toggle('open');
            avatarBtn.setAttribute('aria-expanded', String(isOpen));
            dropdown.setAttribute('aria-hidden', String(!isOpen));
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!avatarBtn.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.classList.remove('open');
                avatarBtn.setAttribute('aria-expanded', 'false');
                dropdown.setAttribute('aria-hidden', 'true');
            }
        });

        // Close dropdown on Escape key
        dropdown.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                dropdown.classList.remove('open');
                avatarBtn.setAttribute('aria-expanded', 'false');
                dropdown.setAttribute('aria-hidden', 'true');
                avatarBtn.focus();
            }
        });
    },

    setupDataManagement() {
        // Export button
        const exportBtn = document.getElementById('export-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                if (window.Persistence && typeof Persistence.exportData === 'function') {
                    try {
                        Persistence.exportData();
                        Toast.show('Data exported successfully!', 'success');
                    } catch (error) {
                        console.error('Export failed:', error);
                        Toast.show('Failed to export data', 'error');
                    }
                } else {
                    Toast.show('Export feature not available', 'error');
                }
            });
        }

        // Import functionality
        const importBtn = document.getElementById('import-btn');
        const importInput = document.getElementById('import-input');
        
        if (importBtn && importInput) {
            // Open file picker on button click
            importBtn.addEventListener('click', () => {
                importInput.click();
            });

            // Handle file selection
            importInput.addEventListener('change', async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;

                try {
                    if (window.Persistence && typeof Persistence.importData === 'function') {
                        await Persistence.importData(file);
                        Toast.show('Data imported successfully! Refreshing...', 'success');
                        
                        // Reload page after short delay
                        setTimeout(() => {
                            window.location.reload();
                        }, 1500);
                    } else {
                        throw new Error('Import feature not available');
                    }
                } catch (error) {
                    console.error('Import failed:', error);
                    Toast.show(`Import failed: ${error.message || 'Unknown error'}`, 'error');
                }

                // Reset file input
                importInput.value = '';
            });
        }
    }
};

// ==================== MAKE COMPONENTS GLOBALLY AVAILABLE ====================
window.Toast = Toast;
window.Confetti = Confetti;
window.ViewToggle = ViewToggle;
window.TaskModal = TaskModal;
window.App = App;

// ==================== INITIALIZE APPLICATION ON DOM READY ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM fully loaded, starting application initialization...');
    App.init();
});

// ==================== FALLBACK INITIALIZATION ====================
// In case DOMContentLoaded already fired
if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(() => {
        if (!App.isInitialized) {
            console.log('Fallback initialization triggered');
            App.init();
        }
    }, 100);
}