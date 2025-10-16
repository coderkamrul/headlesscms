import { NextRequest } from 'next/server';
import { getUserByEmail, verifyPassword } from '@/lib/auth';
import { createSession, setSessionCookie } from '@/lib/session';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return errorResponse('Email and password are required', 400);
    }

    const user = await getUserByEmail(email);

    if (!user) {
      return errorResponse('Invalid credentials', 401);
    }

    const isValid = await verifyPassword(password, user.password_hash);

    if (!isValid) {
      return errorResponse('Invalid credentials', 401);
    }

    const sessionUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as 'admin' | 'editor' | 'viewer'
    };

    const token = await createSession(sessionUser);
    await setSessionCookie(token);

    return successResponse({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    }, 'Login successful');
  } catch (error: any) {
    console.error('Login error:', error);
    return errorResponse(error.message || 'Login failed', 500);
  }
}
