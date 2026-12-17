import pytest
import json
from datetime import date
from app import app, db, User, Workout, DailyMetric

@pytest.fixture
def client():
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    
    with app.app_context():
        db.create_all()
        User.query.delete()
        Workout.query.delete()
        DailyMetric.query.delete()
        
        user = User(
            name='Test Athlete',
            step_goal=10000,
            calorie_goal=500,
            active_time_goal=45,
            water_goal=2500,
            weight=70.0,
            height=175.0
        )
        db.session.add(user)
        db.session.commit()
        
        with app.test_client() as client:
            yield client
            
        db.drop_all()

def test_get_profile(client):
    """Test retrieving user profile with BMI and health stats."""
    response = client.get('/api/profile')
    assert response.status_code == 200
    data = response.get_json()
    assert data['name'] == 'Test Athlete'
    assert data['step_goal'] == 10000
    assert 'bmi' in data
    assert data['bmi'] == 22.9
    assert data['bmi_category'] == 'Healthy Weight'
    assert 'bmr' in data

def test_update_profile(client):
    """Test updating user fitness goals and body weight."""
    payload = {
        'name': 'Alex Runner',
        'step_goal': 12000,
        'calorie_goal': 700,
        'active_time_goal': 60,
        'water_goal': 3000,
        'weight': 68.0,
        'height': 175.0
    }
    response = client.post('/api/profile', json=payload)
    assert response.status_code == 200
    data = response.get_json()
    assert data['name'] == 'Alex Runner'
    assert data['step_goal'] == 12000
    assert data['weight'] == 68.0

def test_create_and_list_workouts(client):
    """Test workout creation and retrieval."""
    workout_data = {
        'exercise_type': 'Morning Run',
        'duration': 35,
        'calories_burned': 320,
        'intensity': 'High',
        'distance': 5.2,
        'notes': 'Tempo interval run',
        'date': date.today().isoformat()
    }
    res = client.post('/api/workouts', json=workout_data)
    assert res.status_code == 201
    created = res.get_json()
    assert created['status'] == 'success'
    workout_id = created['workout']['id']

    # Fetch list
    list_res = client.get('/api/workouts')
    assert list_res.status_code == 200
    items = list_res.get_json()
    assert len(items) == 1
    assert items[0]['exercise_type'] == 'Morning Run'
    assert items[0]['calories_burned'] == 320

def test_invalid_workout_input(client):
    """Test validation when duration is invalid (<= 0)."""
    res = client.post('/api/workouts', json={'exercise_type': 'Gym', 'duration': 0})
    assert res.status_code == 400

def test_update_and_delete_workout(client):
    """Test updating and deleting a workout."""
    w = Workout(exercise_type='Cycling', duration=30, calories_burned=200, date=date.today())
    with app.app_context():
        db.session.add(w)
        db.session.commit()
        w_id = w.id

    # Fetch single
    get_res = client.get(f'/api/workouts/{w_id}')
    assert get_res.status_code == 200
    assert get_res.get_json()['exercise_type'] == 'Cycling'

    # Update
    update_res = client.put(f'/api/workouts/{w_id}', json={'duration': 45, 'calories_burned': 310})
    assert update_res.status_code == 200
    assert update_res.get_json()['workout']['duration'] == 45

    # Delete
    del_res = client.delete(f'/api/workouts/{w_id}')
    assert del_res.status_code == 200
    assert del_res.get_json()['status'] == 'success'

    # Verify deleted
    verify_res = client.get(f'/api/workouts/{w_id}')
    assert verify_res.status_code == 404

def test_steps_and_water_logging(client):
    """Test step counter increment and water logging."""
    # Add steps
    s1 = client.post('/api/daily/steps', json={'steps': 4000, 'mode': 'set'})
    assert s1.status_code == 200
    assert s1.get_json()['metric']['steps'] == 4000

    s2 = client.post('/api/daily/steps', json={'steps': 1500, 'mode': 'add'})
    assert s2.status_code == 200
    assert s2.get_json()['metric']['steps'] == 5500

    # Add water
    w1 = client.post('/api/daily/water', json={'amount': 500, 'mode': 'add'})
    assert w1.status_code == 200
    assert w1.get_json()['metric']['water_intake'] == 500

def test_today_summary_progress(client):
    """Test today's dashboard calculation and percentage progress."""
    client.post('/api/daily/steps', json={'steps': 5000, 'mode': 'set'})
    client.post('/api/daily/water', json={'amount': 1250, 'mode': 'set'})
    client.post('/api/workouts', json={'exercise_type': 'Yoga', 'duration': 30, 'calories_burned': 150})

    res = client.get('/api/today')
    assert res.status_code == 200
    today = res.get_json()
    assert today['steps'] == 5000
    assert today['step_progress'] == 50  # 5000 / 10000 = 50%
    assert today['water_progress'] == 50 # 1250 / 2500 = 50%
    assert today['active_minutes'] == 30
    assert today['workouts_count'] == 1

def test_achievements_evaluation(client):
    """Test achievement badge calculations."""
    res = client.get('/api/achievements')
    assert res.status_code == 200
    data = res.get_json()
    assert 'badges' in data
    assert len(data['badges']) == 6

def test_csv_export(client):
    """Test workout CSV export generation."""
    client.post('/api/workouts', json={'exercise_type': 'Swimming', 'duration': 40, 'calories_burned': 350})
    res = client.get('/api/export/csv')
    assert res.status_code == 200
    assert 'text/csv' in res.content_type
    assert 'Exercise Type' in res.get_data(as_text=True)
    assert 'Swimming' in res.get_data(as_text=True)

def test_json_backup(client):
    """Test JSON full backup export."""
    res = client.get('/api/export/json')
    assert res.status_code == 200
    data = res.get_json()
    assert 'user' in data
    assert 'workouts' in data
    assert 'daily_metrics' in data
