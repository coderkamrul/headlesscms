import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/api-response';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();

    const { id } = await params;

    const { data, error } = await supabase
      .from('content')
      .select('*, collections(name, slug)')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return errorResponse('Content not found', 404);

    if (session.role === 'viewer' && data.status !== 'published') {
      return forbiddenResponse();
    }

    return successResponse(data);
  } catch (error: any) {
    console.error('Get content error:', error);
    return errorResponse(error.message || 'Failed to fetch content', 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();
    if (session.role === 'viewer') return forbiddenResponse();

    const { id } = await params;
    const body = await request.json();
    const { data: contentData, status } = body;

    const updateData: any = {
      updated_by: session.id,
      updated_at: new Date().toISOString()
    };

    if (contentData) updateData.data = contentData;
    if (status) {
      updateData.status = status;
      if (status === 'published' && !updateData.published_at) {
        updateData.published_at = new Date().toISOString();
      }
    }

    const { data, error } = await supabase
      .from('content')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return successResponse(data, 'Content updated successfully');
  } catch (error: any) {
    console.error('Update content error:', error);
    return errorResponse(error.message || 'Failed to update content', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();
    if (session.role === 'viewer') return forbiddenResponse();

    const { id } = await params;

    const { error } = await supabase
      .from('content')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return successResponse(null, 'Content deleted successfully');
  } catch (error: any) {
    console.error('Delete content error:', error);
    return errorResponse(error.message || 'Failed to delete content', 500);
  }
}
