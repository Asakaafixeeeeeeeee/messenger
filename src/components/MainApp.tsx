import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useConversationStore } from '../stores/conversationStore';
import { useMessageStore } from '../stores/messageStore';
import { Search, Plus, MessageCircle, Phone, Video, LogOut, ArrowLeft, Settings, Bell } from 'lucide-react';
import type { Conversation, Message } from '../types/message';
import type { User } from '../types/user';
import './MainApp.css';

type View = 'chats' | 'updates' | 'settings' | 'chat-detail';

function MainApp() {
  const { user, setUser } = useAuthStore();
  const { conversations, setConversations } = useConversationStore();
  const { messages, addMessages, addMessage } = useMessageStore();
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentView, setCurrentView] = useState<View>('chats');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Handle responsive design
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Initialize with demo data
  useEffect(() => {
    if (!user) {
      const demoUser: User = {
        id: '1',
        username: 'You',
        email: 'demo@example.com',
        display_name: 'You',
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=You',
        about: 'Welcome to Chat!',
        is_online: true,
        last_seen: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        show_avatar: true,
        show_about: true,
        show_last_seen: true,
      };
      setUser(demoUser);
    }

    const now = new Date();
    const demoConversations: Conversation[] = [
      {
        id: '1',
        name: 'Alice Johnson',
        type: 'direct',
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
        last_message: 'Hey! How are you doing?',
        last_message_time: new Date(now.getTime() - 5 * 60000).toISOString(),
        unread_count: 2,
        is_muted: false,
        is_archived: false,
        is_pinned: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: '2',
        name: 'Bob Smith',
        type: 'direct',
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
        last_message: 'See you tomorrow!',
        last_message_time: new Date(now.getTime() - 30 * 60000).toISOString(),
        unread_count: 0,
        is_muted: false,
        is_archived: false,
        is_pinned: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: '3',
        name: 'Team Group',
        type: 'group',
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Team',
        last_message: 'Great work everyone!',
        last_message_time: new Date(now.getTime() - 2 * 60000).toISOString(),
        unread_count: 5,
        is_muted: false,
        is_archived: false,
        is_pinned: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];

    setConversations(demoConversations);

    const demoMessages: Message[] = [
      {
        id: '1',
        conversation_id: '1',
        sender_id: '2',
        content: 'Hey! How are you doing?',
        status: 'read',
        created_at: new Date(now.getTime() - 5 * 60000).toISOString(),
        updated_at: new Date(now.getTime() - 5 * 60000).toISOString(),
        reactions: {},
      },
      {
        id: '2',
        conversation_id: '1',
        sender_id: '1',
        content: 'I am doing great! How about you?',
        status: 'read',
        created_at: new Date(now.getTime() - 4 * 60000).toISOString(),
        updated_at: new Date(now.getTime() - 4 * 60000).toISOString(),
        reactions: {},
      },
      {
        id: '3',
        conversation_id: '1',
        sender_id: '2',
        content: 'All good here! Let\'s catch up later',
        status: 'read',
        created_at: new Date(now.getTime() - 3 * 60000).toISOString(),
        updated_at: new Date(now.getTime() - 3 * 60000).toISOString(),
        reactions: {},
      },
    ];

    addMessages('1', demoMessages);
    addMessages('2', []);
    addMessages('3', []);
  }, []);

  const handleSendMessage = () => {
    if (!messageText.trim() || !selectedConversation || !user) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      conversation_id: selectedConversation.id,
      sender_id: user.id,
      content: messageText,
      status: 'sent',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      reactions: {},
    };

    addMessage(selectedConversation.id, newMessage);
    setMessageText('');

    const updated = conversations.map(conv =>
      conv.id === selectedConversation.id
        ? { ...conv, last_message: messageText, last_message_time: new Date().toISOString() }
        : conv
    );
    setConversations(updated);
  };

  const handleBackFromChat = () => {
    setSelectedConversation(null);
    setCurrentView('chats');
    setMessageText('');
  };

  const handleLogout = () => {
    setUser(null);
    setSelectedConversation(null);
    setCurrentView('chats');
  };

  const filteredConversations = conversations.filter(conv =>
    conv.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const conversationMessages = messages[selectedConversation?.id ?? ''] || [];

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    return date.toLocaleDateString();
  };

  // Mobile: Show chat detail view
  if (isMobile && selectedConversation) {
    return (
      <div className="mobile-view chat-detail-view">
        {/* Chat Header */}
        <div className="mobile-header">
          <button className="back-btn" onClick={handleBackFromChat}>
            <ArrowLeft size={24} />
          </button>
          <div className="header-info">
            <img src={selectedConversation.avatar_url} alt={selectedConversation.name} />
            <div>
              <h2>{selectedConversation.name}</h2>
              <p>Online</p>
            </div>
          </div>
          <div className="header-actions">
            <button><Phone size={20} /></button>
            <button><Video size={20} /></button>
          </div>
        </div>

        {/* Messages */}
        <div className="mobile-messages">
          {conversationMessages.length === 0 ? (
            <div className="no-messages">
              <MessageCircle size={48} />
              <p>No messages yet</p>
            </div>
          ) : (
            conversationMessages.map((msg) => (
              <div
                key={msg.id}
                className={`message ${msg.sender_id === user?.id ? 'sent' : 'received'}`}
              >
                <div className="message-content">{msg.content}</div>
                <span className="time">{formatTime(msg.created_at)}</span>
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <div className="mobile-input">
          <input
            type="text"
            placeholder="Message..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          />
          <button onClick={handleSendMessage} className="send-btn">
            <MessageCircle size={20} />
          </button>
        </div>
      </div>
    );
  }

  // Mobile: Show chats list view
  if (isMobile) {
    return (
      <div className="mobile-view chats-view">
        {/* Header */}
        <div className="mobile-header">
          <h1>Chats</h1>
          <button><Plus size={24} /></button>
        </div>

        {/* Search */}
        <div className="mobile-search">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Conversations List */}
        <div className="mobile-conversations">
          {filteredConversations.length === 0 ? (
            <div className="no-chats">
              <MessageCircle size={48} />
              <p>No chats yet</p>
              <button className="start-chat-btn">Start a chat</button>
            </div>
          ) : (
            filteredConversations.map((conv) => (
              <div
                key={conv.id}
                className="conversation-row"
                onClick={() => {
                  setSelectedConversation(conv);
                  setCurrentView('chat-detail');
                }}
              >
                <img src={conv.avatar_url} alt={conv.name} />
                <div className="conv-details">
                  <div className="conv-header">
                    <h3>{conv.name}</h3>
                    <span className="time">{conv.last_message_time && formatTime(conv.last_message_time)}</span>
                  </div>
                  <p className="last-message">{conv.last_message || 'No messages'}</p>
                </div>
                {conv.unread_count > 0 && <span className="badge">{conv.unread_count}</span>}
              </div>
            ))
          )}
        </div>

        {/* Bottom Navigation */}
        <div className="mobile-nav">
          <button className={currentView === 'chats' ? 'active' : ''} onClick={() => setCurrentView('chats')}>
            <MessageCircle size={24} />
            <span>Chats</span>
          </button>
          <button className={currentView === 'updates' ? 'active' : ''} onClick={() => setCurrentView('updates')}>
            <Bell size={24} />
            <span>Updates</span>
          </button>
          <button className={currentView === 'settings' ? 'active' : ''} onClick={() => setCurrentView('settings')}>
            <Settings size={24} />
            <span>Settings</span>
          </button>
        </div>
      </div>
    );
  }

  // Desktop: Two-panel layout
  return (
    <div className="desktop-view">
      <div className="sidebar">
        <div className="sidebar-header">
          <h1>Chats</h1>
          <button><Plus size={20} /></button>
        </div>

        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="conversations-list">
          {filteredConversations.map((conv) => (
            <div
              key={conv.id}
              className={`conversation-item ${selectedConversation?.id === conv.id ? 'active' : ''}`}
              onClick={() => setSelectedConversation(conv)}
            >
              <img src={conv.avatar_url} alt={conv.name} className="avatar" />
              <div className="conv-info">
                <div className="conv-header">
                  <h3>{conv.name}</h3>
                  <span className="time">{conv.last_message_time && formatTime(conv.last_message_time)}</span>
                </div>
                <p className="last-message">{conv.last_message}</p>
              </div>
              {conv.unread_count > 0 && <span className="badge">{conv.unread_count}</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="chat-area">
        {selectedConversation ? (
          <>
            <div className="chat-header">
              <div className="header-left">
                <img src={selectedConversation.avatar_url} alt={selectedConversation.name} />
                <div>
                  <h2>{selectedConversation.name}</h2>
                  <p>Online</p>
                </div>
              </div>
              <div className="header-actions">
                <button><Phone size={20} /></button>
                <button><Video size={20} /></button>
                <button onClick={handleLogout}><LogOut size={20} /></button>
              </div>
            </div>

            <div className="messages-container">
              {conversationMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`message ${msg.sender_id === user?.id ? 'sent' : 'received'}`}
                >
                  <div className="message-content">{msg.content}</div>
                  <span className="time">{formatTime(msg.created_at)}</span>
                </div>
              ))}
            </div>

            <div className="message-input-area">
              <input
                type="text"
                placeholder="Type a message..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button onClick={handleSendMessage} className="send-btn">Send</button>
            </div>
          </>
        ) : (
          <div className="select-chat">
            <MessageCircle size={64} />
            <h2>Select a chat to start messaging</h2>
          </div>
        )}
      </div>
    </div>
  );
}

export default MainApp;
