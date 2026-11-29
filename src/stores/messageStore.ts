import { create } from 'zustand';
import type { Message, TypingIndicator } from '../types/message';

interface MessageState {
  messages: Record<string, Message[]>; // conversation_id -> messages
  typingIndicators: TypingIndicator[];
  loading: boolean;
  error: string | null;
  addMessages: (conversationId: string, messages: Message[]) => void;
  prependMessages: (conversationId: string, messages: Message[]) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateMessage: (conversationId: string, message: Message) => void;
  removeMessage: (conversationId: string, messageId: string) => void;
  setTypingIndicators: (indicators: TypingIndicator[]) => void;
  addTypingIndicator: (indicator: TypingIndicator) => void;
  removeTypingIndicator: (conversationId: string, userId: string) => void;
  clearConversationMessages: (conversationId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useMessageStore = create<MessageState>((set, get) => ({
  messages: {},
  typingIndicators: [],
  loading: false,
  error: null,
  addMessages: (conversationId, messages) => {
    const state = get().messages;
    set({
      messages: {
        ...state,
        [conversationId]: messages,
      },
    });
  },
  prependMessages: (conversationId, messages) => {
    const state = get().messages;
    const existing = state[conversationId] || [];
    set({
      messages: {
        ...state,
        [conversationId]: [...messages, ...existing],
      },
    });
  },
  addMessage: (conversationId, message) => {
    const state = get().messages;
    const existing = state[conversationId] || [];
    set({
      messages: {
        ...state,
        [conversationId]: [...existing, message],
      },
    });
  },
  updateMessage: (conversationId, message) => {
    const state = get().messages;
    const messages = state[conversationId] || [];
    set({
      messages: {
        ...state,
        [conversationId]: messages.map((m) => (m.id === message.id ? message : m)),
      },
    });
  },
  removeMessage: (conversationId, messageId) => {
    const state = get().messages;
    const messages = state[conversationId] || [];
    set({
      messages: {
        ...state,
        [conversationId]: messages.filter((m) => m.id !== messageId),
      },
    });
  },
  setTypingIndicators: (indicators) => set({ typingIndicators: indicators }),
  addTypingIndicator: (indicator) => {
    const indicators = get().typingIndicators;
    if (!indicators.find((i) => i.user_id === indicator.user_id && i.conversation_id === indicator.conversation_id)) {
      set({ typingIndicators: [...indicators, indicator] });
    }
  },
  removeTypingIndicator: (conversationId, userId) => {
    const indicators = get().typingIndicators.filter(
      (i) => !(i.user_id === userId && i.conversation_id === conversationId)
    );
    set({ typingIndicators: indicators });
  },
  clearConversationMessages: (conversationId) => {
    const state = get().messages;
    const newMessages = { ...state };
    delete newMessages[conversationId];
    set({ messages: newMessages });
  },
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));
