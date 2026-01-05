/**
 * Chart Utilities
 * Lightweight SVG charts for dashboard
 */

const Charts = {
    /**
     * Create a mini donut chart
     */
    createDonut(container, value, max, color) {
        if (!container) return;

        const size = 40;
        const strokeWidth = 6;
        const radius = (size - strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        const percentage = max > 0 ? value / max : 0;
        const offset = circumference * (1 - percentage);

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', size);
        svg.setAttribute('height', size);
        svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
        svg.setAttribute('aria-hidden', 'true');

        // Background circle
        const bgCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        bgCircle.setAttribute('cx', size / 2);
        bgCircle.setAttribute('cy', size / 2);
        bgCircle.setAttribute('r', radius);
        bgCircle.setAttribute('fill', 'none');
        bgCircle.setAttribute('stroke', 'var(--border)');
        bgCircle.setAttribute('stroke-width', strokeWidth);

        // Value circle
        const valueCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        valueCircle.setAttribute('cx', size / 2);
        valueCircle.setAttribute('cy', size / 2);
        valueCircle.setAttribute('r', radius);
        valueCircle.setAttribute('fill', 'none');
        valueCircle.setAttribute('stroke', color);
        valueCircle.setAttribute('stroke-width', strokeWidth);
        valueCircle.setAttribute('stroke-linecap', 'round');
        valueCircle.setAttribute('stroke-dasharray', circumference);
        valueCircle.setAttribute('stroke-dashoffset', offset);
        valueCircle.setAttribute('transform', `rotate(-90 ${size / 2} ${size / 2})`);
        valueCircle.style.transition = 'stroke-dashoffset 0.5s ease-out';

        svg.appendChild(bgCircle);
        svg.appendChild(valueCircle);

        container.innerHTML = '';
        container.appendChild(svg);
    },

    /**
     * Create a sparkline chart
     */
    createSparkline(container, data, color = 'var(--primary)') {
        if (!container || !data || data.length === 0) return;

        const width = container.offsetWidth || 200;
        const height = container.offsetHeight || 40;
        const padding = 4;

        const max = Math.max(...data, 1);
        const min = Math.min(...data, 0);
        const range = max - min || 1;

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '100%');
        svg.setAttribute('height', '100%');
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
        svg.setAttribute('preserveAspectRatio', 'none');
        svg.setAttribute('aria-hidden', 'true');

        // Create path data
        const stepX = (width - padding * 2) / (data.length - 1);
        let pathD = '';
        let areaD = '';

        data.forEach((value, index) => {
            const x = padding + index * stepX;
            const y = height - padding - ((value - min) / range) * (height - padding * 2);

            if (index === 0) {
                pathD = `M ${x} ${y}`;
                areaD = `M ${x} ${height - padding} L ${x} ${y}`;
            } else {
                pathD += ` L ${x} ${y}`;
                areaD += ` L ${x} ${y}`;
            }

            if (index === data.length - 1) {
                areaD += ` L ${x} ${height - padding} Z`;
            }
        });

        // Area fill
        const area = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        area.setAttribute('d', areaD);
        area.setAttribute('fill', color);
        area.setAttribute('fill-opacity', '0.1');

        // Line
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        line.setAttribute('d', pathD);
        line.setAttribute('fill', 'none');
        line.setAttribute('stroke', color);
        line.setAttribute('stroke-width', '2');
        line.setAttribute('stroke-linecap', 'round');
        line.setAttribute('stroke-linejoin', 'round');

        // Animate line
        const length = line.getTotalLength?.() || 500;
        line.style.strokeDasharray = length;
        line.style.strokeDashoffset = length;
        line.style.animation = 'drawLine 1s ease-out forwards';

        // Add dots for each data point
        const dots = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        data.forEach((value, index) => {
            const x = padding + index * stepX;
            const y = height - padding - ((value - min) / range) * (height - padding * 2);

            const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            dot.setAttribute('cx', x);
            dot.setAttribute('cy', y);
            dot.setAttribute('r', '3');
            dot.setAttribute('fill', color);
            dot.style.opacity = '0';
            dot.style.animation = `fadeIn 0.3s ease-out ${0.8 + index * 0.1}s forwards`;

            dots.appendChild(dot);
        });

        svg.appendChild(area);
        svg.appendChild(line);
        svg.appendChild(dots);

        // Add CSS animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes drawLine {
                to { stroke-dashoffset: 0; }
            }
        `;
        svg.appendChild(style);

        container.innerHTML = '';
        container.appendChild(svg);
    },

    /**
     * Create a progress bar
     */
    createProgressBar(container, value, max, color = 'var(--primary)') {
        if (!container) return;

        const percentage = max > 0 ? (value / max) * 100 : 0;

        const wrapper = document.createElement('div');
        wrapper.className = 'progress-bar-wrapper';
        wrapper.style.cssText = `
            width: 100%;
            height: 8px;
            background: var(--border);
            border-radius: var(--radius-full);
            overflow: hidden;
        `;

        const bar = document.createElement('div');
        bar.className = 'progress-bar-fill';
        bar.style.cssText = `
            width: 0%;
            height: 100%;
            background: ${color};
            border-radius: var(--radius-full);
            transition: width 0.5s ease-out;
        `;

        wrapper.appendChild(bar);
        container.innerHTML = '';
        container.appendChild(wrapper);

        // Animate
        requestAnimationFrame(() => {
            bar.style.width = `${percentage}%`;
        });
    },

    /**
     * Update dashboard charts
     */
    updateDashboard() {
        const stats = Store.getStats();
        const total = stats.total || 1;

        // Update stat values
        document.getElementById('stat-todo').textContent = stats.todo;
        document.getElementById('stat-progress').textContent = stats.inProgress;
        document.getElementById('stat-done').textContent = stats.done;

        // Update donut charts
        this.createDonut(
            document.getElementById('chart-todo'),
            stats.todo,
            total,
            'var(--primary)'
        );

        this.createDonut(
            document.getElementById('chart-progress'),
            stats.inProgress,
            total,
            'var(--warning)'
        );

        this.createDonut(
            document.getElementById('chart-done'),
            stats.done,
            total,
            'var(--success)'
        );

        // Update sparkline
        const activity = Store.getWeeklyActivity();
        this.createSparkline(
            document.getElementById('activity-sparkline'),
            activity,
            'var(--info)'
        );
    }
};

// Make available globally
window.Charts = Charts;