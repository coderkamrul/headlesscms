import { destroySession } from '@/lib/session';
import { successResponse } from '@/lib/api-response';

export async function POST() {
  await destroySession();
  return successResponse(null, 'Logout successful');
}
