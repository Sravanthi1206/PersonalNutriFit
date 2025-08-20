import React, { useState } from 'react';
import { FiUser, FiTarget, FiSettings, FiBell, FiShield, FiSave } from 'react-icons/fi';

const ProfileNavButton = ({ label, section, activeSection, onClick, icon }) => (
    <button onClick={() => onClick(section)} className={`section-btn w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors duration-200 ${activeSection === section ? 'bg-green-100 text-green-700' : 'text-gray-600 hover:bg-gray-100'}`}>
        {React.cloneElement(icon, { className: "w-4 h-4" })}
        <span>{label}</span>
    </button>
);

const Profile = ({ data }) => {
    const { user } = data;
    const [activeSection, setActiveSection] = useState('personal');

    return (
        <div className="space-y-6">
            <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-xl p-6 text-white">
                <div className="flex items-center space-x-4">
                     <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center"><FiUser className="w-10 h-10 text-white" /></div>
                     <div>
                        <h2 className="text-2xl font-bold">{user.name}</h2>
                        <p className="text-green-100">{user.email}</p>
                     </div>
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <h3 className="font-semibold text-gray-900 mb-4">Settings</h3>
                    <nav className="space-y-2">
                        <ProfileNavButton label="Personal Info" section="personal" activeSection={activeSection} onClick={setActiveSection} icon={<FiUser />} />
                        <ProfileNavButton label="Nutrition Goals" section="nutrition" activeSection={activeSection} onClick={setActiveSection} icon={<FiTarget />} />
                        <ProfileNavButton label="Preferences" section="preferences" activeSection={activeSection} onClick={setActiveSection} icon={<FiSettings />} />
                        <ProfileNavButton label="Notifications" section="notifications" activeSection={activeSection} onClick={setActiveSection} icon={<FiBell />} />
                        <ProfileNavButton label="Privacy & Security" section="privacy" activeSection={activeSection} onClick={setActiveSection} icon={<FiShield />} />
                    </nav>
                </div>
                <div className="lg:col-span-3 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    {activeSection === 'personal' && <div><h3 className="text-lg font-semibold text-gray-900 mb-6">Personal Information</h3></div>}
                    {activeSection === 'nutrition' && <div><h3 className="text-lg font-semibold text-gray-900 mb-6">Nutritional Goals</h3></div>}
                    <div className="mt-8 pt-6 border-t border-gray-200">
                        <button className="flex items-center space-x-2 px-6 py-3 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors duration-200">
                           <FiSave className="w-4 h-4" />
                           <span>Save Changes</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
