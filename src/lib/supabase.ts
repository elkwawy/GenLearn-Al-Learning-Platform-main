import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Mock setup for local development when Supabase environment variables are missing
const MOCK_SESSION_KEY = 'genlearn_mock_session';
const MOCK_USERS_KEY = 'genlearn_mock_users';

interface MockUser {
  id: string;
  email: string;
  password?: string;
}

const getMockUsers = (): MockUser[] => {
  try {
    const usersStr = localStorage.getItem(MOCK_USERS_KEY);
    if (!usersStr) {
      const defaultUsers = [{ id: 'demo-user-id', email: 'demo@example.com', password: 'password123' }];
      localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(defaultUsers));
      return defaultUsers;
    }
    return JSON.parse(usersStr);
  } catch {
    return [];
  }
};

const saveMockUsers = (users: MockUser[]) => {
  localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
};

const getMockSession = () => {
  try {
    const sessionStr = localStorage.getItem(MOCK_SESSION_KEY);
    return sessionStr ? JSON.parse(sessionStr) : null;
  } catch {
    return null;
  }
};

const saveMockSession = (session: any) => {
  if (session) {
    localStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(MOCK_SESSION_KEY);
  }
};

const authSubscribers = new Set<(event: string, session: any) => void>();

const notifySubscribers = (event: string, session: any) => {
  authSubscribers.forEach((cb) => cb(event, session));
};

const createMockSupabaseClient = () => {
  console.warn(
    '%c[Supabase Mock Mode]%c Supabase environment variables are missing. Running in local simulated auth mode.',
    'background: #4f46e5; color: white; padding: 2px 6px; border-radius: 4px; font-weight: bold;',
    'color: inherit;'
  );

  return {
    auth: {
      async getSession() {
        const session = getMockSession();
        return { data: { session }, error: null };
      },
      onAuthStateChange(callback: (event: string, session: any) => void) {
        authSubscribers.add(callback);
        const session = getMockSession();
        // Invoke callback with initial session asynchronously to avoid blocking initialization
        setTimeout(() => {
          callback('INITIAL_SESSION', session);
        }, 0);

        return {
          data: {
            subscription: {
              unsubscribe() {
                authSubscribers.delete(callback);
              },
            },
          },
        };
      },
      async signUp({ email, password }: any) {
        const users = getMockUsers();
        if (users.some((u) => u.email === email)) {
          return {
            data: { user: null, session: null },
            error: { message: 'User already exists' } as any,
          };
        }
        const newUser: MockUser = {
          id: Math.random().toString(36).substring(2, 15),
          email,
        };
        users.push({ ...newUser, password });
        saveMockUsers(users);

        const session = {
          access_token: 'mock-token',
          token_type: 'bearer',
          expires_in: 3600,
          refresh_token: 'mock-refresh-token',
          user: newUser,
        };
        saveMockSession(session);
        notifySubscribers('SIGNED_IN', session);

        return { data: { user: newUser, session }, error: null };
      },
      async signInWithPassword({ email, password }: any) {
        const users = getMockUsers();
        const user = users.find((u) => u.email === email && u.password === password);
        if (!user) {
          return {
            data: { user: null, session: null },
            error: { message: 'Invalid login credentials' } as any,
          };
        }
        const cleanUser = { id: user.id, email: user.email };
        const session = {
          access_token: 'mock-token',
          token_type: 'bearer',
          expires_in: 3600,
          refresh_token: 'mock-refresh-token',
          user: cleanUser,
        };
        saveMockSession(session);
        notifySubscribers('SIGNED_IN', session);

        return { data: { user: cleanUser, session }, error: null };
      },
      async signInWithOAuth({ provider }: any) {
        const mockUser = {
          id: 'google-mock-id',
          email: 'google.user@example.com',
        };
        const session = {
          access_token: 'mock-google-token',
          token_type: 'bearer',
          expires_in: 3600,
          refresh_token: 'mock-google-refresh-token',
          user: mockUser,
        };
        saveMockSession(session);
        notifySubscribers('SIGNED_IN', session);
        return { data: { provider, url: '' }, error: null };
      },
      async signOut() {
        saveMockSession(null);
        notifySubscribers('SIGNED_OUT', null);
        return { error: null };
      },
      async resetPasswordForEmail(_email: string) {
        return { data: {}, error: null };
      },
      async updateUser({ password }: any) {
        const session = getMockSession();
        if (session && session.user) {
          const users = getMockUsers();
          const userIdx = users.findIndex((u) => u.id === session.user.id);
          if (userIdx !== -1) {
            users[userIdx].password = password;
            saveMockUsers(users);
          }
          return { data: { user: session.user }, error: null };
        }
        return { data: { user: null }, error: { message: 'No active session' } as any };
      },
    },
  } as any;
};

export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : (createMockSupabaseClient() as any as ReturnType<typeof createClient>);


