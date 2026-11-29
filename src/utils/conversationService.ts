import { supabase } from '../config/supabase';
import type { Message, Conversation } from '../types/message';

export const getOrCreateDirectConversation = async (
  currentUserId: string,
  otherUserId: string
): Promise<Conversation | null> => {
  try {
    // Check if conversation exists
    const { data: existing } = await supabase
      .from('conversations')
      .select('id')
      .eq('type', 'direct')
      .single();

    if (existing) {
      return getConversation(existing.id);
    }

    // Create new direct conversation
    const { data: conversation, error: convError } = await supabase
      .from('conversations')
      .insert({
        type: 'direct',
      })
      .select()
      .single();

    if (convError) throw convError;

    // Add both users as members
    await supabase.from('conversation_members').insert([
      { conversation_id: conversation.id, user_id: currentUserId, role: 'member' },
      { conversation_id: conversation.id, user_id: otherUserId, role: 'member' },
    ]);

    return getConversation(conversation.id);
  } catch (error) {
    console.error('Error creating direct conversation:', error);
    return null;
  }
};

export const getConversation = async (conversationId: string): Promise<Conversation | null> => {
  try {
    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        conversation_members (
          user_id,
          role,
          joined_at
        )
      `)
      .eq('id', conversationId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching conversation:', error);
    return null;
  }
};

export const getUserConversations = async (userId: string): Promise<Conversation[]> => {
  try {
    const { data, error } = await supabase
      .from('conversation_members')
      .select(`
        conversation_id,
        conversations (*)
      `)
      .eq('user_id', userId)
      .is('left_at', null)
      .order('conversations.updated_at', { ascending: false });

    if (error) throw error;
    
    const conversations = (data || []).map((d: any) => d.conversations) as Conversation[];
    return conversations;
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return [];
  }
};

export const getConversationMessages = async (
  conversationId: string,
  limit = 50,
  offset = 0
): Promise<Message[]> => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return (data || []).reverse();
  } catch (error) {
    console.error('Error fetching messages:', error);
    return [];
  }
};

export const sendMessage = async (
  conversationId: string,
  senderId: string,
  content?: string,
  attachmentUrl?: string,
  attachmentType?: string,
  quoteMessageId?: string
): Promise<Message | null> => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: senderId,
        content,
        attachment_url: attachmentUrl,
        attachment_type: attachmentType,
        quote_message_id: quoteMessageId,
        status: 'sent',
      })
      .select()
      .single();

    if (error) throw error;

    // Update conversation's updated_at
    await supabase
      .from('conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    return data;
  } catch (error) {
    console.error('Error sending message:', error);
    return null;
  }
};

export const deleteMessage = async (messageId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('messages')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', messageId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting message:', error);
    return false;
  }
};

export const addMessageReaction = async (
  messageId: string,
  userId: string,
  emoji: string
): Promise<boolean> => {
  try {
    const { data: message } = await supabase
      .from('messages')
      .select('reactions')
      .eq('id', messageId)
      .single();

    if (!message) return false;

    const reactions = message.reactions || {};
    if (!reactions[emoji]) {
      reactions[emoji] = [];
    }

    if (!reactions[emoji].includes(userId)) {
      reactions[emoji].push(userId);
    }

    const { error } = await supabase
      .from('messages')
      .update({ reactions })
      .eq('id', messageId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error adding reaction:', error);
    return false;
  }
};

export const archiveConversation = async (conversationId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('conversations')
      .update({ is_archived: true })
      .eq('id', conversationId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error archiving conversation:', error);
    return false;
  }
};

export const pinConversation = async (
  conversationId: string,
  isPinned: boolean
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('conversations')
      .update({ is_pinned: isPinned })
      .eq('id', conversationId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error pinning conversation:', error);
    return false;
  }
};

export const muteConversation = async (
  conversationId: string,
  isMuted: boolean
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('conversations')
      .update({ is_muted: isMuted })
      .eq('id', conversationId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error muting conversation:', error);
    return false;
  }
};
