/**
 * Auto-generated Supabase type definitions.
 * Re-generate with: npx supabase gen types typescript --project-id <your-project-id> > src/lib/database.types.ts
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      tasks: {
        Row: {
          id: string;
          name: string;
          goals: number[];
          status: 'To Do' | 'In Progress' | 'Done';
          due_date: string;
          notes: string;
          priority: 'high' | 'low';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['tasks']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['tasks']['Insert']>;
      };
      contacts: {
        Row: {
          id: string;
          name: string;
          role: string;
          ibm_team: string;
          work_on: string;
          takeaways: string[];
          date: string;
          tab: 'Done' | 'Scheduled' | 'Chatting';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['contacts']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['contacts']['Insert']>;
      };
      notes: {
        Row: {
          id: string;
          title: string;
          body: string;
          date: string;
          goal_tag: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['notes']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['notes']['Insert']>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      task_status: 'To Do' | 'In Progress' | 'Done';
      task_priority: 'high' | 'low';
      contact_tab: 'Done' | 'Scheduled' | 'Chatting';
    };
  };
}
