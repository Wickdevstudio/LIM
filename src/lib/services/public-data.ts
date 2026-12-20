import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import {
  DEV_ANNOUNCEMENTS,
  DEV_ARCHIVE,
  DEV_BRANCHES,
  DEV_EVENTS,
  DEV_NEWS,
  DEV_SCHOLARSHIPS,
  DEV_SETTINGS,
} from '@/lib/dev-data';
import type {
  AnnouncementItem,
  ArchiveDocument,
  EventItem,
  FamilyBranch,
  NewsArticle,
  ScholarshipProgram,
} from '@/types/domain';

export async function getSiteSettings(): Promise<{
  isLive: boolean;
  settings: Record<string, { value_th: string; value_zh: string; value_en: string }>;
}> {
  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return { isLive: false, settings: DEV_SETTINGS };
  }

  const { data, error } = await supabase
    .from('site_settings')
    .select('key, value_th, value_zh, value_en');

  if (error || !data || data.length === 0) {
    return { isLive: isSupabaseConfigured(), settings: DEV_SETTINGS };
  }

  const merged = { ...DEV_SETTINGS };
  for (const row of data) {
    merged[row.key] = {
      value_th: row.value_th ?? '',
      value_zh: row.value_zh ?? '',
      value_en: row.value_en ?? '',
    };
  }

  return { isLive: true, settings: merged };
}

export async function getBranches(limit = 50): Promise<FamilyBranch[]> {
  const supabase = createServerSupabaseClient();
  if (!supabase) return DEV_BRANCHES.slice(0, limit);

  const { data } = await supabase
    .from('family_branches')
    .select('*')
    .is('deleted_at', null)
    .eq('is_active', true)
    .order('is_headquarters', { ascending: false })
    .order('code', { ascending: true })
    .limit(limit);

  return (data as FamilyBranch[]) ?? [];
}

export async function getLatestNews(limit = 6): Promise<NewsArticle[]> {
  const supabase = createServerSupabaseClient();
  if (!supabase) return DEV_NEWS.slice(0, limit);

  const { data } = await supabase
    .from('news')
    .select('*')
    .is('deleted_at', null)
    .eq('status', 'PUBLISHED')
    .order('is_featured', { ascending: false })
    .order('published_at', { ascending: false })
    .limit(limit);

  return (data as NewsArticle[]) ?? [];
}

export async function getLatestAnnouncements(limit = 5): Promise<AnnouncementItem[]> {
  const supabase = createServerSupabaseClient();
  if (!supabase) return DEV_ANNOUNCEMENTS.slice(0, limit);

  const { data } = await supabase
    .from('announcements')
    .select('*')
    .is('deleted_at', null)
    .eq('status', 'PUBLISHED')
    .order('priority', { ascending: false })
    .order('published_at', { ascending: false })
    .limit(limit);

  return (data as AnnouncementItem[]) ?? [];
}

export async function getUpcomingEvents(limit = 6): Promise<EventItem[]> {
  const supabase = createServerSupabaseClient();
  if (!supabase) return DEV_EVENTS.slice(0, limit);

  const { data } = await supabase
    .from('events')
    .select('*')
    .is('deleted_at', null)
    .eq('status', 'PUBLISHED')
    .order('start_at', { ascending: true })
    .limit(limit);

  return (data as EventItem[]) ?? [];
}

export async function getOpenScholarships(limit = 4): Promise<ScholarshipProgram[]> {
  const supabase = createServerSupabaseClient();
  if (!supabase) return DEV_SCHOLARSHIPS.slice(0, limit);

  const { data } = await supabase
    .from('scholarships')
    .select('*')
    .is('deleted_at', null)
    .in('status', ['OPEN', 'CLOSED'])
    .order('application_end', { ascending: false })
    .limit(limit);

  return (data as ScholarshipProgram[]) ?? [];
}

export async function getPublicArchiveHighlights(limit = 6): Promise<ArchiveDocument[]> {
  const supabase = createServerSupabaseClient();
  if (!supabase) return DEV_ARCHIVE.slice(0, limit);

  const { data } = await supabase
    .from('archive_documents')
    .select('*')
    .is('deleted_at', null)
    .eq('status', 'PUBLISHED')
    .eq('access_level', 'PUBLIC')
    .order('created_at', { ascending: false })
    .limit(limit);

  return (data as ArchiveDocument[]) ?? [];
}
