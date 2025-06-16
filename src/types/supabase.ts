export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string;
          name: string;
          logo_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          logo_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          logo_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      employees: {
        Row: {
          id: string;
          client_id: string;
          name: string;
          email: string | null;
          division: string | null;
          department: string | null;
          location: string | null;
          team: string | null;
          start_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          name: string;
          email?: string | null;
          division?: string | null;
          department?: string | null;
          location?: string | null;
          team?: string | null;
          start_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          name?: string;
          email?: string | null;
          division?: string | null;
          department?: string | null;
          location?: string | null;
          team?: string | null;
          start_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      signals: {
        Row: {
          id: string;
          employee_id: string;
          type: string;
          source: string;
          data: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          type: string;
          source: string;
          data: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          type?: string;
          source?: string;
          data?: Json;
          created_at?: string;
        };
      };
      uploads: {
        Row: {
          id: string;
          client_id: string;
          user_id: string;
          file_name: string;
          status: string;
          error_message: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          user_id: string;
          file_name: string;
          status: string;
          error_message?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          user_id?: string;
          file_name?: string;
          status?: string;
          error_message?: string | null;
          created_at?: string;
        };
      };
      users: {
        Row: {
          id: string;
          email: string;
          client_id: string | null;
          role: string;
          scope: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          client_id?: string | null;
          role: string;
          scope?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          client_id?: string | null;
          role?: string;
          scope?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}
/* export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string;
          name: string;
          logo_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          logo_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          logo_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      employees: {
        Row: {
          id: string;
          client_id: string;
          name: string;
          email: string | null;
          division: string | null;
          department: string | null;
          location: string | null;
          team: string | null;
          start_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          name: string;
          email?: string | null;
          division?: string | null;
          department?: string | null;
          location?: string | null;
          team?: string | null;
          start_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          name?: string;
          email?: string | null;
          division?: string | null;
          department?: string | null;
          location?: string | null;
          team?: string | null;
          start_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      signals: {
        Row: {
          id: string;
          employee_id: string;
          type: string;
          source: string;
          data: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          type: string;
          source: string;
          data: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          type?: string;
          source?: string;
          data?: Json;
          created_at?: string;
        };
      };
      uploads: {
        Row: {
          id: string;
          client_id: string;
          user_id: string;
          file_name: string;
          status: string;
          error_message: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          user_id: string;
          file_name: string;
          status: string;
          error_message?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          user_id?: string;
          file_name?: string;
          status?: string;
          error_message?: string | null;
          created_at?: string;
        };
      };
      users: {
        Row: {
          id: string;
          email: string;
          client_id: string | null;
          role: string;
          scope: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          client_id?: string | null;
          role: string;
          scope?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          client_id?: string | null;
          role?: string;
          scope?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
} */
