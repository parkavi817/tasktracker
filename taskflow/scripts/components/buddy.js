/**
 * UX Buddy Component
 * Helpful assistant with tips and shortcuts
 */

const Buddy = {
    container: null,
    content: null,
    isOpen: false,
    faceEl: null,
    mouthEl: null,
    eyesEl: null,
    expressionTimer: null,

    tips: [
        'Press <kbd>N</kbd> to create a new task instantly!',
        'Use <kbd>/</kbd> or <kbd>F</kbd> to search tasks.',
        'Drag tasks or use <kbd>Shift</kbd> + Arrow keys.',
        'Press <kbd>T</kbd> for light/dark mode.',
        'Press <kbd>D</kbd> to open the Design System editor.',
        'Export your data anytime from the user menu.',
        'Press <kbd>?</kbd> to see all keyboard shortcuts.',
        'Your data stays safe in your browser!'
    ],

    currentTipIndex: 0,

    init() {
        this.container = document.getElementById('ux-buddy');
        this.content = document.getElementById('buddy-content');
        this.faceEl = this.container?.querySelector('.buddy-face') || null;
        this.mouthEl = this.container?.querySelector('.buddy-mouth') || null;

        this.setupEventListeners();
        this.neutral();

        setTimeout(() => {
            this.showRandomTip();
        }, 5000);
    },

    setupEventListeners() {
        this.container?.querySelector('.buddy-toggle')?.addEventListener('click', () => {
            this.toggle();
        });

        this.container?.querySelector('.buddy-close')?.addEventListener('click', () => {
            this.close();
        });

        document.addEventListener('click', (e) => {
            if (this.isOpen && !this.container?.contains(e.target)) {
                this.close();
            }
        });
    },

    toggle() {
        this.isOpen ? this.close() : this.open();
    },

    open() {
        if (!this.content) return;
        this.content.hidden = false;
        this.isOpen = true;
        this.hideNotification();
    },

    close() {
        if (!this.content) return;
        this.content.hidden = true;
        this.isOpen = false;
    },

    showTip(message) {
        const messageEl = document.getElementById('buddy-message');
        if (messageEl) messageEl.innerHTML = message;
        this.showNotification();
    },

    showRandomTip() {
        const tip = this.tips[Math.floor(Math.random() * this.tips.length)];
        this.showTip(tip);
    },

    showNotification() {
        const badge = this.container?.querySelector('.buddy-notification');
        if (badge) badge.hidden = false;
    },

    hideNotification() {
        const badge = this.container?.querySelector('.buddy-notification');
        if (badge) badge.hidden = true;
    },

    celebrate(message) {
        this.showTip(`🎉 ${message}`);
        this.open();
        this.smile();
    },

    smile(duration = 1500) {
        this.setExpressionTemp('smile', duration);
    },

    sulk(duration = 1500) {
        this.setExpressionTemp('sulk', duration);
    },

    neutral() {
        this.setExpression('neutral');
    },

    setExpressionTemp(type, duration) {
        this.setExpression(type);
        clearTimeout(this.expressionTimer);
        this.expressionTimer = setTimeout(() => this.neutral(), duration);
    },

    setExpression(type) {
        if (!this.mouthEl || !this.faceEl) return;

        this.mouthEl.style.transition = 'all var(--transition-fast)';
        this.mouthEl.style.width = '12px';
        this.mouthEl.style.left = '50%';
        this.mouthEl.style.transform = 'translateX(-50%)';

        if (type === 'smile') {
            this.mouthEl.style.height = '6px';
            this.mouthEl.style.border = 'none';
            this.mouthEl.style.borderBottom = `2px solid var(--buddy-stroke)`;
            this.mouthEl.style.borderLeft = `2px solid var(--buddy-stroke)`;
            this.mouthEl.style.borderRight = `2px solid var(--buddy-stroke)`;
            this.mouthEl.style.borderRadius = '0 0 12px 12px';
        } 
        else if (type === 'sulk') {
            this.mouthEl.style.height = '6px';
            this.mouthEl.style.border = 'none';
            this.mouthEl.style.borderTop = `2px solid var(--buddy-stroke)`;
            this.mouthEl.style.borderLeft = `2px solid var(--buddy-stroke)`;
            this.mouthEl.style.borderRight = `2px solid var(--buddy-stroke)`;
            this.mouthEl.style.borderRadius = '12px 12px 0 0';
        } 
        else {
            this.mouthEl.style.height = '0px';
            this.mouthEl.style.border = 'none';
            this.mouthEl.style.borderTop = `2px solid var(--buddy-stroke)`;
            this.mouthEl.style.borderRadius = '0';
        }
    }
};

window.Buddy = Buddy;
