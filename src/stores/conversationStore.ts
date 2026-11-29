import { create } from 'zustand';
import type { Conversation, DirectConversation, GroupConversation } from '../types/message';

interface ConversationState {
  conversations: Conversation[];
  selectedConversation: Conversation | null;
  loading: boolean;
  error: string | null;
  setConversations: (conversations: Conversation[]) => void;
  setSelectedConversation: (conversation: Conversation | null) => void;
  addConversation: (conversation: Conversation) => void;
  updateConversation: (conversation: Conversation) => void;
  removeConversation: (conversationId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  searchConversations: (query: string) => Conversation[];
  sortConversations: () => void;
}

export const useConversationStore = create<ConversationState>((set, get) => ({
  conversations: [],
  selectedConversation: null,
  loading: false,
  error: null,
  setConversations: (conversations) => set({ conversations }),
  setSelectedConversation: (conversation) => set({ selectedConversation: conversation }),
  addConversation: (conversation) => {
    const conversations = get().conversations;
    if (!conversations.find((c) => c.id === conversation.id)) {
      set({ conversations: [conversation, ...conversations] });
    }
  },
  updateConversation: (conversation) => {
    const conversations = get().conversations.map((c) =>
      c.id === conversation.id ? conversation : c
    );
    set({ conversations });
    get().sortConversations();
  },
  removeConversation: (conversationId) => {
    const conversations = get().conversations.filter((c) => c.id !== conversationId);
    set({ conversations });
  },
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  searchConversations: (query) => {
    if (!query) return get().conversations;
    const lowercaseQuery = query.toLowerCase();
    return get().conversations.filter((c) => {
      if (c.type === 'direct') {
        const dc = c as DirectConversation;
        return dc.other_user_name.toLowerCase().includes(lowercaseQuery) ||
               dc.other_user_id.toLowerCase().includes(lowercaseQuery);
      } else {
        const gc = c as GroupConversation;
        return gc.name.toLowerCase().includes(lowercaseQuery);
      }
    });
  },
  sortConversations: () => {
    const conversations = get().conversations.sort((a, b) => {
      if (a.is_pinned && !b.is_pinned) return -1;
      if (!a.is_pinned && b.is_pinned) return 1;
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
    set({ conversations });
  },
}));
