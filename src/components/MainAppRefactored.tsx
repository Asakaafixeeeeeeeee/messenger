import { useState, useEffect, useRef, useCallback } from 'react';
import { Plus, ArrowLeft, Paperclip, Smile, Send, Mic, MoreVertical, Search, X, Loader, Play } from 'lucide-react';
import { supabase } from '../config/supabase';
import { useAuthStore } from '../stores/authStore';
import { getUserConversations, getConversationMessages, sendMessage, getOrCreateDirectConversation } from '../utils/conversationService';
import { searchUsers } from '../utils/userService';
import './MainApp.css';

type ViewState = 'chats-list' | 'chat-detail' | 'updates' | 'settings' | 'new-chat' | 'group-info';
type ModalState = null | 'new-chat' | 'new-group' | 'edit-profile' | 'recording' | 'status-create';

interface Conversation {
  id: string;
  type: 'direct' | 'group';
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
  other_user?: { id: string; display_name: string; avatar_url?: string; username: string };
}

interface Message {
  id: string;
  content?: string;
  sender_id: string;
  created_at: string;
  status: 'sent' | 'delivered' | 'read' | 'sending';
  attachment_url?: string;
  attachment_type?: string;
}

interface User {
  id: string;
  display_name: string;
  username: string;
  avatar_url?: string;
  email: string;
}

