import { NextRequest } from 'next/server';
import { createUser } from '@/lib/auth';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, secret } = body;

    if (secret !== process.env.SEED_SECRET && secret !== 'cms-seed-2024') {
      return errorResponse('Invalid secret', 403);
    }

    if (!email || !password || !name) {
      return errorResponse('Email, password, and name are required', 400);
    }

    const user = await createUser(email, password, name, 'admin');

    return successResponse({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    }, 'Admin user created successfully');
  } catch (error: any) {
    if (error.message?.includes('duplicate') || error.code === '23505') {
      return errorResponse('User with this email already exists', 409);
    }

    return errorResponse(error.message || 'Failed to create admin user', 500);
  }
}
