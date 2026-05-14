import { supabase } from './supabase';

// ─── Bucket Names ────────────────────────────────────────────────────────────
// Make sure these buckets exist in your Supabase project (Storage → New bucket)
// Recommended settings: Public bucket (so URLs are directly accessible)
export const BUCKETS = {
  USER_AVATARS: 'profile-images',
  COMPANY_LOGOS: 'company-logos',
};

/**
 * Upload a file to Supabase Storage and return its public URL.
 *
 * @param {File}   file       - The File object from an <input type="file">
 * @param {string} bucket     - Target bucket name (use BUCKETS constants)
 * @param {string} filePath   - Storage path inside the bucket, e.g. "user-123/avatar.png"
 * @returns {Promise<string>} The public URL of the uploaded file
 */
export const uploadToSupabase = async (file, bucket, filePath) => {
  // upsert: true replaces an existing file at the same path
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type,
    });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data: publicUrlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);

  if (!publicUrlData?.publicUrl) {
    throw new Error('Could not get public URL for uploaded file.');
  }

  // Bust cache by appending a timestamp query param
  return `${publicUrlData.publicUrl}?t=${Date.now()}`;
};

/**
 * Upload a user avatar image.
 * Path pattern: avatars/{userId}/avatar.{ext}
 */
export const uploadUserAvatar = async (file, userId) => {
  const ext = file.name.split('.').pop();
  const filePath = `${userId}/avatar.${ext}`;
  return uploadToSupabase(file, BUCKETS.USER_AVATARS, filePath);
};

/**
 * Upload a company logo image.
 * Path pattern: company-logos/{companyId}/logo.{ext}
 */
export const uploadCompanyLogo = async (file, companyId) => {
  const ext = file.name.split('.').pop();
  const filePath = `${companyId}/logo.${ext}`;
  return uploadToSupabase(file, BUCKETS.COMPANY_LOGOS, filePath);
};
