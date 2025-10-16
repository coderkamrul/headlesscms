import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/api-response';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();

    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return successResponse(data);
  } catch (error: any) {
    console.error('Get collections error:', error);
    return errorResponse(error.message || 'Failed to fetch collections', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();
    if (session.role !== 'admin') return forbiddenResponse();

    const body = await request.json();
    const { name, slug, description, icon, fields } = body;

    if (!name || !slug || !fields) {
      return errorResponse('Name, slug, and fields are required', 400);
    }

    const { data, error } = await supabase
      .from('collections')
      .insert({
        name,
        slug,
        description,
        icon: icon || 'database',
        fields,
        created_by: session.id
      })
      .select()
      .single();

    if (error) throw error;

    return successResponse(data, 'Collection created successfully');
  } catch (error: any) {
    console.error('Create collection error:', error);

    if (error.message?.includes('duplicate') || error.code === '23505') {
      return errorResponse('Collection with this name or slug already exists', 409);
    }

    return errorResponse(error.message || 'Failed to create collection', 500);
  }
}
