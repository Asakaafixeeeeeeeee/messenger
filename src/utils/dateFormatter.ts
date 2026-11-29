import { formatDistanceToNow, format, isToday, isYesterday } from 'date-fns';

export const formatMessageTime = (date: string | Date): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  
  if (isToday(d)) {
    return format(d, 'HH:mm');
  }
  if (isYesterday(d)) {
    return 'Yesterday';
  }
  if (d.getFullYear() === now.getFullYear()) {
    return format(d, 'MMM d');
  }
  return format(d, 'MMM d, yyyy');
};

export const formatConversationTime = (date: string | Date): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: false });
};

export const formatStatusExpiry = (expiresAt: string): string => {
  const d = new Date(expiresAt);
  const now = new Date();
  const diff = d.getTime() - now.getTime();
  
  if (diff < 60000) {
    return 'Expiring soon';
  }
  
  const hours = Math.floor(diff / 3600000);
  if (hours > 0) {
    return `${hours}h remaining`;
  }
  
  return 'Expired';
};

export const formatLastSeen = (lastSeen: string | undefined | null): string => {
  if (!lastSeen) return 'Recently';
  
  const d = new Date(lastSeen);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  
  return format(d, 'MMM d');
};
