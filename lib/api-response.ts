import { NextResponse } from 'next/server';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export function successResponse<T>(data: T, message: string = 'Request completed successfully'): NextResponse<ApiResponse<T>> {
  return NextResponse.json({
    success: true,
    message,
    data
  });
}

export function errorResponse(error: string, statusCode: number = 400): NextResponse<ApiResponse> {
  return NextResponse.json({
    success: false,
    message: 'Request failed',
    error
  }, { status: statusCode });
}

export function unauthorizedResponse(): NextResponse<ApiResponse> {
  return NextResponse.json({
    success: false,
    message: 'Unauthorized',
    error: 'Authentication required'
  }, { status: 401 });
}

export function forbiddenResponse(): NextResponse<ApiResponse> {
  return NextResponse.json({
    success: false,
    message: 'Forbidden',
    error: 'Insufficient permissions'
  }, { status: 403 });
}
