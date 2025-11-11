import { supabase, isUser } from './supabase';
import type { User } from '../types';

export const authService = {
  // Signs up a new user and creates their profile
  async signUp(email: string, password: string, userData: any) {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: userData.name,
        }
      }
    });

    if (authError) throw authError;

    if (authData.user) {
      const { error: insertError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email: email,
          full_name: userData.name,
          phone: userData.phone,
          bar_registration_number: userData.barRegistrationNumber,
          tc_kimlik_no: userData.tcKimlikNo,
          birth_year: userData.birthYear,
          profile_photo_url: userData.profilePhotoUrl
        });

      if (insertError) {
        // If profile creation fails, maybe delete the auth user?
        console.error("Error creating user profile:", insertError);
        throw insertError;
      }
    }

    return authData;
  },

  // Signs in a user
  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    return data;
  },
  
  // Signs out the current user
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  // Gets the full profile of the currently authenticated user
  async getCurrentUserProfile(): Promise<User | null> {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    
    if (!authUser) return null;

    const { data: userData, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (error) {
        console.error("Error fetching user profile:", error);
        return null;
    };

    if(userData && isUser(userData)) {
        return userData;
    }
    
    return null;
  },

  // Listens for changes in the authentication state
  onAuthStateChange(callback: (user: User | null) => void) {
    return supabase.auth.onAuthStateChange(async (event, session) => {
        // This callback now runs for INITIAL_SESSION, SIGNED_IN, SIGNED_OUT, etc.
        if (session?.user) {
            // If there is a session, get the detailed user profile
            const userProfile = await this.getCurrentUserProfile();
            callback(userProfile);
        } else {
            // If there is no session, the user is logged out
            callback(null);
        }
    });
  }
};
