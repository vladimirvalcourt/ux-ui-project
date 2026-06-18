// Database type definitions for Supabase
// These should be updated based on your actual database schema

export interface UserProfile {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  data: any; // JSON data for project content
  created_at: string;
  updated_at: string;
}

export interface AppFlow {
  id: string;
  user_id: string;
  project_id?: string;
  flow_type: string;
  depth: number;
  features: string[];
  screens: any[]; // Array of screen configurations
  created_at: string;
  updated_at: string;
}

export interface ImageToCode {
  id: string;
  user_id: string;
  image_url: string;
  framework: string;
  generated_code: string;
  assumptions: string[];
  warnings: string[];
  created_at: string;
  updated_at: string;
}
