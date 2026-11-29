import { useState, useEffect, useRef } from 'react';
import {
  Plus,
  ArrowLeft,
  Send,
  Search,
  MoreVertical,
  Paperclip,
  Mic,
  Edit2,
  LogOut,
  Settings,
  X,
  Loader,
  Clock,
  CheckCheck,
  MessageCircle,
  Bell,
  Users,
} from 'lucide-react';
import { supabase } from '../config/supabase';
import { useAuthStore } from '../stores/authStore';
import './ChatsPage.css';

type ViewState = 'chats-list' | 'chat-detail' | 'updates' | 'settings';
type ModalState = null | 'new-chat' | 'new-group' | 'edit-profile' | 'delete-chat';

interface User {
  id: string;
  display_name: string;
  username: string;
  avatar_url?: string;
  email: string;
}

interface Message {
  id: string;
  content?: string;
  sender_id: string;
  sender?: User;
  created_at: string;
  status: 'sending' | 'sent' | 'delivered' | 'read';
  attachment_url?: string;
  attachment_type?: string;
  attachment_name?: string;
}

interface Conversation {
  id: string;
  type: 'direct' | 'group' | 'channel';
  name?: string;
  photo_url?: string;
  last_message?: string;
  last_message_time?: string;
  unread_count: number;
  is_muted: boolean;
  is_archived: boolean;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  other_user_id?: string;
  other_user?: User;
  members?: User[];
}

