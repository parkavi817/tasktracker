/**
 * Persistence Utilities
 * Handles localStorage operations with error handling and validation
 */

const BASE_STORAGE_KEY = 'taskflow-data-v1';
const TOKENS_KEY = 'taskflow-tokens-v1';
const ONBOARDING_KEY = 'taskflow-onboarding-v1';
const LAST_USER_KEY = 'taskflow-last-user'; // New key to store last active user ID
const USERS_INDEX_KEY = 'taskflow-users-index-v1'; // Maps normalized username -> userId

const Persistence = {
    /**
     * Save data to localStorage
     */
    save(key, data) {
        try {
            const serialized = JSON.stringify(data);
            localStorage.setItem(key, serialized);
            return true;
        } catch (error) {
            console.error('Failed to save data:', error);
            return false;
        }
    },

    /**
     * Load data from localStorage
     */
    load(key) {
        try {
            const serialized = localStorage.getItem(key);
            if (serialized === null) return null;
            return JSON.parse(serialized);
        } catch (error) {
            console.error('Failed to load data:', error);
            return null;
        }
    },

    /**
     * Remove data from localStorage
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Failed to remove data:', error);
            return false;
        }
    },

    /**
     * Save app state
     */
    saveState(state, userId) {
        const key = userId ? `${BASE_STORAGE_KEY}-${userId}` : BASE_STORAGE_KEY; // Use base key for guest/no user
        return this.save(key, state);
    },

    /**
     * Load app state
     */
    loadState(userId) {
        const key = userId ? `${BASE_STORAGE_KEY}-${userId}` : BASE_STORAGE_KEY; // Use base key for guest/no user
        return this.load(key);
    },

    /**
     * Save custom tokens
     */
    saveTokens(tokens) {
        return this.save(TOKENS_KEY, tokens);
    },

    /**
     * Load custom tokens
     */
    loadTokens() {
        return this.load(TOKENS_KEY);
    },

    /**
     * Mark onboarding as completed
     */
    completeOnboarding() {
        return this.save(ONBOARDING_KEY, { completed: true, date: new Date().toISOString() });
    },

    /**
     * Check if onboarding is completed
     */
    isOnboardingCompleted() {
        const data = this.load(ONBOARDING_KEY);
        return data?.completed === true;
    },

    /**
     * Export all data as JSON
     */
    exportData() {
        const state = this.loadState();
        const tokens = this.loadTokens();
        
        const exportData = {
            version: '1.0',
            exportedAt: new Date().toISOString(),
            state,
            tokens
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `taskflow-export-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },

    /**
     * Import data from JSON file
     */
    async importData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    
                    if (!data.version || !data.state) {
                        reject(new Error('Invalid import file format'));
                        return;
                    }

                    if (data.state) {
                        this.saveState(data.state);
                    }
                    
                    if (data.tokens) {
                        this.saveTokens(data.tokens);
                    }

                    resolve(data);
                } catch (error) {
                    reject(new Error('Failed to parse import file'));
                }
            };

            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    },

    /**
     * Clear all app data
     */
    clearAll(userId) {
        const key = userId ? `${BASE_STORAGE_KEY}-${userId}` : BASE_STORAGE_KEY;
        this.remove(key); // Clear user-specific state or base state
        this.remove(TOKENS_KEY);
        this.remove(ONBOARDING_KEY);
        this.remove(LAST_USER_KEY); // Clear last user as well
        this.remove(USERS_INDEX_KEY); // Clear users index
    },

    /**
     * Get storage usage info
     */
    getStorageInfo() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage.getItem(key).length * 2; // UTF-16 = 2 bytes per char
            }
        }
        return {
            used: total,
            usedFormatted: this.formatBytes(total),
            // 5MB is typical localStorage limit
            available: 5 * 1024 * 1024 - total,
            percentUsed: ((total / (5 * 1024 * 1024)) * 100).toFixed(2)
        };
    },

    /**
     * Format bytes to human readable
     */
    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    /**
     * Save the ID of the last active user
     */
    saveLastUser(userId) {
        return this.save(LAST_USER_KEY, { userId });
    },

    /**
     * Load the ID of the last active user
     */
    loadLastUser() {
        const data = this.load(LAST_USER_KEY);
        return data?.userId || null;
    },

    /**
     * Remove the last active user ID
     */
    removeLastUser() {
        return this.remove(LAST_USER_KEY);
    },

    /**
     * Normalize a username for consistent lookups
     */
    normalizeUsername(name) {
        return (name || '').trim().toLowerCase();
    },

    /**
     * Users index helpers (username -> userId)
     */
    getUsersIndex() {
        return this.load(USERS_INDEX_KEY) || {};
    },

    saveUsersIndex(index) {
        return this.save(USERS_INDEX_KEY, index || {});
    },

    addOrUpdateUserInIndex(user) {
        if (!user || !user.name || !user.id) return false;
        const index = this.getUsersIndex();
        index[this.normalizeUsername(user.name)] = user.id;
        return this.saveUsersIndex(index);
    },

    /**
     * Find an existing userId by username using the index
     */
    findUserIdByName(name) {
        const index = this.getUsersIndex();
        return index[this.normalizeUsername(name)] || null;
    },

    /**
     * Fallback: scan localStorage for any saved user state matching the name
     * Useful for migrating older saves created before the index existed
     */
    findUserIdByNameScan(name) {
        const target = this.normalizeUsername(name);
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (!key) continue;
                if (key.startsWith(`${BASE_STORAGE_KEY}-`)) {
                    const state = this.load(key);
                    const savedName = state?.user?.name ? this.normalizeUsername(state.user.name) : null;
                    if (savedName && savedName === target) {
                        return state.user.id || key.substring(`${BASE_STORAGE_KEY}-`.length);
                    }
                }
            }
        } catch (e) {
            console.warn('User scan failed:', e);
        }
        return null;
    }
};

// Make available globally
window.Persistence = Persistence;