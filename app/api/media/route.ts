import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/api-response';

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();

    const { searchParams } = new URL(request.url);
    const resourceType = searchParams.get('resource_type');
    const folder = searchParams.get('folder');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    let query = supabase
      .from('media')
      .select('*', { count: 'exact' });

    if (resourceType) {
      query = query.eq('resource_type', resourceType);
    }

    if (folder) {
      query = query.eq('folder', folder);
    }

    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return successResponse({
      items: data,
      total: count,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit)
    });
  } catch (error: any) {
    console.error('Get media error:', error);
    return errorResponse(error.message || 'Failed to fetch media', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();
    if (session.role === 'viewer') return forbiddenResponse();

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folder = formData.get('folder') as string;
    const tags = formData.get('tags') as string;

    if (!file) {
      return errorResponse('File is required', 400);
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const { uploadToCloudinary } = await import('@/lib/cloudinary');

    const result: any = await uploadToCloudinary(buffer, {
      folder: folder || 'cms',
      resource_type: file.type.startsWith('video/') ? 'video' : file.type.startsWith('image/') ? 'image' : 'raw',
      tags: tags ? tags.split(',').map(t => t.trim()) : []
    });

    const { data, error } = await supabase
      .from('media')
      .insert({
        public_id: result.public_id,
        url: result.url,
        secure_url: result.secure_url,
        resource_type: result.resource_type,
        format: result.format,
        width: result.width,
        height: result.height,
        size: result.bytes,
        folder: folder || 'cms',
        tags: tags ? tags.split(',').map(t => t.trim()) : null,
        uploaded_by: session.id
      })
      .select()
      .single();

    if (error) throw error;

    return successResponse(data, 'File uploaded successfully');
  } catch (error: any) {
    console.error('Upload media error:', error);
    return errorResponse(error.message || 'Failed to upload file', 500);
  }
}
