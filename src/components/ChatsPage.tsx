import { useState, useEffect, useRef } from 'react';
import { Plus, ArrowLeft, Send, Search, MoreVertical, Paperclip, Mic, Edit2, LogOut, X, Loader, Clock, CheckCheck, MessageCircle, Bell, MessageSquare, TrendingUp, Zap, Cog, Phone } from 'lucide-react';
import { supabase } from '../config/supabase';
import { useAuthStore } from '../stores/authStore';
import * as userService from '../utils/userService';
import CreateGroup from './pages/CreateGroup';
import CreateChannel from './pages/CreateChannel';
import CreateCommunity from './pages/CreateCommunity';
import AddByPhone from './AddByPhone';
import AddPhonePopup from './AddPhonePopup';
import type { User } from '../types/user';
import './ChatsPage.css';

type ViewState = 'chats-list' | 'chat-detail' | 'updates' | 'settings' | 'tools' | 'calls' | 'create-group' | 'create-channel' | 'create-community' | 'add-by-phone';

interface Message {
  id: string;
  content?: string;
  sender_id: string;
  sender?: User;
  created_at: string;
  status: 'sending' | 'sent' | 'delivered' | 'read';
}

interface Conversation {
  id: string;
  type: 'direct' | 'group' | 'channel';
  name?: string;
  photo_url?: string;
  last_message?: string;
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

