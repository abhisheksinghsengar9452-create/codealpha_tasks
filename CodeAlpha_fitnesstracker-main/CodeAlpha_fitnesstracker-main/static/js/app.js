document.addEventListener('DOMContentLoaded', () => {
    let userProfile = null;
    let todayData = null;
    let allWorkouts = [];
    let currentFilter = 'ALL';

    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const headerCurrentDate = document.getElementById('headerCurrentDate');
    const userNameGreeting = document.getElementById('userNameGreeting');
    const userStreakDays = document.getElementById('userStreakDays');

    const stepsCount = document.getElementById('stepsCount');
    const stepsGoal = document.getElementById('stepsGoal');
    const stepsPercentBadge = document.getElementById('stepsPercentBadge');
    const stepsProgressBar = document.getElementById('stepsProgressBar');
    const stepsDistance = document.getElementById('stepsDistance');
    const stepsCalories = document.getElementById('stepsCalories');

    const caloriesBurnedCount = document.getElementById('caloriesBurnedCount');
    const caloriesGoal = document.getElementById('caloriesGoal');
    const caloriesPercentBadge = document.getElementById('caloriesPercentBadge');
    const caloriesProgressBar = document.getElementById('caloriesProgressBar');
    const workoutCaloriesVal = document.getElementById('workoutCaloriesVal');
    const stepCaloriesVal = document.getElementById('stepCaloriesVal');

    const activeMinutesCount = document.getElementById('activeMinutesCount');
    const activeMinutesGoal = document.getElementById('activeMinutesGoal');
    const activeMinutesPercentBadge = document.getElementById('activeMinutesPercentBadge');
    const activeMinutesProgressBar = document.getElementById('activeMinutesProgressBar');
    const workoutsTodayCount = document.getElementById('workoutsTodayCount');

    const waterIntakeCount = document.getElementById('waterIntakeCount');
    const waterGoal = document.getElementById('waterGoal');
    const waterPercentBadge = document.getElementById('waterPercentBadge');
    const waterProgressBar = document.getElementById('waterProgressBar');
    const waterGlassesCount = document.getElementById('waterGlassesCount');

    const bmiValueDisplay = document.getElementById('bmiValueDisplay');
    const bmiCategoryBadge = document.getElementById('bmiCategoryBadge');
    const bmrValueDisplay = document.getElementById('bmrValueDisplay');
    const idealWeightMin = document.getElementById('idealWeightMin');
    const idealWeightMax = document.getElementById('idealWeightMax');
    const displayUserWeight = document.getElementById('displayUserWeight');
    const displayUserHeight = document.getElementById('displayUserHeight');

    const badgesGridContainer = document.getElementById('badgesGridContainer');
    const badgesUnlockedCountBadge = document.getElementById('badgesUnlockedCountBadge');

    const logWorkoutModal = document.getElementById('logWorkoutModal');
    const workoutForm = document.getElementById('workoutForm');
    const workoutModalTitle = document.getElementById('workoutModalTitle');
    const editWorkoutId = document.getElementById('editWorkoutId');
    const workoutTypeInput = document.getElementById('workoutTypeInput');
    const workoutDurationInput = document.getElementById('workoutDurationInput');
    const workoutCaloriesInput = document.getElementById('workoutCaloriesInput');
    const workoutIntensityInput = document.getElementById('workoutIntensityInput');
    const workoutDistanceInput = document.getElementById('workoutDistanceInput');
    const workoutDateInput = document.getElementById('workoutDateInput');
    const workoutNotesInput = document.getElementById('workoutNotesInput');
    const saveWorkoutBtnText = document.getElementById('saveWorkoutBtnText');

    const stepsModal = document.getElementById('stepsModal');
    const customStepsValueInput = document.getElementById('customStepsValueInput');

    const profileModal = document.getElementById('profileModal');
    const profileForm = document.getElementById('profileForm');
    const profileNameInput = document.getElementById('profileNameInput');
    const profileStepGoalInput = document.getElementById('profileStepGoalInput');
    const profileCalorieGoalInput = document.getElementById('profileCalorieGoalInput');
    const profileActiveGoalInput = document.getElementById('profileActiveGoalInput');
    const profileWaterGoalInput = document.getElementById('profileWaterGoalInput');
    const profileWeightInput = document.getElementById('profileWeightInput');
    const profileHeightInput = document.getElementById('profileHeightInput');

    const workoutsListContainer = document.getElementById('workoutsListContainer');
    const workoutFilterType = document.getElementById('workoutFilterType');

    const timerModal = document.getElementById('timerModal');
    const openTimerModalBtn = document.getElementById('openTimerModalBtn');
    const closeTimerModalBtn = document.getElementById('closeTimerModalBtn');
    const timerDisplay = document.getElementById('timerDisplay');
    const timerStartPauseBtn = document.getElementById('timerStartPauseBtn');
    const timerResetBtn = document.getElementById('timerResetBtn');
    const timerModeStopwatch = document.getElementById('timerModeStopwatch');
    const timerModeInterval = document.getElementById('timerModeInterval');
    const intervalPhaseBadge = document.getElementById('intervalPhaseBadge');
    const intervalPhaseText = document.getElementById('intervalPhaseText');
    const timerEstimatedCals = document.getElementById('timerEstimatedCals');
    const timerLogWorkoutBtn = document.getElementById('timerLogWorkoutBtn');

    let timerInterval = null;
    let timerSeconds = 0;
    let timerRunning = false;
    let timerMode = 'stopwatch';
    let intervalPhase = 'work';
    let intervalRound = 1;
    let intervalCurrentSec = 40;

    function playBeep(freq = 600, duration = 0.15) {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = freq;
            osc.type = 'sine';
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            osc.start();
            osc.stop(ctx.currentTime + duration);
        } catch {
            // Audio context requires prior user interaction or is unsupported
        }
    }

    function initTheme() {
        const savedTheme = localStorage.getItem('fittrack_theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        if (savedTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }

    themeToggleBtn.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        const isDark = document.documentElement.classList.contains('dark');
        localStorage.setItem('fittrack_theme', isDark ? 'dark' : 'light');
        FitnessCharts.refreshTheme();
        loadAnalytics();
    });

    function showToast(message, type = 'success') {
        const toast = document.getElementById('toastNotification');
        const toastMsg = document.getElementById('toastMessage');
        const toastIcon = document.getElementById('toastIcon');

        toastMsg.textContent = message;
        if (type === 'success') {
            toastIcon.className = 'fa-solid fa-circle-check text-emerald-400 text-lg';
        } else if (type === 'error') {
            toastIcon.className = 'fa-solid fa-circle-xmark text-rose-400 text-lg';
        } else {
            toastIcon.className = 'fa-solid fa-circle-info text-cyan-400 text-lg';
        }

        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3200);
    }

    function setupHeaderDate() {
        const now = new Date();
        const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
        headerCurrentDate.textContent = now.toLocaleDateString('en-US', options);
        workoutDateInput.value = now.toISOString().split('T')[0];
    }

    async function loadDashboard() {
        try {
            todayData = await API.getTodaySummary();
            renderTodayMetrics(todayData);

            allWorkouts = await API.getWorkouts();
            renderWorkoutsList(allWorkouts);

            await loadAnalytics();
            await loadAchievements();

        } catch (err) {
            console.error('Failed to load dashboard data:', err);
            showToast('Failed to load fitness data', 'error');
        }
    }

    function renderTodayMetrics(data) {
        if (!data) return;

        if (data.user && data.user.name) {
            userNameGreeting.textContent = data.user.name.split(' ')[0] || 'Champion';
        }
        userStreakDays.textContent = data.streak_days || 0;

        stepsCount.textContent = (data.steps || 0).toLocaleString();
        stepsGoal.textContent = (data.step_goal || 10000).toLocaleString();
        stepsPercentBadge.textContent = `${data.step_progress || 0}%`;
        stepsProgressBar.style.width = `${data.step_progress || 0}%`;
        stepsDistance.textContent = (data.total_distance || 0).toFixed(1);
        stepsCalories.textContent = (data.step_calories || 0);

        caloriesBurnedCount.textContent = (data.calories_burned || 0).toLocaleString();
        caloriesGoal.textContent = (data.calorie_goal || 600).toLocaleString();
        caloriesPercentBadge.textContent = `${data.calorie_progress || 0}%`;
        caloriesProgressBar.style.width = `${data.calorie_progress || 0}%`;
        workoutCaloriesVal.textContent = data.workout_calories || 0;
        stepCaloriesVal.textContent = data.step_calories || 0;

        activeMinutesCount.textContent = data.active_minutes || 0;
        activeMinutesGoal.textContent = data.active_time_goal || 45;
        activeMinutesPercentBadge.textContent = `${data.active_time_progress || 0}%`;
        activeMinutesProgressBar.style.width = `${data.active_time_progress || 0}%`;
        workoutsTodayCount.textContent = data.workouts_count || 0;

        waterIntakeCount.textContent = data.water_intake || 0;
        waterGoal.textContent = data.water_goal || 2500;
        waterPercentBadge.textContent = `${data.water_progress || 0}%`;
        waterProgressBar.style.width = `${data.water_progress || 0}%`;
        waterGlassesCount.textContent = Math.floor((data.water_intake || 0) / 250);

        if (data.user) {
            const u = data.user;
            displayUserWeight.textContent = u.weight || 70.0;
            displayUserHeight.textContent = u.height || 175.0;
            if (u.bmi) {
                bmiValueDisplay.textContent = u.bmi;
                bmiCategoryBadge.textContent = u.bmi_category || 'Healthy Weight';
            }
            if (u.bmr) bmrValueDisplay.textContent = u.bmr.toLocaleString();
            if (u.ideal_weight_min) idealWeightMin.textContent = u.ideal_weight_min;
            if (u.ideal_weight_max) idealWeightMax.textContent = u.ideal_weight_max;
        }
    }

    async function loadAnalytics() {
        const analytics = await API.getWeeklyAnalytics();
        if (!analytics) return;

        FitnessCharts.initWeeklyStepsChart(analytics.labels, analytics.steps, analytics.step_goal);
        FitnessCharts.initWorkoutTypesChart(analytics.workout_categories.labels, analytics.workout_categories.data);
        FitnessCharts.initWeeklyCaloriesChart(analytics.labels, analytics.calories);
    }

    async function loadAchievements() {
        if (!badgesGridContainer) return;
        const data = await API.getAchievements();
        if (!data || !data.badges) return;

        badgesUnlockedCountBadge.textContent = `${data.unlocked_count} / ${data.total_badges} Badges`;

        badgesGridContainer.innerHTML = data.badges.map(b => {
            const isUnlocked = b.unlocked;
            return `
                <div class="relative p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center text-center ${
                    isUnlocked 
                    ? 'bg-gradient-to-b from-white to-slate-50 dark:from-slate-800 dark:to-slate-850 border-emerald-500/40 shadow-sm' 
                    : 'bg-slate-100/50 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800 opacity-60'
                }">
                    <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr ${b.color} flex items-center justify-center text-white text-xl shadow-md mb-2.5">
                        <i class="${b.icon}"></i>
                    </div>
                    <h5 class="text-xs font-bold text-slate-900 dark:text-white">${escapeHtml(b.title)}</h5>
                    <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">${escapeHtml(b.description)}</p>
                    <div class="mt-3 w-full">
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${isUnlocked ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}">
                            ${isUnlocked ? '<i class="fa-solid fa-check mr-1"></i>Unlocked' : b.progress}
                        </span>
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderWorkoutsList(workouts) {
        if (!workoutsListContainer) return;

        let filtered = workouts;
        if (currentFilter !== 'ALL') {
            filtered = workouts.filter(w => w.exercise_type.toLowerCase().includes(currentFilter.toLowerCase()));
        }

        if (filtered.length === 0) {
            workoutsListContainer.innerHTML = `
                <div class="text-center py-10 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                    <div class="w-12 h-12 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                        <i class="fa-solid fa-person-running text-xl"></i>
                    </div>
                    <p class="text-sm font-bold text-slate-700 dark:text-slate-300">No workout records found</p>
                    <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Log your first activity to start building momentum!</p>
                    <button onclick="document.getElementById('openLogModalBtn').click()" class="mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition">
                        Log Exercise Session
                    </button>
                </div>
            `;
            return;
        }

        workoutsListContainer.innerHTML = filtered.map(w => {
            const iconData = getExerciseIcon(w.exercise_type);
            const intensityBadge = getIntensityBadge(w.intensity);
            const formattedDate = formatDateDisplay(w.date);

            return `
                <div class="activity-card flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100/80 dark:hover:bg-slate-800 transition border border-slate-200/60 dark:border-slate-800 gap-4" data-id="${w.id}">
                    <div class="flex items-center space-x-3.5">
                        <div class="w-11 h-11 rounded-xl ${iconData.bg} ${iconData.text} flex items-center justify-center flex-shrink-0 text-lg shadow-sm">
                            <i class="${iconData.icon}"></i>
                        </div>
                        <div>
                            <div class="flex items-center space-x-2">
                                <h4 class="font-bold text-sm text-slate-900 dark:text-white">${escapeHtml(w.exercise_type)}</h4>
                                ${intensityBadge}
                            </div>
                            <div class="flex items-center space-x-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                <span><i class="fa-regular fa-clock mr-1"></i>${w.duration} mins</span>
                                <span><i class="fa-solid fa-fire mr-1 text-rose-500"></i>${w.calories_burned} kcal</span>
                                ${w.distance ? `<span><i class="fa-solid fa-route mr-1 text-cyan-500"></i>${w.distance} km</span>` : ''}
                                <span class="hidden sm:inline">&bull;</span>
                                <span>${formattedDate}</span>
                            </div>
                            ${w.notes ? `<p class="text-xs text-slate-600 dark:text-slate-400 mt-1 italic">"${escapeHtml(w.notes)}"</p>` : ''}
                        </div>
                    </div>

                    <div class="flex items-center justify-end space-x-2">
                        <button class="edit-workout-btn w-8 h-8 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 flex items-center justify-center transition" data-id="${w.id}" title="Edit">
                            <i class="fa-solid fa-pen-to-square text-xs"></i>
                        </button>
                        <button class="delete-workout-btn w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 flex items-center justify-center transition" data-id="${w.id}" title="Delete">
                            <i class="fa-solid fa-trash-can text-xs"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        document.querySelectorAll('.delete-workout-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.currentTarget.dataset.id;
                if (confirm('Delete this workout log?')) {
                    await API.deleteWorkout(id);
                    showToast('Workout deleted successfully');
                    await loadDashboard();
                }
            });
        });

        document.querySelectorAll('.edit-workout-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                const workout = allWorkouts.find(w => w.id == id);
                if (workout) openEditWorkoutModal(workout);
            });
        });
    }

    function getExerciseIcon(type) {
        const t = (type || '').toLowerCase();
        if (t.includes('run')) return { icon: 'fa-solid fa-person-running', bg: 'bg-emerald-100 dark:bg-emerald-950/80', text: 'text-emerald-600 dark:text-emerald-400' };
        if (t.includes('cycl') || t.includes('bike')) return { icon: 'fa-solid fa-person-biking', bg: 'bg-teal-100 dark:bg-teal-950/80', text: 'text-teal-600 dark:text-teal-400' };
        if (t.includes('strength') || t.includes('weight') || t.includes('gym')) return { icon: 'fa-solid fa-dumbbell', bg: 'bg-indigo-100 dark:bg-indigo-950/80', text: 'text-indigo-600 dark:text-indigo-400' };
        if (t.includes('hiit') || t.includes('tabata')) return { icon: 'fa-solid fa-bolt', bg: 'bg-amber-100 dark:bg-amber-950/80', text: 'text-amber-600 dark:text-amber-400' };
        if (t.includes('yoga') || t.includes('stretch')) return { icon: 'fa-solid fa-spa', bg: 'bg-pink-100 dark:bg-pink-950/80', text: 'text-pink-600 dark:text-pink-400' };
        if (t.includes('swim')) return { icon: 'fa-solid fa-person-swimming', bg: 'bg-cyan-100 dark:bg-cyan-950/80', text: 'text-cyan-600 dark:text-cyan-400' };
        if (t.includes('walk')) return { icon: 'fa-solid fa-person-walking', bg: 'bg-orange-100 dark:bg-orange-950/80', text: 'text-orange-600 dark:text-orange-400' };
        return { icon: 'fa-solid fa-heart-pulse', bg: 'bg-emerald-100 dark:bg-emerald-950/80', text: 'text-emerald-600 dark:text-emerald-400' };
    }

    function getIntensityBadge(intensity) {
        const i = (intensity || 'Moderate').toLowerCase();
        if (i === 'high') {
            return `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">High</span>`;
        } else if (i === 'low') {
            return `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">Low</span>`;
        }
        return `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">Mod</span>`;
    }

    function formatDateDisplay(dateStr) {
        if (!dateStr) return '';
        const todayStr = new Date().toISOString().split('T')[0];
        if (dateStr === todayStr) return 'Today';
        const d = new Date(dateStr + 'T00:00:00');
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
    }

    workoutFilterType.addEventListener('change', (e) => {
        currentFilter = e.target.value;
        renderWorkoutsList(allWorkouts);
    });

    function openNewWorkoutModal(presetMins = null, presetCals = null, presetType = null) {
        editWorkoutId.value = '';
        workoutModalTitle.textContent = 'Log Workout Activity';
        saveWorkoutBtnText.textContent = 'Save Workout';
        workoutTypeInput.value = presetType || 'Running';
        workoutDurationInput.value = presetMins || '30';
        workoutCaloriesInput.value = presetCals || (parseInt(workoutDurationInput.value) * 10);
        workoutIntensityInput.value = 'Moderate';
        workoutDistanceInput.value = '';
        workoutNotesInput.value = '';
        workoutDateInput.value = new Date().toISOString().split('T')[0];

        selectExercisePill(workoutTypeInput.value, 10);

        logWorkoutModal.classList.remove('hidden');
        logWorkoutModal.classList.add('flex');
    }

    function openEditWorkoutModal(workout) {
        editWorkoutId.value = workout.id;
        workoutModalTitle.textContent = 'Edit Workout Activity';
        saveWorkoutBtnText.textContent = 'Update Workout';
        workoutTypeInput.value = workout.exercise_type;
        workoutDurationInput.value = workout.duration;
        workoutCaloriesInput.value = workout.calories_burned;
        workoutIntensityInput.value = workout.intensity || 'Moderate';
        workoutDistanceInput.value = workout.distance || '';
        workoutNotesInput.value = workout.notes || '';
        workoutDateInput.value = workout.date;

        selectExercisePill(workout.exercise_type);

        logWorkoutModal.classList.remove('hidden');
        logWorkoutModal.classList.add('flex');
    }

    function closeWorkoutModal() {
        logWorkoutModal.classList.add('hidden');
        logWorkoutModal.classList.remove('flex');
    }

    document.getElementById('openLogModalBtn').addEventListener('click', () => openNewWorkoutModal());
    document.getElementById('openLogModalFromFeedBtn').addEventListener('click', () => openNewWorkoutModal());
    document.getElementById('quickLogCardBtn').addEventListener('click', () => openNewWorkoutModal());
    document.getElementById('closeLogModalBtn').addEventListener('click', closeWorkoutModal);

    function selectExercisePill(type, rate = null) {
        document.querySelectorAll('.exercise-pill').forEach(pill => {
            if (pill.dataset.type.toLowerCase() === type.toLowerCase()) {
                pill.classList.add('active');
            } else {
                pill.classList.remove('active');
            }
        });
        if (rate && workoutDurationInput.value) {
            workoutCaloriesInput.value = Math.round(parseInt(workoutDurationInput.value) * rate);
        }
    }

    document.querySelectorAll('.exercise-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            const type = pill.dataset.type;
            const rate = parseFloat(pill.dataset.calRate || 7);
            workoutTypeInput.value = type === 'Other' ? '' : type;
            selectExercisePill(type, rate);
        });
    });

    workoutDurationInput.addEventListener('input', () => {
        const activePill = document.querySelector('.exercise-pill.active');
        const rate = activePill ? parseFloat(activePill.dataset.calRate || 7) : 7;
        const dur = parseInt(workoutDurationInput.value) || 0;
        workoutCaloriesInput.value = Math.round(dur * rate);
    });

    workoutForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const workoutData = {
            exercise_type: workoutTypeInput.value.trim() || 'Workout',
            duration: parseInt(workoutDurationInput.value),
            calories_burned: parseInt(workoutCaloriesInput.value),
            intensity: workoutIntensityInput.value,
            distance: parseFloat(workoutDistanceInput.value || 0),
            date: workoutDateInput.value,
            notes: workoutNotesInput.value.trim()
        };

        const existingId = editWorkoutId.value;
        if (existingId) {
            await API.updateWorkout(existingId, workoutData);
            showToast('Workout updated successfully!');
        } else {
            await API.addWorkout(workoutData);
            showToast('New workout session logged!');
        }

        closeWorkoutModal();
        await loadDashboard();
    });

    document.getElementById('quickAddStepsBtn').addEventListener('click', async () => {
        await API.updateSteps(1000, 'add');
        showToast('+1,000 steps added to today!');
        await loadDashboard();
    });

    document.getElementById('openCustomStepsBtn').addEventListener('click', () => {
        customStepsValueInput.value = todayData ? todayData.steps : 0;
        stepsModal.classList.remove('hidden');
        stepsModal.classList.add('flex');
    });

    document.getElementById('closeStepsModalBtn').addEventListener('click', () => {
        stepsModal.classList.add('hidden');
        stepsModal.classList.remove('flex');
    });

    document.querySelectorAll('.quick-step-add').forEach(btn => {
        btn.addEventListener('click', () => {
            const current = parseInt(customStepsValueInput.value) || 0;
            const stepVal = parseInt(btn.dataset.step);
            customStepsValueInput.value = current + stepVal;
        });
    });

    document.getElementById('saveStepsBtn').addEventListener('click', async () => {
        const steps = parseInt(customStepsValueInput.value) || 0;
        await API.updateSteps(steps, 'set');
        stepsModal.classList.add('hidden');
        stepsModal.classList.remove('flex');
        showToast('Daily steps updated!');
        await loadDashboard();
    });

    async function addWaterQuick(amount = 250) {
        await API.updateWater(amount, 'add');
        showToast(`+${amount}ml water hydration logged!`);
        await loadDashboard();
    }

    document.getElementById('quickAddWaterBtn').addEventListener('click', () => addWaterQuick(250));
    document.getElementById('cardAddWaterBtn').addEventListener('click', () => addWaterQuick(250));

    document.getElementById('openProfileModalBtn').addEventListener('click', async () => {
        userProfile = await API.getProfile();
        if (userProfile) {
            profileNameInput.value = userProfile.name || '';
            profileStepGoalInput.value = userProfile.step_goal || 10000;
            profileCalorieGoalInput.value = userProfile.calorie_goal || 600;
            profileActiveGoalInput.value = userProfile.active_time_goal || 45;
            profileWaterGoalInput.value = userProfile.water_goal || 2500;
            profileWeightInput.value = userProfile.weight || 70.0;
            profileHeightInput.value = userProfile.height || 175.0;
        }
        profileModal.classList.remove('hidden');
        profileModal.classList.add('flex');
    });

    document.getElementById('closeProfileModalBtn').addEventListener('click', () => {
        profileModal.classList.add('hidden');
        profileModal.classList.remove('flex');
    });

    profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const profileData = {
            name: profileNameInput.value.trim(),
            step_goal: parseInt(profileStepGoalInput.value),
            calorie_goal: parseInt(profileCalorieGoalInput.value),
            active_time_goal: parseInt(profileActiveGoalInput.value),
            water_goal: parseInt(profileWaterGoalInput.value),
            weight: parseFloat(profileWeightInput.value),
            height: parseFloat(profileHeightInput.value)
        };
        await API.updateProfile(profileData);
        profileModal.classList.add('hidden');
        profileModal.classList.remove('flex');
        showToast('Profile and fitness goals updated!');
        await loadDashboard();
    });

    openTimerModalBtn.addEventListener('click', () => {
        timerModal.classList.remove('hidden');
        timerModal.classList.add('flex');
    });

    closeTimerModalBtn.addEventListener('click', () => {
        timerModal.classList.add('hidden');
        timerModal.classList.remove('flex');
    });

    timerModeStopwatch.addEventListener('click', () => {
        resetTimer();
        timerMode = 'stopwatch';
        timerModeStopwatch.className = 'py-1.5 rounded-lg bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm transition';
        timerModeInterval.className = 'py-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white transition';
        intervalPhaseBadge.classList.add('hidden');
    });

    timerModeInterval.addEventListener('click', () => {
        resetTimer();
        timerMode = 'interval';
        timerModeInterval.className = 'py-1.5 rounded-lg bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-sm transition';
        timerModeStopwatch.className = 'py-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white transition';
        intervalPhaseBadge.classList.remove('hidden');
        intervalPhase = 'work';
        intervalRound = 1;
        intervalCurrentSec = 40;
        updateIntervalDisplay();
    });

    function formatTime(totalSec) {
        const m = Math.floor(totalSec / 60).toString().padStart(2, '0');
        const s = (totalSec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    }

    function updateIntervalDisplay() {
        timerDisplay.textContent = formatTime(intervalCurrentSec);
        if (intervalPhase === 'work') {
            intervalPhaseText.className = 'px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400';
            intervalPhaseText.textContent = `Work Phase (Round ${intervalRound})`;
        } else {
            intervalPhaseText.className = 'px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400';
            intervalPhaseText.textContent = `Rest Phase (Round ${intervalRound})`;
        }
    }

    function tickTimer() {
        if (timerMode === 'stopwatch') {
            timerSeconds++;
            timerDisplay.textContent = formatTime(timerSeconds);
            timerEstimatedCals.textContent = Math.round((timerSeconds / 60) * 8.5);
        } else {
            intervalCurrentSec--;
            timerSeconds++;
            timerEstimatedCals.textContent = Math.round((timerSeconds / 60) * 11);

            if (intervalCurrentSec <= 3 && intervalCurrentSec > 0) {
                playBeep(450, 0.1);
            }

            if (intervalCurrentSec <= 0) {
                playBeep(850, 0.3);
                if (intervalPhase === 'work') {
                    intervalPhase = 'rest';
                    intervalCurrentSec = 20;
                } else {
                    intervalPhase = 'work';
                    intervalRound++;
                    intervalCurrentSec = 40;
                }
            }
            updateIntervalDisplay();
        }
    }

    function startTimer() {
        if (timerRunning) return;
        timerRunning = true;
        timerStartPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
        timerStartPauseBtn.className = 'w-14 h-14 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xl flex items-center justify-center shadow-lg shadow-amber-500/30 transition';
        playBeep(600, 0.15);
        timerInterval = setInterval(tickTimer, 1000);
    }

    function pauseTimer() {
        timerRunning = false;
        clearInterval(timerInterval);
        timerStartPauseBtn.innerHTML = '<i class="fa-solid fa-play ml-0.5"></i>';
        timerStartPauseBtn.className = 'w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 transition';
    }

    function resetTimer() {
        pauseTimer();
        timerSeconds = 0;
        intervalCurrentSec = 40;
        intervalRound = 1;
        intervalPhase = 'work';
        timerDisplay.textContent = '00:00';
        timerEstimatedCals.textContent = '0';
        if (timerMode === 'interval') updateIntervalDisplay();
    }

    timerStartPauseBtn.addEventListener('click', () => {
        if (timerRunning) pauseTimer();
        else startTimer();
    });

    timerResetBtn.addEventListener('click', resetTimer);

    timerLogWorkoutBtn.addEventListener('click', () => {
        const mins = Math.max(1, Math.round(timerSeconds / 60));
        const cals = parseInt(timerEstimatedCals.textContent) || (mins * 8);
        const type = timerMode === 'interval' ? 'HIIT' : 'Running';
        pauseTimer();
        timerModal.classList.add('hidden');
        timerModal.classList.remove('flex');
        openNewWorkoutModal(mins, cals, type);
    });

    document.getElementById('footerSeedDataBtn').addEventListener('click', async () => {
        if (confirm('Load sample 7-day activity history to preview analytics?')) {
            await API.seedData();
            showToast('Sample fitness history loaded!');
            await loadDashboard();
        }
    });

    document.getElementById('footerResetDataBtn').addEventListener('click', async () => {
        if (confirm('Are you sure you want to reset all workout and step records?')) {
            await API.resetData();
            showToast('All fitness activity logs reset.');
            await loadDashboard();
        }
    });

    [logWorkoutModal, stepsModal, profileModal, timerModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
            }
        });
    });

    initTheme();
    setupHeaderDate();
    loadDashboard();
});
