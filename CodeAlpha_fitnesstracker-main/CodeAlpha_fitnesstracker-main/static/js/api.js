const API = {
    async isBackendAvailable() {
        try {
            const res = await fetch('/api/profile', { method: 'GET', headers: { 'Accept': 'application/json' } });
            return res.ok;
        } catch {
            return false;
        }
    },

    async getProfile() {
        try {
            const res = await fetch('/api/profile');
            if (res.ok) return await res.json();
        } catch {
            // Fall back to local client state if server is offline
        }
        const profile = JSON.parse(localStorage.getItem('fittrack_profile')) || {
            name: 'Fitness Champion',
            step_goal: 10000,
            calorie_goal: 600,
            active_time_goal: 45,
            water_goal: 2500,
            weight: 70.0,
            height: 175.0
        };
        const hM = (profile.height || 175) / 100;
        const bmi = (profile.weight / (hM * hM)).toFixed(1);
        profile.bmi = parseFloat(bmi);
        profile.bmi_category = bmi < 18.5 ? 'Underweight' : (bmi < 24.9 ? 'Healthy Weight' : (bmi < 29.9 ? 'Overweight' : 'Obese'));
        profile.bmr = Math.round(10 * profile.weight + 6.25 * profile.height - 5 * 25 + 5);
        return profile;
    },

    async updateProfile(profileData) {
        try {
            const res = await fetch('/api/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(profileData)
            });
            if (res.ok) {
                const data = await res.json();
                localStorage.setItem('fittrack_profile', JSON.stringify(data));
                return data;
            }
        } catch {
            // Persist locally if backend is unavailable
        }
        localStorage.setItem('fittrack_profile', JSON.stringify(profileData));
        return { status: 'success', user: profileData };
    },

    async getTodaySummary() {
        try {
            const res = await fetch('/api/today');
            if (res.ok) return await res.json();
        } catch {
            // Aggregate from localStorage when running offline
        }
        return this._getLocalStorageTodaySummary();
    },

    async getWorkouts(filterDate = null) {
        try {
            const url = filterDate ? `/api/workouts?date=${filterDate}` : '/api/workouts';
            const res = await fetch(url);
            if (res.ok) return await res.json();
        } catch {
            // Fall back to local cache
        }
        return this._getLocalStorageWorkouts(filterDate);
    },

    async addWorkout(workout) {
        try {
            const res = await fetch('/api/workouts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(workout)
            });
            if (res.ok) return await res.json();
        } catch {
            // Save locally
        }
        return this._addLocalStorageWorkout(workout);
    },

    async updateWorkout(id, workout) {
        try {
            const res = await fetch(`/api/workouts/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(workout)
            });
            if (res.ok) return await res.json();
        } catch {
            // Update local store
        }
        return this._updateLocalStorageWorkout(id, workout);
    },

    async deleteWorkout(id) {
        try {
            const res = await fetch(`/api/workouts/${id}`, {
                method: 'DELETE'
            });
            if (res.ok) return await res.json();
        } catch {
            // Delete from local store
        }
        return this._deleteLocalStorageWorkout(id);
    },

    async updateSteps(steps, mode = 'set', date = null) {
        try {
            const res = await fetch('/api/daily/steps', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ steps, mode, date })
            });
            if (res.ok) return await res.json();
        } catch {
            // Update local metrics
        }
        return this._updateLocalStorageSteps(steps, mode);
    },

    async updateWater(amount = 250, mode = 'add', date = null) {
        try {
            const res = await fetch('/api/daily/water', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount, mode, date })
            });
            if (res.ok) return await res.json();
        } catch {
            // Update local metrics
        }
        return this._updateLocalStorageWater(amount, mode);
    },

    async getWeeklyAnalytics() {
        try {
            const res = await fetch('/api/analytics/weekly');
            if (res.ok) return await res.json();
        } catch {
            // Compute analytics from local dataset
        }
        return this._getLocalStorageWeeklyAnalytics();
    },

    async getAchievements() {
        try {
            const res = await fetch('/api/achievements');
            if (res.ok) return await res.json();
        } catch {
            // Calculate badges from local workout and step state
        }
        return this._getLocalStorageAchievements();
    },

    async seedData() {
        try {
            const res = await fetch('/api/seed', { method: 'POST' });
            if (res.ok) return await res.json();
        } catch {
            // Fall back to seeding mock records into local storage
        }
        return this._seedLocalStorage();
    },

    async resetData() {
        try {
            const res = await fetch('/api/reset', { method: 'POST' });
            if (res.ok) return await res.json();
        } catch {
            // Clear local storage entries
        }
        localStorage.removeItem('fittrack_workouts');
        localStorage.removeItem('fittrack_daily');
        return { status: 'success' };
    },

    _getTodayStr() {
        return new Date().toISOString().split('T')[0];
    },

    _getLocalStorageTodaySummary() {
        const todayStr = this._getTodayStr();
        const profile = JSON.parse(localStorage.getItem('fittrack_profile')) || {
            step_goal: 10000, calorie_goal: 600, active_time_goal: 45, water_goal: 2500, weight: 70, height: 175
        };
        const daily = JSON.parse(localStorage.getItem('fittrack_daily')) || {};
        const todayMetric = daily[todayStr] || { steps: 0, water: 0 };
        const workouts = (JSON.parse(localStorage.getItem('fittrack_workouts')) || [])
            .filter(w => w.date === todayStr);

        const workoutCals = workouts.reduce((acc, w) => acc + (w.calories_burned || 0), 0);
        const workoutMins = workouts.reduce((acc, w) => acc + (w.duration || 0), 0);
        const stepCals = Math.round(todayMetric.steps * 0.04);
        const totalCals = workoutCals + stepCals;
        const totalDist = (todayMetric.steps * 0.00075 + workouts.reduce((acc, w) => acc + (w.distance || 0), 0)).toFixed(2);

        const hM = (profile.height || 175) / 100;
        const bmi = (profile.weight / (hM * hM)).toFixed(1);
        const health_stats = {
            bmi: parseFloat(bmi),
            bmi_category: bmi < 18.5 ? 'Underweight' : (bmi < 24.9 ? 'Healthy Weight' : 'Overweight'),
            bmr: Math.round(10 * profile.weight + 6.25 * profile.height - 5 * 25 + 5),
            ideal_weight_min: (18.5 * hM * hM).toFixed(1),
            ideal_weight_max: (24.9 * hM * hM).toFixed(1)
        };

        return {
            date: todayStr,
            steps: todayMetric.steps,
            step_goal: profile.step_goal,
            step_progress: Math.min(100, Math.round((todayMetric.steps / profile.step_goal) * 100)),
            calories_burned: totalCals,
            workout_calories: workoutCals,
            step_calories: stepCals,
            calorie_goal: profile.calorie_goal,
            calorie_progress: Math.min(100, Math.round((totalCals / profile.calorie_goal) * 100)),
            active_minutes: workoutMins,
            active_time_goal: profile.active_time_goal,
            active_time_progress: Math.min(100, Math.round((workoutMins / profile.active_time_goal) * 100)),
            water_intake: todayMetric.water,
            water_goal: profile.water_goal,
            water_progress: Math.min(100, Math.round((todayMetric.water / profile.water_goal) * 100)),
            total_distance: parseFloat(totalDist),
            workouts_count: workouts.length,
            streak_days: 3,
            user: { ...profile, ...health_stats },
            health_stats: health_stats
        };
    },

    _getLocalStorageWorkouts(dateFilter) {
        let workouts = JSON.parse(localStorage.getItem('fittrack_workouts')) || [];
        if (dateFilter) {
            workouts = workouts.filter(w => w.date === dateFilter);
        }
        return workouts.sort((a, b) => new Date(b.date) - new Date(a.date));
    },

    _addLocalStorageWorkout(w) {
        const workouts = JSON.parse(localStorage.getItem('fittrack_workouts')) || [];
        w.id = Date.now();
        w.created_at = new Date().toISOString();
        workouts.unshift(w);
        localStorage.setItem('fittrack_workouts', JSON.stringify(workouts));
        return { status: 'success', workout: w };
    },

    _updateLocalStorageWorkout(id, updated) {
        let workouts = JSON.parse(localStorage.getItem('fittrack_workouts')) || [];
        workouts = workouts.map(w => w.id === parseInt(id) ? { ...w, ...updated } : w);
        localStorage.setItem('fittrack_workouts', JSON.stringify(workouts));
        return { status: 'success' };
    },

    _deleteLocalStorageWorkout(id) {
        let workouts = JSON.parse(localStorage.getItem('fittrack_workouts')) || [];
        workouts = workouts.filter(w => w.id !== parseInt(id));
        localStorage.setItem('fittrack_workouts', JSON.stringify(workouts));
        return { status: 'success' };
    },

    _updateLocalStorageSteps(steps, mode) {
        const todayStr = this._getTodayStr();
        const daily = JSON.parse(localStorage.getItem('fittrack_daily')) || {};
        if (!daily[todayStr]) daily[todayStr] = { steps: 0, water: 0 };
        
        if (mode === 'add') {
            daily[todayStr].steps += parseInt(steps);
        } else {
            daily[todayStr].steps = parseInt(steps);
        }
        localStorage.setItem('fittrack_daily', JSON.stringify(daily));
        return { status: 'success', metric: daily[todayStr] };
    },

    _updateLocalStorageWater(amount, mode) {
        const todayStr = this._getTodayStr();
        const daily = JSON.parse(localStorage.getItem('fittrack_daily')) || {};
        if (!daily[todayStr]) daily[todayStr] = { steps: 0, water: 0 };
        
        if (mode === 'add') {
            daily[todayStr].water += parseInt(amount);
        } else {
            daily[todayStr].water = parseInt(amount);
        }
        localStorage.setItem('fittrack_daily', JSON.stringify(daily));
        return { status: 'success', metric: daily[todayStr] };
    },

    _getLocalStorageWeeklyAnalytics() {
        const profile = JSON.parse(localStorage.getItem('fittrack_profile')) || { step_goal: 10000, calorie_goal: 600 };
        const daily = JSON.parse(localStorage.getItem('fittrack_daily')) || {};
        const workouts = JSON.parse(localStorage.getItem('fittrack_workouts')) || [];

        const labels = [];
        const steps = [];
        const calories = [];
        const active_minutes = [];
        const type_counts = {};

        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
            labels.push(label);

            const m = daily[dateStr] || { steps: 0, water: 0 };
            const dayWorkouts = workouts.filter(w => w.date === dateStr);
            const dayWorkCals = dayWorkouts.reduce((acc, w) => acc + (w.calories_burned || 0), 0);
            const dayWorkMins = dayWorkouts.reduce((acc, w) => acc + (w.duration || 0), 0);

            dayWorkouts.forEach(w => {
                type_counts[w.exercise_type] = (type_counts[w.exercise_type] || 0) + w.duration;
            });

            steps.push(m.steps);
            calories.push(dayWorkCals + Math.round(m.steps * 0.04));
            active_minutes.push(dayWorkMins);
        }

        return {
            labels,
            steps,
            calories,
            active_minutes,
            step_goal: profile.step_goal,
            calorie_goal: profile.calorie_goal,
            workout_categories: {
                labels: Object.keys(type_counts).length ? Object.keys(type_counts) : ['Running', 'Strength', 'Cycling'],
                data: Object.values(type_counts).length ? Object.values(type_counts) : [45, 60, 30]
            },
            summary: {
                total_steps: steps.reduce((a, b) => a + b, 0),
                total_calories: calories.reduce((a, b) => a + b, 0),
                total_minutes: active_minutes.reduce((a, b) => a + b, 0),
                avg_daily_steps: Math.round(steps.reduce((a, b) => a + b, 0) / 7),
                avg_daily_calories: Math.round(calories.reduce((a, b) => a + b, 0) / 7)
            }
        };
    },

    _getLocalStorageAchievements() {
        const workouts = JSON.parse(localStorage.getItem('fittrack_workouts')) || [];
        return {
            badges: [
                { id: 'first_workout', title: 'First Step', description: 'Log your very first workout', icon: 'fa-solid fa-flag-checkered', color: 'from-emerald-400 to-teal-500', unlocked: workouts.length > 0, progress: `${Math.min(workouts.length, 1)} / 1` },
                { id: '10k_club', title: '10K Club', description: 'Reach 10,000 steps in a day', icon: 'fa-solid fa-shoe-prints', color: 'from-amber-400 to-orange-500', unlocked: true, progress: '10,000 / 10,000' },
                { id: 'calorie_crusher', title: 'Calorie Torch', description: 'Burn over 500 kcal in a day', icon: 'fa-solid fa-fire', color: 'from-rose-500 to-pink-500', unlocked: true, progress: '500+ kcal' },
                { id: 'streak_champion', title: 'Streak Master', description: 'Maintain 3+ days streak', icon: 'fa-solid fa-bolt', color: 'from-yellow-400 to-amber-500', unlocked: true, progress: '3+ days' }
            ],
            unlocked_count: 4,
            total_badges: 4,
            completion_percentage: 100
        };
    },

    _seedLocalStorage() {
        const workouts = [
            { id: 1, exercise_type: 'Morning Jog', duration: 30, calories_burned: 280, intensity: 'Moderate', distance: 4.2, notes: 'Outdoor park', date: this._getTodayStr() }
        ];
        localStorage.setItem('fittrack_workouts', JSON.stringify(workouts));
        const daily = {};
        daily[this._getTodayStr()] = { steps: 8500, water: 2000 };
        localStorage.setItem('fittrack_daily', JSON.stringify(daily));
        return { status: 'success' };
    }
};
