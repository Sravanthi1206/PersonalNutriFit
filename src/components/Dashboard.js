import React from 'react';
import { FiZap, FiChevronUp, FiPlayCircle, FiTarget, FiCheckCircle, FiClock, FiPlusCircle, FiStar, FiUsers } from 'react-icons/fi';

// Reusable Stat Card for Dashboard
const StatCard = ({ icon, title, value, target, progress, color }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 card-hover">
        <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 bg-${color}-500 rounded-lg flex items-center justify-center`}>
                {React.cloneElement(icon, { className: "w-6 h-6 text-white"})}
            </div>
            <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">{value}</div>
                <div className="text-sm text-gray-500">{target}</div>
            </div>
        </div>
        <div className="space-y-2">
            <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">{title}</span>
                <span className="text-sm font-medium text-gray-900">{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
                <div className={`progress-bar h-2 rounded-full bg-${color}-500`} style={{ width: `${progress}%` }}></div>
            </div>
        </div>
    </div>
);

// Reusable Macro Bar Component
const MacroBar = ({ label, percent, target, color }) => (
    <div className="space-y-2">
        <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">{label}</span>
            <span className="text-sm text-gray-500">{percent}% (target: {target}%)</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
            <div className={`progress-bar h-2 rounded-full bg-${color}-500`} style={{ width: `${percent}%` }}></div>
        </div>
    </div>
);

// Reusable Recipe Card
const RecipeCard = ({ recipe }) => (
    <div className="group cursor-pointer">
        <div className="relative overflow-hidden rounded-lg mb-3">
            <img src={recipe.image} alt={recipe.name} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300"></div>
            <div className="absolute top-3 right-3 bg-white rounded-full px-2 py-1 text-xs font-medium text-gray-700">
                {recipe.calories} cal
            </div>
        </div>
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <h4 className="font-semibold text-gray-900 group-hover:text-green-600 transition-colors duration-200">
                    {recipe.name}
                </h4>
                <div className="flex items-center space-x-1">
                    <FiStar className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm text-gray-600">{recipe.rating}</span>
                </div>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
                <FiClock className="w-4 h-4" />
                <span>{recipe.date || '2 hours ago'}</span>
            </div>
            <div className="flex items-center space-x-4 text-xs text-gray-600">
                <span>P: {recipe.protein}g</span>
                <span>C: {recipe.carbs || 45}g</span>
                <span>F: {recipe.fat || 18}g</span>
            </div>
        </div>
    </div>
);


const Dashboard = ({ data }) => {
  const { user, nutrition, workouts, recipes } = data;

  const calorieProgress = user?.goals?.calories > 0 ? Math.round((nutrition.today.calories / user.goals.calories) * 100) : 0;
  const proteinProgress = user?.goals?.protein > 0 ? Math.round((nutrition.today.protein / user.goals.protein) * 100) : 0;
  const workoutProgress = workouts?.stats?.weekly_goal > 0 ? Math.round((workouts.stats.total_workouts / workouts.stats.weekly_goal) * 100) : 0;
  const weightProgress = user?.weight > 70 ? Math.round(((80 - user.weight) / (80 - 70)) * 100) : 100;

  const totalMacros = (nutrition.today.carbs || 0) + (nutrition.today.protein || 0) + (nutrition.today.fat || 0);
  const carbPercent = totalMacros > 0 ? Math.round((nutrition.today.carbs / totalMacros) * 100) : 0;
  const proteinPercent = totalMacros > 0 ? Math.round((nutrition.today.protein / totalMacros) * 100) : 0;
  const fatPercent = totalMacros > 0 ? Math.round((nutrition.today.fat / totalMacros) * 100) : 0;
  

  return (
    <div className="space-y-6">
        <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold mb-2">Good morning, {user?.name?.split(' ')[0] || 'User'}!</h2>
                    <p className="text-green-100">You're {calorieProgress}% towards your daily calorie goal. Keep it up!</p>
                </div>
                <div className="hidden md:flex items-center space-x-4">
                    <div className="text-center">
                        <div className="text-2xl font-bold">7</div>
                        <div className="text-sm text-green-100">Day Streak</div>
                    </div>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard icon={<FiZap />} title="Calories Today" value={nutrition.today.calories} target={`${user.goals.calories} target`} progress={calorieProgress} color="orange" />
            <StatCard icon={<FiChevronUp />} title="Protein" value={`${nutrition.today.protein}g`} target={`${user.goals.protein}g target`} progress={proteinProgress} color="blue" />
            <StatCard icon={<FiPlayCircle />} title="Workouts" value={workouts.stats.total_workouts} target={`${workouts.stats.weekly_goal} this week`} progress={workoutProgress} color="green" />
            <StatCard icon={<FiTarget />} title="Weight Goal" value={`${user.weight}kg`} target="70kg target" progress={weightProgress} color="purple" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Nutrition Overview</h3>
                <div className="mb-8">
                    <h4 className="text-sm font-medium text-gray-700 mb-4">Today's Macros</h4>
                    <div className="space-y-4">
                        <MacroBar label="Carbs" percent={carbPercent} target={50} color="blue" />
                        <MacroBar label="Protein" percent={proteinPercent} target={30} color="green" />
                        <MacroBar label="Fat" percent={fatPercent} target={20} color="yellow" />
                    </div>
                </div>
                <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-4">Weekly Calorie Trend</h4>
                    <div className="flex items-end justify-between h-32 space-x-2">
                        {nutrition.weekly.map(day => {
                            const barHeight = day.calories > 0 ? Math.round((day.calories / 2500) * 100) : 0;
                            return (
                                <div key={day.day} className="flex-1 flex flex-col items-center">
                                    <div className="w-full bg-gray-200 rounded-t-lg relative overflow-hidden" style={{ height: '120px' }}>
                                        <div className="bg-gradient-to-t from-green-500 to-green-400 rounded-t-lg transition-all duration-500 ease-out absolute bottom-0 w-full" style={{ height: `${barHeight}%`, minHeight: '4px' }}></div>
                                    </div>
                                    <div className="text-xs text-gray-500 mt-2">{day.day}</div>
                                    <div className="text-xs font-medium text-gray-700">{day.calories}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Meals</h3>
                <div className="space-y-4">
                    {nutrition.today.meals.map((meal, index) => (
                        <div key={index} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${meal.status === 'completed' ? 'bg-green-100' : 'bg-gray-100'}`}>
                                {meal.status === 'completed' ? <FiCheckCircle className="w-4 h-4 text-green-600" /> : <FiClock className="w-4 h-4 text-gray-400" />}
                            </div>
                            <div className="flex-1">
                                <div className="font-medium text-gray-900">{meal.meal}</div>
                                <div className="text-sm text-gray-500">{meal.time} • {meal.calories} cal</div>
                            </div>
                        </div>
                    ))}
                </div>
                <button className="w-full mt-4 py-2 px-4 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors duration-200">
                    Plan Next Meal
                </button>
            </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Meals</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recipes.slice(0, 3).map((recipe, index) => <RecipeCard key={index} recipe={recipe} />)}
            </div>
            <div className="mt-6 pt-6 border-t border-gray-100">
                <button className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg font-medium hover:opacity-90 transition-all duration-200">
                    <FiPlusCircle className="w-4 h-4" />
                    <span>Generate New Recipe</span>
                </button>
            </div>
        </div>
    </div>
  );
};


export default Dashboard;
