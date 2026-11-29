import { supabase } from '../config/supabase';
import type { Conversation, Message } from '../types/message';
import type { User } from '../types/user';

export class MessagingService {
  /**
   * Get or create a direct message conversation between two users
   */
  static async getOrCreateDirectConversation(
    currentUserId: string,
    otherUserId: string
  ): Promise<Conversation | null> {
    try {
      // Check if conversation exists
      const { data: existing, error: fetchError } = await supabase
        .from('conversations')
        .select('id, type, created_at, updated_at')
        .eq('type', 'direct')
        .or(`created_by.eq.${currentUserId},created_by.eq.${otherUserId}`)
        .limit(1);

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      let conversationId: string;

      if (existing && existing.length > 0) {
        conversationId = existing[0].id;
      } else {
        // Create new conversation
        const { data: newConv, error: createError } = await supabase
          .from('conversations')
          .insert({
            type: 'direct',
            created_by: currentUserId,
          })
          .select('id')
          .single();

        if (createError) throw createError;
        conversationId = newConv?.id;
      }

      // Fetch full conversation with the other user's details
      return await this.fetchConversation(conversationId);
    } catch (error) {
      console.error('Error getting/creating direct conversation:', error);
      return null;
    }
  }

  /**
   * Fetch a conversation by ID with full details
   */
  static async fetchConversation(conversationId: string): Promise<Conversation | null> {
    try {
      const { data: conversation, error } = await supabase
        .from('conversations')
        .select(`
          id,
          type,
          name,
          photo_url,
          created_by,
          created_at,
          updated_at,
          messages(id, content, created_at, sender_id)
        `)
        .eq('id', conversationId)
        .single();

      if (error) throw error;

      if (!conversation) return null;

      // Build conversation object with last message
      const messages = conversation.messages || [];
      const lastMessage = messages[messages.length - 1];

      const conv: Conversation = {
        id: conversation.id,
        type: conversation.type,
        name: conversation.name,
        avatar_url: conversation.photo_url,
        last_message: lastMessage?.content,
        last_message_time: lastMessage?.created_at,
        unread_count: 0,
        is_muted: false,
        is_archived: false,
        is_pinned: false,
        created_at: conversation.created_at,
        updated_at: conversation.updated_at,
      };

      return conv;
    } catch (error) {
      console.error('Error fetching conversation:', error);
      return null;
    }
  }

  /**
   * Get all conversations for the current user
   */
  static async fetchConversations(userId: string): Promise<Conversation[]> {
    try {
      // Get conversation members for current user
      const { data: memberships, error: memberError } = await supabase
        .from('conversation_members')
        .select('conversation_id')
        .eq('user_id', userId)
        .order('joined_at', { ascending: false });

      if (memberError) throw memberError;

      if (!memberships || memberships.length === 0) {
        return [];
      }

      const conversationIds = memberships.map((m: any) => m.conversation_id);

      // Fetch all conversations
      const { data: conversations, error: convError } = await supabase
        .from('conversations')
        .select(`
          id,
          type,
          name,
          photo_url,
          created_by,
          created_at,
          updated_at,
          messages(content, created_at, sender_id)
        `)
        .in('id', conversationIds)
        .order('updated_at', { ascending: false });

      if (convError) throw convError;

      // Transform to Conversation objects
      const result: Conversation[] = [];

      for (const conv of conversations || []) {
        const messages = conv.messages || [];
        const lastMessage = messages[messages.length - 1];

        result.push({
          id: conv.id,
          type: conv.type,
          name: conv.name,
          avatar_url: conv.photo_url,
          last_message: lastMessage?.content,
          last_message_time: lastMessage?.created_at,
          unread_count: 0, // TODO: Calculate from unread_messages table
          is_muted: false,
          is_archived: false,
          is_pinned: false,
          created_at: conv.created_at,
          updated_at: conv.updated_at,
        });
      }

      return result;
    } catch (error) {
      console.error('Error fetching conversations:', error);
      return [];
    }
  }

  /**
   * Fetch all messages in a conversation
   */
  static async fetchMessages(conversationId: string): Promise<Message[]> {
    try {
      const { data: messages, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Transform to Message objects
      return (messages || []).map((msg: any) => ({
        id: msg.id,
        conversation_id: msg.conversation_id,
        sender_id: msg.sender_id,
        content: msg.content,
        attachment_url: msg.media_url,
        attachment_type: msg.media_type as any,
        reactions: {},
        status: 'sent' as const,
        created_at: msg.created_at,
        updated_at: msg.updated_at,
      }));
    } catch (error) {
      console.error('Error fetching messages:', error);
      return [];
    }
  }

  /**
   * Send a message to a conversation
   */
  static async sendMessage(
    conversationId: string,
    senderId: string,
    content: string,
    messageType: 'text' | 'image' | 'video' | 'voice' = 'text'
  ): Promise<Message | null> {
    try {
      const { data: message, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: senderId,
          content,
          message_type: messageType,
        })
        .select('*')
        .single();

      if (error) throw error;

      // Update conversation's updated_at timestamp
      await supabase
        .from('conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', conversationId);

      return {
        id: message.id,
        conversation_id: message.conversation_id,
        sender_id: message.sender_id,
        content: message.content,
        reactions: {},
        status: 'sent',
        created_at: message.created_at,
        updated_at: message.updated_at,
      };
    } catch (error) {
      console.error('Error sending message:', error);
      return null;
    }
  }

  /**
   * Subscribe to new messages in a conversation
   */
  static subscribeToMessages(
    conversationId: string,
    onMessage: (message: Message) => void
  ): () => void {
    const channel = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload: any) => {
          const msg = payload.new as any;
          onMessage({
            id: msg.id,
            conversation_id: msg.conversation_id,
            sender_id: msg.sender_id,
            content: msg.content,
            reactions: {},
            status: 'sent',
            created_at: msg.created_at,
            updated_at: msg.updated_at,
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  /**
   * Subscribe to conversation updates (for chat list)
   */
  static subscribeToConversations(
    userId: string,
    onUpdate: () => void
  ): () => void {
    const channel = supabase
      .channel(`user:${userId}:conversations`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
        },
        () => {
          onUpdate();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  /**
   * Search for users by username
   */
  static async searchUsers(query: string, currentUserId: string): Promise<User[]> {
    try {
      const normalizedQuery = query.toLowerCase().replace(/^@/, '');

      const { data: users, error } = await supabase
        .from('users')
        .select('id, display_name, username, profile_photo_url')
        .ilike('username', `${normalizedQuery}%`)
        .neq('id', currentUserId)
        .limit(10);

      if (error) throw error;

      return (users || []).map((u: any) => ({
        id: u.id,
        email: '', // Hide email in search results
        username: u.username,
        display_name: u.display_name,
        profile_photo_url: u.profile_photo_url,
      }));
    } catch (error) {
      console.error('Error searching users:', error);
      return [];
    }
  }

  /**
   * Check if username is available
   */
  static async checkUsernameAvailability(username: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id')
        .ilike('username', username)
        .limit(1);

      if (error) throw error;

      return !data || data.length === 0;
    } catch (error) {
      console.error('Error checking username:', error);
      return false;
    }
  }
}
