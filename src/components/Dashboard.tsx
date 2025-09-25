import React, { useState } from 'react';
import { authHelpers } from '../lib/supabase';

interface DashboardProps {
  onLogout: () => void;
  onNavigateToHome: () => void;
}

function Dashboard({ onLogout, onNavigateToHome }: DashboardProps) {
  const [tasks, setTasks] = useState([
    'Finish homework',
    'Call John',
    'Buy groceries'
  ]);
  const [newTask, setNewTask] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTask.trim()) {
      setTasks([...tasks, newTask.trim()]);
      setNewTask('');
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await authHelpers.signOut();
      onLogout();
    } catch (error) {
      console.error('Error signing out:', error);
      // Still navigate away even if logout fails
      onLogout();
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Back to Home Button */}
        <div className="mb-6">
          <button
            onClick={onNavigateToHome}
            className="text-blue-600 hover:text-blue-700 font-semibold hover:underline transition-colors duration-200 flex items-center"
          >
            ← Back to Home
          </button>
        </div>
        
        {/* Main Heading */}
        <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-12 text-center leading-tight">
          Your Tasks
        </h1>
        
        {/* Tasks List */}
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-10 mb-8">
          <div className="space-y-4">
            {tasks.map((task, index) => (
              <div key={index} className="flex items-center text-lg text-slate-700">
                <span className="font-semibold text-blue-600 mr-3">{index + 1}.</span>
                <span>{task}</span>
              </div>
            ))}
          </div>
        </div>
        
        {/* Add New Task */}
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-10 mb-8">
          <form onSubmit={handleAddTask} className="space-y-6">
            <div>
              <label htmlFor="newTask" className="block text-sm font-semibold text-slate-700 mb-2">
                New Task
              </label>
              <div className="flex flex-col sm:flex-row gap-4">
                <input
                  type="text"
                  id="newTask"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors duration-200 text-slate-700 placeholder-slate-400"
                  placeholder="Enter a new task"
                />
                <button
                  type="submit"
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 whitespace-nowrap"
                >
                  Add Task
                </button>
              </div>
            </div>
          </form>
        </div>
        
        {/* Logout Button */}
        <div className="text-center">
          <button
            onClick={handleLogout}
            disabled={loading}
            className="px-8 py-4 bg-white hover:bg-gray-50 disabled:bg-gray-100 text-blue-600 disabled:text-blue-400 font-semibold text-lg rounded-xl shadow-lg hover:shadow-xl border-2 border-blue-600 disabled:border-blue-300 transform hover:scale-105 disabled:transform-none transition-all duration-200 min-w-[160px]"
          >
            {loading ? 'Signing out...' : 'Logout'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;