export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      courses: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          thumbnail_url: string | null;
          difficulty: 'beginner' | 'intermediate' | 'advanced';
          status: 'processing' | 'ready' | 'error';
          total_duration_minutes: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          title: string;
          description?: string | null;
          thumbnail_url?: string | null;
          difficulty?: 'beginner' | 'intermediate' | 'advanced';
          status?: 'processing' | 'ready' | 'error';
          total_duration_minutes?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          thumbnail_url?: string | null;
          difficulty?: 'beginner' | 'intermediate' | 'advanced';
          status?: 'processing' | 'ready' | 'error';
          total_duration_minutes?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      sections: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          description: string | null;
          position: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          title: string;
          description?: string | null;
          position?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          title?: string;
          description?: string | null;
          position?: number;
          created_at?: string;
        };
      };
      lectures: {
        Row: {
          id: string;
          section_id: string;
          title: string;
          description: string | null;
          video_url: string | null;
          transcript: string | null;
          duration_seconds: number;
          position: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          section_id: string;
          title: string;
          description?: string | null;
          video_url?: string | null;
          transcript?: string | null;
          duration_seconds?: number;
          position?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          section_id?: string;
          title?: string;
          description?: string | null;
          video_url?: string | null;
          transcript?: string | null;
          duration_seconds?: number;
          position?: number;
          created_at?: string;
        };
      };
      quizzes: {
        Row: {
          id: string;
          course_id: string;
          section_id: string | null;
          lecture_id: string | null;
          quiz_type: 'lecture' | 'section' | 'course';
          title: string;
          description: string | null;
          passing_score: number;
          time_limit_minutes: number | null;
          max_attempts: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          section_id?: string | null;
          lecture_id?: string | null;
          quiz_type: 'lecture' | 'section' | 'course';
          title: string;
          description?: string | null;
          passing_score?: number;
          time_limit_minutes?: number | null;
          max_attempts?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          section_id?: string | null;
          lecture_id?: string | null;
          quiz_type?: 'lecture' | 'section' | 'course';
          title?: string;
          description?: string | null;
          passing_score?: number;
          time_limit_minutes?: number | null;
          max_attempts?: number;
          created_at?: string;
        };
      };
      quiz_questions: {
        Row: {
          id: string;
          quiz_id: string;
          question_text: string;
          options: Json;
          correct_answer_index: number;
          explanation: string | null;
          position: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          quiz_id: string;
          question_text: string;
          options: Json;
          correct_answer_index: number;
          explanation?: string | null;
          position?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          quiz_id?: string;
          question_text?: string;
          options?: Json;
          correct_answer_index?: number;
          explanation?: string | null;
          position?: number;
          created_at?: string;
        };
      };
      user_courses: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          status: 'not_started' | 'in_progress' | 'completed';
          progress_percent: number;
          last_lecture_id: string | null;
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          course_id: string;
          status?: 'not_started' | 'in_progress' | 'completed';
          progress_percent?: number;
          last_lecture_id?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string;
          status?: 'not_started' | 'in_progress' | 'completed';
          progress_percent?: number;
          last_lecture_id?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
      };
      user_lectures: {
        Row: {
          id: string;
          user_id: string;
          lecture_id: string;
          completed: boolean;
          watch_time_seconds: number;
          notes: string | null;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          lecture_id: string;
          completed?: boolean;
          watch_time_seconds?: number;
          notes?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          lecture_id?: string;
          completed?: boolean;
          watch_time_seconds?: number;
          notes?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
      };
      user_quiz_attempts: {
        Row: {
          id: string;
          user_id: string;
          quiz_id: string;
          score: number;
          passed: boolean;
          answers: Json;
          time_taken_seconds: number | null;
          attempt_number: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          quiz_id: string;
          score: number;
          passed: boolean;
          answers: Json;
          time_taken_seconds?: number | null;
          attempt_number?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          quiz_id?: string;
          score?: number;
          passed?: boolean;
          answers?: Json;
          time_taken_seconds?: number | null;
          attempt_number?: number;
          created_at?: string;
        };
      };
      user_xp: {
        Row: {
          id: string;
          user_id: string;
          xp_amount: number;
          source: string;
          source_id: string | null;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          xp_amount: number;
          source: string;
          source_id?: string | null;
          description?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          xp_amount?: number;
          source?: string;
          source_id?: string | null;
          description?: string | null;
          created_at?: string;
        };
      };
      user_badges: {
        Row: {
          id: string;
          user_id: string;
          badge_type: string;
          badge_name: string;
          earned_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          badge_type: string;
          badge_name: string;
          earned_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          badge_type?: string;
          badge_name?: string;
          earned_at?: string;
        };
      };
      user_certificates: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          certificate_url: string | null;
          issued_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          course_id: string;
          certificate_url?: string | null;
          issued_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string;
          certificate_url?: string | null;
          issued_at?: string;
        };
      };
      user_streaks: {
        Row: {
          id: string;
          user_id: string;
          current_streak: number;
          longest_streak: number;
          last_activity_date: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          current_streak?: number;
          longest_streak?: number;
          last_activity_date?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          current_streak?: number;
          longest_streak?: number;
          last_activity_date?: string | null;
          updated_at?: string;
        };
      };
    };
  };
};
