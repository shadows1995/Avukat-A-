import { supabase } from './supabase';
import type { Bid } from '../types';

export const bidService = {
  // Fetch all bids for a specific task
  async getBidsForTask(taskId: string): Promise<Bid[]> {
    const { data, error } = await supabase
      .from('bids')
      .select(`
        *,
        lawyer:users (id, full_name, profile_photo_url, bar_registration_number, average_rating, completed_jobs)
      `)
      .eq('task_id', taskId);

    if (error) throw error;
    return data as unknown as Bid[];
  },

  // Create a new bid for a task
  async createBid(taskId: string, lawyerId: string, budget: number): Promise<Bid> {
    const { data, error } = await supabase
      .from('bids')
      .insert({
        task_id: taskId,
        lawyer_id: lawyerId,
        amount: budget, // For now, bid amount is the task budget
        proposal: 'Bu görevi yapmak için uygunum.', // Default proposal
        status: 'pending'
      })
      .select()
      .single();

    if (error) throw error;
    return data as Bid;
  },

  // Accept a bid, which assigns the task to the bidder
  async acceptBid(bidId: string, taskId: string, lawyerId: string): Promise<void> {
    // Use an RPC function to handle the transaction if possible, 
    // but for now, we'll do it in steps.
    
    // 1. Update the bid to be 'accepted'
    const { error: bidUpdateError } = await supabase
        .from('bids')
        .update({ status: 'accepted' })
        .eq('id', bidId);

    if (bidUpdateError) throw bidUpdateError;

    // 2. Update the task to 'assigned' and set the assigned_to field
    const { error: taskUpdateError } = await supabase
        .from('tasks')
        .update({ status: 'assigned', assigned_to: lawyerId })
        .eq('id', taskId);
    
    if (taskUpdateError) throw taskUpdateError;
    
    // (Optional step) Reject all other bids for this task
     await supabase
        .from('bids')
        .update({ status: 'rejected' })
        .eq('task_id', taskId)
        .neq('id', bidId);
  }
};
