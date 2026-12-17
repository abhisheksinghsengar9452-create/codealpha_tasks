import os
import io
import csv
from datetime import datetime, date, timedelta, timezone
from flask import Flask, render_template, request, jsonify, Response
from models import db, User, Workout, DailyMetric

app = Flask(__name__)
db_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fitness.db')
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

def get_or_create_user():
    user = User.query.first()
    if not user:
        user = User(
            name='Fitness Enthusiast',
            step_goal=10000,
            calorie_goal=600,
            active_time_goal=45,
            water_goal=2500,
            weight=70.0,
            height=175.0
        )
        db.session.add(user)
        db.session.commit()
    return user

def calculate_health_stats(user):
    height_m = (user.height or 175.0) / 100.0
    weight_kg = user.weight or 70.0
    
    bmi = round(weight_kg / (height_m ** 2), 1) if height_m > 0 else 22.0
    
    if bmi < 18.5:
        bmi_category = 'Underweight'
        bmi_color = 'text-blue-500'
    elif bmi < 24.9:
        bmi_category = 'Healthy Weight'
        bmi_color = 'text-emerald-500'
    elif bmi < 29.9:
        bmi_category = 'Overweight'
        bmi_color = 'text-amber-500'
    else:
        bmi_category = 'Obese'
        bmi_color = 'text-rose-500'

    # Normal weight range corresponding to BMI 18.5 - 24.9
    ideal_min = round(18.5 * (height_m ** 2), 1)
    ideal_max = round(24.9 * (height_m ** 2), 1)

    # Basal Metabolic Rate estimated via Mifflin-St Jeor formula
    bmr = round(10 * weight_kg + 6.25 * (user.height or 175.0) - 5 * 25 + 5)

    return {
        'bmi': bmi,
        'bmi_category': bmi_category,
        'bmi_color': bmi_color,
        'ideal_weight_min': ideal_min,
        'ideal_weight_max': ideal_max,
        'bmr': bmr
    }

def get_or_create_metric(log_date=None):
    if not log_date:
        log_date = date.today()
    elif isinstance(log_date, str):
        log_date = datetime.strptime(log_date, '%Y-%m-%d').date()

    metric = DailyMetric.query.filter_by(date=log_date).first()
    if not metric:
        metric = DailyMetric(date=log_date, steps=0, water_intake=0, calories_consumed=0)
        db.session.add(metric)
        db.session.commit()
    return metric

def calculate_streak():
    streak = 0
    curr = date.today()
    
    today_metric = DailyMetric.query.filter_by(date=curr).first()
    today_workouts = Workout.query.filter_by(date=curr).count()
    has_today = (today_metric and today_metric.steps >= 2000) or today_workouts > 0

    if not has_today:
        curr = curr - timedelta(days=1)

    while True:
        metric = DailyMetric.query.filter_by(date=curr).first()
        workouts_count = Workout.query.filter_by(date=curr).count()
        if (metric and metric.steps >= 2000) or workouts_count > 0:
            streak += 1
            curr = curr - timedelta(days=1)
        else:
            break
            
    return streak

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/profile', methods=['GET', 'POST'])
def profile():
    user = get_or_create_user()
    if request.method == 'POST':
        data = request.json or {}
        if 'name' in data and data['name']: user.name = data['name'].strip()
        if 'step_goal' in data: user.step_goal = max(500, int(data['step_goal']))
        if 'calorie_goal' in data: user.calorie_goal = max(100, int(data['calorie_goal']))
        if 'active_time_goal' in data: user.active_time_goal = max(5, int(data['active_time_goal']))
        if 'water_goal' in data: user.water_goal = max(250, int(data['water_goal']))
        if 'weight' in data: user.weight = max(20.0, float(data['weight']))
        if 'height' in data: user.height = max(50.0, float(data['height']))
        db.session.commit()
    
    user_dict = user.to_dict()
    user_dict.update(calculate_health_stats(user))
    return jsonify(user_dict)

