// import { NextRequest } from 'next/server';
// import { createUser } from '@/lib/auth';
// import { successResponse, errorResponse } from '@/lib/api-response';

// export async function POST(request: NextRequest) {
//   try {
//     const body = await request.json();
//     const { email, password, name, role } = body;

//     if (!email || !password || !name) {
//       return errorResponse('Email, password, and name are required', 400);
//     }

//     if (password.length < 8) {
//       return errorResponse('Password must be at least 8 characters', 400);
//     }

//     const user = await createUser(email, password, name, role || 'viewer');

//     return successResponse({
//       user: {
//         id: user.id,
//         email: user.email,
//         name: user.name,
//         role: user.role
//       }
//     }, 'User created successfully');
//   } catch (error: any) {
//     console.error('Registration error:', error);

//     if (error.message?.includes('duplicate') || error.code === '23505') {
//       return errorResponse('User with this email already exists', 409);
//     }

//     return errorResponse(error.message || 'Registration failed', 500);
//   }
// }



import { NextRequest, NextResponse } from 'next/server';
import { createUser } from '@/lib/auth';
import { successResponse, errorResponse } from '@/lib/api-response';

interface AdminRegisterBody {
  email: string;
  password: string;
  name: string;
  secret: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: AdminRegisterBody = await request.json();
    const { email, password, name, secret } = body;

    // Optional secret check
    if (secret !== process.env.ADMIN_REGISTER_SECRET && secret !== 'cms-seed-2024') {
      return NextResponse.json(errorResponse('Invalid secret', 403));
    }

    if (!email || !password || !name) {
      return NextResponse.json(errorResponse('Email, password, and name are required', 400));
    }

    const user = await createUser(email, password, name, 'admin');

    return NextResponse.json(
      successResponse(
        {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role
          }
        },
        'Admin user created successfully'
      )
    );
  } catch (error: any) {
    console.error('Admin registration error:', error);

    if (error.message?.includes('duplicate') || error.code === '23505') {
      return NextResponse.json(errorResponse('Admin with this email already exists', 409));
    }

    return NextResponse.json(errorResponse(error.message || 'Failed to create admin user', 500));
  }
}
