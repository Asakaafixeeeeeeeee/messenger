export interface Status {
  id: string;
  user_id: string;
  content_type: 'text' | 'image' | 'video';
  content?: string;
  media_url?: string;
  caption?: string;
  media_type?: string;
  visibility: 'all' | 'custom' | 'exclude';
  shared_with_users?: string[]; // For custom visibility
  excluded_users?: string[]; // For exclude visibility
  created_at: string;
  expires_at: string;
  created_by_name?: string;
  created_by_avatar?: string;
}

export interface StatusView {
  id: string;
  status_id: string;
  user_id: string;
  display_name: string;
  avatar_url?: string;
  viewed_at: string;
}

export interface StatusReply {
  id: string;
  status_id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar?: string;
  reply_text: string;
  status_expired: boolean;
  created_at: string;
}

export interface StatusWithMeta extends Status {
  view_count: number;
  views: StatusView[];
  user_name?: string;
  user_avatar?: string;
  has_viewed?: boolean;
  is_owned_by_me?: boolean;
  reply_count?: number;
}