@app.route('/api/today', methods=['GET'])
def today_summary():
    user = get_or_create_user()
    today = date.today()
    metric = get_or_create_metric(today)
    
    workouts = Workout.query.filter_by(date=today).all()
    workout_cals = sum(w.calories_burned for w in workouts)
    workout_time = sum(w.duration for w in workouts)
    
    step_cals = int(metric.steps * 0.04)
    total_cals_burned = workout_cals + step_cals
    
    step_distance = round(metric.steps * 0.00075, 2)
    workout_distance = round(sum(w.distance or 0 for w in workouts), 2)
    total_distance = round(step_distance + workout_distance, 2)

    streak = calculate_streak()
    health_stats = calculate_health_stats(user)

    user_info = user.to_dict()
    user_info.update(health_stats)

    return jsonify({
        'date': today.isoformat(),
        'steps': metric.steps,
        'step_goal': user.step_goal,
        'step_progress': min(100, round((metric.steps / user.step_goal) * 100)) if user.step_goal else 0,
        'calories_burned': total_cals_burned,
        'workout_calories': workout_cals,
        'step_calories': step_cals,
        'calorie_goal': user.calorie_goal,
        'calorie_progress': min(100, round((total_cals_burned / user.calorie_goal) * 100)) if user.calorie_goal else 0,
        'active_minutes': workout_time,
        'active_time_goal': user.active_time_goal,
        'active_time_progress': min(100, round((workout_time / user.active_time_goal) * 100)) if user.active_time_goal else 0,
        'water_intake': metric.water_intake,
        'water_goal': user.water_goal,
        'water_progress': min(100, round((metric.water_intake / user.water_goal) * 100)) if user.water_goal else 0,
        'total_distance': total_distance,
        'workouts_count': len(workouts),
        'streak_days': streak,
        'user': user_info,
        'health_stats': health_stats
    })

@app.route('/api/workouts', methods=['GET', 'POST'])
def workouts():
    if request.method == 'POST':
        data = request.json or {}
        req_date = data.get('date')
        if req_date:
            try:
                parsed_date = datetime.strptime(req_date, '%Y-%m-%d').date()
            except ValueError:
                return jsonify({'error': 'Invalid date format, use YYYY-MM-DD'}), 400
        else:
            parsed_date = date.today()

        duration = int(data.get('duration', 30))
        calories = int(data.get('calories_burned', 150))
        if duration <= 0:
            return jsonify({'error': 'Duration must be greater than 0'}), 400

        workout = Workout(
            exercise_type=data.get('exercise_type', 'Workout').strip() or 'Workout',
            duration=duration,
            calories_burned=max(0, calories),
            intensity=data.get('intensity', 'Moderate'),
            distance=float(data.get('distance', 0.0) or 0.0),
            notes=data.get('notes', '').strip(),
            date=parsed_date
        )
        db.session.add(workout)
        db.session.commit()
        return jsonify({'status': 'success', 'workout': workout.to_dict()}), 201

    limit = request.args.get('limit', type=int)
    date_filter = request.args.get('date')
    
    query = Workout.query
    if date_filter:
        try:
            d_val = datetime.strptime(date_filter, '%Y-%m-%d').date()
            query = query.filter_by(date=d_val)
        except ValueError:
            pass
    
    query = query.order_by(Workout.date.desc(), Workout.id.desc())
    if limit:
        query = query.limit(limit)
        
    workout_list = query.all()
    return jsonify([w.to_dict() for w in workout_list])

@app.route('/api/workouts/<int:workout_id>', methods=['GET', 'DELETE', 'PUT'])
def workout_detail(workout_id):
    workout = db.get_or_404(Workout, workout_id)
    if request.method == 'GET':
        return jsonify(workout.to_dict())
    elif request.method == 'DELETE':
        db.session.delete(workout)
        db.session.commit()
        return jsonify({'status': 'success', 'message': 'Workout deleted'})
    elif request.method == 'PUT':
        data = request.json or {}
        if 'exercise_type' in data: workout.exercise_type = data['exercise_type'].strip() or workout.exercise_type
        if 'duration' in data: workout.duration = max(1, int(data['duration']))
        if 'calories_burned' in data: workout.calories_burned = max(0, int(data['calories_burned']))
        if 'intensity' in data: workout.intensity = data['intensity']
        if 'distance' in data: workout.distance = max(0.0, float(data['distance'] or 0.0))
        if 'notes' in data: workout.notes = data['notes'].strip()
        if 'date' in data:
            try:
                workout.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
            except ValueError:
                pass
        db.session.commit()
        return jsonify({'status': 'success', 'workout': workout.to_dict()})

@app.route('/api/daily/steps', methods=['POST'])
def update_steps():
    data = request.json or {}
    req_date = data.get('date')
    metric = get_or_create_metric(req_date)
    
    mode = data.get('mode', 'set')
    steps = int(data.get('steps', 0))
    if mode == 'add':
        metric.steps += steps
    else:
        metric.steps = steps
    
    if metric.steps < 0:
        metric.steps = 0
        
    db.session.commit()
    return jsonify({'status': 'success', 'metric': metric.to_dict()})

@app.route('/api/daily/water', methods=['POST'])
def update_water():
    data = request.json or {}
    req_date = data.get('date')
    metric = get_or_create_metric(req_date)
    
    mode = data.get('mode', 'add')
    amount = int(data.get('amount', 250))
    if mode == 'add':
        metric.water_intake += amount
    else:
        metric.water_intake = amount
        
    if metric.water_intake < 0:
        metric.water_intake = 0
        
    db.session.commit()
    return jsonify({'status': 'success', 'metric': metric.to_dict()})

