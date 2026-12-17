from datetime import datetime, date, timezone
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), default='Fitness Champion')
    step_goal = db.Column(db.Integer, default=10000)
    calorie_goal = db.Column(db.Integer, default=500)
    active_time_goal = db.Column(db.Integer, default=45)
    water_goal = db.Column(db.Integer, default=2500)
    weight = db.Column(db.Float, default=70.0)
    height = db.Column(db.Float, default=175.0)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'step_goal': self.step_goal,
            'calorie_goal': self.calorie_goal,
            'active_time_goal': self.active_time_goal,
            'water_goal': self.water_goal,
            'weight': self.weight,
            'height': self.height
        }

class Workout(db.Model):
    __tablename__ = 'workouts'
    id = db.Column(db.Integer, primary_key=True)
    exercise_type = db.Column(db.String(50), nullable=False)
    duration = db.Column(db.Integer, nullable=False)
    calories_burned = db.Column(db.Integer, nullable=False)
    intensity = db.Column(db.String(20), default='Moderate')
    distance = db.Column(db.Float, default=0.0)
    notes = db.Column(db.String(255), default='')
    date = db.Column(db.Date, default=date.today, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'exercise_type': self.exercise_type,
            'duration': self.duration,
            'calories_burned': self.calories_burned,
            'intensity': self.intensity,
            'distance': self.distance,
            'notes': self.notes,
            'date': self.date.isoformat(),
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }

class DailyMetric(db.Model):
    __tablename__ = 'daily_metrics'
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, unique=True, nullable=False)
    steps = db.Column(db.Integer, default=0)
    water_intake = db.Column(db.Integer, default=0)
    weight = db.Column(db.Float, nullable=True)
    calories_consumed = db.Column(db.Integer, default=0)

    def to_dict(self):
        return {
            'id': self.id,
            'date': self.date.isoformat(),
            'steps': self.steps,
            'water_intake': self.water_intake,
            'weight': self.weight,
            'calories_consumed': self.calories_consumed
        }
