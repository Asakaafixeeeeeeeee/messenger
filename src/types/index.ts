export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface NotificationSettings {
  user_id: string;
  enable_notifications: boolean;
  enable_sound: boolean;
  enable_vibration: boolean;
  muted_conversations: string[];
  created_at: string;
  updated_at: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  reported_user_id?: string;
  reported_message_id?: string;
  reason: string;
  description?: string;
  status: 'pending' | 'reviewed' | 'resolved';
  created_at: string;
  updated_at: string;
}
