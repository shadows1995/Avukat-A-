import { supabase, isUser } from './supabase';
import type { User } from '../types';

export const userService = {
    // Get a user's public profile by ID
    async getUserById(id: string): Promise<User | null> {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error("Error fetching user:", error);
            return null;
        }
        return data && isUser(data) ? data : null;
    },

    // Update a user's profile
    async updateProfile(userId: string, profileData: Partial<User>): Promise<User> {
        const { data, error } = await supabase
            .from('users')
            .update(profileData)
            .eq('id', userId)
            .select()
            .single();
        
        if (error) throw error;
        
        if (!data || !isUser(data)) {
            throw new Error("Failed to retrieve updated user profile.");
        }
        
        return data;
    }
};
