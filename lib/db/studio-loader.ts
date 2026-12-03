import { createAdminServiceClient } from '@/lib/supabase/server';
import { countPendingDraftChanges } from '@/lib/db/cms-mutations';
import { loadPortfolioSnapshot } from '@/lib/db/portfolio';
import type { PortfolioSnapshot } from '@/lib/db/types';
import type { MediaLibraryRow } from '@/components/studio/MediaPickerModal';

export interface CvFileRow {
  id: string;
  label: string;
  download_filename: string;
  storage_path: string;
  public_url: string;
  bytes: number;
  is_active: boolean;
  created_at: string;
}

export interface RevisionRow {
  id: string;
  version_number: number;
  summary: string;
  snapshot_json: Record<string, unknown>;
  published_by: string;
  created_at: string;
}

export interface ActivityLogRow {
  id: string;
  event_type: string;
  actor_email: string | null;
  ip_address: string | null;
  metadata_json: Record<string, unknown>;
  created_at: string;
}

export interface RawGalleryItemRow {
  id: string;
  title_alt: string;
  dark_media_id: string;
  light_media_id: string | null;
  position: number;
  is_visible: boolean;
}

export interface RawProjectScreenshotRow {
  id: string;
  project_id: string;
  media_id: string;
  caption: string;
  position: number;
  is_visible: boolean;
}

export interface StudioWorkspaceData {
  draft: PortfolioSnapshot | null;
  published: PortfolioSnapshot | null;
  mediaList: MediaLibraryRow[];
  cvFiles: CvFileRow[];
  revisions: RevisionRow[];
  activityLog: ActivityLogRow[];
  rawGalleryItems: RawGalleryItemRow[];
  rawProjectScreenshots: RawProjectScreenshotRow[];
  pendingChangesCount: number;
}

export async function loadStudioWorkspaceData(): Promise<StudioWorkspaceData> {
  const supabase = createAdminServiceClient();

  const [
    draft,
    published,
    mediaRes,
    cvRes,
    revRes,
    activityRes,
    rawGalleryRes,
    rawScreensRes,
    pendingChangesCount,
  ] = await Promise.all([
    loadPortfolioSnapshot('draft'),
    loadPortfolioSnapshot('published'),
    supabase
      .from('media')
      .select('id, filename, storage_path, public_url, mime_type, bytes, alt_text')
      .order('created_at', { ascending: false }),
    supabase
      .from('cv_files')
      .select('id, label, download_filename, storage_path, public_url, bytes, is_active, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('revisions')
      .select('id, version_number, summary, snapshot_json, published_by, created_at')
      .order('version_number', { ascending: false })
      .limit(30),
    supabase
      .from('activity_log')
      .select('id, event_type, actor_email, ip_address, metadata_json, created_at')
      .order('created_at', { ascending: false })
      .limit(25),
    supabase
      .from('gallery_items')
      .select('id, title_alt, dark_media_id, light_media_id, position, is_visible')
      .eq('status', 'draft')
      .order('position', { ascending: true }),
    supabase
      .from('project_screenshots')
      .select('id, project_id, media_id, caption, position, is_visible')
      .eq('status', 'draft')
      .order('position', { ascending: true }),
    countPendingDraftChanges(),
  ]);

  return {
    draft,
    published,
    mediaList: (mediaRes.data ?? []) as MediaLibraryRow[],
    cvFiles: (cvRes.data ?? []) as CvFileRow[],
    revisions: (revRes.data ?? []) as RevisionRow[],
    activityLog: (activityRes.data ?? []) as ActivityLogRow[],
    rawGalleryItems: (rawGalleryRes.data ?? []) as RawGalleryItemRow[],
    rawProjectScreenshots: (rawScreensRes.data ?? []) as RawProjectScreenshotRow[],
    pendingChangesCount,
  };
}
