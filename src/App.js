import React, { useState, useEffect, useCallback } from 'react';
import { FiHome, FiBookOpen, FiList, FiTrendingUp, FiUser, FiLogOut, FiHardDrive } from 'react-icons/fi';

// Import your page components
import Dashboard from './components/Dashboard';
import Recipes from './components/Recipes';
import Inventory from './components/Inventory';
import ShoppingList from './components/ShoppingList';
import Workouts from './components/Workouts';
import Profile from './components/Profile';

// --- HELPER & AUTH COMPONENTS ---
const LoadingSpinner = () => (
    <div className="flex justify-center items-center h-screen w-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-green-500"></div>
    </div>
);

const AuthComponent = ({ setToken, setUser }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAuthAction = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const url = isLogin ? '/api/login' : '/api/register';
        const payload = isLogin ? { email, password } : { email, password, name };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.message || `An error occurred: ${response.statusText}`);
                }
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify({ name: data.name, id: data.userId }));
                setToken(data.token);
                setUser({ name: data.name, id: data.userId });
            } else {
                const textError = await response.text();
                throw new Error(textError || `Could not connect to the server. Please ensure the backend server is running on port 3001 and is not blocked by a firewall.`);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-6">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-green-600">NutriFit</h1>
                    <p className="text-gray-500 mt-2">Your Personal Wellness Hub</p>
                </div>
                <div className="flex border-b">
                    <button onClick={() => { setIsLogin(true); setError(''); }} className={`flex-1 py-2 font-medium ${isLogin ? 'text-green-600 border-b-2 border-green-600' : 'text-gray-500'}`}>Login</button>
                    <button onClick={() => { setIsLogin(false); setError(''); }} className={`flex-1 py-2 font-medium ${!isLogin ? 'text-green-600 border-b-2 border-green-600' : 'text-gray-500'}`}>Sign Up</button>
                </div>
                <form onSubmit={handleAuthAction} className="space-y-4">
                    {!isLogin && <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" />}
                    <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" />
                    <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" />
                    {error && <p className="text-red-500 text-sm bg-red-50 p-3 rounded-lg">{error}</p>}
                    <button type="submit" disabled={loading} className="w-full bg-green-500 text-white py-2 rounded-lg font-semibold hover:bg-green-600 transition disabled:bg-green-300">
                        {loading ? 'Processing...' : (isLogin ? 'Login' : 'Sign Up')}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default function App() {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
    const [appData, setAppData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    const fetchData = useCallback(async () => {
        if (!token) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const response = await fetch('/api/data', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (!response.ok) {
                const contentType = response.headers.get("content-type");
                if (contentType && contentType.indexOf("application/json") !== -1) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || `An error occurred: ${response.statusText}`);
                } else {
                    throw new Error(`Could not connect to the server. Please ensure the backend server is running and not blocked by a firewall.`);
                }
            }
            
            const fetchedData = await response.json();
            setAppData(fetchedData);

        } catch (error) {
            console.error(error);
            handleLogout();
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        setAppData(null);
    };

    const handleGenerateRecipe = async () => {
        if (!appData || !token) {
            console.error("Not logged in or data not loaded yet.");
            return;
        }
        
        try {
            const response = await fetch('/api/generate-recipe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    prompt: "Generate a healthy recipe",
                    inventory: appData.inventory,
                    user: appData.user
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to generate new recipes.');
            }
            
            const newRecipes = await response.json();
            
            setAppData(prevData => ({
                ...prevData,
                recipes: [...prevData.recipes, ...newRecipes]
            }));

            console.log('New recipes received:', newRecipes);
        } catch (error) {
            console.error('Error generating recipe:', error);
        }
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    if (!token || !user) {
        return <AuthComponent setToken={setToken} setUser={setUser} />;
    }
    
    if (!appData) {
        return (
            <div className="h-screen w-screen flex flex-col items-center justify-center">
                <p className="text-red-500 mb-4">Could not load user data. Please try logging in again.</p>
                <button onClick={handleLogout} className="px-4 py-2 bg-red-500 text-white rounded-lg">Logout</button>
            </div>
        );
    }

    const NavItem = ({ icon, label, name }) => (
        <button onClick={() => { setCurrentPage(name); setShowMobileMenu(false); }} className={`flex items-center w-full space-x-3 px-3 py-2.5 rounded-lg text-left transition-colors duration-200 ${currentPage === name ? 'bg-green-100 text-green-700' : 'text-gray-600 hover:bg-gray-100'}`}>
            {icon}
            <span className="font-medium">{label}</span>
        </button>
    );

    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <Dashboard data={appData} onGenerateRecipe={handleGenerateRecipe} user={user} />;
            case 'recipes':
                return <Recipes data={appData} token={token} fetchData={fetchData} />;
            case 'inventory':
                return <Inventory data={appData} />;
            case 'shopping':
                return <ShoppingList data={appData} />;
            case 'workouts':
                return <Workouts data={appData} />;
            case 'profile':
                return <Profile data={appData} />;
            default:
                return <Dashboard data={appData} onGenerateRecipe={handleGenerateRecipe} user={user} />;
        }
    };
    
    const sidebarContent = (
      <div className="flex flex-col h-full">
          <div className="p-4 border-b border-gray-200">
              <h1 className="text-2xl font-bold text-green-600">NutriFit</h1>
          </div>
          <nav className="flex-1 p-4 space-y-2">
              <NavItem icon={<FiHome className="w-5 h-5" />} label="Dashboard" name="dashboard" />
              <NavItem icon={<FiBookOpen className="w-5 h-5" />} label="Recipes" name="recipes" />
              <NavItem icon={<FiHardDrive className="w-5 h-5" />} label="Inventory" name="inventory" />
              <NavItem icon={<FiList className="w-5 h-5" />} label="Shopping List" name="shopping" />
              <NavItem icon={<FiTrendingUp className="w-5 h-5" />} label="Workouts" name="workouts" />
              <NavItem icon={<FiUser className="w-5 h-5" />} label="Profile" name="profile" />
          </nav>
          <div className="p-4 border-t border-gray-200">
              <button onClick={handleLogout} className="flex items-center w-full space-x-3 px-3 py-2.5 rounded-lg text-left text-gray-600 hover:bg-gray-100">
                  <FiLogOut className="w-5 h-5" />
                  <span className="font-medium">Logout</span>
              </button>
          </div>
      </div>
    );

    return (
        <div className="flex h-screen bg-gray-50 font-sans">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block w-64 bg-white border-r border-gray-200">
                {sidebarContent}
            </aside>
            
            {/* Mobile Sidebar */}
            {showMobileMenu && (
                <div className="lg:hidden fixed inset-0 z-40">
                    <div className="absolute inset-0 bg-black opacity-50" onClick={() => setShowMobileMenu(false)}></div>
                    <aside className="relative z-50 w-64 bg-white h-full">
                        {sidebarContent}
                    </aside>
                </div>
            )}

            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="lg:hidden flex items-center justify-between p-4 bg-white border-b">
                    <h1 className="text-xl font-bold text-green-600">NutriFit</h1>
                    <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="text-gray-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"></path></svg>
                    </button>
                </header>
                <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6 lg:p-8">
                    {renderPage()}
                </main>
            </div>
        </div>
    );
}
