import { supabase } from './supabase';
import type { Task, User } from '../types';

export const taskService = {
  // Fetch all open tasks, optionally filtered by the user's service provinces
  async getOpenTasks(userProvinces?: string[]): Promise<Task[]> {
    let query = supabase
      .from('tasks')
      .select(`
        id, title, description, province, courthouse, court_type, budget, status, created_at,
        posted_by:users (id, full_name, profile_photo_url)
      `)
      .eq('status', 'open')
      .order('created_at', { ascending: false });
    
    if (userProvinces && userProvinces.length > 0) {
        query = query.in('province', userProvinces);
    }

    const { data, error } = await query;
    if (error) throw error;
    // Supabase returns posted_by as an object, which matches our type
    return data as unknown as Task[];
  },

  // Fetch all tasks posted by a specific user
  async getUserTasks(userId: string): Promise<Task[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        id, title, description, province, courthouse, court_type, budget, status, created_at,
        posted_by:users (id, full_name, profile_photo_url)
      `)
      .eq('posted_by', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as unknown as Task[];
  },

  // Fetch a single task by its ID
  async getTaskById(id: string): Promise<Task | null> {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        id, title, description, province, courthouse, court_type, budget, status, created_at, assigned_to,
        posted_by:users (id, full_name, profile_photo_url)
      `)
      .eq('id', id)
      .single();
    
    if (error) {
        console.error("Error fetching task:", error);
        return null;
    }
    return data as unknown as Task;
  },

  // Create a new task
  async createTask(taskData: Omit<Task, 'id' | 'posted_by' | 'created_at' | 'status' | 'applicants_count'>, userId: string): Promise<Task> {
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        ...taskData,
        posted_by: userId,
        status: 'open'
      })
      .select()
      .single();

    if (error) throw error;
    return data as Task;
  },

  // Update a task (e.g., to assign it)
  async updateTask(taskId: string, updates: Partial<Task>): Promise<Task> {
     const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', taskId)
      .select()
      .single();

    if (error) throw error;
    return data as Task;
  }
};
