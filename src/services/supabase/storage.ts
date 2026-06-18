import { supabase } from '../../lib/supabase';

// Signed URL TTL in seconds (1 hour)
const SIGNED_URL_TTL = 3600;

export const storageService = {
  // Upload a file to Supabase Storage
  async uploadFile(bucket: string, path: string, file: File) {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error(`Failed to upload file to ${bucket}/${path}:`, error);
      throw error;
    }
    return data;
  },

  // Get a short-lived signed URL for a private bucket object.
  // Do NOT use getPublicUrl — buckets are private.
  async getSignedUrl(bucket: string, path: string, ttl = SIGNED_URL_TTL): Promise<string> {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, ttl);

    if (error || !data?.signedUrl) {
      console.error(`Failed to create signed URL for ${bucket}/${path}:`, error);
      throw error || new Error('Failed to create signed URL');
    }
    return data.signedUrl;
  },

  // Download a file
  async downloadFile(bucket: string, path: string) {
    const { data, error } = await supabase.storage
      .from(bucket)
      .download(path);

    if (error) {
      console.error(`Failed to download file from ${bucket}/${path}:`, error);
      throw error;
    }
    return data;
  },

  // Delete a file
  async deleteFile(bucket: string, path: string) {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);

    if (error) {
      console.error(`Failed to delete file from ${bucket}/${path}:`, error);
      throw error;
    }
  },

  // List files in a bucket
  async listFiles(bucket: string, folder?: string) {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list(folder || '');

    if (error) {
      console.error(`Failed to list files in ${bucket}/${folder || ''}:`, error);
      throw error;
    }
    return data || [];
  },

  // Upload image for Image-to-Code workflow.
  // Returns a signed URL (1h TTL) instead of a permanent public URL.
  async uploadImage(file: File, userId: string): Promise<string> {
    const timestamp = Date.now();
    const fileName = `${userId}/${timestamp}-${file.name.replace(/\s+/g, '_')}`;

    try {
      await this.uploadFile('images', fileName, file);
      const url = await this.getSignedUrl('images', fileName);
      console.log('Image uploaded successfully');
      return url;
    } catch (error) {
      console.error('Failed to upload image:', error);
      throw error;
    }
  },

  // Upload exported screenshot.
  // Returns a signed URL (1h TTL) instead of a permanent public URL.
  async uploadExport(file: File, userId: string): Promise<string> {
    const timestamp = Date.now();
    const fileName = `${userId}/${timestamp}-export.png`;

    try {
      await this.uploadFile('exports', fileName, file);
      const url = await this.getSignedUrl('exports', fileName);
      console.log('Export uploaded successfully');
      return url;
    } catch (error) {
      console.error('Failed to upload export:', error);
      throw error;
    }
  },
};
