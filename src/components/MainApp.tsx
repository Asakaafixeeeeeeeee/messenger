import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useConversationStore } from '../stores/conversationStore';
import { useMessageStore } from '../stores/messageStore';
import { Search, Plus, Settings, LogOut, MessageCircle, Phone, Video } from 'lucide-react';
import type { Conversation, Message } from '../types/message';
import type { User } from '../types/user';
import './MainApp.css';

function MainApp() {
  const { user, setUser } = useAuthStore();
  const { conversations, setConversations } = useConversationStore();
  const { messages, addMessages, addMessage } = useMessageStore();
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Initialize with demo data
  useEffect(() => {
    // Create a demo user if not logged in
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

    // Create demo conversations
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
    setSelectedConversation(demoConversations[0]);

    // Create demo messages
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

    // Update conversation last message
    const updated = conversations.map(conv =>
      conv.id === selectedConversation.id
        ? { ...conv, last_message: messageText, last_message_time: new Date().toISOString() }
        : conv
    );
    setConversations(updated);
  };

  const handleLogout = () => {
    setUser(null);
    window.location.href = '/';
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
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="main-app">
      {/* Sidebar */}
      <div className="chat-sidebar">
        <div className="sidebar-header">
          <h1>Chats</h1>
          <div className="header-actions">
            <button className="icon-btn" title="New chat">
              <Plus size={20} />
            </button>
            <button className="icon-btn" title="Settings">
              <Settings size={20} />
            </button>
          </div>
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
                  <span className="time">
                    {conv.last_message_time && formatTime(conv.last_message_time)}
                  </span>
                </div>
                <p className="last-message">{conv.last_message}</p>
              </div>
              {conv.unread_count > 0 && (
                <span className="badge">{conv.unread_count}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="chat-main">
        {selectedConversation ? (
          <>
            <div className="chat-header">
              <div className="header-left">
                <img src={selectedConversation.avatar_url} alt={selectedConversation.name} className="avatar" />
                <div>
                  <h2>{selectedConversation.name}</h2>
                  <p className="status">Online</p>
                </div>
              </div>
              <div className="header-actions">
                <button className="icon-btn" title="Call">
                  <Phone size={20} />
                </button>
                <button className="icon-btn" title="Video">
                  <Video size={20} />
                </button>
                <button className="icon-btn" onClick={handleLogout} title="Logout">
                  <LogOut size={20} />
                </button>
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
              <button onClick={handleSendMessage} className="send-btn">
                Send
              </button>
            </div>
          </>
        ) : (
          <div className="no-chat-selected">
            <MessageCircle size={48} />
            <h2>Select a conversation</h2>
            <p>Choose a chat to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MainApp;
