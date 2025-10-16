import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { createUser } from '@/lib/auth';
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/api-response';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();
    if (session.role !== 'admin') return forbiddenResponse();

    const { data, error } = await supabase
      .from('users')
      .select('id, email, name, role, avatar_url, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return successResponse(data);
  } catch (error: any) {
    console.error('Get users error:', error);
    return errorResponse(error.message || 'Failed to fetch users', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();
    if (session.role !== 'admin') return forbiddenResponse();

    const body = await request.json();
    const { email, password, name, role } = body;

    if (!email || !password || !name) {
      return errorResponse('Email, password, and name are required', 400);
    }

    const user = await createUser(email, password, name, role || 'viewer');

    return successResponse({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }, 'User created successfully');
  } catch (error: any) {
    console.error('Create user error:', error);

    if (error.message?.includes('duplicate') || error.code === '23505') {
      return errorResponse('User with this email already exists', 409);
    }

    return errorResponse(error.message || 'Failed to create user', 500);
  }
}
