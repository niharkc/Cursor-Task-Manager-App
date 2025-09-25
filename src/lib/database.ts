import { supabase } from './supabase';

export interface Task {
  id: string;
  title: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in-progress' | 'done';
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskData {
  title: string;
  priority: 'low' | 'medium' | 'high';
  status?: 'pending' | 'in-progress' | 'done';
}

export interface UpdateTaskData {
  title?: string;
  priority?: 'low' | 'medium' | 'high';
  status?: 'pending' | 'in-progress' | 'done';
}

export const taskHelpers = {
  // Get all tasks for the current user
  getTasks: async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });
    
    return { data, error };
  },

  // Create a new task
  createTask: async (taskData: CreateTaskData) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { data, error } = await supabase
      .from('tasks')
      .insert([
        {
          ...taskData,
          user_id: user.id,
          status: taskData.status || 'pending'
        }
      ])
      .select()
      .single();
    
    return { data, error };
  },

  // Update an existing task
  updateTask: async (taskId: string, updates: UpdateTaskData) => {
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', taskId)
      .select()
      .single();
    
    return { data, error };
  },

  // Delete a task
  deleteTask: async (taskId: string) => {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);
    
    return { error };
  },

  // Update task status
  updateTaskStatus: async (taskId: string, status: 'pending' | 'in-progress' | 'done') => {
    return taskHelpers.updateTask(taskId, { status });
  },

  // Update task priority
  updateTaskPriority: async (taskId: string, priority: 'low' | 'medium' | 'high') => {
    return taskHelpers.updateTask(taskId, { priority });
  }
};