import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { encryptObject, decryptObject } from '@/lib/encryption';
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/api-response';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();

    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .order('category');

    if (error) throw error;

    const settings = data.map(setting => ({
      ...setting,
      value: setting.is_encrypted ? decryptObject(setting.value) : setting.value
    }));

    return successResponse(settings);
  } catch (error: any) {
    console.error('Get settings error:', error);
    return errorResponse(error.message || 'Failed to fetch settings', 500);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();
    if (session.role !== 'admin') return forbiddenResponse();

    const body = await request.json();
    const { key, value, category, is_encrypted } = body;

    if (!key || !value) {
      return errorResponse('Key and value are required', 400);
    }

    const finalValue = is_encrypted ? encryptObject(value) : value;

    const { data, error } = await supabase
      .from('settings')
      .upsert({
        key,
        value: finalValue,
        category: category || 'site',
        is_encrypted: is_encrypted || false,
        updated_by: session.id,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'key'
      })
      .select()
      .single();

    if (error) throw error;

    return successResponse(
      {
        ...data,
        value: is_encrypted ? decryptObject(data.value) : data.value
      },
      'Settings updated successfully'
    );
  } catch (error: any) {
    console.error('Update settings error:', error);
    return errorResponse(error.message || 'Failed to update settings', 500);
  }
}
