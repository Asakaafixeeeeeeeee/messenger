export interface User {
  id: string;
  email: string;
  username: string;
  display_name: string;
  avatar_url?: string;
  about?: string;
  is_online: boolean;
  last_seen?: string;
  created_at: string;
  updated_at: string;
  show_avatar: boolean;
  show_about: boolean;
  show_last_seen: boolean;
  phone_number?: string;
  phone_verified?: boolean;
  phone_prompt_dismissed?: boolean;
}

export interface Profile extends User {
  phone?: string;
  website?: string;
}

export interface BlockedUser {
  id: string;
  user_id: string;
  blocked_user_id: string;
  created_at: string;
}

export interface UserSearchResult {
  id: string;
  username: string;
  display_name: string;
  avatar_url?: string;
  is_blocked?: boolean;
}
