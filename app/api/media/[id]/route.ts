import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { deleteFromCloudinary } from '@/lib/cloudinary';
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/api-response';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) return unauthorizedResponse();

    const { id } = await params;

    const { data: media, error: fetchError } = await supabase
      .from('media')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!media) return errorResponse('Media not found', 404);

    if (session.role === 'editor' && media.uploaded_by !== session.id) {
      return forbiddenResponse();
    }

    if (session.role === 'viewer') {
      return forbiddenResponse();
    }

    try {
      await deleteFromCloudinary(media.public_id, media.resource_type);
    } catch (cloudinaryError: any) {
      console.error('Cloudinary deletion error:', cloudinaryError);
    }

    const { error: deleteError } = await supabase
      .from('media')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;

    return successResponse(null, 'Media deleted successfully');
  } catch (error: any) {
    console.error('Delete media error:', error);
    return errorResponse(error.message || 'Failed to delete media', 500);
  }
}