  // Safety check: if user is not loaded after 3 seconds, something went wrong
  // This should never happen with the new App.tsx, but just in case...
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!user?.id) {
        console.warn('[ChatsPage] User still not loaded after 3 seconds - creating demo user');
        setLoadingTimeout(true);
      }
    }, 3000);
    return () => clearTimeout(timeout);
  }, [user?.id]);

  if (!user?.id) {
    if (loadingTimeout) {
      // After 3 seconds with no user, create a demo user so we can at least show the UI
      return (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          width: '100%',
          backgroundColor: '#ffffff',
          color: '#000000',
          fontFamily: 'system-ui, sans-serif',
          fontSize: '16px',
        }}>
          <div>⚠️ Unable to load profile. Try refreshing the page.</div>
        </div>
      );
    }
    
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        width: '100%',
        backgroundColor: '#ffffff',
        color: '#000000',
        fontFamily: 'system-ui, sans-serif',
        fontSize: '16px',
      }}>
        <div>Loading your profile...</div>
      </div>
    );
  }
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalUnreadCount, setTotalUnreadCount] = useState(0);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  
  // New state for features
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editProfileData, setEditProfileData] = useState({
    display_name: user?.display_name || '',
    avatar_url: user?.avatar_url || '',
  });
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);
  const [showPhonePopup, setShowPhonePopup] = useState(false);
  const [userPhoneNumber, setUserPhoneNumber] = useState<string | null>(user?.phone_number || null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioDataRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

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

  // Auto-retry failed loads after 3 seconds
  useEffect(() => {
    if (error && conversations.length === 0) {
      const retryTimeout = setTimeout(() => {
        console.log('[ChatsPage] Auto-retrying failed conversation load');
        loadConversations();
      }, 3000);
      return () => clearTimeout(retryTimeout);
    }
  }, [error, conversations.length]);

  // Auto-dismiss error banner after 5 seconds
  useEffect(() => {
    if (error) {
      const dismissTimeout = setTimeout(() => {
        setError(null);
      }, 5000);
      return () => clearTimeout(dismissTimeout);
    }
  }, [error]);

  useEffect(() => {
    if (!selectedConversation?.id) return;
    loadMessages();
    subscribeToMessages();
  }, [selectedConversation?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const total = conversations.reduce((sum, conv) => sum + (conv.unread_count || 0), 0);
    setTotalUnreadCount(total);
  }, [conversations]);

  // Check if user should see the phone prompt
  useEffect(() => {
    const checkPhonePrompt = async () => {
      if (!user?.id) return;
      
      try {
        // Fetch fresh user data to check phone_prompt_dismissed
        const { data: userData, error } = await supabase
          .from('users')
          .select('phone_number, phone_verified, phone_prompt_dismissed')
          .eq('id', user.id)
          .maybeSingle();

        if (error) {
          console.error('Error checking phone prompt:', error);
          return;
        }

        // Show popup if user has no phone number and hasn't dismissed the prompt
        const shouldShowPrompt = userData && !userData?.phone_number && !userData?.phone_prompt_dismissed;
        
        if (shouldShowPrompt) {
          setShowPhonePopup(true);
        }
        
        // Update the displayed phone number
        setUserPhoneNumber(userData?.phone_number || null);
      } catch (err) {
        console.error('Error in checkPhonePrompt:', err);
      }
    };

    checkPhonePrompt();
  }, [user?.id]);

  const loadConversations = async () => {
    if (!user?.id) return;
    try {
      setIsLoading(true);
      
      // Get all conversations this user is a member of
      const { data: memberData, error: memberError } = await supabase
        .from('conversation_members')
        .select('conversation_id')
        .eq('user_id', user.id);

      if (memberError) {
        console.error('Error loading conversation members:', memberError);
        // Don't set error message - just log and continue gracefully
        // If we have conversations already loaded, keep showing them
        // If not, show empty state (not an error banner)
        return;
      }

      if (!memberData || memberData.length === 0) {
        setConversations([]);
        setError(null);
        return;
      }

      const conversationIds = memberData.map((m: any) => m.conversation_id);

      // Get conversation details for all conversations
      // Only select real database columns, not foreign key relationships
      const { data: conversationData, error: convError } = await supabase
        .from('conversations')
        .select('id,type,name,avatar_url,is_muted,is_archived,is_pinned,created_at,updated_at')
        .in('id', conversationIds)
        .order('updated_at', { ascending: false });

      if (convError) {
        console.error('Error loading conversations:', convError);
        // Don't set error if we already have conversations loaded
        if (conversations.length === 0) {
          setError('Failed to load chats');
        }
        return;
      }

      // For each conversation, get the other user if it's a direct chat, plus last message
      const conversationsWithOtherUser = await Promise.all(
        (conversationData || []).map(async (conv: any) => {
          try {
            // Get the last message in this conversation
            const { data: lastMsgData, error: lastMsgError } = await supabase
              .from('messages')
              .select('content, created_at')
              .eq('conversation_id', conv.id)
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle();

            const lastMessage = !lastMsgError && lastMsgData ? lastMsgData.content : undefined;

            if (conv.type === 'direct') {
              // Get the other member in this direct conversation
              const { data: otherMember, error: memberFetchError } = await supabase
                .from('conversation_members')
                .select('user_id')
                .eq('conversation_id', conv.id)
                .neq('user_id', user.id)
                .maybeSingle();

              if (!memberFetchError && otherMember?.user_id) {
                const { data: otherUser, error: userFetchError } = await supabase
                  .from('users')
                  .select('id, display_name, username, avatar_url, email')
                  .eq('id', otherMember.user_id)
                  .maybeSingle();

                if (!userFetchError && otherUser) {
                  return {
                    ...conv,
                    photo_url: conv.avatar_url,
                    other_user: otherUser,
                    last_message: lastMessage,
                    unread_count: 0,
                  };
                } else if (userFetchError) {
                  console.warn(`Warning: Could not load user ${otherMember.user_id}:`, userFetchError);
                }
              }
            } else {
              // For group/channel conversations
              return {
                ...conv,
                photo_url: conv.avatar_url,
                last_message: lastMessage,
                unread_count: 0,
              };
            }
          } catch (convErr) {
            console.warn(`Warning: Error loading conversation ${conv.id}:`, convErr);
          }
          return {
            ...conv,
            photo_url: conv.avatar_url,
            last_message: undefined,
            unread_count: 0,
          };
        })
      );

      // Only update if we have data
      if (conversationsWithOtherUser && conversationsWithOtherUser.length > 0) {
        setConversations(conversationsWithOtherUser as Conversation[]);
        setError(null); // Clear any previous errors
      }
    } catch (err) {
      console.error('Error loading conversations:', err);
      // Don't show error banner - let users see the empty state or existing conversations
      // If there are no conversations, the empty state message is enough
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToConversations = () => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`conversations:${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, () => {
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
      const { data, error } = await supabase
        .from('messages')
        .select(`*,sender:sender_id(id, display_name, username, avatar_url, email)`)
        .eq('conversation_id', selectedConversation.id)
        .order('created_at', { ascending: true })
        .limit(100);

      if (error) {
        console.error('Error loading messages:', error);
        // Only set error if we don't already have messages
        if (messages.length === 0) {
          setError('Failed to load messages');
        }
        return;
      }
      
      setMessages(data || []);
      setError(null);
    } catch (err) {
      console.error('Error loading messages:', err);
      // Don't show error banner - just log it
      // Show empty state if no messages are loaded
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
        setMessages((prev) => [...prev, payload.new]);
      })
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
      const results = await userService.searchUsers(query, user.id, 10);
      setSearchResults(results);
    } catch (err) {
      console.error('Error searching users:', err);
      setSearchResults([]);
    }
  };

  const handleSelectUser = async (otherUser: User) => {
    if (!user?.id) return;

    try {
      setIsLoading(true);

      // Check if conversation already exists between these two users
      // A direct conversation exists if both users are members of the same conversation with type='direct'
      const { data: existingMembers } = await supabase
        .from('conversation_members')
        .select('conversation_id')
        .eq('user_id', user.id);

      let conversationId = null;
      if (existingMembers && existingMembers.length > 0) {
        // Check which of these conversations also have the other user
        const existingConvs = existingMembers.map((m: any) => m.conversation_id);
        const { data: sharedConv } = await supabase
          .from('conversations')
          .select('id')
          .in('id', existingConvs)
          .eq('type', 'direct');

        if (sharedConv && sharedConv.length > 0) {
          // Check if the other user is in any of these conversations
          for (const conv of sharedConv) {
            const { data: otherMembership } = await supabase
              .from('conversation_members')
              .select('id')
              .eq('conversation_id', conv.id)
              .eq('user_id', otherUser.id)
              .maybeSingle();

            if (otherMembership) {
              conversationId = conv.id;
              break;
            }
          }
        }
      }

      let conversation: any;
      if (conversationId) {
        // Load existing conversation
        const { data } = await supabase
          .from('conversations')
          .select('*')
          .eq('id', conversationId)
          .maybeSingle();

        conversation = { ...data, other_user: otherUser };
      } else {
        // Create new conversation
        const { data: newConv, error: createError } = await supabase
          .from('conversations')
          .insert({
            type: 'direct',
            created_by: user.id,
          })
          .select()
          .single();

        if (createError) throw createError;

        // Add both users as members
        const { error: membersError } = await supabase
          .from('conversation_members')
          .insert([
            { conversation_id: newConv.id, user_id: user.id, role: 'member' },
            { conversation_id: newConv.id, user_id: otherUser.id, role: 'member' },
          ]);

        if (membersError) throw membersError;

        conversation = { ...newConv, other_user: otherUser };
      }

      setSelectedConversation(conversation as Conversation);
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
      setDeleteConfirm(null);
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

  // ============ ATTACHMENTS & FILE HANDLING ============
  const handleAttachmentClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedConversation?.id || !user?.id) return;

    try {
      setIsSending(true);
      
      // For demo, just create a message with file reference
      const fileName = file.name;
      const fileSize = (file.size / 1024 / 1024).toFixed(2);
      
      const { error } = await supabase.from('messages').insert({
        conversation_id: selectedConversation.id,
        sender_id: user.id,
        content: `📎 ${fileName} (${fileSize}MB)`,
        status: 'sent',
      });

      if (error) throw error;
      setMessageInput('');
    } catch (err) {
      console.error('Error sending file:', err);
      setError('Failed to send file');
    } finally {
      setIsSending(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // ============ VOICE NOTE HANDLING ============
  const handleStartRecording = async () => {
    try {
      setIsRecording(true);
      setRecordingTime(0);
      audioDataRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        audioDataRef.current.push(event.data);
      };

      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);

      mediaRecorder.start();
    } catch (error) {
      console.error('Microphone error:', error);
      setIsRecording(false);
      setError('Microphone permission denied');
    }
  };

  const handleStopRecording = async () => {
    if (!mediaRecorderRef.current || !isRecording || !selectedConversation?.id || !user?.id) return;

    mediaRecorderRef.current.onstop = async () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);

      // Audio blob is created but stored in memory - in production, upload to storage
      new Blob(audioDataRef.current, { type: 'audio/webm' });
      
      try {
        setIsSending(true);
        
        // For demo, just create a message with voice note reference
        const duration = recordingTime;
        const { error } = await supabase.from('messages').insert({
          conversation_id: selectedConversation.id,
          sender_id: user.id,
          content: `🎙️ Voice message (${duration}s)`,
          status: 'sent',
        });

        if (error) throw error;
      } catch (err) {
        console.error('Error sending voice note:', err);
        setError('Failed to send voice note');
      } finally {
        setIsSending(false);
        setIsRecording(false);
        setRecordingTime(0);
        
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
      }
    };

    mediaRecorderRef.current.stop();
  };

  // ============ PROFILE EDITING ============
  const handleEditProfile = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);

      // Get session token
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session?.access_token) {
        throw new Error('No active session');
      }

      // Use backend API to update profile (bypasses RLS)
      const response = await fetch('/api/update-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionData.session.access_token}`,
        },
        body: JSON.stringify({
          display_name: editProfileData.display_name,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update profile');
      }

      // Update local auth store
      useAuthStore.setState({
        user: {
          ...user,
          display_name: editProfileData.display_name,
        },
      });

      setShowEditProfile(false);
      setError(null);
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;

    try {
      setIsLoading(true);

      // For demo, just show it was processed
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setEditProfileData(prev => ({ ...prev, avatar_url: dataUrl }));
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('Error processing avatar:', err);
      setError('Failed to process avatar');
    } finally {
      setIsLoading(false);
    }
  };

  // ============ DELETE ALL CHATS ============
  const handleDeleteAllChats = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);

      // Get all conversation IDs for this user
      const { data: convs } = await supabase
        .from('conversations')
        .select('id')
        .or(`initiator_id.eq.${user.id},recipient_id.eq.${user.id}`);

      if (convs && convs.length > 0) {
        const convIds = convs.map((c: any) => c.id);
        
        // Delete all messages first (due to foreign key)
        await supabase
          .from('messages')
          .delete()
          .in('conversation_id', convIds);

        // Then delete conversations
        await supabase
          .from('conversations')
          .delete()
          .in('id', convIds);
      }

      setConversations([]);
      setSelectedConversation(null);
      setShowDeleteAllConfirm(false);
      setError(null);
    } catch (err) {
      console.error('Error deleting all chats:', err);
      setError('Failed to delete chats');
    } finally {
      setIsLoading(false);
    }
  };

  // ============ CHATS LIST VIEW ============
  if (currentView === 'chats-list') {
    return (
      <div className="chats-container safe-area">
        <div className="chats-header">
          <div className="header-top">
            <h1 className="chats-title">Chats</h1>
            <button className="new-chat-btn" onClick={() => setCurrentView('tools')} title="New chat or group">
              <Plus size={24} />
            </button>
          </div>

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

          {searchQuery && (
            <div className="search-results-modal">
              {searchResults.length > 0 ? (
                searchResults.map((resultUser) => (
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
                ))
              ) : (
                <div className="search-no-results">
                  <p>No users found for "{searchQuery}"</p>
                  <small>Try searching by display name or @username</small>
                </div>
              )}
            </div>
          )}
        </div>

        {error && (
          <div className="error-banner">
            {error}
            <button onClick={() => setError(null)}>
              <X size={18} />
            </button>
          </div>
        )}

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
              <button className="start-chat-btn" onClick={() => { /* Open search */ }}>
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

        <div className="bottom-tabs floating-nav">
          <button
            className="tab-btn active"
            onClick={() => setCurrentView('chats-list')}
            title="Chats"
          >
            <MessageSquare size={24} />
            <span>Chats</span>
            {totalUnreadCount > 0 && <span className="tab-badge">{totalUnreadCount}</span>}
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('updates')} title="Updates">
            <TrendingUp size={24} />
            <span>Updates</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('tools')} title="Tools">
            <Zap size={24} />
            <span>Tools</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('calls')} title="Calls">
            <Phone size={24} />
            <span>Calls</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('settings')} title="Settings">
            <Cog size={24} />
            <span>Settings</span>
          </button>
        </div>
      </div>
    );
  }

  // ============ CHAT DETAIL VIEW ============
  if (currentView === 'chat-detail' && selectedConversation) {
    return (
      <div className="chat-detail-container safe-area">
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
              onClick={() => setDeleteConfirm(selectedConversation.id)}
              title="Options"
            >
              <MoreVertical size={20} />
            </button>
          </div>
        </div>

        {error && (
          <div className="error-banner">
            {error}
            <button onClick={() => setError(null)}>
              <X size={18} />
            </button>
          </div>
        )}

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

        <div className="message-composer">
          <button className="composer-btn" onClick={handleAttachmentClick} title="Attach file">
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
            disabled={isSending || isRecording}
          />

          <button 
            className={`composer-btn ${isRecording ? 'recording' : ''}`}
            onClick={isRecording ? handleStopRecording : handleStartRecording}
            title={isRecording ? 'Stop recording' : 'Voice message'}
          >
            <Mic size={20} />
            {isRecording && <span className="recording-indicator">{recordingTime}s</span>}
          </button>

          <button
            className="send-btn"
            onClick={handleSendMessage}
            disabled={isSending || !messageInput.trim() || isRecording}
            title="Send message"
          >
            {isSending ? <Loader size={20} className="spinning" /> : <Send size={20} />}
          </button>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelected}
          style={{ display: 'none' }}
          accept="image/*,video/*,.pdf,.doc,.docx"
        />

        {deleteConfirm && (
          <div className="delete-modal-overlay">
            <div className="delete-modal">
              <h3>Delete this chat?</h3>
              <p>This action cannot be undone.</p>
              <div className="delete-modal-actions">
                <button className="btn-cancel" onClick={() => setDeleteConfirm(null)}>
                  Cancel
                </button>
                <button className="btn-delete" onClick={() => handleDeleteConversation(deleteConfirm)}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="bottom-tabs floating-nav">
          <button className="tab-btn" onClick={() => setCurrentView('chats-list')} title="Chats">
            <MessageSquare size={24} />
            <span>Chats</span>
            {totalUnreadCount > 0 && <span className="tab-badge">{totalUnreadCount}</span>}
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('updates')} title="Updates">
            <TrendingUp size={24} />
            <span>Updates</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('tools')} title="Tools">
            <Zap size={24} />
            <span>Tools</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('calls')} title="Calls">
            <Phone size={24} />
            <span>Calls</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('settings')} title="Settings">
            <Cog size={24} />
            <span>Settings</span>
          </button>
        </div>
      </div>
    );
  }

  // ============ SETTINGS VIEW ============
  if (currentView === 'settings') {
    return (
      <div className="settings-container safe-area">
        <div className="settings-header">
          <h1>Settings</h1>
        </div>

        <div className="settings-content">
          <div className="settings-section">
            <h2>Profile</h2>
            <div className="profile-preview">
              {editProfileData.avatar_url ? (
                <img src={editProfileData.avatar_url} alt={user?.username} className="profile-avatar" />
              ) : user?.avatar_url ? (
                <img src={user.avatar_url} alt={user.username} className="profile-avatar" />
              ) : (
                <div className="profile-avatar-placeholder">
                  {user?.username?.charAt(0).toUpperCase() || 'U'}
                </div>
              )}
              <div className="profile-info">
                <p className="profile-name">{editProfileData.display_name || user?.display_name}</p>
                <p className="profile-username">@{user?.username}</p>
              </div>
            </div>

            <button className="settings-btn" onClick={() => setShowEditProfile(true)}>
              <Edit2 size={18} /> Edit Profile
            </button>
          </div>

          <div className="settings-section">
            <h2>Account</h2>
            <div className="settings-option-group">
              <label className="settings-label">Phone Number</label>
              <div className="phone-display">
                {userPhoneNumber ? (
                  <div className="phone-info">
                    <p className="phone-number">{userPhoneNumber}</p>
                    <button className="phone-edit-btn" onClick={() => setShowPhonePopup(true)}>
                      Edit
                    </button>
                  </div>
                ) : (
                  <button className="add-phone-btn" onClick={() => setShowPhonePopup(true)}>
                    <Phone size={16} /> Add Phone Number
                  </button>
                )}
              </div>
            </div>
          </div>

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

          <div className="settings-section danger-zone">
            <h2>Danger</h2>
            <button className="settings-btn delete-all-btn" onClick={() => setShowDeleteAllConfirm(true)}>
              Delete all chats
            </button>
            <button className="settings-btn logout-btn" onClick={handleLogout}>
              <LogOut size={18} /> Sign out
            </button>
          </div>
        </div>

        {/* Edit Profile Modal */}
        {showEditProfile && (
          <div className="modal-overlay" onClick={() => setShowEditProfile(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Edit Profile</h2>
                <button className="modal-close" onClick={() => setShowEditProfile(false)}>
                  <X size={24} />
                </button>
              </div>

              <div className="modal-content">
                <div className="avatar-section">
                  <div className="avatar-preview">
                    {editProfileData.avatar_url ? (
                      <img src={editProfileData.avatar_url} alt="Avatar" />
                    ) : (
                      <div className="avatar-placeholder">
                        {user?.username?.charAt(0).toUpperCase() || 'U'}
                      </div>
                    )}
                  </div>
                  <button 
                    className="upload-avatar-btn"
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    Change Photo
                  </button>
                </div>

                <div className="form-group">
                  <label>Display Name</label>
                  <input
                    type="text"
                    value={editProfileData.display_name}
                    onChange={(e) => setEditProfileData(prev => ({
                      ...prev,
                      display_name: e.target.value
                    }))}
                    placeholder="Your display name"
                  />
                </div>

                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    value={user?.username || ''}
                    disabled
                    placeholder="Username cannot be changed"
                  />
                </div>

                <div className="form-actions">
                  <button 
                    className="btn-cancel"
                    onClick={() => setShowEditProfile(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn-save"
                    onClick={handleEditProfile}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete All Chats Confirmation */}
        {showDeleteAllConfirm && (
          <div className="delete-modal-overlay">
            <div className="delete-modal">
              <h3>Delete all chats?</h3>
              <p>This action cannot be undone. All conversations will be permanently deleted.</p>
              <div className="delete-modal-actions">
                <button className="btn-cancel" onClick={() => setShowDeleteAllConfirm(false)}>
                  Cancel
                </button>
                <button className="btn-delete" onClick={handleDeleteAllChats}>
                  Delete All
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Phone Number Popup */}
        {showPhonePopup && user?.id && (
          <AddPhonePopup
            userId={user.id}
            onClose={() => setShowPhonePopup(false)}
            onPhoneAdded={() => {
              // Refresh phone number display
              setUserPhoneNumber(null);
              const checkPhonePrompt = async () => {
                try {
                  const { data: userData } = await supabase
                    .from('users')
                    .select('phone_number')
                    .eq('id', user.id)
                    .single();
                  if (userData?.phone_number) {
                    setUserPhoneNumber(userData.phone_number);
                  }
                } catch (err) {
                  console.error('Error refreshing phone number:', err);
                }
              };
              checkPhonePrompt();
            }}
          />
        )}

        {/* Hidden avatar input */}
        <input
          ref={avatarInputRef}
          type="file"
          onChange={handleAvatarSelected}
          style={{ display: 'none' }}
          accept="image/*"
        />

        <div className="bottom-tabs floating-nav">
          <button className="tab-btn" onClick={() => setCurrentView('chats-list')} title="Chats">
            <MessageSquare size={24} />
            <span>Chats</span>
            {totalUnreadCount > 0 && <span className="tab-badge">{totalUnreadCount}</span>}
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('updates')} title="Updates">
            <TrendingUp size={24} />
            <span>Updates</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('tools')} title="Tools">
            <Zap size={24} />
            <span>Tools</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('calls')} title="Calls">
            <Phone size={24} />
            <span>Calls</span>
          </button>
          <button className="tab-btn active" onClick={() => setCurrentView('settings')} title="Settings">
            <Cog size={24} />
            <span>Settings</span>
          </button>
        </div>
      </div>
    );
  }

  // ============ UPDATES VIEW ============
  if (currentView === 'updates') {
    return (
      <div className="updates-container safe-area">
        <div className="updates-header">
          <h1>Updates</h1>
          <button className="new-status-btn" title="Create status" onClick={() => {}}>
            <Plus size={24} />
          </button>
        </div>

        <div className="updates-content">
          <div className="my-status-section">
            <h2>My Status</h2>
            <div className="status-preview">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt={user?.display_name} />
              ) : (
                <div className="status-avatar-placeholder">
                  {user?.username?.charAt(0).toUpperCase() || 'U'}
                </div>
              )}
              <div className="status-info">
                <p className="status-name">{user?.display_name || user?.username}</p>
                <p className="status-time">Tap to add a status</p>
              </div>
            </div>
          </div>

          <div className="recent-updates-section">
            <h2>Recent Updates</h2>
            <div className="empty-state-inline">
              <Bell size={32} />
              <p>No updates from your contacts yet</p>
            </div>
          </div>
        </div>

        <div className="bottom-tabs floating-nav">
          <button className="tab-btn" onClick={() => setCurrentView('chats-list')} title="Chats">
            <MessageSquare size={24} />
            <span>Chats</span>
            {totalUnreadCount > 0 && <span className="tab-badge">{totalUnreadCount}</span>}
          </button>
          <button className="tab-btn active" onClick={() => setCurrentView('updates')} title="Updates">
            <TrendingUp size={24} />
            <span>Updates</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('tools')} title="Tools">
            <Zap size={24} />
            <span>Tools</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('calls')} title="Calls">
            <Phone size={24} />
            <span>Calls</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('settings')} title="Settings">
            <Cog size={24} />
            <span>Settings</span>
          </button>
        </div>
      </div>
    );
  }

  // ============ TOOLS VIEW ============
  if (currentView === 'tools') {
    return (
      <div className="tools-container safe-area">
        <div className="tools-header">
          <h1>Tools</h1>
        </div>

        <div className="tools-content">
          <div className="tools-section">
            <h2>Find & Connect</h2>
            <button className="tool-btn" onClick={() => setCurrentView('add-by-phone')}>
              <Phone size={20} />
              <span>Add by Phone Number</span>
            </button>
            <button className="tool-btn" onClick={() => setCurrentView('chats-list')}>
              <MessageSquare size={20} />
              <span>Find Users</span>
            </button>
          </div>

          <div className="tools-section">
            <h2>Group & Channel Management</h2>
            <button className="tool-btn" onClick={() => setCurrentView('create-group')}>
              <Plus size={20} />
              <span>New Group</span>
            </button>
            <button className="tool-btn" onClick={() => setCurrentView('create-channel')}>
              <Plus size={20} />
              <span>New Channel</span>
            </button>
            <button className="tool-btn" onClick={() => setCurrentView('create-community')}>
              <Plus size={20} />
              <span>New Community</span>
            </button>
          </div>

          <div className="tools-section">
            <h2>Quick Actions</h2>
            <button className="tool-btn" onClick={() => setCurrentView('updates')}>
              <TrendingUp size={20} />
              <span>View Status</span>
            </button>
          </div>
        </div>

        <div className="bottom-tabs floating-nav">
          <button className="tab-btn" onClick={() => setCurrentView('chats-list')} title="Chats">
            <MessageSquare size={24} />
            <span>Chats</span>
            {totalUnreadCount > 0 && <span className="tab-badge">{totalUnreadCount}</span>}
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('updates')} title="Updates">
            <TrendingUp size={24} />
            <span>Updates</span>
          </button>
          <button className="tab-btn active" title="Tools">
            <Zap size={24} />
            <span>Tools</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('calls')} title="Calls">
            <Phone size={24} />
            <span>Calls</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('settings')} title="Settings">
            <Cog size={24} />
            <span>Settings</span>
          </button>
        </div>
      </div>
    );
  }

  // ============ CREATE GROUP VIEW ============
  if (currentView === 'create-group') {
    return (
      <CreateGroup
        onBack={() => setCurrentView('tools')}
        onGroupCreated={() => {
          // Refresh conversations and go back to chat view
          loadConversations();
          setCurrentView('chats-list');
        }}
      />
    );
  }

  // ============ CREATE CHANNEL VIEW ============
  if (currentView === 'create-channel') {
    return (
      <CreateChannel
        onBack={() => setCurrentView('tools')}
        onChannelCreated={() => {
          // Refresh conversations and go back to chat view
          loadConversations();
          setCurrentView('chats-list');
        }}
      />
    );
  }

  // ============ CREATE COMMUNITY VIEW ============
  if (currentView === 'create-community') {
    return (
      <CreateCommunity
        onBack={() => setCurrentView('tools')}
        onCommunityCreated={() => {
          // Refresh conversations and go back to chat view
          loadConversations();
          setCurrentView('chats-list');
        }}
      />
    );
  }

  // ============ ADD BY PHONE VIEW ============
  if (currentView === 'add-by-phone') {
    return (
      <AddByPhone
        onBack={() => setCurrentView('tools')}
        onUserFound={async (userId: string) => {
          try {
            // Get or create direct conversation
            const { data: conversation } = await supabase
              .from('conversations')
              .select('id')
              .eq('type', 'direct')
              .or(`created_by.eq.${user?.id},created_by.eq.${userId}`)
              .maybeSingle();

            let conversationId: string;

            if (conversation?.id) {
              conversationId = conversation.id;
            } else {
              // Create new conversation
              const { data: newConv, error: createError } = await supabase
                .from('conversations')
                .insert({
                  type: 'direct',
                  created_by: user?.id,
                })
                .select('id')
                .single();

              if (createError) throw createError;
              conversationId = newConv?.id;

              // Add both users to conversation
              const { error: memberError } = await supabase
                .from('conversation_members')
                .insert([
                  { conversation_id: conversationId, user_id: user?.id },
                  { conversation_id: conversationId, user_id: userId },
                ]);

              if (memberError) throw memberError;
            }

            // Load the conversation and open it
            const { data: conv } = await supabase
              .from('conversations')
              .select('*')
              .eq('id', conversationId)
              .single();

            if (conv) {
              setSelectedConversation(conv);
              setCurrentView('chat-detail');
              loadConversations();
            }
          } catch (err) {
            console.error('Error opening chat:', err);
            setError('Failed to open chat');
          }
        }}
      />
    );
  }

  // ============ CALLS VIEW ============
  if (currentView === 'calls') {
    return (
      <div className="calls-container safe-area">
        <div className="calls-header">
          <h1>Calls</h1>
        </div>

        <div className="calls-content">
          <div className="empty-state">
            <Phone size={40} />
            <p>No calls yet</p>
            <p style={{ fontSize: '14px', color: '#999' }}>Video and audio calls coming soon</p>
          </div>
        </div>

        <div className="bottom-tabs floating-nav">
          <button className="tab-btn" onClick={() => setCurrentView('chats-list')} title="Chats">
            <MessageSquare size={24} />
            <span>Chats</span>
            {totalUnreadCount > 0 && <span className="tab-badge">{totalUnreadCount}</span>}
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('updates')} title="Updates">
            <TrendingUp size={24} />
            <span>Updates</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('tools')} title="Tools">
            <Zap size={24} />
            <span>Tools</span>
          </button>
          <button className="tab-btn active" title="Calls">
            <Phone size={24} />
            <span>Calls</span>
          </button>
          <button className="tab-btn" onClick={() => setCurrentView('settings')} title="Settings">
            <Cog size={24} />
            <span>Settings</span>
          </button>
        </div>
      </div>
    );
  }

  // Fallback: should not reach here, but show loading just in case
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      width: '100%',
      backgroundColor: '#ffffff',
      color: '#000000',
      fontFamily: 'system-ui, sans-serif',
      fontSize: '16px',
    }}>
      <div>Loading...</div>
    </div>
  );
}
