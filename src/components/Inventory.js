import React from 'react';
import { FiHardDrive, FiCheckCircle, FiAlertTriangle, FiXCircle } from 'react-icons/fi';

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

const InventoryItem = ({ item }) => {
    const statusStyles = {
        fresh: 'text-green-600 bg-green-100',
        expiring: 'text-yellow-600 bg-yellow-100',
        expired: 'text-red-600 bg-red-100'
    };
    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200 card-hover" data-category={item.category}>
            <div className="flex items-center justify-between mb-4">
                <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${statusStyles[item.status]}`}>
                    {item.status === 'fresh' ? <FiCheckCircle className="w-4 h-4" /> : <FiAlertTriangle className="w-4 h-4" />}
                    <span className="capitalize">{item.status}</span>
                </div>
                <div className="text-sm text-gray-500">{item.location}</div>
            </div>
            <h4 className="font-semibold text-gray-900 mb-1">{item.name}</h4>
            <div className="text-sm text-gray-600">Quantity: {item.quantity}</div>
        </div>
    );
};

const Inventory = ({ data }) => {
    const { inventory } = data;
    const stats = {
        total_items: inventory?.length || 0,
        fresh: inventory?.filter(i => i.status === 'fresh').length || 0,
        expiring: inventory?.filter(i => i.status === 'expiring').length || 0,
        expired: inventory?.filter(i => i.status === 'expired').length || 0,
    };
    
    return (
        <div className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <InfoCard icon={<FiHardDrive />} value={stats.total_items} label="Total Items" color="blue" />
                <InfoCard icon={<FiCheckCircle />} value={stats.fresh} label="Fresh Items" color="green" />
                <InfoCard icon={<FiAlertTriangle />} value={stats.expiring} label="Expiring Soon" color="yellow" />
                <InfoCard icon={<FiXCircle />} value={stats.expired} label="Expired" color="red" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {inventory?.map((item, index) => <InventoryItem key={index} item={item} />)}
            </div>
        </div>
    );
};

export default Inventory;
