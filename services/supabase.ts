import { createClient } from '@supabase/supabase-js'
import type { User } from '../types';

// IMPORTANT: Replace with your project's actual URL and Anon Key
const supabaseUrl = 'https://ivtcnlkqtkzuxxogghbu.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml2dGNubGtxdGt6dXh4b2dnaGJ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MTg2MzQxODAsImV4cCI6MjAzNDIxMDE4MH0.096dprpW0f3y-F_4agLhB74-2iQY2JzG3TPLcrna5mA'

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Helper function to get public URL for storage items
export const getPublicUrl = (bucket: string, path: string | null | undefined) => {
    if (!path) return null;
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
}

// Type guard for user object
export function isUser(obj: any): obj is User {
    return obj && typeof obj.id === 'string' && typeof obj.email === 'string';
}
