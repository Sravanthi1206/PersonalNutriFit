import React from 'react';
import { FiPlayCircle, FiZap, FiClock, FiTarget, FiPlus } from 'react-icons/fi';

const InfoCard = ({ icon, value, label, color }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 card-hover">
        <div className="flex items-center justify-between">
            <div>
                <div className={`text-2xl font-bold text-gray-900`}>{value}</div>
                <div className="text-sm text-gray-500">{label}</div>
            </div>
            <div className={`w-12 h-12 bg-${color}-100 rounded-lg flex items-center justify-center`}>
              {React.cloneElement(icon, { className: `w-6 h-6 text-${color}-600`})}
            </div>
        </div>
    </div>
);

const Workouts = ({ data }) => {
    const { workouts } = data;
    const weeklyProgress = workouts?.stats?.weekly_goal > 0 ? Math.round((workouts.stats.total_workouts / workouts.stats.weekly_goal) * 100) : 0;
    
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <InfoCard icon={<FiPlayCircle />} value={workouts.stats.total_workouts} label="Workouts this week" color="blue" />
                <InfoCard icon={<FiZap />} value={workouts.stats.total_calories} label="Calories burned" color="orange" />
                <InfoCard icon={<FiClock />} value={workouts.stats.avg_duration} label="Avg duration (min)" color="green" />
                <InfoCard icon={<FiTarget />} value={`${weeklyProgress}%`} label="Weekly goal" color="purple" />
            </div>

            <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Recent Workouts</h3>
                    <button className="text-green-600 hover:text-green-700">
                        <FiPlus className="w-5 h-5" />
                    </button>
                </div>
                <div className="space-y-4">
                    {workouts.recent.map((workout, index) => (
                        <div key={index} className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors duration-200">
                            <div className="flex items-center justify-between mb-2">
                                <div className="font-medium text-gray-900">{workout.name}</div>
                                <div className="text-sm text-gray-500">{workout.date}</div>
                            </div>
                            <div className="flex items-center space-x-4 text-sm text-gray-600">
                                <span>{workout.duration} min</span>
                                <span>{workout.calories} cal</span>
                                <span className={`px-2 py-1 rounded-full text-xs ${workout.intensity === 'High' ? 'bg-red-100 text-red-700' : workout.intensity === 'Moderate' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                                    {workout.intensity}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Workouts;
