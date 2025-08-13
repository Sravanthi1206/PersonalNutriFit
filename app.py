from flask import Flask, render_template, request, jsonify, redirect, url_for, session
from datetime import datetime, timedelta
import json
import os

app = Flask(__name__)
app.secret_key = 'your-secret-key-here'

# Sample data - In production, this would be stored in a database
users_data = {
    'alex': {
        'name': 'Alex Johnson',
        'email': 'alex.johnson@email.com',
        'age': 28,
        'height': '5\'10"',
        'weight': 75,
        'activity_level': 'moderately-active',
        'dietary_restrictions': ['Gluten-Free', 'Low-Sodium'],
        'goals': {
            'calories': 2200,
            'protein': 120,
            'carbs': 275,
            'fat': 73,
            'fiber': 35,
            'sugar': 50
        }
    }
}

nutrition_data = {
    'today': {
        'calories': 1847,
        'protein': 89,
        'carbs': 220,
        'fat': 68,
        'meals': [
            {'time': '8:00 AM', 'meal': 'Overnight Oats with Berries', 'calories': 320, 'status': 'completed'},
            {'time': '12:30 PM', 'meal': 'Grilled Chicken Salad', 'calories': 450, 'status': 'completed'},
            {'time': '3:00 PM', 'meal': 'Greek Yogurt & Almonds', 'calories': 180, 'status': 'completed'},
            {'time': '7:00 PM', 'meal': 'Salmon with Quinoa', 'calories': 520, 'status': 'planned'}
        ]
    },
    'weekly': [
        {'day': 'Mon', 'calories': 2100, 'protein': 120, 'carbs': 250, 'fat': 80},
        {'day': 'Tue', 'calories': 2200, 'protein': 110, 'carbs': 280, 'fat': 90},
        {'day': 'Wed', 'calories': 1900, 'protein': 100, 'carbs': 230, 'fat': 70},
        {'day': 'Thu', 'calories': 2300, 'protein': 130, 'carbs': 290, 'fat': 95},
        {'day': 'Fri', 'calories': 2000, 'protein': 115, 'carbs': 240, 'fat': 75},
        {'day': 'Sat', 'calories': 2400, 'protein': 140, 'carbs': 300, 'fat': 100},
        {'day': 'Sun', 'calories': 1847, 'protein': 89, 'carbs': 220, 'fat': 68}
    ]
}

workouts_data = {
    'stats': {
        'total_workouts': 4,
        'total_calories': 1240,
        'avg_duration': 42,
        'weekly_goal': 5
    },
    'recent': [
        {'name': 'Morning Run', 'type': 'Cardio', 'duration': 35, 'calories': 380, 'date': 'Today', 'intensity': 'Moderate'},
        {'name': 'Upper Body Strength', 'type': 'Strength', 'duration': 50, 'calories': 320, 'date': 'Yesterday', 'intensity': 'High'},
        {'name': 'Evening Yoga', 'type': 'Flexibility', 'duration': 60, 'calories': 140, 'date': '2 days ago', 'intensity': 'Low'}
    ]
}

recipes_data = [
    {
        'name': 'Mediterranean Quinoa Bowl',
        'image': 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg',
        'time': 25,
        'servings': 2,
        'calories': 520,
        'protein': 22,
        'difficulty': 'Easy',
        'rating': 4.8,
        'tags': ['Vegetarian', 'High-Protein', 'Mediterranean']
    },
    {
        'name': 'Grilled Salmon with Asparagus',
        'image': 'https://images.pexels.com/photos/1516415/pexels-photo-1516415.jpeg',
        'time': 20,
        'servings': 1,
        'calories': 450,
        'protein': 35,
        'difficulty': 'Medium',
        'rating': 4.9,
        'tags': ['Keto', 'High-Protein', 'Low-Carb']
    },
    {
        'name': 'Green Smoothie Bowl',
        'image': 'https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg',
        'time': 10,
        'servings': 1,
        'calories': 280,
        'protein': 12,
        'difficulty': 'Easy',
        'rating': 4.6,
        'tags': ['Vegan', 'Gluten-Free', 'Quick']
    }
]

