import { useAppStore } from '../store/useAppStore';
import { appFlowService, imageToCodeService, projectService, storageService } from './supabase';
import type { AppFlow, ImageToCode, Project } from '../types/database';

/**
 * Sync App Flow to Supabase
 */
export async function saveAppFlowToSupabase(toast?: any) {
  const state = useAppStore.getState();
  const { generatedFlow, selectedAppType, selectedDepth, selectedFeatures } = state.flowBuilderState;
  const user = state.authState.user;

  if (!generatedFlow || !user) {
    console.warn('Cannot save flow: no flow data or user not authenticated');
    toast?.error('Please sign in to save flows');
    return null;
  }

  try {
    toast?.info('Saving flow...');
    const flowData: Omit<AppFlow, 'id' | 'created_at' | 'updated_at'> = {
      user_id: user.id,
      flow_type: selectedAppType || 'custom',
      depth: selectedDepth === 'minimal' ? 1 : selectedDepth === 'standard' ? 2 : 3,
      features: selectedFeatures,
      screens: generatedFlow.screens,
    };

    const saved = await appFlowService.create(flowData);
    console.log('Flow saved to Supabase:', saved.id);
    toast?.success('Flow saved successfully!');
    return saved;
  } catch (error) {
    console.error('Failed to save flow to Supabase:', error);
    toast?.error('Failed to save flow');
    throw error;
  }
}

/**
 * Load App Flows from Supabase
 */
export async function loadAppFlowsFromSupabase() {
  const state = useAppStore.getState();
  const user = state.authState.user;

  if (!user) {
    console.warn('Cannot load flows: user not authenticated');
    return [];
  }

  try {
    const flows = await appFlowService.getByUserId(user.id);
    console.log(`Loaded ${flows.length} flows from Supabase`);
    return flows;
  } catch (error) {
    console.error('Failed to load flows from Supabase:', error);
    throw error;
  }
}

/**
 * Save Image to Code result to Supabase
 */
export async function saveImageToCodeToSupabase(imageUrl: string, framework: string, code: string, assumptions: string[], warnings: string[]) {
  const state = useAppStore.getState();
  const user = state.authState.user;

  if (!user) {
    console.warn('Cannot save image-to-code: user not authenticated');
    return null;
  }

  try {
    const record: Omit<ImageToCode, 'id' | 'created_at' | 'updated_at'> = {
      user_id: user.id,
      image_url: imageUrl,
      framework,
      generated_code: code,
      assumptions,
      warnings,
    };

    const saved = await imageToCodeService.create(record);
    console.log('Image-to-code saved to Supabase:', saved.id);
    return saved;
  } catch (error) {
    console.error('Failed to save image-to-code to Supabase:', error);
    throw error;
  }
}

/**
 * Upload image to Supabase Storage
 */
export async function uploadImageToSupabase(file: File, userId: string): Promise<string> {
  const timestamp = Date.now();
  const fileName = `${userId}/${timestamp}-${file.name}`;

  try {
    await storageService.uploadFile('images', fileName, file);
    const url = await storageService.getSignedUrl('images', fileName);
    console.log('Image uploaded to Supabase:', url);
    return url;
  } catch (error) {
    console.error('Failed to upload image to Supabase:', error);
    throw error;
  }
}

/**
 * Load Image to Code history from Supabase
 */
export async function loadImageToCodeHistoryFromSupabase() {
  const state = useAppStore.getState();
  const user = state.authState.user;

  if (!user) {
    console.warn('Cannot load history: user not authenticated');
    return [];
  }

  try {
    const records = await imageToCodeService.getByUserId(user.id);
    console.log(`Loaded ${records.length} image-to-code records from Supabase`);
    return records;
  } catch (error) {
    console.error('Failed to load image-to-code history from Supabase:', error);
    throw error;
  }
}

/**
 * Sync Screenshot Studio Configuration to Supabase
 */
export async function saveScreenshotConfigToSupabase(config: any, toast?: any) {
  const state = useAppStore.getState();
  const user = state.authState.user;

  if (!user) {
    console.warn('Cannot save screenshot config: user not authenticated');
    toast?.error('Please sign in to save configurations');
    return null;
  }

  try {
    toast?.info('Saving configuration...');
    
    const projectData: Omit<Project, 'id' | 'created_at' | 'updated_at'> = {
      user_id: user.id,
      name: config.projectName || 'Untitled Screenshot',
      description: `Screenshot project with ${config.slides?.length || 0} slides`,
      data: config, // Store full configuration as JSONB
    };
    
    const saved = await projectService.create(projectData);
    console.log('Screenshot config saved to Supabase:', saved.id);
    toast?.success('Configuration saved!');
    return saved;
  } catch (error) {
    console.error('Failed to save screenshot config:', error);
    toast?.error('Failed to save configuration');
    throw error;
  }
}

/**
 * Load Screenshot Configurations from Supabase
 */
export async function loadScreenshotConfigsFromSupabase(toast?: any) {
  const state = useAppStore.getState();
  const user = state.authState.user;

  if (!user) {
    console.warn('Cannot load configs: user not authenticated');
    toast?.error('Please sign in to load configurations');
    return [];
  }

  try {
    const projects = await projectService.getAll();
    console.log(`Loaded ${projects.length} screenshot configs from Supabase`);
    toast?.success(`Loaded ${projects.length} configurations`);
    return projects;
  } catch (error) {
    console.error('Failed to load screenshot configs:', error);
    toast?.error('Failed to load configurations');
    return [];
  }
}
