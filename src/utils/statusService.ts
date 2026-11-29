import { supabase } from '../config/supabase';
import type { Status, StatusWithMeta } from '../types/status';

export const getUserStatuses = async (userId: string): Promise<StatusWithMeta[]> => {
  try {
    const now = new Date().toISOString();
    
    const { data, error } = await supabase
      .from('statuses')
      .select(`
        *,
        status_views (
          user_id,
          display_name,
          avatar_url,
          viewed_at
        )
      `)
      .eq('user_id', userId)
      .gt('expires_at', now)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((status: any) => ({
      ...status,
      view_count: status.status_views?.length || 0,
      views: status.status_views || [],
      is_owned_by_me: true,
    }));
  } catch (error) {
    console.error('Error fetching user statuses:', error);
    return [];
  }
};

export const getFollowingStatuses = async (userId: string): Promise<StatusWithMeta[]> => {
  try {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('statuses')
      .select(`
        *,
        users (
          id,
          display_name,
          avatar_url,
          username
        ),
        status_views (
          user_id,
          viewed_at
        )
      `)
      .gt('expires_at', now)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || [])
      .filter((status: any) => {
        // Filter based on visibility
        if (status.visibility === 'all') return true;
        if (status.visibility === 'custom') {
          return status.shared_with_users?.includes(userId);
        }
        if (status.visibility === 'exclude') {
          return !status.excluded_users?.includes(userId);
        }
        return false;
      })
      .map((status: any) => ({
        ...status,
        view_count: status.status_views?.length || 0,
        views: status.status_views || [],
        is_owned_by_me: status.user_id === userId,
      }));
  } catch (error) {
    console.error('Error fetching statuses:', error);
    return [];
  }
};

export const postStatus = async (
  userId: string,
  contentType: 'text' | 'image' | 'video',
  content?: string,
  mediaUrl?: string,
  caption?: string,
  visibility: 'all' | 'custom' | 'exclude' = 'all',
  sharedWith?: string[],
  excluded?: string[]
): Promise<Status | null> => {
  try {
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    const { data, error } = await supabase
      .from('statuses')
      .insert({
        user_id: userId,
        content_type: contentType,
        content,
        media_url: mediaUrl,
        caption,
        visibility,
        shared_with_users: sharedWith || [],
        excluded_users: excluded || [],
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error posting status:', error);
    return null;
  }
};

export const viewStatus = async (statusId: string, userId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('status_views')
      .insert({
        status_id: statusId,
        user_id: userId,
      });

    if (error && error.code !== 'PGRST116') {
      // PGRST116 is unique violation, which is fine (already viewed)
      throw error;
    }

    return true;
  } catch (error) {
    console.error('Error viewing status:', error);
    return false;
  }
};

export const getStatusViewers = async (statusId: string): Promise<any[]> => {
  try {
    const { data, error } = await supabase
      .from('status_views')
      .select(`
        user_id,
        users (
          display_name,
          avatar_url
        ),
        viewed_at
      `)
      .eq('status_id', statusId)
      .order('viewed_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching status viewers:', error);
    return [];
  }
};

export const replyToStatus = async (
  statusId: string,
  senderId: string,
  replyText: string
): Promise<any | null> => {
  try {
    const { data, error } = await supabase
      .from('status_replies')
      .insert({
        status_id: statusId,
        sender_id: senderId,
        reply_text: replyText,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error replying to status:', error);
    return null;
  }
};

export const deleteStatus = async (statusId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('statuses')
      .delete()
      .eq('id', statusId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting status:', error);
    return false;
  }
};
