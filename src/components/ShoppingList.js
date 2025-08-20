import React from 'react';
import { FiShoppingCart, FiCheckCircle, FiTag, FiTruck } from 'react-icons/fi';

const InfoCard = ({ icon, value, label, color }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 card-hover">
        <div className="flex items-center justify-between">
            <div>
                <div className={`text-2xl font-bold text-gray-900`}>{value}</div>
                <div className="text-sm text-gray-500">{label}</div>
            </div>
            {React.cloneElement(icon, { className: `w-8 h-8 text-${color}-600`})}
        </div>
    </div>
);

const ShoppingList = ({ data }) => {
    const { shopping } = data;
    const stats = {
        total_items: shopping?.length || 0,
        completed: shopping?.filter(i => i.checked).length || 0,
        total_cost: shopping?.reduce((acc, item) => acc + (item.price || 0), 0) || 0,
    };

    return (
        <div className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <InfoCard icon={<FiShoppingCart />} value={stats.total_items} label="Total Items" color="blue" />
                <InfoCard icon={<FiCheckCircle />} value={stats.completed} label="Completed" color="green" />
                <InfoCard icon={<FiTag />} value={`$${stats.total_cost.toFixed(2)}`} label="Estimated Cost" color="orange" />
                <InfoCard icon={<FiTruck />} value="15 min" label="Delivery" color="purple" />
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Shopping Items</h3>
                 <div className="space-y-3">
                    {shopping?.filter(item => !item.checked).map((item, index) => (
                        <div key={index} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg">
                            <button className="w-5 h-5 border-2 border-gray-300 rounded"></button>
                            <div className="flex-1">
                                <div className="font-medium text-gray-900">{item.name}</div>
                                <div className="text-sm text-gray-500">{item.quantity}</div>
                            </div>
                        </div>
                    ))}
                 </div>
            </div>
        </div>
    );
};

export default ShoppingList;
