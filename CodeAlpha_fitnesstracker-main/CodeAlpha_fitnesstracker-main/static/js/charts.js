const FitnessCharts = {
    stepsChart: null,
    workoutTypesChart: null,
    caloriesChart: null,

    isDark() {
        return document.documentElement.classList.contains('dark');
    },

    getGridColor() {
        return this.isDark() ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)';
    },

    getTextColor() {
        return this.isDark() ? '#94a3b8' : '#64748b';
    },

    initWeeklyStepsChart(labels, stepsData, stepGoal) {
        const ctx = document.getElementById('weeklyStepsChart');
        if (!ctx) return;

        if (this.stepsChart) {
            this.stepsChart.destroy();
        }

        const gridColor = this.getGridColor();
        const textColor = this.getTextColor();

        const chartCtx = ctx.getContext('2d');
        const gradient = chartCtx.createLinearGradient(0, 0, 0, 250);
        gradient.addColorStop(0, '#10b981');
        gradient.addColorStop(1, '#059669');

        this.stepsChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Steps',
                        data: stepsData,
                        backgroundColor: stepsData.map(v => v >= stepGoal ? '#10b981' : '#34d399'),
                        borderRadius: 8,
                        borderSkipped: false,
                        barThickness: 24,
                    },
                    {
                        label: 'Goal',
                        data: labels.map(() => stepGoal),
                        type: 'line',
                        borderColor: '#fb7185',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        pointRadius: 0,
                        fill: false,
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: this.isDark() ? '#1e293b' : '#0f172a',
                        titleColor: '#fff',
                        bodyColor: '#cbd5e1',
                        padding: 10,
                        borderRadius: 8,
                        callbacks: {
                            label: function(context) {
                                if (context.dataset.type === 'line') return `Goal: ${context.raw.toLocaleString()} steps`;
                                const pct = Math.round((context.raw / stepGoal) * 100);
                                return `Steps: ${context.raw.toLocaleString()} (${pct}% of goal)`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 11, weight: '500' } }
                    },
                    y: {
                        grid: { color: gridColor },
                        ticks: {
                            color: textColor,
                            font: { family: 'Plus Jakarta Sans', size: 10 },
                            callback: v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v
                        },
                        suggestedMax: Math.max(...stepsData, stepGoal) * 1.15
                    }
                }
            }
        });
    },

    initWorkoutTypesChart(labels, data) {
        const ctx = document.getElementById('workoutTypesChart');
        if (!ctx) return;

        if (this.workoutTypesChart) {
            this.workoutTypesChart.destroy();
        }

        const palette = [
            '#10b981',
            '#06b6d4',
            '#6366f1',
            '#f59e0b',
            '#ec4899',
            '#8b5cf6',
            '#f97316'
        ];

        this.workoutTypesChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: palette.slice(0, labels.length),
                    borderWidth: 2,
                    borderColor: this.isDark() ? '#0f172a' : '#ffffff',
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '72%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: this.isDark() ? '#1e293b' : '#0f172a',
                        titleColor: '#fff',
                        bodyColor: '#cbd5e1',
                        padding: 10,
                        borderRadius: 8,
                        callbacks: {
                            label: function(context) {
                                return ` ${context.label}: ${context.raw} min`;
                            }
                        }
                    }
                }
            }
        });

        const legendContainer = document.getElementById('workoutLegend');
        if (legendContainer) {
            legendContainer.innerHTML = labels.map((l, idx) => `
                <div class="flex items-center space-x-1.5 overflow-hidden text-ellipsis whitespace-nowrap">
                    <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background-color: ${palette[idx % palette.length]}"></span>
                    <span class="truncate">${l}: <strong class="text-slate-800 dark:text-slate-200">${data[idx]}m</strong></span>
                </div>
            `).join('');
        }
    },

    initWeeklyCaloriesChart(labels, caloriesData) {
        const ctx = document.getElementById('weeklyCaloriesChart');
        if (!ctx) return;

        if (this.caloriesChart) {
            this.caloriesChart.destroy();
        }

        const chartCtx = ctx.getContext('2d');
        const gradient = chartCtx.createLinearGradient(0, 0, 0, 200);
        gradient.addColorStop(0, 'rgba(244, 63, 94, 0.45)');
        gradient.addColorStop(1, 'rgba(244, 63, 94, 0.0)');

        const gridColor = this.getGridColor();
        const textColor = this.getTextColor();

        this.caloriesChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Total Calories Burned',
                    data: caloriesData,
                    borderColor: '#f43f5e',
                    backgroundColor: gradient,
                    fill: true,
                    tension: 0.38,
                    borderWidth: 3,
                    pointBackgroundColor: '#f43f5e',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: this.isDark() ? '#1e293b' : '#0f172a',
                        titleColor: '#fff',
                        bodyColor: '#cbd5e1',
                        padding: 10,
                        borderRadius: 8,
                        callbacks: {
                            label: (context) => `Burned: ${context.raw} kcal`
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 11 } }
                    },
                    y: {
                        grid: { color: gridColor },
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 10 } },
                        beginAtZero: true
                    }
                }
            }
        });
    },

    refreshTheme() {
        if (this.stepsChart) this.stepsChart.update();
        if (this.workoutTypesChart) this.workoutTypesChart.update();
        if (this.caloriesChart) this.caloriesChart.update();
    }
};
