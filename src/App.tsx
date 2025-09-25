import React, { useState } from 'react';
import { useEffect } from 'react';
import { authHelpers } from './lib/supabase';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import Dashboard from './components/Dashboard';

type Page = 'welcome' | 'login' | 'signup' | 'dashboard';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('welcome');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already authenticated
    const checkAuth = async () => {
      try {
        const { data } = await authHelpers.getCurrentUser();
        if (data.user) {
          setIsAuthenticated(true);
          setCurrentPage('dashboard');
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Listen for auth changes
    const { data: { subscription } } = authHelpers.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        setIsAuthenticated(true);
        setCurrentPage('dashboard');
      } else if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        setCurrentPage('welcome');
      }
    });

    return () => subscription.unsubscribe();
  }, []);
  const navigateToLogin = () => setCurrentPage('login');
  const navigateToSignup = () => setCurrentPage('signup');
  const navigateToDashboard = () => setCurrentPage('dashboard');
  const navigateToWelcome = () => setCurrentPage('welcome');

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (currentPage === 'login') {
    return <LoginPage onNavigateToSignup={navigateToSignup} onNavigateToDashboard={navigateToDashboard} onNavigateToHome={navigateToWelcome} />;
  }

  if (currentPage === 'signup') {
    return <SignupPage onNavigateToLogin={navigateToLogin} onNavigateToDashboard={navigateToDashboard} onNavigateToHome={navigateToWelcome} />;
  }

  if (currentPage === 'dashboard') {
    return <Dashboard onLogout={navigateToWelcome} onNavigateToHome={navigateToWelcome} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl text-center">
        {/* Main Heading */}
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-800 mb-8 md:mb-12 leading-tight">
          Welcome to My Task Manager
        </h1>
        
        {/* Subtitle */}
        <p className="text-lg md:text-xl text-slate-600 mb-12 md:mb-16 max-w-lg mx-auto">
          Organize your tasks, boost your productivity, and achieve your goals with ease.
        </p>
        
        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
          <button 
            onClick={navigateToLogin}
            className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 min-w-[160px]"
          >
            Login
          </button>
          
          <button 
            onClick={navigateToSignup}
            className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-gray-50 text-blue-600 font-semibold text-lg rounded-xl shadow-lg hover:shadow-xl border-2 border-blue-600 transform hover:scale-105 transition-all duration-200 min-w-[160px]"
          >
            Signup
          </button>
          
          <button 
            onClick={navigateToDashboard}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold text-lg rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 min-w-[160px]"
          >
            Go to Dashboard
          </button>
        </div>
        
        {/* Decorative Elements */}
        <div className="mt-16 md:mt-20">
          <div className="flex justify-center space-x-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;