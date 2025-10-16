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
      .from('collections')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return errorResponse('Collection not found', 404);

    return successResponse(data);
  } catch (error: any) {
    console.error('Get collection error:', error);
    return errorResponse(error.message || 'Failed to fetch collection', 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();
    if (session.role !== 'admin') return forbiddenResponse();

    const { id } = await params;
    const body = await request.json();
    const { name, slug, description, icon, fields } = body;

    const { data, error } = await supabase
      .from('collections')
      .update({
        name,
        slug,
        description,
        icon,
        fields,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return successResponse(data, 'Collection updated successfully');
  } catch (error: any) {
    console.error('Update collection error:', error);
    return errorResponse(error.message || 'Failed to update collection', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();
    if (session.role !== 'admin') return forbiddenResponse();

    const { id } = await params;

    const { error } = await supabase
      .from('collections')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return successResponse(null, 'Collection deleted successfully');
  } catch (error: any) {
    console.error('Delete collection error:', error);
    return errorResponse(error.message || 'Failed to delete collection', 500);
  }
}
