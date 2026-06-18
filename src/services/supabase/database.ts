import { supabase } from '../../lib/supabase';
import type { Project, AppFlow, ImageToCode } from '../../types/database';

// Project operations - Used for Screenshot Studio configurations
export const projectService = {
  // Create a new project (screenshot configuration)
  async create(project: Omit<Project, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('projects')
      .insert([project])
      .select()
      .single();
    
    if (error) {
      console.error('Failed to create project:', error);
      throw error;
    }
    return data;
  },

  // Get all projects for current user
  async getAll() {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('updated_at', { ascending: false });
    
    if (error) {
      console.error('Failed to fetch projects:', error);
      throw error;
    }
    return data || [];
  },

  // Get a single project by ID
  async getById(id: string) {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      console.error('Failed to fetch project:', error);
      throw error;
    }
    return data;
  },

  // Update a project
  async update(id: string, updates: Partial<Project>) {
    const { data, error } = await supabase
      .from('projects')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      console.error('Failed to update project:', error);
      throw error;
    }
    return data;
  },

  // Delete a project
  async delete(id: string) {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Failed to delete project:', error);
      throw error;
    }
  },
};

// App Flow operations - Used for App Flow Builder
export const appFlowService = {
  async create(flow: Omit<AppFlow, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('app_flows')
      .insert([flow])
      .select()
      .single();
    
    if (error) {
      console.error('Failed to create app flow:', error);
      throw error;
    }
    return data;
  },

  async getByUserId(userId: string) {
    const { data, error } = await supabase
      .from('app_flows')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Failed to fetch app flows:', error);
      throw error;
    }
    return data || [];
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('app_flows')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      console.error('Failed to fetch app flow:', error);
      throw error;
    }
    return data;
  },

  async update(id: string, updates: Partial<AppFlow>) {
    const { data, error } = await supabase
      .from('app_flows')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      console.error('Failed to update app flow:', error);
      throw error;
    }
    return data;
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('app_flows')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Failed to delete app flow:', error);
      throw error;
    }
  },
};

// Image to Code operations - Used for Image-to-Code workflow
export const imageToCodeService = {
  async create(record: Omit<ImageToCode, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('image_to_code')
      .insert([record])
      .select()
      .single();
    
    if (error) {
      console.error('Failed to create image-to-code record:', error);
      throw error;
    }
    return data;
  },

  async getByUserId(userId: string) {
    const { data, error } = await supabase
      .from('image_to_code')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Failed to fetch image-to-code records:', error);
      throw error;
    }
    return data || [];
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('image_to_code')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      console.error('Failed to fetch image-to-code record:', error);
      throw error;
    }
    return data;
  },

  async update(id: string, updates: Partial<ImageToCode>) {
    const { data, error } = await supabase
      .from('image_to_code')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      console.error('Failed to update image-to-code record:', error);
      throw error;
    }
    return data;
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('image_to_code')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Failed to delete image-to-code record:', error);
      throw error;
    }
  },
};