@app.route('/api/daily/weight', methods=['POST'])
def update_weight():
    data = request.json or {}
    weight = float(data.get('weight', 70.0))
    user = get_or_create_user()
    user.weight = weight
    
    req_date = data.get('date')
    metric = get_or_create_metric(req_date)
    metric.weight = weight
    
    db.session.commit()
    return jsonify({'status': 'success', 'weight': weight})

@app.route('/api/analytics/weekly', methods=['GET'])
def weekly_analytics():
    user = get_or_create_user()
    today = date.today()
    days = []
    
    for i in range(6, -1, -1):
        target_date = today - timedelta(days=i)
        days.append(target_date)

    daily_labels = [d.strftime('%a (%b %d)') for d in days]
    steps_data = []
    calories_data = []
    active_minutes_data = []
    water_data = []

    type_counts = {}

    for d in days:
        metric = DailyMetric.query.filter_by(date=d).first()
        day_steps = metric.steps if metric else 0
        day_water = metric.water_intake if metric else 0
        
        workouts = Workout.query.filter_by(date=d).all()
        day_workout_cals = sum(w.calories_burned for w in workouts)
        day_workout_time = sum(w.duration for w in workouts)
        
        for w in workouts:
            t = w.exercise_type
            type_counts[t] = type_counts.get(t, 0) + w.duration

        total_cals = day_workout_cals + int(day_steps * 0.04)

        steps_data.append(day_steps)
        calories_data.append(total_cals)
        active_minutes_data.append(day_workout_time)
        water_data.append(day_water)

    total_week_steps = sum(steps_data)
    total_week_calories = sum(calories_data)
    total_week_minutes = sum(active_minutes_data)
    avg_daily_steps = round(total_week_steps / 7)
    avg_daily_cals = round(total_week_calories / 7)

    return jsonify({
        'labels': daily_labels,
        'steps': steps_data,
        'calories': calories_data,
        'active_minutes': active_minutes_data,
        'water': water_data,
        'step_goal': user.step_goal,
        'calorie_goal': user.calorie_goal,
        'workout_categories': {
            'labels': list(type_counts.keys()) if type_counts else ['Cardio', 'Strength', 'Walking'],
            'data': list(type_counts.values()) if type_counts else [60, 45, 30]
        },
        'summary': {
            'total_steps': total_week_steps,
            'total_calories': total_week_calories,
            'total_minutes': total_week_minutes,
            'avg_daily_steps': avg_daily_steps,
            'avg_daily_calories': avg_daily_cals
        }
    })

@app.route('/api/achievements', methods=['GET'])
def get_achievements():
    user = get_or_create_user()
    today = date.today()
    today_metric = DailyMetric.query.filter_by(date=today).first()
    today_workouts = Workout.query.filter_by(date=today).all()

    total_workouts_all_time = Workout.query.count()
    total_distance_all_time = sum(w.distance or 0 for w in Workout.query.all()) + sum((m.steps or 0) * 0.00075 for m in DailyMetric.query.all())
    streak = calculate_streak()

    today_steps = today_metric.steps if today_metric else 0
    today_water = today_metric.water_intake if today_metric else 0
    today_cals = (today_metric.steps * 0.04 if today_metric else 0) + sum(w.calories_burned for w in today_workouts)

    badges = [
        {
            'id': 'first_workout',
            'title': 'First Step',
            'description': 'Log your very first workout session',
            'icon': 'fa-solid fa-flag-checkered',
            'color': 'from-emerald-400 to-teal-500',
            'unlocked': total_workouts_all_time >= 1,
            'progress': f"{min(total_workouts_all_time, 1)} / 1"
        },
        {
            'id': '10k_club',
            'title': '10K Club',
            'description': 'Reach 10,000 steps in a single day',
            'icon': 'fa-solid fa-shoe-prints',
            'color': 'from-amber-400 to-orange-500',
            'unlocked': today_steps >= 10000,
            'progress': f"{min(today_steps, 10000):,} / 10,000 steps"
        },
        {
            'id': 'calorie_crusher',
            'title': 'Calorie Torch',
            'description': 'Burn over 500 kcal in a single day',
            'icon': 'fa-solid fa-fire',
            'color': 'from-rose-500 to-pink-500',
            'unlocked': today_cals >= 500,
            'progress': f"{int(today_cals)} / 500 kcal"
        },
        {
            'id': 'streak_champion',
            'title': 'Streak Master',
            'description': 'Maintain 3+ consecutive days of activity',
            'icon': 'fa-solid fa-bolt',
            'color': 'from-yellow-400 to-amber-500',
            'unlocked': streak >= 3,
            'progress': f"{streak} / 3 days"
        },
        {
            'id': 'hydration_hero',
            'title': 'Hydration Hero',
            'description': 'Reach your daily water intake goal',
            'icon': 'fa-solid fa-droplet',
            'color': 'from-cyan-400 to-blue-500',
            'unlocked': today_water >= user.water_goal,
            'progress': f"{today_water} / {user.water_goal} ml"
        },
        {
            'id': 'marathoner',
            'title': 'Distance Explorer',
            'description': 'Accumulate 20+ km of total distance',
            'icon': 'fa-solid fa-route',
            'color': 'from-indigo-400 to-purple-500',
            'unlocked': total_distance_all_time >= 20.0,
            'progress': f"{round(total_distance_all_time, 1)} / 20.0 km"
        }
    ]

    unlocked_count = sum(1 for b in badges if b['unlocked'])

    return jsonify({
        'badges': badges,
        'unlocked_count': unlocked_count,
        'total_badges': len(badges),
        'completion_percentage': round((unlocked_count / len(badges)) * 100)
    })

