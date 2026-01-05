/**
 * Application State Store
 * Centralized state management with persistence
 */

const Store = {
    // Default state
    defaultState: {
        user: null,
        board: {
            id: 'default-board',
            name: 'My Tasks',
            columns: [
                { id: 'todo', name: 'To Do', color: '#6366f1' },
                { id: 'in-progress', name: 'In Progress', color: '#f59e0b' },
                { id: 'review', name: 'Review', color: '#8b5cf6' },
                { id: 'done', name: 'Done', color: '#10b981' }
            ],
            tasks: [],
            view: 'kanban',
            theme: 'light'
        },
        settings: {
            reducedMotion: false,
            highContrast: false,
            themePreset: null
        },
        activity: []
    },

    state: null,
    activeUserId: null, // To track the currently logged-in user
    subscribers: new Set(),

    /**
     * Initialize store
     */
    // Theme Presets Registry
    themePresets: [
        {
            id: 'classic-light',
            name: 'Classic Light',
            description: 'Clean light theme with indigo highlights',
            mode: 'light',
            tokens: {
                '--bg': '#f8fafc',
                '--bg-alt': '#f1f5f9',
                '--surface': '#ffffff',
                '--text': '#1e293b',
                '--text-secondary': '#475569',
                '--primary': '#6366f1',
                '--primary-hover': '#4f46e5',
                '--accent': '#ec4899'
            }
        },
        {
            id: 'midnight',
            name: 'Midnight',
            description: 'Deep blues with crisp contrast for night owls',
            mode: 'dark',
            tokens: {
                '--bg': '#0b1021',
                '--bg-alt': '#131a2e',
                '--surface': '#1b2547',
                '--text': '#e6edf7',
                '--text-secondary': '#b7c0d8',
                '--primary': '#7aa2f7',
                '--primary-hover': '#6e90e0',
                '--accent': '#f472b6'
            }
        },
        {
            id: 'aurora',
            name: 'Aurora',
            description: 'Vibrant gradient-friendly palette inspired by the north',
            mode: 'dark',
            tokens: {
                '--bg': '#0b1221',
                '--bg-alt': '#122033',
                '--surface': '#172a45',
                '--text': '#e2f0ff',
                '--text-secondary': '#b3c7e6',
                '--primary': '#7c3aed',
                '--primary-hover': '#6d28d9',
                '--accent': '#10b981'
            }
        },
        {
            id: 'retro-neon',
            name: 'Retro Neon',
            description: 'Dark canvas with neon primaries for a retro vibe',
            mode: 'dark',
            tokens: {
                '--bg': '#0d0d0d',
                '--bg-alt': '#161616',
                '--surface': '#1e1e1e',
                '--text': '#f5f5f5',
                '--text-secondary': '#cfcfcf',
                '--primary': '#22d3ee',
                '--primary-hover': '#06b6d4',
                '--accent': '#f472b6'
            }
        },
        {
            id: 'solarized',
            name: 'Solarized',
            description: 'Soft contrast solarized-inspired palette',
            mode: 'light',
            tokens: {
                '--bg': '#fdf6e3',
                '--bg-alt': '#eee8d5',
                '--surface': '#ffffff',
                '--text': '#073642',
                '--text-secondary': '#586e75',
                '--primary': '#268bd2',
                '--primary-hover': '#1f7ab8',
                '--accent': '#d33682'
            }
        }
    ],

    init() {
        // Try to load the last active user
        const lastUserId = Persistence.loadLastUser();
        this.activeUserId = lastUserId;

        let savedState = null;
        if (this.activeUserId) {
            savedState = Persistence.loadState(this.activeUserId);
        } else {
            // If no last user, try to load a generic state (e.g., from before user-specific storage)
            savedState = Persistence.loadState();
        }
        
        if (savedState) {
            this.state = this.mergeDeep(this.defaultState, savedState);
            // Ensure user object is correctly set if loaded from savedState
            if (savedState.user) {
                this.state.user = savedState.user;
            }
        } else {
            this.state = JSON.parse(JSON.stringify(this.defaultState));
        }

        // Ensure core arrays are initialized
        if (!Array.isArray(this.state.board.tasks)) {
            this.state.board.tasks = [];
        }
        if (!Array.isArray(this.state.board.columns)) { // Added this check for columns too
            this.state.board.columns = JSON.parse(JSON.stringify(this.defaultState.board.columns)); // Re-initialize from default
        }
        if (!Array.isArray(this.state.activity)) {
            this.state.activity = [];
        }

        this.checkSystemPreferences();

        // Apply theme preset if saved; otherwise ensure adaptive defaults
        const presetId = this.state.settings?.themePreset;
        if (presetId) {
            this.applyThemePresetTokens(presetId);
        } else {
            this.clearInlineThemeTokens();
        }

        if (this.state.board?.theme) {
            document.documentElement.setAttribute('data-theme', this.state.board.theme);
        }
        this.notify();
        return this.state;
    },

    /**
     * Deep merge utility
     */
    mergeDeep(target, source) {
    const result = { ...target };

    for (const key in source) {
        if (
            source[key] &&
            typeof source[key] === 'object' &&
            !Array.isArray(source[key]) &&
            typeof target[key] === 'object' &&
            target[key] !== null &&
            !Array.isArray(target[key])
        ) {
            result[key] = this.mergeDeep(target[key], source[key]);
        } else {
            result[key] = source[key];
        }
    }

    return result;
},

    /**
     * Check system preferences
     */
 checkSystemPreferences() {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.state.settings.reducedMotion = prefersReducedMotion;

        const prefersHighContrast = window.matchMedia('(prefers-contrast: high)').matches;
        this.state.settings.highContrast = prefersHighContrast;

        if (!Persistence.loadState()?.board?.theme) {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            this.state.board.theme = prefersDark ? 'dark' : 'light';
        }
    },

    /**
     * Get current state
     */
    getState() {
        return this.state;
    },

    /**
     * Update state and persist
     */
    setState(updates) {
    this.state = this.mergeDeep(this.state, updates);

    // 🔥 Repair corrupted board
    if (!Array.isArray(this.state.board.tasks)) {
        this.state.board.tasks = [];
    }
    if (!Array.isArray(this.state.board.columns)) {
        this.state.board.columns = [];
    }
    if (!Array.isArray(this.state.activity)) {
        this.state.activity = [];
    }

    this.persist();
    this.notify();
    return this.state;
},

    /**
     * Subscribe to state changes
     */
    subscribe(callback) {
        this.subscribers.add(callback);
        return () => this.subscribers.delete(callback);
    },

    /**
     * Notify subscribers
     */
    notify() {
        this.subscribers.forEach(callback => {
            try {
                callback(this.state);
            } catch (error) {
                console.error('Subscriber error:', error);
            }
        });
    },

    /**
     * Persist state to localStorage
     */
    persist() {
        // Save state for the active user, or as a generic state if no user is active
        Persistence.saveState(this.state, this.activeUserId);
    },

    /**
     * Generate unique ID
     */
    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    },

    // === User Methods ===

    login(name, avatarColor) {
        const normalizedName = Persistence.normalizeUsername(name);

        // 1) Try to find an existing userId for this username
        let existingUserId = Persistence.findUserIdByName(normalizedName);
        if (!existingUserId) {
            // Fallback scan for older saves created before index existed
            existingUserId = Persistence.findUserIdByNameScan(normalizedName);
        }

        if (existingUserId) {
            // Existing user: load their state
            this.activeUserId = existingUserId;
            Persistence.saveLastUser(existingUserId);

            const userSavedState = Persistence.loadState(existingUserId) || {};
            let newStateForUser = JSON.parse(JSON.stringify(this.defaultState));
            newStateForUser = this.mergeDeep(newStateForUser, userSavedState);

            // Ensure user object exists and update avatar color if provided
            if (!newStateForUser.user) {
                newStateForUser.user = {
                    id: existingUserId,
                    name,
                    avatarColor,
                    createdAt: new Date().toISOString()
                };
            } else if (avatarColor && newStateForUser.user.avatarColor !== avatarColor) {
                newStateForUser.user.avatarColor = avatarColor;
            }

            // Keep users index up-to-date
            Persistence.addOrUpdateUserInIndex(newStateForUser.user);

            this.state = newStateForUser;
            this.persist();
            this.notify();
            return newStateForUser.user;
        }

        // 2) New user: create and index them
        const user = {
            id: this.generateId(),
            name,
            avatarColor,
            createdAt: new Date().toISOString()
        };

        this.activeUserId = user.id;
        Persistence.saveLastUser(user.id);
        Persistence.addOrUpdateUserInIndex(user);

        let newStateForUser = JSON.parse(JSON.stringify(this.defaultState));
        newStateForUser.user = user;

        this.state = newStateForUser;
        this.persist();
        this.notify();
        return user;
    },

    logout() {
        // Save current user's state before logging out
        this.persist();

        this.state.user = null;
        this.activeUserId = null;
        Persistence.removeLastUser(); // Clear last active user

        // Reset to default state (guest state)
        this.state = JSON.parse(JSON.stringify(this.defaultState));
        this.persist(); // Save the new default/guest state
        this.notify();
    },

    isLoggedIn() {
        return this.state?.user !== null;
    },

    getUser() {
        return this.state?.user;
    },

    // === Task Methods ===

    addTask(taskData) {
        const task = {
            id: this.generateId(),
            title: taskData.title,
            description: taskData.description || '',
            status: taskData.status || 'todo',
            priority: taskData.priority || 'medium',
            due: taskData.due || null,
            tags: this.parseTags(taskData.tags),
            completed: taskData.status === 'done',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        const tasks = [...this.state.board.tasks, task];
        this.setState({
            board: { ...this.state.board, tasks }
        });

        this.trackActivity('add');
        return task;
    },

    parseTags(tags) {
        if (!tags) return [];
        if (Array.isArray(tags)) return tags;
        return tags.split(',').map(t => t.trim()).filter(t => t.length > 0);
    },

    updateTask(taskId, updates) {
        const tasks = this.state.board.tasks.map(task => {
            if (task.id === taskId) {
                const updatedTask = {
                    ...task,
                    ...updates,
                    tags: updates.tags ? this.parseTags(updates.tags) : task.tags,
                    updatedAt: new Date().toISOString()
                };
                
                if (updates.status === 'done' && !task.completed) {
                    updatedTask.completed = true;
                    updatedTask.completedAt = new Date().toISOString();
                } else if (updates.status && updates.status !== 'done') {
                    updatedTask.completed = false;
                    updatedTask.completedAt = null;
                }
                
                return updatedTask;
            }
            return task;
        });

        this.setState({
            board: { ...this.state.board, tasks }
        });

        if (updates.completed || updates.status === 'done') {
            this.trackActivity('complete');
        }

        return tasks.find(t => t.id === taskId);
    },

    deleteTask(taskId) {
        const tasks = this.state.board.tasks.filter(task => task.id !== taskId);
        this.setState({
            board: { ...this.state.board, tasks }
        });
        this.trackActivity('delete');
    },

    moveTask(taskId, newStatus, newIndex = null) {
        let tasks = [...this.state.board.tasks];
        const taskIndex = tasks.findIndex(t => t.id === taskId);
        
        if (taskIndex === -1) return;

        const task = { 
            ...tasks[taskIndex], 
            status: newStatus, 
            completed: newStatus === 'done',
            completedAt: newStatus === 'done' ? new Date().toISOString() : null,
            updatedAt: new Date().toISOString() 
        };
        
        tasks.splice(taskIndex, 1);

        if (newIndex !== null && newIndex >= 0) {
            const columnTasks = tasks.filter(t => t.status === newStatus);
            if (newIndex < columnTasks.length) {
                const targetTask = columnTasks[newIndex];
                const insertIndex = tasks.findIndex(t => t.id === targetTask.id);
                tasks.splice(insertIndex, 0, task);
            } else {
                tasks.push(task);
            }
        } else {
            tasks.push(task);
        }

        this.setState({
            board: { ...this.state.board, tasks }
        });

        if (newStatus === 'done') {
            this.trackActivity('complete');
        }
    },

    reorderTask(taskId, direction) {
        const tasks = [...this.state.board.tasks];
        const task = tasks.find(t => t.id === taskId);
        if (!task) return false;

        const columnTasks = tasks.filter(t => t.status === task.status);
        const currentIndex = columnTasks.findIndex(t => t.id === taskId);
        const newIndex = currentIndex + direction;

        if (newIndex < 0 || newIndex >= columnTasks.length) return false;

        const targetTask = columnTasks[newIndex];
        const taskGlobalIndex = tasks.indexOf(task);
        const targetGlobalIndex = tasks.indexOf(targetTask);

        [tasks[taskGlobalIndex], tasks[targetGlobalIndex]] = [tasks[targetGlobalIndex], tasks[taskGlobalIndex]];

        this.setState({
            board: { ...this.state.board, tasks }
        });

        return true;
    },

    getTaskById(taskId) {
        return this.state.board.tasks.find(t => t.id === taskId);
    },

    getTasksByStatus(status) {
        return this.state.board.tasks.filter(task => task.status === status);
    },

    getTasksByDate(date) {
        const dateStr = typeof date === 'string' ? date : date.toISOString().split('T')[0];
        return this.state.board.tasks.filter(task => {
            if (!task.due) return false;
            return task.due.startsWith(dateStr);
        });
    },

    searchTasks(query) {
        if (!query || query.trim() === '') return this.state.board.tasks;
        
        const lowerQuery = query.toLowerCase().trim();
        return this.state.board.tasks.filter(task => {
            return (
                task.title.toLowerCase().includes(lowerQuery) ||
                (task.description && task.description.toLowerCase().includes(lowerQuery)) ||
                (task.tags && task.tags.some(tag => tag.toLowerCase().includes(lowerQuery)))
            );
        });
    },

    filterByTag(tag) {
        if (!tag) return this.state.board.tasks;
        return this.state.board.tasks.filter(task => {
            return task.tags && task.tags.includes(tag);
        });
    },

    getAllTags() {
        const tags = new Set();
        this.state.board.tasks.forEach(task => {
            if (task.tags) {
                task.tags.forEach(tag => tags.add(tag));
            }
        });
        return Array.from(tags).sort();
    },

    // === Statistics ===

    getStats() {
        const tasks = this.state.board.tasks;
        const now = new Date();
        
        return {
            total: tasks.length,
            todo: tasks.filter(t => t.status === 'todo').length,
            inProgress: tasks.filter(t => t.status === 'in-progress').length,
            review: tasks.filter(t => t.status === 'review').length,
            done: tasks.filter(t => t.status === 'done').length,
            overdue: tasks.filter(t => {
                if (!t.due || t.completed) return false;
                return new Date(t.due) < now;
            }).length,
            highPriority: tasks.filter(t => t.priority === 'high' && !t.completed).length
        };
    },

    // === Activity Tracking ===

    trackActivity(type) {
        const today = new Date().toISOString().split('T')[0];
        let activity = [...(this.state.activity || [])];
        
        const todayEntry = activity.find(a => a.date === today);
        
        if (todayEntry) {
            todayEntry.count = (todayEntry.count || 0) + 1;
            todayEntry.actions = todayEntry.actions || [];
            todayEntry.actions.push({ type, time: new Date().toISOString() });
        } else {
            activity.push({
                date: today,
                count: 1,
                actions: [{ type, time: new Date().toISOString() }]
            });
        }

        // Keep only last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        activity = activity.filter(a => new Date(a.date) >= thirtyDaysAgo);

        this.state.activity = activity;
        this.persist();
    },

    getWeeklyActivity() {
        const activity = this.state.activity || [];
        const result = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayActivity = activity.find(a => a.date === dateStr);
            result.push(dayActivity?.count || 0);
        }
        
        return result;
    },

    // === View & Theme ===

    setView(view) {
        this.setState({
            board: { ...this.state.board, view }
        });
    },

    getView() {
        return this.state.board?.view || 'kanban';
    },

    toggleTheme() {
        const currentTheme = this.state.board.theme;
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        this.setState({ board: { ...this.state.board, theme: newTheme } });
        return newTheme;
    },

    // === Theme Presets API ===
    listThemePresets() {
        return this.themePresets.map(p => ({ id: p.id, name: p.name, description: p.description, mode: p.mode }));
    },

    getThemePreset() {
        const id = this.state.settings?.themePreset;
        return this.themePresets.find(p => p.id === id) || null;
    },

    setThemePreset(presetId) {
        const preset = this.themePresets.find(p => p.id === presetId);
        if (!preset) {
            console.warn('Theme preset not found:', presetId);
            return false;
        }
        // Apply tokens and mode
        this.applyThemePresetTokens(preset.id);
        if (preset.mode) {
            document.documentElement.setAttribute('data-theme', preset.mode);
            this.state.board.theme = preset.mode;
        }
        this.state.settings.themePreset = preset.id;
        this.persist();
        this.notify();
        return true;
    },

    applyThemePresetTokens(presetId) {
        const preset = this.themePresets.find(p => p.id === presetId);
        if (!preset) return;
        const root = document.documentElement;
        const tokens = preset.tokens || {};
        Object.entries(tokens).forEach(([k, v]) => root.style.setProperty(k, v));
    },

    clearInlineThemeTokens() {
        const root = document.documentElement;
        // Remove any inline custom properties so tokens.css defaults apply
        // Only remove known tokens to avoid unintended side effects
        const keys = [
            '--bg', '--bg-alt', '--surface', '--surface-hover', '--surface-active', '--border', '--border-hover',
            '--text', '--text-secondary', '--text-muted', '--text-inverse', '--primary', '--primary-hover', '--accent',
            '--success', '--warning', '--danger', '--info', '--buddy-stroke'
        ];
        keys.forEach(k => root.style.removeProperty(k));
    },

    resetToAdaptiveTheme() {
        // Clear preset selection and inline overrides to use CSS defaults
        this.state.settings.themePreset = null;
        this.clearInlineThemeTokens();

        // Ensure data-theme is set based on current board.theme
        const mode = this.state.board?.theme || 'light';
        document.documentElement.setAttribute('data-theme', mode);

        this.persist();
        this.notify();
        return true;
    },

    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.setState({
            board: { ...this.state.board, theme }
        });
    },

    getTheme() {
        return this.state.board?.theme || 'light';
    },

    // === Columns ===

    getColumns() {
        return this.state.board?.columns || [];
    },

    getColumnById(columnId) {
        return this.state.board.columns.find(c => c.id === columnId);
    },

    // === Milestones ===

    checkMilestone() {
        const completedCount = this.state.board.tasks.filter(t => t.completed).length;
        const milestones = [5, 10, 25, 50, 100];
        
        for (const milestone of milestones) {
            if (completedCount === milestone) {
                return milestone;
            }
        }
        return null;
    }
};

// Make available globally
window.Store = Store;