export default function ChatsPage() {
  const { user, logout } = useAuthStore();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [currentView, setCurrentView] = useState<ViewState>('chats-list');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [modal, setModal] = useState<ModalState>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalUnreadCount, setTotalUnreadCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load conversations on mount
  useEffect(() => {
    if (!user?.id) return;
    loadConversations();
    subscribeToConversations();

    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [user?.id]);

  // Load messages when conversation changes
  useEffect(() => {
    if (!selectedConversation?.id) return;
    loadMessages();
    subscribeToMessages();
  }, [selectedConversation?.id]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Calculate total unread
  useEffect(() => {
    const total = conversations.reduce((sum, conv) => sum + (conv.unread_count || 0), 0);
    setTotalUnreadCount(total);
  }, [conversations]);

  const loadConversations = async () => {
    if (!user?.id) return;
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          other_user:other_user_id(id, display_name, username, avatar_url, email),
          members:conversation_members(user:user_id(id, display_name, username, avatar_url, email))
        `)
        .or(`initiator_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order('updated_at', { ascending: false });

      if (error) throw error;

      setConversations(data as Conversation[]);
      setError(null);
    } catch (err) {
      console.error('Error loading conversations:', err);
      setError('Failed to load chats');
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToConversations = () => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`conversations:${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations',
        },
        () => {
          loadConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const loadMessages = async () => {
    if (!selectedConversation?.id) return;
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:sender_id(id, display_name, username, avatar_url, email)
        `)
        .eq('conversation_id', selectedConversation.id)
        .order('created_at', { ascending: true })
        .limit(100);

      if (error) throw error;

      setMessages(data || []);
      setError(null);
    } catch (err) {
      console.error('Error loading messages:', err);
      setError('Failed to load messages');
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToMessages = () => {
    if (!selectedConversation?.id) return;

    const channel = supabase
      .channel(`messages:${selectedConversation.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${selectedConversation.id}`,
        },
        (payload: any) => {
          setMessages((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim() || !user?.id) {
      setSearchResults([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, display_name, username, avatar_url, email')
        .neq('id', user.id)
        .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
        .limit(10);

      if (error) throw error;
      setSearchResults(data || []);
    } catch (err) {
      console.error('Error searching users:', err);
    }
  };

  const handleSelectUser = async (otherUser: User) => {
    if (!user?.id) return;

    try {
      setIsLoading(true);

      // Check if conversation already exists
      const { data: existing, error: checkError } = await supabase
        .from('conversations')
        .select('id')
        .or(
          `and(initiator_id.eq.${user.id},recipient_id.eq.${otherUser.id}),and(initiator_id.eq.${otherUser.id},recipient_id.eq.${user.id})`
        )
        .single();

      if (existing?.id) {
        const { data } = await supabase
          .from('conversations')
          .select(`
            *,
            other_user:other_user_id(id, display_name, username, avatar_url, email)
          `)
          .eq('id', existing.id)
          .single();

        if (data) {
          setSelectedConversation(data as Conversation);
        }
      } else {
        // Create new conversation
        const { data: newConv, error: createError } = await supabase
          .from('conversations')
          .insert({
            initiator_id: user.id,
            recipient_id: otherUser.id,
            type: 'direct',
          })
          .select()
          .single();

        if (createError) throw createError;

        newConv.other_user = otherUser;
        setSelectedConversation(newConv as Conversation);
      }

      setModal(null);
      setSearchQuery('');
      setSearchResults([]);

      if (isMobile) {
        setCurrentView('chat-detail');
      }
    } catch (err) {
      console.error('Error creating conversation:', err);
      setError('Failed to start chat');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedConversation?.id || !user?.id) return;

    try {
      setIsSending(true);

      const { error } = await supabase.from('messages').insert({
        conversation_id: selectedConversation.id,
        sender_id: user.id,
        content: messageInput,
        status: 'sent',
      });

      if (error) throw error;

      setMessageInput('');
    } catch (err) {
      console.error('Error sending message:', err);
      setError('Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteConversation = async (convId: string) => {
    if (!confirm('Delete this chat?')) return;

    try {
      const { error } = await supabase
        .from('conversations')
        .delete()
        .eq('id', convId);

      if (error) throw error;

      setConversations((prev) => prev.filter((c) => c.id !== convId));
      setSelectedConversation(null);
      setCurrentView('chats-list');
    } catch (err) {
      console.error('Error deleting conversation:', err);
      setError('Failed to delete chat');
    }
  };

  const handleLogout = async () => {
    if (confirm('Sign out?')) {
      await logout();
    }
  };

  const getConversationName = (conv: Conversation): string => {
    if (conv.type === 'group' && conv.name) return conv.name;
    if (conv.other_user?.display_name) return conv.other_user.display_name;
    return 'Unknown';
  };

  const getConversationAvatar = (conv: Conversation): string | null => {
    if (conv.type === 'group' && conv.photo_url) return conv.photo_url;
    if (conv.other_user?.avatar_url) return conv.other_user.avatar_url;
    return null;
  };

  // ============ CHATS LIST VIEW ============
  if (currentView === 'chats-list') {
    return (
      <div className="chats-container">
        {/* Header */}
        <div className="chats-header">
          <div className="header-top">
            <h1 className="chats-title">Chats</h1>
            <button className="new-chat-btn" onClick={() => setModal('new-chat')} title="Start new chat">
              <Plus size={24} />
            </button>
          </div>

          {/* Search */}
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search by @username..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
            />
            {searchQuery && (
              <button className="clear-search" onClick={() => { setSearchQuery(''); setSearchResults([]); }}>
                <X size={18} />
              </button>
            )}
          </div>

          {/* Search Results Modal */}
          {searchQuery && searchResults.length > 0 && (
            <div className="search-results-modal">
              {searchResults.map((resultUser) => (
                <div
                  key={resultUser.id}
                  className="search-result-item"
                  onClick={() => handleSelectUser(resultUser)}
                >
                  <div className="result-avatar">
                    {resultUser.avatar_url ? (
                      <img src={resultUser.avatar_url} alt={resultUser.username} />
                    ) : (
                      <div className="avatar-placeholder">
                        {resultUser.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="result-info">
                    <p className="result-name">{resultUser.display_name}</p>
                    <p className="result-username">@{resultUser.username}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="error-banner">
            {error}
            <button onClick={() => setError(null)}>
              <X size={18} />
            </button>
          </div>
        )}

        {/* Conversations List */}
        <div className="conversations-container">
          {isLoading && conversations.length === 0 ? (
            <div className="empty-state">
              <Loader size={40} className="spinning" />
              <p>Loading chats...</p>
            </div>
          ) : conversations.length === 0 ? (
            <div className="empty-state">
              <MessageCircle size={40} />
              <p>Your chats will appear here once you start chatting.</p>
              <button className="start-chat-btn" onClick={() => setModal('new-chat')}>
                Start a chat
              </button>
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className={`conversation-item ${conv.id === selectedConversation?.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedConversation(conv);
                  if (isMobile) setCurrentView('chat-detail');
                }}
              >
                <div className="conv-avatar">
                  {getConversationAvatar(conv) ? (
                    <img src={getConversationAvatar(conv)!} alt={getConversationName(conv)} />
                  ) : (
                    <div className="avatar-placeholder">
                      {getConversationName(conv).charAt(0).toUpperCase()}
                    </div>
                  )}
                  {conv.unread_count > 0 && (
                    <div className="unread-badge">{conv.unread_count}</div>
                  )}
                </div>

                <div className="conv-info">
                  <div className="conv-header">
                    <h3 className="conv-name">{getConversationName(conv)}</h3>
                    <span className="conv-time">
                      {new Date(conv.updated_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="conv-preview">{conv.last_message || 'No messages yet'}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Bottom Tabs */}
        <div className="bottom-tabs">
          <button
            className="tab-btn active"
            onClick={() => setCurrentView('chats-list')}
            title="Chats"
          >
            <MessageCircle size={24} />
            {totalUnreadCount > 0 && <span className="tab-badge">{totalUnreadCount}</span>}
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('updates')} title="Updates">
            <Bell size={24} />
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('settings')} title="Settings">
            <Settings size={24} />
          </button>
        </div>
      </div>
    );
  }

  // ============ CHAT DETAIL VIEW ============
  if (currentView === 'chat-detail' && selectedConversation) {
    return (
      <div className="chat-detail-container">
        {/* Chat Header */}
        <div className="chat-header">
          <div className="chat-header-left">
            {isMobile && (
              <button
                className="back-btn"
                onClick={() => {
                  setCurrentView('chats-list');
                  setSelectedConversation(null);
                }}
              >
                <ArrowLeft size={24} />
              </button>
            )}
            <div className="chat-header-info">
              <h2 className="chat-name">{getConversationName(selectedConversation)}</h2>
              {selectedConversation.other_user && (
                <p className="chat-username">@{selectedConversation.other_user.username}</p>
              )}
            </div>
          </div>

          <div className="chat-header-right">
            <button
              className="menu-btn"
              onClick={() => setModal('delete-chat')}
              title="Options"
            >
              <MoreVertical size={20} />
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="error-banner">
            {error}
            <button onClick={() => setError(null)}>
              <X size={18} />
            </button>
          </div>
        )}

        {/* Messages Area */}
        <div className="messages-container">
          {isLoading && messages.length === 0 ? (
            <div className="empty-state">
              <Loader size={40} className="spinning" />
              <p>Loading messages...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="empty-state">
              <MessageCircle size={40} />
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`message-bubble ${msg.sender_id === user?.id ? 'sent' : 'received'}`}
              >
                <div className="message-content">
                  <p>{msg.content}</p>
                  <span className="message-time">
                    {new Date(msg.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                {msg.sender_id === user?.id && (
                  <span className="message-status">
                    {msg.status === 'sending' && <Clock size={12} />}
                    {(msg.status === 'sent' || msg.status === 'delivered') && <CheckCheck size={12} />}
                    {msg.status === 'read' && <CheckCheck size={12} className="read" />}
                  </span>
                )}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Composer */}
        <div className="message-composer">
          <button className="composer-btn" title="Attach file">
            <Paperclip size={20} />
          </button>

          <input
            type="text"
            placeholder="Type a message..."
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            disabled={isSending}
          />

          <button className="composer-btn" title="Voice message">
            <Mic size={20} />
          </button>

          <button
            className="send-btn"
            onClick={handleSendMessage}
            disabled={isSending || !messageInput.trim()}
            title="Send message"
          >
            {isSending ? <Loader size={20} className="spinning" /> : <Send size={20} />}
          </button>
        </div>
      </div>
    );
  }

  // ============ SETTINGS VIEW ============
  if (currentView === 'settings') {
    return (
      <div className="settings-container">
        <div className="settings-header">
          <h1>Settings</h1>
        </div>

        <div className="settings-content">
          {/* Profile Section */}
          <div className="settings-section">
            <h2>Profile</h2>
            <div className="profile-preview">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt={user.username} className="profile-avatar" />
              ) : (
                <div className="profile-avatar-placeholder">
                  {user?.username.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="profile-info">
                <p className="profile-name">{user?.display_name}</p>
                <p className="profile-username">@{user?.username}</p>
              </div>
            </div>

            <button className="settings-btn" onClick={() => setModal('edit-profile')}>
              <Edit2 size={18} /> Edit Profile
            </button>
          </div>

          {/* Chat Settings */}
          <div className="settings-section">
            <h2>Chats</h2>
            <label className="settings-option">
              <input type="checkbox" defaultChecked />
              <span>Show notifications</span>
            </label>
            <label className="settings-option">
              <input type="checkbox" defaultChecked />
              <span>Sound</span>
            </label>
          </div>

          {/* Danger Zone */}
          <div className="settings-section danger-zone">
            <h2>Danger</h2>
            <button className="settings-btn delete-all-btn">
              Delete all chats
            </button>
            <button className="settings-btn logout-btn" onClick={handleLogout}>
              <LogOut size={18} /> Sign out
            </button>
          </div>
        </div>

        {/* Bottom Tabs */}
        <div className="bottom-tabs">
          <button className="tab-btn" onClick={() => setCurrentView('chats-list')}>
            <MessageCircle size={24} />
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('updates')}>
            <Bell size={24} />
          </button>
          <button className="tab-btn active" onClick={() => setCurrentView('settings')}>
            <Settings size={24} />
          </button>
        </div>
      </div>
    );
  }

  // ============ UPDATES VIEW ============
  if (currentView === 'updates') {
    return (
      <div className="updates-container">
        <div className="updates-header">
          <h1>Updates</h1>
        </div>

        <div className="empty-state">
          <Bell size={40} />
          <p>No updates yet</p>
        </div>

        {/* Bottom Tabs */}
        <div className="bottom-tabs">
          <button className="tab-btn" onClick={() => setCurrentView('chats-list')}>
            <MessageCircle size={24} />
          </button>
          <button className="tab-btn active" onClick={() => setCurrentView('updates')}>
            <Bell size={24} />
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('settings')}>
            <Settings size={24} />
          </button>
        </div>
      </div>
    );
  }

  return null;
}