inventory_data = [
    {'name': 'Chicken Breast', 'category': 'proteins', 'quantity': '2 lbs', 'expiry_date': '2025-01-20', 'status': 'fresh', 'location': 'Refrigerator'},
    {'name': 'Bananas', 'category': 'fruits', 'quantity': '6 pieces', 'expiry_date': '2025-01-15', 'status': 'expiring', 'location': 'Counter'},
    {'name': 'Greek Yogurt', 'category': 'dairy', 'quantity': '1 container', 'expiry_date': '2025-01-25', 'status': 'fresh', 'location': 'Refrigerator'},
    {'name': 'Quinoa', 'category': 'grains', 'quantity': '2 cups', 'expiry_date': '2025-06-15', 'status': 'fresh', 'location': 'Pantry'},
    {'name': 'Spinach', 'category': 'fruits', 'quantity': '1 bag', 'expiry_date': '2025-01-12', 'status': 'expired', 'location': 'Refrigerator'},
    {'name': 'Almonds', 'category': 'pantry', 'quantity': '1 lb', 'expiry_date': '2025-08-20', 'status': 'fresh', 'location': 'Pantry'}
]

shopping_data = [
    {'name': 'Organic Chicken Breast', 'quantity': '2 lbs', 'category': 'Proteins', 'price': 12.99, 'priority': 'high', 'checked': False},
    {'name': 'Greek Yogurt', 'quantity': '2 containers', 'category': 'Dairy', 'price': 8.50, 'priority': 'medium', 'checked': False},
    {'name': 'Quinoa', 'quantity': '1 lb', 'category': 'Grains', 'price': 6.99, 'priority': 'low', 'checked': True},
    {'name': 'Spinach', 'quantity': '2 bags', 'category': 'Vegetables', 'price': 5.98, 'priority': 'high', 'checked': False},
    {'name': 'Avocados', 'quantity': '6 pieces', 'category': 'Fruits', 'price': 7.50, 'priority': 'medium', 'checked': False}
]

@app.route('/')
def dashboard():
    user = users_data.get('alex', {})
    nutrition = nutrition_data
    return render_template('dashboard.html', user=user, nutrition=nutrition)

@app.route('/workouts')
def workouts():
    return render_template('workouts.html', workouts=workouts_data)

@app.route('/recipes')
def recipes():
    return render_template('recipes.html', recipes=recipes_data)

@app.route('/inventory')
def inventory():
    stats = {
        'total_items': len(inventory_data),
        'fresh': len([item for item in inventory_data if item['status'] == 'fresh']),
        'expiring': len([item for item in inventory_data if item['status'] == 'expiring']),
        'expired': len([item for item in inventory_data if item['status'] == 'expired'])
    }
    return render_template('inventory.html', inventory=inventory_data, stats=stats)

@app.route('/shopping')
def shopping():
    total_cost = sum(item['price'] for item in shopping_data)
    checked_items = len([item for item in shopping_data if item['checked']])
    stats = {
        'total_items': len(shopping_data),
        'completed': checked_items,
        'total_cost': total_cost
    }
    return render_template('shopping.html', shopping=shopping_data, stats=stats)

@app.route('/profile')
def profile():
    user = users_data.get('alex', {})
    return render_template('profile.html', user=user)

@app.route('/api/generate_recipe', methods=['POST'])
def generate_recipe():
    data = request.json
    # AI recipe generation logic would go here
    # For now, return a sample recipe based on preferences
    sample_recipe = {
        'name': 'AI Generated Protein Bowl',
        'ingredients': ['Quinoa', 'Chicken Breast', 'Spinach', 'Avocado'],
        'calories': 520,
        'protein': 35,
        'time': 25,
        'instructions': ['Cook quinoa', 'Grill chicken', 'Mix with vegetables']
    }
    return jsonify(sample_recipe)

@app.route('/api/add_workout', methods=['POST'])
def add_workout():
    data = request.json
    # Add workout logic would go here
    return jsonify({'status': 'success', 'message': 'Workout added successfully'})

@app.route('/api/update_inventory', methods=['POST'])
def update_inventory():
    data = request.json
    # Update inventory logic would go here
    return jsonify({'status': 'success', 'message': 'Inventory updated successfully'})

@app.route('/api/toggle_shopping_item', methods=['POST'])
def toggle_shopping_item():
    data = request.json
    item_index = data.get('index')
    if 0 <= item_index < len(shopping_data):
        shopping_data[item_index]['checked'] = not shopping_data[item_index]['checked']
        return jsonify({'status': 'success'})
    return jsonify({'status': 'error', 'message': 'Item not found'})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)