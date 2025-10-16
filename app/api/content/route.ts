import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/api-response';

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();

    const { searchParams } = new URL(request.url);
    const collectionId = searchParams.get('collection_id');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;

    let query = supabase
      .from('content')
      .select('*, collections(name, slug)', { count: 'exact' });

    if (collectionId) {
      query = query.eq('collection_id', collectionId);
    }

    if (status) {
      query = query.eq('status', status);
    } else if (session.role === 'viewer') {
      query = query.eq('status', 'published');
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
    console.error('Get content error:', error);
    return errorResponse(error.message || 'Failed to fetch content', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();
    if (session.role === 'viewer') return forbiddenResponse();

    const body = await request.json();
    const { collection_id, data: contentData, status } = body;

    if (!collection_id || !contentData) {
      return errorResponse('Collection ID and data are required', 400);
    }

    const { data, error } = await supabase
      .from('content')
      .insert({
        collection_id,
        data: contentData,
        status: status || 'draft',
        published_at: status === 'published' ? new Date().toISOString() : null,
        created_by: session.id,
        updated_by: session.id
      })
      .select()
      .single();

    if (error) throw error;

    return successResponse(data, 'Content created successfully');
  } catch (error: any) {
    console.error('Create content error:', error);
    return errorResponse(error.message || 'Failed to create content', 500);
  }
}
