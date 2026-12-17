# FitTrack - Modern Fitness & Activity Tracker App

A full-featured, responsive, production-ready fitness tracking web application built with **Flask**, **SQLite**, **Tailwind CSS**, and **Chart.js**, featuring live interval timers, health analytics, gamification milestones, data exports, and automated tests.

---

## 🌟 Key Features

### 1. Daily Fitness Activity Tracking
- **Step Tracking**: Log daily steps with live distance estimation (km), burned calories calculation (~0.04 kcal/step), and progress bars towards daily targets.
- **Workout Sessions**: Manual logging with exercise type (Running, Cycling, Strength, HIIT, Yoga, Swimming, Walking, or Custom), duration in minutes, calories burned, intensity level (Low, Moderate, High), distance (km), notes, and date.
- **Smart Calorie Calculator**: Automatically calculates calorie burn based on activity MET rate, duration, and intensity.
- **Hydration Tracker**: Monitor daily water intake with quick `+250ml` and `+500ml` logging buttons.
- **Dynamic Streak Counter**: Automatically counts consecutive active days to encourage habit retention.

### 2. Advanced Health & Training Features
- ⏱️ **Live Workout Stopwatch & HIIT Tabata Timer**:
  - Live digital stopwatch with work/rest interval phases (40s work / 20s rest).
  - Audio tone countdown beeps using the Web Audio API.
  - One-click **"Log Time Directly into Workout"** button that pre-populates your session in the log with calculated calories.
- ⚖️ **Body Composition & BMI Health Center**:
  - Automatic **BMI calculation**, healthy weight range bracket, and Mifflin-St Jeor **BMR (Basal Metabolic Rate)** estimation.
- 🏆 **Gamification & Achievement Badges**:
  - Dynamic achievement system with 6 badges: *First Step*, *10K Club*, *Calorie Torch*, *Streak Master*, *Hydration Hero*, and *Distance Explorer*.
- 💾 **Data Export & Backup (CSV & JSON)**:
  - Download all workout logs as a clean formatted `.csv` for Excel or spreadsheet analysis.
  - Complete `.json` full database backup with a single click.
- 🧪 **Automated Pytest Test Suite**:
  - 10 automated test cases covering endpoints, CRUD operations, calculations, and data exports.
- 🐳 **Docker & Container Ready**:
  - `Dockerfile` and `docker-compose.yml` included for one-command deployment.

### 3. Visual Dashboard & Charts
- **Animated Progress Bars & Percentage Rings**: Live gauges for Steps, Calories Burned, Active Minutes, and Water Hydration.
- **7-Day Steps & Goal Trend**: Chart.js bar chart comparing daily steps against your dashed daily step goal line.
- **Exercise Category Distribution**: Interactive doughnut chart breaking down workout duration by exercise type.
- **Calorie Burn Area Chart**: Smooth gradient area chart illustrating 7-day caloric expenditure.
- **Dark & Light Mode**: Built-in instant theme switcher that remembers your preference.

---

## 🚀 How to Run the App

### Option A: Running with Python Backend (Recommended)
1. Ensure Python 3.8+ is installed.
2. Double-click `run.bat` or run:
   ```bash
   python app.py
   ```
3. Open your browser and navigate to:
   ```
   http://localhost:5000
   ```

### Option B: Running with Docker
```bash
docker compose up --build
```
Navigate to `http://localhost:5000`.

### Option C: Standalone Browser Mode (No Python required)
Double-click `index.html` in your file explorer. The application will automatically detect that the server is offline and operate seamlessly using browser `localStorage`.

---

## 🧪 Running Automated Tests

Run the complete test suite with `pytest`:
```bash
python -m pytest test_app.py -v
```

All 10 tests verify:
- User profile & health stat (BMI, BMR) calculations
- Goal and body metric updates
- Workout creation, filtering, updating, and deletion (CRUD)
- Input validation (e.g. rejection of invalid zero/negative durations)
- Step counter increments and water intake logging
- Dashboard summary & percentage calculations
- Achievement badge evaluations
- CSV and JSON export formatting

---

## 🔌 RESTful API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Dashboard Web UI |
| `GET` | `/api/today` | Today's metrics (steps, workouts, calories, water, goals, streak, health stats) |
| `GET` | `/api/profile` | Current user profile, BMI, BMR, and fitness targets |
| `POST` | `/api/profile` | Update user goals (steps, calories, active time, water, weight, height) |
| `GET` | `/api/workouts` | Retrieve list of workouts (optional `?date=YYYY-MM-DD` or `?limit=20`) |
| `GET` | `/api/workouts/<id>`| Retrieve a single workout entry |
| `POST` | `/api/workouts` | Log a new workout session |
| `PUT` | `/api/workouts/<id>` | Update an existing workout |
| `DELETE`| `/api/workouts/<id>`| Delete a workout entry |
| `POST` | `/api/daily/steps` | Update steps for today (`set` or `add`) |
| `POST` | `/api/daily/water` | Update water hydration level |
| `GET` | `/api/analytics/weekly`| 7-day activity data, category split, and weekly totals |
| `GET` | `/api/achievements` | Real-time unlocked milestones and badges |
| `GET` | `/api/export/csv` | Download workout logs as CSV |
| `GET` | `/api/export/json` | Download full database backup as JSON |
| `POST` | `/api/seed` | Seed 7 days of realistic sample data |
| `POST` | `/api/reset` | Clear all workout and step records |

---

## 🛠️ Technology Stack

- **Backend**: Python 3, Flask, Flask-SQLAlchemy, SQLite
- **Frontend**: HTML5, Tailwind CSS, FontAwesome 6
- **Data Visualization**: Chart.js 4
- **Testing**: Pytest
- **DevOps**: Docker, Docker Compose
