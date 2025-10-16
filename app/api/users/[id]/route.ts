import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { hashPassword } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/api-response';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();

    const { id } = await params;

    if (session.role !== 'admin' && session.id !== id) {
      return forbiddenResponse();
    }

    const body = await request.json();
    const { name, avatar_url, password, role } = body;

    const updateData: any = {
      updated_at: new Date().toISOString()
    };

    if (name) updateData.name = name;
    if (avatar_url !== undefined) updateData.avatar_url = avatar_url;

    if (password) {
      if (password.length < 8) {
        return errorResponse('Password must be at least 8 characters', 400);
      }
      updateData.password_hash = await hashPassword(password);
    }

    if (role && session.role === 'admin') {
      updateData.role = role;
    }

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', id)
      .select('id, email, name, role, avatar_url, created_at, updated_at')
      .single();

    if (error) throw error;

    return successResponse(data, 'User updated successfully');
  } catch (error: any) {
    console.error('Update user error:', error);
    return errorResponse(error.message || 'Failed to update user', 500);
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

    if (session.id === id) {
      return errorResponse('Cannot delete your own account', 400);
    }

    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return successResponse(null, 'User deleted successfully');
  } catch (error: any) {
    console.error('Delete user error:', error);
    return errorResponse(error.message || 'Failed to delete user', 500);
  }
}
