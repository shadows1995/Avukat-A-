// Corresponds to the 'public.users' table and Supabase Auth user
export interface User {
  id: string; // UUID from auth.users
  email: string;
  full_name: string;
  phone?: string;
  
  // Lawyer-specific fields
  bar_registration_number?: string;
  tc_kimlik_no?: string;
  birth_year?: number;
  provinces?: string[];
  bio?: string;
  specializations?: string[];
  
  // Profile
  profile_photo_url?: string;
  is_verified?: boolean;
  is_baro_verified?: boolean;
  
  // Subscription
  is_subscribed: boolean;
  subscription_end_date?: string; // TIMESTAMPTZ as string
  
  // Stats
  completed_jobs?: number;
  average_rating?: number;
  
  // Admin
  is_admin?: boolean;
  
  // Timestamps
  created_at: string;
}

// Corresponds to the 'public.tasks' table
export interface Task {
  id: string; // UUID
  title: string;
  description: string;
  
  // Location
  province: string;
  courthouse: string;
  court_type: string;
  
  // Financial
  budget: number;
  
  // Status
  status: 'open' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  deadline?: string; // DATE as string
  
  // Relations
  posted_by: Pick<User, 'id' | 'full_name' | 'profile_photo_url'>;
  assigned_to?: string; // UUID of the assigned lawyer
  
  // Metadata
  applicants_count?: number;

  // Timestamps
  created_at: string;
  completed_at?: string;
}

// Corresponds to the 'public.bids' table
export interface Bid {
    id: string;
    task_id: string;
    lawyer_id: string;
    amount: number;
    proposal: string;
    status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
    created_at: string;
    // Joined data from users table
    lawyer: Pick<User, 'id' | 'full_name' | 'profile_photo_url' | 'bar_registration_number' | 'average_rating' | 'completed_jobs'>
}

export interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  isLoading: boolean;
}

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error';
}

export interface ToastContextType {
  addToast: (message: string, type: 'success' | 'error') => void;
}
