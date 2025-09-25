import React, { useState, useEffect } from 'react';
import { authHelpers } from '../lib/supabase';
import { taskHelpers, Task } from '../lib/database';
import { ChevronDown, Plus, Circle, Clock, CheckCircle, Loader2 } from 'lucide-react';

interface DashboardProps {
  onLogout: () => void;
  onNavigateToHome: () => void;
}

function Dashboard({ onLogout, onNavigateToHome }: DashboardProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [loading, setLoading] = useState(false);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [error, setError] = useState('');

  // Load tasks when component mounts
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    setTasksLoading(true);
    try {
      const { data, error } = await taskHelpers.getTasks();
      if (error) {
        setError('Failed to load tasks: ' + error.message);
      } else {
        setTasks(data || []);
      }
    } catch (err) {
      setError('An unexpected error occurred while loading tasks');
    } finally {
      setTasksLoading(false);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    setLoading(true);
    setError('');

    try {
      const { data, error } = await taskHelpers.createTask({
        title: newTask.trim(),
        priority: newPriority
      });

      if (error) {
        setError('Failed to create task: ' + error.message);
      } else if (data) {
        setTasks([data, ...tasks]);
        setNewTask('');
        setNewPriority('medium');
      }
    } catch (err) {
      setError('An unexpected error occurred while creating the task');
    } finally {
      setLoading(false);
    }
  };

  const updateTaskStatus = async (taskId: string, newStatus: 'pending' | 'in-progress' | 'done') => {
    try {
      const { data, error } = await taskHelpers.updateTaskStatus(taskId, newStatus);
      if (error) {
        setError('Failed to update task status: ' + error.message);
      } else if (data) {
        setTasks(tasks.map(task => 
          task.id === taskId ? { ...task, status: newStatus, updated_at: data.updated_at } : task
        ));
      }
    } catch (err) {
      setError('An unexpected error occurred while updating the task');
    }
  };

  const updateTaskPriority = async (taskId: string, newPriority: 'low' | 'medium' | 'high') => {
    try {
      const { data, error } = await taskHelpers.updateTaskPriority(taskId, newPriority);
      if (error) {
        setError('Failed to update task priority: ' + error.message);
      } else if (data) {
        setTasks(tasks.map(task => 
          task.id === taskId ? { ...task, priority: newPriority, updated_at: data.updated_at } : task
        ));
      }
    } catch (err) {
      setError('An unexpected error occurred while updating the task');
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      const { error } = await taskHelpers.deleteTask(taskId);
      if (error) {
        setError('Failed to delete task: ' + error.message);
      } else {
        setTasks(tasks.filter(task => task.id !== taskId));
      }
    } catch (err) {
      setError('An unexpected error occurred while deleting the task');
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await authHelpers.signOut();
      onLogout();
    } catch (error) {
      console.error('Error signing out:', error);
      onLogout();
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Circle className="w-4 h-4 text-gray-500" />;
      case 'in-progress': return <Clock className="w-4 h-4 text-blue-500" />;
      case 'done': return <CheckCircle className="w-4 h-4 text-green-500" />;
      default: return <Circle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'done': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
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

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-600 text-sm font-medium">{error}</p>
            <button 
              onClick={() => setError('')}
              className="text-red-500 hover:text-red-700 text-xs mt-1 underline"
            >
              Dismiss
            </button>
          </div>
        )}
        
        {/* Add New Task */}
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-10 mb-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Add New Task</h2>
          <form onSubmit={handleAddTask} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="newTask" className="block text-sm font-semibold text-slate-700 mb-2">
                  Task Title
                </label>
                <input
                  type="text"
                  id="newTask"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors duration-200 text-slate-700 placeholder-slate-400"
                  placeholder="Enter a new task"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label htmlFor="priority" className="block text-sm font-semibold text-slate-700 mb-2">
                  Priority
                </label>
                <div className="relative">
                  <select
                    id="priority"
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as 'low' | 'medium' | 'high')}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors duration-200 text-slate-700 appearance-none bg-white"
                    disabled={loading}
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading || !newTask.trim()}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-semibold text-lg rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none transition-all duration-200 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    Add Task
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
        
        {/* Tasks List */}
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-10 mb-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Your Tasks ({tasks.length})</h2>
          
          {tasksLoading ? (
            <div className="text-center py-12">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
              <p className="text-gray-500">Loading your tasks...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {tasks.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <Circle className="w-16 h-16 mx-auto" />
                  </div>
                  <p className="text-gray-500 text-lg">No tasks yet. Add your first task above!</p>
                </div>
              ) : (
                tasks.map((task) => (
                  <div key={task.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow duration-200">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          {getStatusIcon(task.status)}
                          <h3 className={`text-lg font-semibold ${task.status === 'done' ? 'line-through text-gray-500' : 'text-slate-800'}`}>
                            {task.title}
                          </h3>
                        </div>
                        <div className="flex flex-wrap gap-3 mb-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPriorityColor(task.priority)}`}>
                            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(task.status)}`}>
                            {task.status === 'in-progress' ? 'In Progress' : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          Created: {new Date(task.created_at).toLocaleDateString()} • 
                          Updated: {new Date(task.updated_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <div className="relative">
                          <select
                            value={task.status}
                            onChange={(e) => updateTaskStatus(task.id, e.target.value as 'pending' | 'in-progress' | 'done')}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:border-blue-500 focus:outline-none appearance-none bg-white pr-8"
                          >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="done">Done</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                        <div className="relative">
                          <select
                            value={task.priority}
                            onChange={(e) => updateTaskPriority(task.id, e.target.value as 'low' | 'medium' | 'high')}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:border-blue-500 focus:outline-none appearance-none bg-white pr-8"
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 text-sm font-medium rounded-lg transition-colors duration-200"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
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