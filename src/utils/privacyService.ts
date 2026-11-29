import { supabase } from '../config/supabase';

export const blockUser = async (userId: string, blockedUserId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('blocked_users')
      .insert({
        user_id: userId,
        blocked_user_id: blockedUserId,
      });

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error blocking user:', error);
    return false;
  }
};

export const unblockUser = async (userId: string, blockedUserId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('blocked_users')
      .delete()
      .eq('user_id', userId)
      .eq('blocked_user_id', blockedUserId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error unblocking user:', error);
    return false;
  }
};

export const getBlockedUsers = async (userId: string): Promise<string[]> => {
  try {
    const { data, error } = await supabase
      .from('blocked_users')
      .select('blocked_user_id')
      .eq('user_id', userId);

    if (error) throw error;
    return data?.map((d: any) => d.blocked_user_id) || [];
  } catch (error) {
    console.error('Error fetching blocked users:', error);
    return [];
  }
};

export const isUserBlocked = async (userId: string, otherUserId: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from('blocked_users')
      .select('id')
      .or(`and(user_id.eq.${userId},blocked_user_id.eq.${otherUserId}),and(user_id.eq.${otherUserId},blocked_user_id.eq.${userId})`);

    if (error) throw error;
    return (data?.length || 0) > 0;
  } catch (error) {
    console.error('Error checking blocked status:', error);
    return false;
  }
};

export const reportUser = async (
  reporterId: string,
  reportedUserId: string,
  reason: string,
  description?: string
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('reports')
      .insert({
        reporter_id: reporterId,
        reported_user_id: reportedUserId,
        reason,
        description,
        status: 'pending',
      });

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error submitting report:', error);
    return false;
  }
};

export const reportMessage = async (
  reporterId: string,
  messageId: string,
  reason: string,
  description?: string
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('reports')
      .insert({
        reporter_id: reporterId,
        reported_message_id: messageId,
        reason,
        description,
        status: 'pending',
      });

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error submitting report:', error);
    return false;
  }
};

export const getNotificationSettings = async (userId: string): Promise<any | null> => {
  try {
    const { data, error } = await supabase
      .from('notification_settings')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching notification settings:', error);
    return null;
  }
};

export const updateNotificationSettings = async (
  userId: string,
  settings: any
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('notification_settings')
      .update({
        ...settings,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating notification settings:', error);
    return false;
  }
};
