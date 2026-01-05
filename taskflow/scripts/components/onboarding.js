/**
 * Onboarding Component
 * Guided tour for new users
 */

const Onboarding = {
    modal: null,
    currentSlide: 0,
    totalSlides: 5,

    /**
     * Initialize onboarding
     */
    init() {
        this.modal = document.getElementById('onboarding-modal');
        this.setupEventListeners();
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Skip button
        this.modal?.querySelector('.onboarding-skip')?.addEventListener('click', () => {
            this.close();
        });

        // Previous button
        document.getElementById('onboarding-prev')?.addEventListener('click', () => {
            this.prevSlide();
        });

        // Next button
        document.getElementById('onboarding-next')?.addEventListener('click', () => {
            this.nextSlide();
        });

        // Finish button
        document.getElementById('onboarding-finish')?.addEventListener('click', () => {
            this.close();
        });

        // Dot navigation
        this.modal?.querySelectorAll('.dot').forEach(dot => {
            dot.addEventListener('click', () => {
                this.goToSlide(parseInt(dot.dataset.slide));
            });
        });

        // Backdrop click
        this.modal?.querySelector('.onboarding-backdrop')?.addEventListener('click', () => {
            this.close();
        });

        // Keyboard navigation
        this.modal?.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') this.nextSlide();
            if (e.key === 'ArrowLeft') this.prevSlide();
            if (e.key === 'Escape') this.close();
        });
    },

    /**
     * Start onboarding
     */
    start() {
        if (!this.modal) return;
        
        this.currentSlide = 0;
        this.modal.hidden = false;
        this.updateSlide();
        
        // Focus for accessibility
        this.modal.focus();
    },

    /**
     * Close onboarding
     */
    close() {
        if (!this.modal) return;
        
        this.modal.hidden = true;
        Persistence.completeOnboarding();
        
        // Show buddy tip
        if (window.Buddy) {
            setTimeout(() => {
                Buddy.showTip('Welcome! I\'m here if you need help. Press ? for shortcuts!');
            }, 1000);
        }
    },

    /**
     * Go to next slide
     */
    nextSlide() {
        if (this.currentSlide < this.totalSlides - 1) {
            this.currentSlide++;
            this.updateSlide();
        }
    },

    /**
     * Go to previous slide
     */
    prevSlide() {
        if (this.currentSlide > 0) {
            this.currentSlide--;
            this.updateSlide();
        }
    },

    /**
     * Go to specific slide
     */
    goToSlide(index) {
        if (index >= 0 && index < this.totalSlides) {
            this.currentSlide = index;
            this.updateSlide();
        }
    },

    /**
     * Update slide display
     */
    updateSlide() {
        const slides = this.modal?.querySelectorAll('.onboarding-slide');
        const dots = this.modal?.querySelectorAll('.dot');
        const prevBtn = document.getElementById('onboarding-prev');
        const nextBtn = document.getElementById('onboarding-next');
        const finishBtn = document.getElementById('onboarding-finish');

        // Update slides
        slides?.forEach((slide, index) => {
            slide.classList.toggle('active', index === this.currentSlide);
        });

        // Update dots
        dots?.forEach((dot, index) => {
            dot.classList.toggle('active', index === this.currentSlide);
        });

        // Update buttons
        if (prevBtn) {
            prevBtn.hidden = this.currentSlide === 0;
        }

        if (nextBtn && finishBtn) {
            const isLast = this.currentSlide === this.totalSlides - 1;
            nextBtn.hidden = isLast;
            finishBtn.hidden = !isLast;
        }
    }
};

// Make available globally
window.Onboarding = Onboarding;