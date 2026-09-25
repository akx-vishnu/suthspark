import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Maps a phone number to a deterministic internal email for Supabase auth.
 *  e.g. "9876543210" → "9876543210@suthspark.app"
 *  No real email is ever sent — email confirmation must be DISABLED in Supabase. */
export function phoneToEmail(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  return `${digits}@suthspark.app`;
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getPhotoUrl(path: string | null | undefined, supabaseUrl?: string): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const base = (supabaseUrl || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
  if (!base || base.includes('placeholder')) return path;
  return `${base}/storage/v1/object/public/public_photos/${path}`;
}
