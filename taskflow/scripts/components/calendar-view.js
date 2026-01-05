/**
 * Calendar View Component
 * Renders and manages the calendar view
 */

const CalendarView = {
    container: null,
    currentDate: new Date(),

    /**
     * Initialize calendar view
     */
    init() {
        this.container = document.getElementById('calendar-grid');
        this.setupEventListeners();
        this.render();
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        document.querySelector('.calendar-nav.prev')?.addEventListener('click', () => {
            this.navigateMonth(-1);
        });

        document.querySelector('.calendar-nav.next')?.addEventListener('click', () => {
            this.navigateMonth(1);
        });
    },

    /**
     * Navigate to previous/next month
     */
    navigateMonth(direction) {
        this.currentDate.setMonth(this.currentDate.getMonth() + direction);
        this.render();
    },

    /**
     * Render the calendar
     */
    render() {
        if (!this.container) return;

        // Update title
        const title = document.getElementById('calendar-title');
        if (title) {
            title.textContent = this.currentDate.toLocaleDateString('en-US', { 
                month: 'long', 
                year: 'numeric' 
            });
        }

        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        // Get first day of month and total days
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startingDay = firstDay.getDay();
        const totalDays = lastDay.getDate();

        // Get previous month's days to fill
        const prevMonthLastDay = new Date(year, month, 0).getDate();

        // Today's date for highlighting
        const today = new Date();
        const isCurrentMonth = today.getMonth() === month && today.getFullYear() === year;

        let html = '';

        // Day headers
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        html += dayNames.map(day => 
            `<div class="calendar-day-header">${day}</div>`
        ).join('');

        // Previous month days
        for (let i = startingDay - 1; i >= 0; i--) {
            const day = prevMonthLastDay - i;
            const date = new Date(year, month - 1, day);
            html += this.renderDay(date, true);
        }

        // Current month days
        for (let day = 1; day <= totalDays; day++) {
            const date = new Date(year, month, day);
            const isToday = isCurrentMonth && day === today.getDate();
            html += this.renderDay(date, false, isToday);
        }

        // Next month days to fill the grid
        const remainingDays = 42 - (startingDay + totalDays);
        for (let day = 1; day <= remainingDays; day++) {
            const date = new Date(year, month + 1, day);
            html += this.renderDay(date, true);
        }

        this.container.innerHTML = html;

        // Add click handlers for tasks
        this.container.querySelectorAll('.calendar-task').forEach(task => {
            task.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = task.dataset.taskId;
                if (window.TaskModal) TaskModal.open(taskId);
            });
        });

        // Add click handlers for days
        this.container.querySelectorAll('.calendar-day:not(.other-month)').forEach(day => {
            day.addEventListener('click', () => {
                const date = day.dataset.date;
                if (window.TaskModal) TaskModal.open(null, 'todo', date);
            });
        });
    },

    /**
     * Render a single day
     */
    renderDay(date, isOtherMonth = false, isToday = false) {
        // Use local date string to avoid UTC offset shifting the day
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        const tasks = Store.getTasksByDate(dateStr);
        const hasTasksClass = tasks.length > 0 ? ' has-tasks' : '';

        let classNames = 'calendar-day';
        if (isOtherMonth) classNames += ' other-month';
        if (isToday) classNames += ' today';
        classNames += hasTasksClass;

        const displayTasks = tasks.slice(0, 3);
        const remainingCount = tasks.length - 3;

        return `
            <div class="${classNames}" data-date="${dateStr}">
                <span class="calendar-date">${date.getDate()}</span>
                <div class="calendar-tasks">
                    ${displayTasks.map(task => `
                        <div class="calendar-task ${task.priority}" data-task-id="${task.id}">
                            ${Card.escapeHtml(task.title)}
                        </div>
                    `).join('')}
                    ${remainingCount > 0 ? `
                        <span class="calendar-more">+${remainingCount} more</span>
                    ` : ''}
                </div>
            </div>
        `;
    },

    /**
     * Go to today
     */
    goToToday() {
        this.currentDate = new Date();
        this.render();
    }
};

// Make available globally
window.CalendarView = CalendarView;