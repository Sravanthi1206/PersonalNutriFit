import React from 'react';
import { FiZap, FiFilter, FiStar, FiClock, FiUsers } from 'react-icons/fi';

const RecipeCard = ({ recipe }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200 group card-hover">
        <div className="relative overflow-hidden">
            <img src={recipe.image} alt={recipe.name} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
            <div className="absolute top-3 right-3 bg-white rounded-full px-2 py-1 text-xs font-medium text-gray-700">
                {recipe.calories} cal
            </div>
        </div>
        <div className="p-6">
            <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900 group-hover:text-green-600 transition-colors duration-200">
                    {recipe.name}
                </h4>
                <div className="flex items-center space-x-1">
                    <FiStar className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm text-gray-600">{recipe.rating}</span>
                </div>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                <div className="flex items-center space-x-1"><FiClock className="w-4 h-4" /><span>{recipe.time} min</span></div>
                <div className="flex items-center space-x-1"><FiUsers className="w-4 h-4" /><span>{recipe.servings} serving{recipe.servings > 1 ? 's' : ''}</span></div>
            </div>
            <div className="flex flex-wrap gap-1 mb-4">
                {recipe.tags?.map(tag => <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">{tag}</span>)}
            </div>
        </div>
    </div>
);

const Recipes = ({ data }) => {
    const { recipes } = data;
    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">AI Recipe Generator</h3>
                {/* Form logic would be added here */}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recipes?.map((recipe, index) => (
                    <RecipeCard key={index} recipe={recipe} />
                ))}
            </div>
        </div>
    );
};

export default Recipes;
