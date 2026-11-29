export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content?: string;
  attachment_url?: string;
  attachment_type?: 'image' | 'video' | 'audio' | 'document';
  attachment_name?: string;
  attachment_size?: number;
  quote_message_id?: string;
  reactions: Record<string, string[]>; // emoji -> [user_ids]
  status: 'sending' | 'sent' | 'delivered' | 'read';
  created_at: string;
  updated_at: string;
  deleted_at?: string;
}

export interface QuotedMessage {
  id: string;
  content?: string;
  sender_name: string;
  attachment_type?: string;
}

export interface Conversation {
  id: string;
  type: 'direct' | 'group';
  name?: string;
  avatar_url?: string;
  last_message?: string;
  last_message_time?: string;
  last_message_sender?: string;
  unread_count: number;
  is_muted: boolean;
  is_archived: boolean;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface DirectConversation extends Conversation {
  type: 'direct';
  other_user_id: string;
  other_user_name: string;
  other_user_avatar?: string;
  other_user_online: boolean;
}

export interface GroupConversation extends Conversation {
  type: 'group';
  name: string;
  avatar_url?: string;
  members_count: number;
  members: GroupMember[];
  created_by: string;
}

export interface GroupMember {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url?: string;
  role: 'admin' | 'member';
  joined_at: string;
}

export interface ConversationMember {
  id: string;
  conversation_id: string;
  user_id: string;
  joined_at: string;
  left_at?: string;
  role: 'admin' | 'member';
}

export interface TypingIndicator {
  conversation_id: string;
  user_id: string;
  display_name: string;
  avatar_url?: string;
  timestamp: string;
}
