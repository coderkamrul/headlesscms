import { v2 as cloudinary } from 'cloudinary';
import { supabase } from './supabase';
import { decryptObject } from './encryption';

let isConfigured = false;

export async function getCloudinaryConfig() {
  const { data } = await supabase
    .from('settings')
    .select('value, is_encrypted')
    .eq('key', 'cloudinary')
    .maybeSingle();

  if (!data) {
    return {
      cloud_name: '',
      api_key: '',
      api_secret: ''
    };
  }

  const config = data.is_encrypted ? decryptObject(data.value) : data.value;
  return config;
}

export async function configureCloudinary() {
  if (isConfigured) return true;

  try {
    const config = await getCloudinaryConfig();

    if (!config.cloud_name || !config.api_key || !config.api_secret) {
      return false;
    }

    cloudinary.config({
      cloud_name: config.cloud_name,
      api_key: config.api_key,
      api_secret: config.api_secret,
      secure: true
    });

    isConfigured = true;
    return true;
  } catch (error) {
    console.error('Failed to configure Cloudinary:', error);
    return false;
  }
}

export async function uploadToCloudinary(file: Buffer, options: {
  folder?: string;
  resource_type?: 'image' | 'video' | 'raw';
  tags?: string[];
} = {}) {
  const configured = await configureCloudinary();
  if (!configured) {
    throw new Error('Cloudinary is not configured. Please update settings.');
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || 'cms',
        resource_type: options.resource_type || 'image',
        tags: options.tags || []
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    uploadStream.end(file);
  });
}

export async function deleteFromCloudinary(publicId: string, resourceType: 'image' | 'video' | 'raw' = 'image') {
  const configured = await configureCloudinary();
  if (!configured) {
    throw new Error('Cloudinary is not configured. Please update settings.');
  }

  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}

export { cloudinary };