@app.route('/api/export/csv', methods=['GET'])
def export_csv():
    output = io.StringIO()
    writer = csv.writer(output)
    
    writer.writerow(['ID', 'Date', 'Exercise Type', 'Duration (mins)', 'Calories Burned (kcal)', 'Intensity', 'Distance (km)', 'Notes', 'Logged At'])
    
    workouts = Workout.query.order_by(Workout.date.desc(), Workout.id.desc()).all()
    for w in workouts:
        writer.writerow([
            w.id,
            w.date.isoformat(),
            w.exercise_type,
            w.duration,
            w.calories_burned,
            w.intensity,
            w.distance,
            w.notes,
            w.created_at.strftime('%Y-%m-%d %H:%M:%S')
        ])
        
    output.seek(0)
    filename = f"fittrack_workouts_{date.today().isoformat()}.csv"
    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment;filename={filename}"}
    )

@app.route('/api/export/json', methods=['GET'])
def export_json():
    user = get_or_create_user()
    workouts = [w.to_dict() for w in Workout.query.order_by(Workout.date.asc()).all()]
    metrics = [m.to_dict() for m in DailyMetric.query.order_by(DailyMetric.date.asc()).all()]
    
    backup_data = {
        'version': '1.0',
        'exported_at': datetime.now(timezone.utc).isoformat(),
        'user': user.to_dict(),
        'workouts': workouts,
        'daily_metrics': metrics
    }
    
    filename = f"fittrack_backup_{date.today().isoformat()}.json"
    response = jsonify(backup_data)
    response.headers['Content-Disposition'] = f'attachment; filename={filename}'
    return response

@app.route('/api/seed', methods=['POST'])
def seed_sample_data():
    today = date.today()
    user = get_or_create_user()
    
    Workout.query.delete()
    DailyMetric.query.delete()
    
    sample_records = [
        (6, 8420, 2200, [('Morning Jog', 30, 280, 'Moderate', 4.2, 'Crisp morning air')]),
        (5, 10250, 2750, [('Strength Training', 45, 310, 'High', 0.0, 'Chest and triceps')]),
        (4, 7150, 2000, [('Yoga', 35, 140, 'Low', 0.0, 'Vinyasa flow for flexibility')]),
        (3, 11800, 3000, [('Cycling', 50, 420, 'High', 14.5, 'Hill climbs outdoors'), ('Walking', 25, 110, 'Low', 2.0, 'Evening stroll')]),
        (2, 9400, 2500, [('HIIT Workout', 30, 340, 'High', 0.0, 'Tabata intervals')]),
        (1, 12600, 2800, [('Swimming', 40, 360, 'Moderate', 1.5, 'Freestyle laps')]),
        (0, 9150, 2250, [('Outdoor Run', 35, 320, 'Moderate', 5.0, 'Great pace today!')]),
    ]
    
    for days_ago, steps, water, workouts in sample_records:
        day_date = today - timedelta(days=days_ago)
        metric = DailyMetric(date=day_date, steps=steps, water_intake=water, weight=user.weight)
        db.session.add(metric)
        
        for w_type, dur, cals, intens, dist, notes in workouts:
            workout = Workout(
                exercise_type=w_type,
                duration=dur,
                calories_burned=cals,
                intensity=intens,
                distance=dist,
                notes=notes,
                date=day_date
            )
            db.session.add(workout)
            
    db.session.commit()
    return jsonify({'status': 'success', 'message': 'Sample fitness history generated successfully!'})

@app.route('/api/reset', methods=['POST'])
def reset_data():
    Workout.query.delete()
    DailyMetric.query.delete()
    db.session.commit()
    return jsonify({'status': 'success', 'message': 'All workout and daily metrics have been reset.'})

with app.app_context():
    db.create_all()

if __name__ == '__main__':
    print("Starting Fitness Tracker server on http://localhost:5000 ...")
    app.run(host='0.0.0.0', port=5000, debug=True)
