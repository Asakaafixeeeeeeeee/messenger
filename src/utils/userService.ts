import { supabase } from '../config/supabase';
import type { User } from '../types/user';

export const getUserProfile = async (userId: string): Promise<User | null> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
};

export const searchUsers = async (query: string, currentUserId: string, limit = 10): Promise<User[]> => {
  try {
    const normalizedQuery = query.replace(/^@/, '').trim().toLowerCase();
    if (!normalizedQuery) return [];
    
    // Build a query that searches by username OR display_name, case-insensitive
    // Supabase: or() takes a string with filters separated by commas
    const searchPattern = `${normalizedQuery}%`;
    
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .neq('id', currentUserId)
      // Search for prefix matches in username or display_name
      .or(`username.ilike.${searchPattern},display_name.ilike.${searchPattern}`)
      .limit(limit);
    
    if (error) {
      console.error('Error searching users:', error);
      return [];
    }
    
    return data || [];
  } catch (error) {
    console.error('Error searching users:', error);
    return [];
  }
};

export const checkUsernameAvailability = async (username: string): Promise<boolean> => {
  try {
    const normalizedUsername = username.replace(/^@/, '').toLowerCase();
    const { count, error } = await supabase
      .from('users')
      .select('id', { count: 'exact' })
      .eq('username', normalizedUsername);
    
    if (error) throw error;
    return (count || 0) === 0;
  } catch (error) {
    console.error('Error checking username:', error);
    return false;
  }
};

export const updateUserProfile = async (userId: string, updates: Partial<User>, token?: string): Promise<User | null> => {
  try {
    // If token is provided, use the backend API (which bypasses RLS)
    if (token) {
      console.log('updateUserProfile: Using server endpoint, sending:', JSON.stringify(updates));
      
      const response = await fetch('/api/update-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });

      console.log('updateUserProfile: Response status:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMsg = errorData.error || errorData.message || `HTTP ${response.status}: ${response.statusText}`;
        console.error('updateUserProfile: Server returned error:', errorMsg);
        throw new Error(errorMsg);
      }

      const { data } = await response.json();
      console.log('updateUserProfile: Successfully updated, data:', data);
      return data;
    }

    // Fallback to direct Supabase update (for backward compatibility, though it will likely fail with RLS)
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating profile:', error);
    return null;
  }
};

export const uploadAvatar = async (userId: string, file: File): Promise<string | null> => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `profile_photos/${userId}/avatar_${Date.now()}.${fileExt}`;
    const { error } = await supabase.storage
      .from('chat-media')
      .upload(fileName, file, { upsert: true });
    
    if (error) throw error;
    
    const { data: publicUrl } = supabase.storage
      .from('chat-media')
      .getPublicUrl(fileName);
    
    return publicUrl.publicUrl;
  } catch (error) {
    console.error('Error uploading avatar:', error);
    return null;
  }
};
