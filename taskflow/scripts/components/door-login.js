/**
 * Door Login Component - Enhanced Version
 */

const DoorLogin = {
    loginScreen: null,
    app: null,
    form: null,
    selectedColor: '#6366f1',
    isAnimating: false,

    init() {
        this.loginScreen = document.getElementById('login-screen');
        this.app = document.getElementById('app');
        this.form = document.getElementById('login-form');

        this.setupEventListeners();
        this.setupColorPicker();
        this.setupInputEffects();

        // Check if already logged in
        if (Store.isLoggedIn()) {
            this.showApp(false);
        }
    },

    setupEventListeners() {
        this.form?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        document.getElementById('logout-btn')?.addEventListener('click', () => {
            this.handleLogout();
        });
    },

    setupColorPicker() {
        const colorOptions = document.querySelectorAll('.color-option');
        const previewAvatar = document.getElementById('preview-avatar');
        const loginAvatar = document.getElementById('login-avatar');
        
        colorOptions.forEach(option => {
            option.addEventListener('click', () => {
                // Update selection
                colorOptions.forEach(opt => {
                    opt.classList.remove('selected');
                    opt.setAttribute('aria-checked', 'false');
                });
                option.classList.add('selected');
                option.setAttribute('aria-checked', 'true');
                this.selectedColor = option.dataset.color;

                // Update preview avatar
                if (previewAvatar) {
                    previewAvatar.style.background = this.selectedColor;
                    previewAvatar.style.boxShadow = `0 4px 12px ${this.selectedColor}40`;
                }

                // Update door avatar
                if (loginAvatar) {
                    loginAvatar.style.setProperty('--avatar-color', this.selectedColor);
                    const body = loginAvatar.querySelector('.avatar-body');
                    const head = loginAvatar.querySelector('.avatar-head');
                    const arms = loginAvatar.querySelectorAll('.avatar-arm');
                    
                    if (body) body.style.background = this.selectedColor;
                    if (head) head.style.background = this.selectedColor;
                    arms.forEach(arm => arm.style.background = this.selectedColor);
                }
            });

            // Keyboard support
            option.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    option.click();
                }
            });
        });
    },

    setupInputEffects() {
        const usernameInput = document.getElementById('username');
        const previewAvatar = document.getElementById('preview-avatar');
        const previewInitial = previewAvatar?.querySelector('.preview-initial');

        usernameInput?.addEventListener('input', () => {
            const value = usernameInput.value.trim();
            if (previewInitial) {
                previewInitial.textContent = value ? value.charAt(0).toUpperCase() : '?';
            }
        });

        usernameInput?.addEventListener('focus', () => {
            usernameInput.parentElement?.classList.add('focused');
        });

        usernameInput?.addEventListener('blur', () => {
            usernameInput.parentElement?.classList.remove('focused');
        });
    },

    handleLogin() {
        if (this.isAnimating) return;

        const usernameInput = document.getElementById('username');
        const username = usernameInput?.value.trim();

        if (!username || username.length < 2) {
            usernameInput?.focus();
            usernameInput?.classList.add('error');
            usernameInput.style.animation = 'shake 0.5s ease-in-out';
            usernameInput.addEventListener('animationend', () => {
                usernameInput.style.animation = '';
            }, { once: true });
            
            if (window.Toast) {
                Toast.show('Please enter your name (at least 2 characters)', 'error');
            }
            return;
        }

        usernameInput?.classList.remove('error');
        this.isAnimating = true;

        // Add loading state
        const loginBtn = document.getElementById('login-btn');
        loginBtn?.classList.add('loading');

        // Login user
        Store.login(username, this.selectedColor);

        // Animate door opening
        this.animateDoorOpen(() => {
            loginBtn?.classList.remove('loading');
            this.showApp(true);
            this.isAnimating = false;

            // Welcome toast
            if (window.Toast) {
                Toast.show(`Welcome, ${username}! 🎉`, 'success');
            }

            // Show onboarding if first time
            if (!Persistence.isOnboardingCompleted()) {
                setTimeout(() => {
                    if (window.Onboarding) {
                        Onboarding.start();
                    }
                }, 800);
            }
        });
    },

    animateDoorOpen(callback) {
        const reducedMotion = Store.getState()?.settings?.reducedMotion;
        
        if (reducedMotion) {
            callback?.();
            return;
        }

        this.loginScreen?.classList.add('door-opening');

        setTimeout(() => {
            callback?.();
            this.loginScreen?.classList.remove('door-opening');
        }, 1000);
    },

    handleLogout() {
        if (this.isAnimating) return;
        this.isAnimating = true;

        // Close any open panels
        if (window.TokenEditor) TokenEditor.close();
        if (window.ShortcutsDrawer) ShortcutsDrawer.close();
        if (window.TaskModal) TaskModal.close();

        const reducedMotion = Store.getState()?.settings?.reducedMotion;
        const duration = reducedMotion ? 0 : 500;

        // Fade out app
        this.app.style.opacity = '0';
        this.app.style.transition = `opacity ${duration}ms ease-out`;

        setTimeout(() => {
            this.app.classList.add('hidden');
            this.app.setAttribute('aria-hidden', 'true');

            // Show login screen
            this.loginScreen.classList.remove('hidden');
            this.loginScreen.setAttribute('aria-hidden', 'false');
            this.loginScreen.style.opacity = '0';

            requestAnimationFrame(() => {
                this.loginScreen.style.transition = `opacity ${duration}ms ease-out`;
                this.loginScreen.style.opacity = '1';
            });

            // Logout user
            Store.logout();
            
            // Reset form
            this.form?.reset();
            const previewInitial = document.querySelector('.preview-initial');
            if (previewInitial) previewInitial.textContent = '?';

            this.isAnimating = false;

            if (window.Toast) {
                Toast.show('See you next time! 👋', 'info');
            }
        }, duration);
    },

    showApp(animate = true) {
        const reducedMotion = Store.getState()?.settings?.reducedMotion;
        const duration = (animate && !reducedMotion) ? 500 : 0;

        this.loginScreen.style.opacity = '0';
        this.loginScreen.style.transition = `opacity ${duration}ms ease-out`;

        setTimeout(() => {
            this.loginScreen.classList.add('hidden');
            this.loginScreen.setAttribute('aria-hidden', 'true');

            this.app.classList.remove('hidden');
            this.app.setAttribute('aria-hidden', 'false');
            this.app.style.opacity = '0';

            requestAnimationFrame(() => {
                this.app.style.transition = `opacity ${duration}ms ease-out`;
                this.app.style.opacity = '1';
            });

            this.updateHeader();
            this.initializeApp();
        }, duration);
    },

    updateHeader() {
        const user = Store.getUser();
        if (!user) return;

        const avatarEl = document.getElementById('header-avatar');
        const usernameEl = document.getElementById('header-username');

        if (avatarEl) {
            avatarEl.style.backgroundColor = user.avatarColor;
            avatarEl.textContent = user.name.charAt(0).toUpperCase();
        }

        if (usernameEl) {
            usernameEl.textContent = user.name;
        }
    },

    /**
     * Initialize app components
     */
    initializeApp() {
        // Initialize all components
        if (window.Board) Board.init();
        if (window.ListView) ListView.init();
        if (window.CalendarView) CalendarView.init();
        if (window.Charts) Charts.updateDashboard();
        if (window.ViewToggle) ViewToggle.init();
        if (window.TokenEditor) TokenEditor.init();
        if (window.Buddy) Buddy.init();
        if (window.ShortcutsDrawer) ShortcutsDrawer.init();

        // Update tags
        this.updateFilterTags();
    },

    /**
     * Update filter tags
     */
    updateFilterTags() {
        const container = document.getElementById('filter-tags');
        if (!container) return;

        const tags = Store.getAllTags();
        
        container.innerHTML = tags.map(tag => `
            <button class="filter-tag" data-tag="${tag}">${tag}</button>
        `).join('');

        // Add click handlers
        container.querySelectorAll('.filter-tag').forEach(btn => {
            btn.addEventListener('click', () => {
                btn.classList.toggle('active');
                const activeTags = [...container.querySelectorAll('.filter-tag.active')]
                    .map(b => b.dataset.tag);
                
                if (window.Board) {
                    Board.filterByTags(activeTags);
                }
            });
        });
    },

    /**
     * Shake input for validation error
     */
    shakeInput(input) {
        if (!input) return;
        
        input.style.animation = 'shake 0.5s ease-in-out';
        input.addEventListener('animationend', () => {
            input.style.animation = '';
        }, { once: true });
    }
};

// Make available globally
window.DoorLogin = DoorLogin;