export default function MainAppRefactored() {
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
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load conversations on mount and subscribe to changes
  useEffect(() => {
    if (!user?.id) return;
    loadConversations();
    subscribeToConversations();
  }, [user?.id]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load messages when conversation changes
  useEffect(() => {
    if (!selectedConversation?.id) return;
    loadMessages();
    subscribeToMessages();
  }, [selectedConversation?.id]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadConversations = async () => {
    if (!user?.id) return;
    try {
      setIsLoading(true);
      const convs = await getUserConversations(user.id);
      setConversations(convs);
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToConversations = () => {
    if (!user?.id) return;

    const channel = supabase
      .channel('conversations:all')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'messages',
      }, () => {
        loadConversations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const loadMessages = async () => {
    if (!selectedConversation?.id) return;
    try {
      setIsLoading(true);
      const msgs = await getConversationMessages(selectedConversation.id, 100);
      const typedMessages = msgs.map((m: any) => ({ 
        ...m, 
        status: (m.status || 'sent') as Message['status'] 
      }));
      setMessages(typedMessages);
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToMessages = () => {
    if (!selectedConversation?.id) return;

    const channel = supabase
      .channel(`messages:${selectedConversation.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${selectedConversation.id}`,
      }, (payload: any) => {
        const newMessage: Message = { 
          ...payload.new, 
          status: (payload.new.status || 'sent') as Message['status'] 
        };
        setMessages((prev) => [...prev, newMessage]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (!query.trim() || !user?.id) {
      setSearchResults([]);
      return;
    }

    try {
      const results = await searchUsers(query, user.id, 10);
      setSearchResults(results);
    } catch (error) {
      console.error('Error searching users:', error);
    }
  }, [user?.id]);

  const handleSelectUser = async (otherUser: User) => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      const conversation = await getOrCreateDirectConversation(user.id, otherUser.id);
      
      if (conversation) {
        setSelectedConversation(conversation as Conversation);
        setModal(null);
        setSearchQuery('');
        setSearchResults([]);
        
        if (isMobile) {
          setCurrentView('chat-detail');
        }
      }
    } catch (error) {
      console.error('Error creating conversation:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    if (isMobile) {
      setCurrentView('chat-detail');
    }
  };

  const handleBackFromChat = () => {
    if (isMobile) {
      setCurrentView('chats-list');
      setSelectedConversation(null);
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedConversation?.id || !user?.id) return;

    try {
      setIsSending(true);
      await sendMessage(selectedConversation.id, user.id, messageInput);
      setMessageInput('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  const handleLogout = async () => {
    if (confirm('Are you sure you want to sign out?')) {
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

  // ============ MOBILE: Chats List View ============
  if (isMobile && currentView === 'chats-list') {
    return (
      <div className="mobile-chats-container">
        <div className="mobile-header">
          <h1>Chats</h1>
          <button className="new-chat-btn" onClick={() => setModal('new-chat')}>
            <Plus size={24} />
          </button>
        </div>

        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="conversations-list">
          {isLoading && conversations.length === 0 ? (
            <div className="loading-state">
              <Loader size={32} className="spinning" />
              <p>Loading chats...</p>
            </div>
          ) : conversations.length === 0 ? (
            <div className="empty-state">
              <p>No chats yet</p>
              <button onClick={() => setModal('new-chat')}>Start a chat</button>
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className="conversation-row"
                onClick={() => handleSelectConversation(conv)}
              >
                <div className="avatar">
                  {getConversationAvatar(conv) ? (
                    <img src={getConversationAvatar(conv)!} alt={getConversationName(conv)} />
                  ) : (
                    <div className="avatar-placeholder">
                      {getConversationName(conv).charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="conv-content">
                  <div className="conv-header">
                    <h3>{getConversationName(conv)}</h3>
                    <span className="time">
                      {new Date(conv.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="conv-preview">
                    <p>{conv.last_message || 'No messages yet'}</p>
                    {conv.unread_count > 0 && (
                      <span className="unread-badge">{conv.unread_count}</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bottom-nav">
          <button className="nav-btn active" onClick={() => setCurrentView('chats-list')}>
            Chats
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('updates')}>
            Updates
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('settings')}>
            Settings
          </button>
        </div>

        {/* New Chat Modal */}
        {modal === 'new-chat' && (
          <div className="modal-overlay" onClick={() => setModal(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>New Chat</h2>
                <button onClick={() => setModal(null)}>
                  <X size={24} />
                </button>
              </div>
              <div className="modal-search">
                <Search size={20} />
                <input
                  type="text"
                  placeholder="Search by @username..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="modal-content">
                {isLoading ? (
                  <div className="loading-state">
                    <Loader size={24} className="spinning" />
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="empty-state">
                    <p>{searchQuery ? 'No users found' : 'Start typing to search...'}</p>
                  </div>
                ) : (
                  searchResults.map((u) => (
                    <div
                      key={u.id}
                      className="user-item"
                      onClick={() => handleSelectUser(u)}
                    >
                      <div className="avatar">
                        {u.avatar_url ? (
                          <img src={u.avatar_url} alt={u.display_name} />
                        ) : (
                          <div className="avatar-placeholder">
                            {u.display_name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="user-info">
                        <h3>{u.display_name}</h3>
                        <p>@{u.username}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============ MOBILE: Chat Detail View ============
  if (isMobile && currentView === 'chat-detail' && selectedConversation) {
    return (
      <div className="mobile-chat-container">
        <div className="chat-header">
          <button className="back-btn" onClick={handleBackFromChat}>
            <ArrowLeft size={24} />
          </button>
          <div className="chat-header-info">
            {getConversationAvatar(selectedConversation) ? (
              <img src={getConversationAvatar(selectedConversation)!} alt="" className="header-avatar" />
            ) : (
              <div className="avatar-placeholder" style={{ width: '40px', height: '40px' }}>
                {getConversationName(selectedConversation).charAt(0).toUpperCase()}
              </div>
            )}
            <h2>{getConversationName(selectedConversation)}</h2>
          </div>
          <button className="menu-btn">
            <MoreVertical size={24} />
          </button>
        </div>

        <div className="messages-container">
          {isLoading ? (
            <div className="loading-state">
              <Loader size={32} className="spinning" />
            </div>
          ) : messages.length === 0 ? (
            <div className="empty-state">
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`message ${msg.sender_id === user?.id ? 'outgoing' : 'incoming'}`}
              >
                <div className="message-content">
                  {msg.content && <p>{msg.content}</p>}
                  {msg.attachment_type === 'voice' && msg.attachment_url && (
                    <div className="voice-message">
                      <Play size={16} />
                      <audio src={msg.attachment_url} controls />
                    </div>
                  )}
                  {msg.attachment_type === 'image' && msg.attachment_url && (
                    <img src={msg.attachment_url} alt="Attachment" className="message-image" />
                  )}
                </div>
                <span className="message-time">
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="message-input-area">
          <div className="input-group">
            <button className="icon-btn">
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
            <button className="icon-btn">
              <Smile size={20} />
            </button>
            <button className="icon-btn">
              <Mic size={20} />
            </button>
          </div>
          <button
            className="send-btn"
            onClick={handleSendMessage}
            disabled={!messageInput.trim() || isSending}
          >
            {isSending ? <Loader size={20} className="spinning" /> : <Send size={20} />}
          </button>
        </div>
      </div>
    );
  }

  // ============ MOBILE: Updates View ============
  if (isMobile && currentView === 'updates') {
    return (
      <div className="mobile-updates-container">
        <div className="mobile-header">
          <h1>Updates</h1>
        </div>
        <div className="updates-content">
          <div className="my-status-section">
            <button className="add-status-btn" onClick={() => setModal('status-create')}>
              <Plus size={24} /> Add Status
            </button>
          </div>
          <div className="other-statuses">
            <p>No statuses yet</p>
          </div>
        </div>
        <div className="bottom-nav">
          <button className="nav-btn" onClick={() => setCurrentView('chats-list')}>
            Chats
          </button>
          <button className="nav-btn active" onClick={() => setCurrentView('updates')}>
            Updates
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('settings')}>
            Settings
          </button>
        </div>
      </div>
    );
  }

  // ============ MOBILE: Settings View ============
  if (isMobile && currentView === 'settings') {
    return (
      <div className="mobile-settings-container">
        <div className="mobile-header">
          <h1>Settings</h1>
        </div>
        <div className="settings-content">
          <div className="settings-section">
            <h3>Account</h3>
            <button onClick={() => setModal('edit-profile')}>Edit Profile</button>
            <button onClick={() => alert(`Your username: @${user?.display_name?.toLowerCase()}`)}>
              Copy Username
            </button>
          </div>
          <div className="settings-section">
            <h3>Privacy</h3>
            <button>Blocked Accounts</button>
            <button>Privacy Settings</button>
          </div>
          <div className="settings-section">
            <h3>Notifications</h3>
            <button>Notification Settings</button>
          </div>
          <div className="settings-section">
            <button className="logout-btn" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </div>
        <div className="bottom-nav">
          <button className="nav-btn" onClick={() => setCurrentView('chats-list')}>
            Chats
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('updates')}>
            Updates
          </button>
          <button className="nav-btn active" onClick={() => setCurrentView('settings')}>
            Settings
          </button>
        </div>
      </div>
    );
  }

  // ============ DESKTOP: Two-panel layout ============
  if (!isMobile) {
    return (
      <div className="desktop-container">
        <div className="desktop-sidebar">
          <div className="sidebar-header">
            <h1>Chats</h1>
            <button className="new-chat-btn" onClick={() => setModal('new-chat')}>
              <Plus size={24} />
            </button>
          </div>

          <div className="sidebar-search">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="sidebar-conversations">
            {isLoading && conversations.length === 0 ? (
              <div className="loading-state">
                <Loader size={24} className="spinning" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="empty-state">
                <p>No chats yet</p>
                <button onClick={() => setModal('new-chat')}>Start a chat</button>
              </div>
            ) : (
              conversations.map((conv) => (
                <div
                  key={conv.id}
                  className={`conv-item ${selectedConversation?.id === conv.id ? 'active' : ''}`}
                  onClick={() => handleSelectConversation(conv)}
                >
                  <div className="avatar">
                    {getConversationAvatar(conv) ? (
                      <img src={getConversationAvatar(conv)!} alt="" />
                    ) : (
                      <div className="avatar-placeholder">
                        {getConversationName(conv).charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="conv-info">
                    <h3>{getConversationName(conv)}</h3>
                    <p>{conv.last_message || 'No messages'}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="sidebar-footer">
            <button className="profile-btn" onClick={() => setModal('edit-profile')}>
              Profile
            </button>
            <button className="logout-btn" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </div>

        <div className="desktop-main">
          {selectedConversation ? (
            <>
              <div className="chat-header-desktop">
                <div className="chat-info">
                  {getConversationAvatar(selectedConversation) ? (
                    <img src={getConversationAvatar(selectedConversation)!} alt="" className="header-avatar" />
                  ) : (
                    <div className="avatar-placeholder">
                      {getConversationName(selectedConversation).charAt(0).toUpperCase()}
                    </div>
                  )}
                  <h2>{getConversationName(selectedConversation)}</h2>
                </div>
              </div>

              <div className="messages-container-desktop">
                {isLoading ? (
                  <div className="loading-state">
                    <Loader size={32} className="spinning" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="empty-state">
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`message ${msg.sender_id === user?.id ? 'outgoing' : 'incoming'}`}
                    >
                      <div className="message-content">
                        {msg.content && <p>{msg.content}</p>}
                      </div>
                      <span className="message-time">
                        {new Date(msg.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="message-input-area-desktop">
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
                <button
                  className="send-btn"
                  onClick={handleSendMessage}
                  disabled={!messageInput.trim() || isSending}
                >
                  {isSending ? <Loader size={20} className="spinning" /> : <Send size={20} />}
                </button>
              </div>
            </>
          ) : (
            <div className="empty-state-main">
              <p>Select a chat to start messaging</p>
            </div>
          )}
        </div>

        {/* New Chat Modal */}
        {modal === 'new-chat' && (
          <div className="modal-overlay" onClick={() => setModal(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>New Chat</h2>
                <button onClick={() => setModal(null)}>
                  <X size={24} />
                </button>
              </div>
              <div className="modal-search">
                <Search size={20} />
                <input
                  type="text"
                  placeholder="Search by @username..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="modal-content">
                {isLoading ? (
                  <div className="loading-state">
                    <Loader size={24} className="spinning" />
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="empty-state">
                    <p>{searchQuery ? 'No users found' : 'Start typing to search...'}</p>
                  </div>
                ) : (
                  searchResults.map((u) => (
                    <div
                      key={u.id}
                      className="user-item"
                      onClick={() => handleSelectUser(u)}
                    >
                      <div className="avatar">
                        {u.avatar_url ? (
                          <img src={u.avatar_url} alt={u.display_name} />
                        ) : (
                          <div className="avatar-placeholder">
                            {u.display_name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="user-info">
                        <h3>{u.display_name}</h3>
                        <p>@{u.username}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
}
