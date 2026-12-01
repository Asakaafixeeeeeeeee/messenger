import { useState, useEffect, useRef } from 'react';
import { Plus, ArrowLeft, Paperclip, Smile, Send, Mic, MoreVertical, Search, X, Check, Clock, Play, MessageSquare, TrendingUp, Zap, Cog, Phone, Wrench, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { supabase } from '../config/supabase';
import AddPhonePopup from './AddPhonePopup';
import './MainApp.css';

type ViewState = 'chats-list' | 'chat-detail' | 'updates' | 'calls' | 'tools' | 'settings' | 'new-chat' | 'group-info';
type ModalState = null | 'new-chat' | 'new-group' | 'new-channel' | 'new-community' | 'edit-profile' | 'recording' | 'status-create';

const DEMO_CONVERSATIONS = [
  {
    id: 'conv-1',
    type: 'direct' as const,
    name: 'Alice',
    avatar_url: null,
    last_message: 'Hey! How are you?',
    last_message_time: '2m ago',
    unread_count: 2,
    is_muted: false,
    is_archived: false,
    is_pinned: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    other_user_id: '1',
  },
  {
    id: 'conv-2',
    type: 'direct' as const,
    name: 'Bob',
    avatar_url: null,
    last_message: 'See you later!',
    last_message_time: '1h ago',
    unread_count: 0,
    is_muted: false,
    is_archived: false,
    is_pinned: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    other_user_id: '2',
  },
];

export default function MainApp() {
  const { user, logout } = useAuthStore();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [currentView, setCurrentView] = useState<ViewState>('chats-list');
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [modal, setModal] = useState<ModalState>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [statusCaption, setStatusCaption] = useState('');
  const [statusMediaFile, setStatusMediaFile] = useState<File | null>(null);
  const [statusMediaPreview, setStatusMediaPreview] = useState<string | null>(null);
  const [statusMediaType, setStatusMediaType] = useState<'photo' | 'video' | null>(null);
  const [myStatuses, setMyStatuses] = useState<any[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploadingStatus, setIsUploadingStatus] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showPhonePopup, setShowPhonePopup] = useState(false);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioDataRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const statusFileInputRef = useRef<HTMLInputElement | null>(null);

  // Handle window resize for mobile detection
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Check if user needs to add phone number
  useEffect(() => {
    const checkPhoneStatus = async () => {
      if (!user?.id) return;

      try {
        const { data } = await supabase
          .from('users')
          .select('phone_number, phone_prompt_dismissed')
          .eq('id', user.id)
          .single();

        if (data && !data.phone_number && !data.phone_prompt_dismissed) {
          setShowPhonePopup(true);
        }
      } catch (err) {
        console.error('Error checking phone status:', err);
      }
    };

    checkPhoneStatus();
  }, [user?.id]);

  const handleSelectConversation = (conversation: any) => {
    setSelectedConversation(conversation);
    // Load demo messages
    setMessages([
      {
        id: '1',
        content: 'Hey there!',
        sender_id: conversation.other_user_id,
        created_at: new Date(Date.now() - 3600000).toISOString(),
        status: 'read',
      },
      {
        id: '2',
        content: 'How are you doing?',
        sender_id: user?.id,
        created_at: new Date(Date.now() - 1800000).toISOString(),
        status: 'sent',
      },
    ]);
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

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversation) return;

    const newMessage = {
      id: `msg-${Date.now()}`,
      content: messageInput,
      sender_id: user?.id,
      created_at: new Date().toISOString(),
      status: 'sent',
    };

    setMessages([...messages, newMessage]);
    setMessageInput('');
  };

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
      alert('Microphone permission denied.');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.onstop = () => {
        if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);

        const audioBlob = new Blob(audioDataRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);

        const voiceMessage = {
          id: `voice-${Date.now()}`,
          content: 'Voice Note',
          audioUrl,
          duration: recordingTime,
          sender_id: user?.id,
          created_at: new Date().toISOString(),
          status: 'sent',
          type: 'voice',
        };

        setMessages([...messages, voiceMessage]);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
        }

        setIsRecording(false);
        setRecordingTime(0);
        setModal(null);
      };

      mediaRecorderRef.current.stop();
    }
  };

  const handleStatusMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const isPhoto = file.type.startsWith('image/');

    if (!isVideo && !isPhoto) {
      setUploadError('Please select a valid photo or video file');
      return;
    }

    if (isVideo) {
      const video = document.createElement('video');
      video.onloadedmetadata = () => {
        const duration = video.duration;
        const durationMinutes = duration / 60;
        
        if (durationMinutes > 30) {
          setUploadError('Video must be 30 minutes or less');
          return;
        }
        
        setStatusMediaFile(file);
        setStatusMediaType('video');
        setStatusMediaPreview(URL.createObjectURL(file));
        setUploadError(null);
      };
      video.src = URL.createObjectURL(file);
    } else {
      setStatusMediaFile(file);
      setStatusMediaType('photo');
      setStatusMediaPreview(URL.createObjectURL(file));
      setUploadError(null);
    }
  };

  const handleAddStatus = async () => {
    if (!statusCaption.trim() && !statusMediaFile) {
      setUploadError('Please add a caption or select a media file');
      return;
    }

    if (!user?.id) {
      setUploadError('User not authenticated');
      return;
    }

    setIsUploadingStatus(true);
    setUploadProgress(0);
    setUploadError(null);

    try {
      let mediaUrl: string | null = null;
      let videoDuration: number | null = null;

      if (statusMediaFile) {
        const fileExt = statusMediaFile.name.split('.').pop();
        const fileName = `status-${user.id}-${Date.now()}.${fileExt}`;
        const bucket = statusMediaType === 'video' ? 'chat-media' : 'chat-media';

        const { error } = await supabase.storage
          .from(bucket)
          .upload(`statuses/${fileName}`, statusMediaFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (error) {
          throw new Error(`Upload failed: ${error.message}`);
        }

        const { data: publicData } = supabase.storage
          .from(bucket)
          .getPublicUrl(`statuses/${fileName}`);

        mediaUrl = publicData.publicUrl;

        if (statusMediaType === 'video') {
          const video = document.createElement('video');
          video.onloadedmetadata = () => {
            videoDuration = Math.round(video.duration);
          };
          video.src = URL.createObjectURL(statusMediaFile);
        }

        setUploadProgress(100);
      }

      const newStatus = {
        id: `status-${Date.now()}`,
        user_id: user.id,
        content: statusCaption,
        media_url: mediaUrl,
        media_type: statusMediaType,
        video_duration: videoDuration,
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        views: [],
      };

      setMyStatuses([...myStatuses, newStatus]);
      setStatusCaption('');
      setStatusMediaFile(null);
      setStatusMediaPreview(null);
      setStatusMediaType(null);
      setUploadProgress(0);
      setModal(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload status';
      setUploadError(message);
      console.error('Status upload error:', err);
    } finally {
      setIsUploadingStatus(false);
    }
  };

  const handleRetryStatusUpload = () => {
    setUploadError(null);
    handleAddStatus();
  };

  const handleLogout = async () => {
    await logout();
  };

  // ============ MOBILE: Chats List View ============
  if (isMobile && currentView === 'chats-list') {
    return (
      <div className="mobile-chats-container safe-area">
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
          {!DEMO_CONVERSATIONS.length ? (
            <div className="empty-state">
              <p>No chats yet</p>
              <button onClick={() => setModal('new-chat')}>Start a chat</button>
            </div>
          ) : (
            DEMO_CONVERSATIONS.map((conv) => (
              <div
                key={conv.id}
                className="conversation-row"
                onClick={() => handleSelectConversation(conv)}
              >
                <div className="avatar">
                  {conv.avatar_url ? (
                    <img src={conv.avatar_url} alt={conv.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {conv.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="conv-content">
                  <div className="conv-header">
                    <h3>{conv.name}</h3>
                    <span className="time">{conv.last_message_time}</span>
                  </div>
                  <div className="conv-preview">
                    <p>{conv.last_message}</p>
                    {conv.unread_count > 0 && (
                      <span className="unread-badge">{conv.unread_count}</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bottom-nav floating-nav">
          <button className="nav-btn active" onClick={() => setCurrentView('chats-list')} title="Chats">
            <MessageSquare size={24} />
            <span>Chats</span>
            <span className="unread-indicator">2</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('updates')} title="Updates">
            <TrendingUp size={24} />
            <span>Updates</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('tools')} title="Tools">
            <Wrench size={24} />
            <span>Tools</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('calls')} title="Calls">
            <Phone size={24} />
            <span>Calls</span>
            <span className="unread-indicator">1</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('settings')} title="Settings">
            <Cog size={24} />
            <span>Settings</span>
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
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="modal-content">
                <div className="user-item">
                  <div className="avatar-placeholder">A</div>
                  <div className="user-info">
                    <h3>Alice</h3>
                    <p>@alice</p>
                  </div>
                </div>
                <div className="user-item">
                  <div className="avatar-placeholder">B</div>
                  <div className="user-info">
                    <h3>Bob</h3>
                    <p>@bob</p>
                  </div>
                </div>
              </div>
              <button className="modal-action" onClick={() => { setModal('new-group'); setSearchQuery(''); }}>
                New Group
              </button>
            </div>
          </div>
        )}

        {/* New Group Modal */}
        {modal === 'new-group' && (
          <div className="modal-overlay" onClick={() => setModal(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>New Group</h2>
                <button onClick={() => setModal(null)}>
                  <X size={24} />
                </button>
              </div>
              <div className="modal-content">
                <input
                  type="text"
                  placeholder="Group name"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="form-input"
                />
                <div className="members-list">
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes('1')}
                      onChange={(e) =>
                        setSelectedMembers(
                          e.target.checked
                            ? [...selectedMembers, '1']
                            : selectedMembers.filter((id) => id !== '1')
                        )
                      }
                    />
                    <span>Alice</span>
                  </label>
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes('2')}
                      onChange={(e) =>
                        setSelectedMembers(
                          e.target.checked
                            ? [...selectedMembers, '2']
                            : selectedMembers.filter((id) => id !== '2')
                        )
                      }
                    />
                    <span>Bob</span>
                  </label>
                </div>
              </div>
              <button className="modal-action" disabled={!groupName || selectedMembers.length === 0}>
                Create Group
              </button>
            </div>
          </div>
        )}

        {/* New Channel Modal */}
        {modal === 'new-channel' && (
          <div className="modal-overlay" onClick={() => setModal(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>New Channel</h2>
                <button onClick={() => setModal(null)}>
                  <X size={24} />
                </button>
              </div>
              <div className="modal-content">
                <input
                  type="text"
                  placeholder="Channel name"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="form-input"
                />
                <p style={{ color: '#666', fontSize: '14px', marginTop: '10px' }}>
                  Channels are broadcast channels where you can post updates and announcements.
                </p>
              </div>
              <button className="modal-action" disabled={!groupName}>
                Create Channel
              </button>
            </div>
          </div>
        )}

        {/* New Community Modal */}
        {modal === 'new-community' && (
          <div className="modal-overlay" onClick={() => setModal(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>New Community</h2>
                <button onClick={() => setModal(null)}>
                  <X size={24} />
                </button>
              </div>
              <div className="modal-content">
                <input
                  type="text"
                  placeholder="Community name"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="form-input"
                />
                <p style={{ color: '#666', fontSize: '14px', marginTop: '10px' }}>
                  Communities allow you to organize groups and channels together.
                </p>
              </div>
              <button className="modal-action" disabled={!groupName}>
                Create Community
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============ MOBILE: Chat Detail View ============
  if (isMobile && currentView === 'chat-detail' && selectedConversation) {
    return (
      <div className="mobile-chat-detail-container safe-area">
        <div className="chat-header">
          <button className="back-btn" onClick={handleBackFromChat}>
            <ArrowLeft size={24} />
          </button>
          <div className="chat-info">
            <div className="chat-avatar">
              {selectedConversation.avatar_url ? (
                <img src={selectedConversation.avatar_url} alt={selectedConversation.name} />
              ) : (
                <div className="avatar-placeholder">
                  {selectedConversation.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <h2>{selectedConversation.name}</h2>
              <p className="status">Online</p>
            </div>
          </div>
          <button className="menu-btn">
            <MoreVertical size={24} />
          </button>
        </div>

        <div className="messages-container">
          {!messages.length ? (
            <div className="empty-state">
              <p>No messages yet</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`message ${msg.sender_id === user?.id ? 'sent' : 'received'}`}
              >
                {msg.type === 'voice' ? (
                  <div className="voice-message">
                    <button className="play-btn">
                      <Play size={16} />
                    </button>
                    <span>{msg.duration}s</span>
                  </div>
                ) : (
                  <div className="message-bubble">{msg.content}</div>
                )}
                <span className="message-time">
                  {new Date(msg.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="message-input-container">
          {isRecording ? (
            <div className="recording-indicator">
              <Clock size={20} />
              <span>{recordingTime}s</span>
              <button className="stop-recording-btn" onClick={handleStopRecording}>
                <Check size={20} />
              </button>
              <button className="cancel-recording-btn" onClick={() => {
                setIsRecording(false);
                if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
                if (mediaRecorderRef.current) mediaRecorderRef.current.stop();
              }}>
                <X size={20} />
              </button>
            </div>
          ) : (
            <div className="input-wrapper">
              <button className="input-btn">
                <Paperclip size={20} />
              </button>
              <input
                type="text"
                placeholder="Message..."
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button className="input-btn">
                <Smile size={20} />
              </button>
              {messageInput.trim() ? (
                <button className="send-btn" onClick={handleSendMessage}>
                  <Send size={20} />
                </button>
              ) : (
                <button className="send-btn" onClick={handleStartRecording}>
                  <Mic size={20} />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="bottom-nav floating-nav">
          <button className="nav-btn active" onClick={() => setCurrentView('chats-list')} title="Chats">
            <MessageSquare size={24} />
            <span>Chats</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('updates')} title="Updates">
            <TrendingUp size={24} />
            <span>Updates</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('tools')} title="Tools">
            <Wrench size={24} />
            <span>Tools</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('calls')} title="Calls">
            <Phone size={24} />
            <span>Calls</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('settings')} title="Settings">
            <Cog size={24} />
            <span>Settings</span>
          </button>
        </div>
      </div>
    );
  }

  // ============ MOBILE: Updates (Status) View ============
  if (isMobile && currentView === 'updates') {
    return (
      <div className="mobile-updates-container safe-area">
        <div className="mobile-header">
          <h1>Updates</h1>
        </div>

        <div className="my-status">
          <div className="my-status-avatar">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="Your status" />
            ) : (
              <div className="avatar-placeholder">
                {user?.display_name?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
          </div>
          <div className="my-status-content">
            <h3>My Status</h3>
            <p>{myStatuses.length > 0 ? 'Tap to view' : 'Tap to add'}</p>
          </div>
          <button className="add-status-btn" onClick={() => setModal('status-create')}>
            +
          </button>
        </div>

        <div className="statuses-list">
          {myStatuses.map((status) => (
            <div key={status.id} className="status-item">
              <div className="status-avatar">
                {user?.avatar_url ? (
                  <img src={user.avatar_url} alt={user.display_name || 'You'} />
                ) : (
                  <div className="avatar-placeholder">
                    {user?.display_name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}
              </div>
              <div className="status-info">
                <h3>Your Status</h3>
                <p>{new Date(status.created_at).toLocaleTimeString()}</p>
                {status.media_url && (
                  <div className="status-media-preview">
                    {status.media_type === 'photo' && (
                      <img src={status.media_url} alt="Status" className="status-thumbnail" />
                    )}
                    {status.media_type === 'video' && (
                      <div className="video-thumbnail">
                        <video src={status.media_url} />
                        <Play size={32} className="play-overlay" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div className="status-item">
            <div className="status-avatar">
              <div className="avatar-placeholder">A</div>
              <div className="new-indicator"></div>
            </div>
            <div className="status-info">
              <h3>Alice</h3>
              <p>2m ago</p>
            </div>
          </div>
        </div>

        <div className="bottom-nav floating-nav">
          <button className="nav-btn" onClick={() => setCurrentView('chats-list')} title="Chats">
            <MessageSquare size={24} />
            <span>Chats</span>
          </button>
          <button className="nav-btn active" onClick={() => setCurrentView('updates')} title="Updates">
            <TrendingUp size={24} />
            <span>Updates</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('tools')} title="Tools">
            <Wrench size={24} />
            <span>Tools</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('calls')} title="Calls">
            <Phone size={24} />
            <span>Calls</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('settings')} title="Settings">
            <Cog size={24} />
            <span>Settings</span>
          </button>
        </div>

        {/* Status Create Modal */}
        {modal === 'status-create' && (
          <div className="modal-overlay" onClick={() => setModal(null)}>
            <div className="modal status-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Add Status</h2>
                <button onClick={() => setModal(null)}>
                  <X size={24} />
                </button>
              </div>
              <div className="modal-content">
                <textarea
                  placeholder="What's happening?"
                  value={statusCaption}
                  onChange={(e) => setStatusCaption(e.target.value)}
                  className="status-textarea"
                  disabled={isUploadingStatus}
                />

                {statusMediaPreview && statusMediaType === 'photo' && (
                  <div className="status-preview photo-preview">
                    <img src={statusMediaPreview} alt="Status preview" />
                    <button
                      className="remove-media-btn"
                      onClick={() => {
                        setStatusMediaFile(null);
                        setStatusMediaPreview(null);
                        setStatusMediaType(null);
                      }}
                    >
                      <X size={20} />
                    </button>
                  </div>
                )}

                {statusMediaPreview && statusMediaType === 'video' && (
                  <div className="status-preview video-preview">
                    <video src={statusMediaPreview} controls />
                    <button
                      className="remove-media-btn"
                      onClick={() => {
                        setStatusMediaFile(null);
                        setStatusMediaPreview(null);
                        setStatusMediaType(null);
                      }}
                    >
                      <X size={20} />
                    </button>
                  </div>
                )}

                <div className="file-input-wrapper">
                  <input
                    type="file"
                    ref={statusFileInputRef}
                    onChange={handleStatusMediaSelect}
                    accept="image/*,video/*"
                    className="hidden-file-input"
                    disabled={isUploadingStatus}
                  />
                  <button
                    className="file-select-btn"
                    onClick={() => statusFileInputRef.current?.click()}
                    disabled={isUploadingStatus}
                  >
                    <Paperclip size={18} />
                    <span>{statusMediaFile ? 'Change media' : 'Add photo/video'}</span>
                  </button>
                </div>

                {isUploadingStatus && (
                  <div className="upload-progress">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <span className="progress-text">Uploading... {uploadProgress}%</span>
                  </div>
                )}

                {uploadError && (
                  <div className="error-message">
                    <AlertCircle size={18} />
                    <span>{uploadError}</span>
                    <button
                      className="retry-btn"
                      onClick={handleRetryStatusUpload}
                    >
                      Retry
                    </button>
                  </div>
                )}

                <select className="form-input" disabled={isUploadingStatus}>
                  <option>Visible to everyone</option>
                  <option>Visible to contacts only</option>
                </select>
              </div>
              <button
                className="modal-action"
                disabled={(!statusCaption.trim() && !statusMediaFile) || isUploadingStatus}
                onClick={handleAddStatus}
              >
                {isUploadingStatus ? 'Uploading...' : 'Post Status'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============ MOBILE: Tools (Groups/Channels) View ============
  if (isMobile && currentView === 'tools') {
    return (
      <div className="mobile-tools-container safe-area">
        <div className="mobile-header">
          <h1>Tools</h1>
        </div>
        <div className="tools-content">
          <div className="tool-item" onClick={() => setModal('new-group')}>
            <div className="tool-icon">
              <Plus size={32} />
            </div>
            <h3>New Group</h3>
            <p>Create a group chat</p>
          </div>
          <div className="tool-item" onClick={() => setModal('new-channel')}>
            <div className="tool-icon">
              <Zap size={32} />
            </div>
            <h3>New Channel</h3>
            <p>Create a broadcast channel</p>
          </div>
          <div className="tool-item" onClick={() => setModal('new-community')}>
            <div className="tool-icon">
              <MessageSquare size={32} />
            </div>
            <h3>New Community</h3>
            <p>Create a community</p>
          </div>
        </div>
        <div className="bottom-nav floating-nav">
          <button className="nav-btn" onClick={() => setCurrentView('chats-list')} title="Chats">
            <MessageSquare size={24} />
            <span>Chats</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('updates')} title="Updates">
            <TrendingUp size={24} />
            <span>Updates</span>
          </button>
          <button className="nav-btn active" onClick={() => setCurrentView('tools')} title="Tools">
            <Wrench size={24} />
            <span>Tools</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('calls')} title="Calls">
            <Phone size={24} />
            <span>Calls</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('settings')} title="Settings">
            <Cog size={24} />
            <span>Settings</span>
          </button>
        </div>
      </div>
    );
  }

  // ============ MOBILE: Calls View ============
  if (isMobile && currentView === 'calls') {
    return (
      <div className="mobile-calls-container safe-area">
        <div className="mobile-header">
          <h1>Calls</h1>
          <button className="new-chat-btn" title="Start a call">
            <Plus size={24} />
          </button>
        </div>
        <div className="calls-empty-state">
          <Phone size={64} />
          <h2>No recent calls</h2>
          <p>Start a call to begin</p>
        </div>
        <div className="bottom-nav floating-nav">
          <button className="nav-btn" onClick={() => setCurrentView('chats-list')} title="Chats">
            <MessageSquare size={24} />
            <span>Chats</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('updates')} title="Updates">
            <TrendingUp size={24} />
            <span>Updates</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('tools')} title="Tools">
            <Wrench size={24} />
            <span>Tools</span>
          </button>
          <button className="nav-btn active" onClick={() => setCurrentView('calls')} title="Calls">
            <Phone size={24} />
            <span>Calls</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('settings')} title="Settings">
            <Cog size={24} />
            <span>Settings</span>
          </button>
        </div>
      </div>
    );
  }

  // ============ MOBILE: Settings View ============
  if (isMobile && currentView === 'settings') {
    return (
      <div className="mobile-settings-container safe-area">
        <div className="mobile-header">
          <h1>Settings</h1>
        </div>

        <div className="settings-profile">
          <div className="profile-avatar">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt={user?.display_name} />
            ) : (
              <div className="avatar-placeholder">
                {user?.display_name?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
          </div>
          <div className="profile-info">
            <h2>{user?.display_name || 'User'}</h2>
            <p>@{user?.username || 'username'}</p>
          </div>
        </div>

        <div className="settings-sections">
          <div className="settings-section">
            <h3>Chats</h3>
            <button className="settings-item">
              <div className="settings-item-left">
                <MessageSquare size={18} className="settings-icon" />
                <span>Starred Messages</span>
              </div>
              <span className="arrow">›</span>
            </button>
            <button className="settings-item">
              <div className="settings-item-left">
                <Clock size={18} className="settings-icon" />
                <span>Chat History</span>
              </div>
              <span className="arrow">›</span>
            </button>
          </div>

          <div className="settings-section">
            <h3>Account</h3>
            <button className="settings-item" onClick={() => setModal('edit-profile')}>
              <div className="settings-item-left">
                <span className="settings-emoji">👤</span>
                <span>Edit Profile</span>
              </div>
              <span className="arrow">›</span>
            </button>
            <button className="settings-item">
              <div className="settings-item-left">
                <span className="settings-emoji">🔐</span>
                <span>Change Password</span>
              </div>
              <span className="arrow">›</span>
            </button>
            <button className="settings-item">
              <div className="settings-item-left">
                <span className="settings-emoji">👥</span>
                <span>Copy Username</span>
              </div>
              <span className="arrow">›</span>
            </button>
          </div>

          <div className="settings-section">
            <h3>Privacy & Safety</h3>
            <button className="settings-item">
              <div className="settings-item-left">
                <span className="settings-emoji">🚫</span>
                <span>Blocked Accounts</span>
              </div>
              <span className="arrow">›</span>
            </button>
            <button className="settings-item">
              <div className="settings-item-left">
                <span className="settings-emoji">🔒</span>
                <span>Privacy Settings</span>
              </div>
              <span className="arrow">›</span>
            </button>
          </div>

          <div className="settings-section">
            <h3>Appearance</h3>
            <button className="settings-item">
              <div className="settings-item-left">
                <span className="settings-emoji">🌙</span>
                <span>Dark Mode</span>
              </div>
              <input type="checkbox" className="toggle-switch" />
            </button>
            <button className="settings-item">
              <div className="settings-item-left">
                <span className="settings-emoji">🎨</span>
                <span>Chat Backgrounds</span>
              </div>
              <span className="arrow">›</span>
            </button>
          </div>

          <div className="settings-section">
            <h3>Notifications</h3>
            <button className="settings-item">
              <div className="settings-item-left">
                <span className="settings-emoji">📢</span>
                <span>Show Notifications</span>
              </div>
              <input type="checkbox" className="toggle-switch" defaultChecked />
            </button>
            <button className="settings-item">
              <div className="settings-item-left">
                <span className="settings-emoji">🔊</span>
                <span>Sound</span>
              </div>
              <input type="checkbox" className="toggle-switch" defaultChecked />
            </button>
          </div>

          <div className="settings-section">
            <h3>Storage & Data</h3>
            <button className="settings-item">
              <div className="settings-item-left">
                <span className="settings-emoji">💾</span>
                <span>Storage Usage</span>
              </div>
              <span className="arrow">›</span>
            </button>
            <button className="settings-item">
              <div className="settings-item-left">
                <span className="settings-emoji">🗑️</span>
                <span>Clear Cache</span>
              </div>
              <span className="arrow">›</span>
            </button>
          </div>

          <div className="settings-section">
            <button className="settings-item logout" onClick={handleLogout}>
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="bottom-nav floating-nav">
          <button className="nav-btn" onClick={() => setCurrentView('chats-list')} title="Chats">
            <MessageSquare size={24} />
            <span>Chats</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('updates')} title="Updates">
            <TrendingUp size={24} />
            <span>Updates</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('tools')} title="Tools">
            <Wrench size={24} />
            <span>Tools</span>
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('calls')} title="Calls">
            <Phone size={24} />
            <span>Calls</span>
          </button>
          <button className="nav-btn active" onClick={() => setCurrentView('settings')} title="Settings">
            <Cog size={24} />
            <span>Settings</span>
          </button>
        </div>
      </div>
    );
  }

  // ============ DESKTOP: Two-panel layout ============
  return (
    <>
      {showPhonePopup && user?.id && (
        <AddPhonePopup
          userId={user.id}
          onClose={() => setShowPhonePopup(false)}
          onPhoneAdded={() => setShowPhonePopup(false)}
        />
      )}
      <div className="desktop-container">
      <div className="sidebar">
        <div className="sidebar-header">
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
          {DEMO_CONVERSATIONS.map((conv) => (
            <div
              key={conv.id}
              className={`conversation-row ${selectedConversation?.id === conv.id ? 'active' : ''}`}
              onClick={() => handleSelectConversation(conv)}
            >
              <div className="avatar">
                {conv.avatar_url ? (
                  <img src={conv.avatar_url} alt={conv.name} />
                ) : (
                  <div className="avatar-placeholder">
                    {conv.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="conv-content">
                <div className="conv-header">
                  <h3>{conv.name}</h3>
                  <span className="time">{conv.last_message_time}</span>
                </div>
                <div className="conv-preview">
                  <p>{conv.last_message}</p>
                </div>
              </div>
              {conv.unread_count > 0 && (
                <div className="unread-badge">{conv.unread_count}</div>
              )}
            </div>
          ))}
        </div>

        <div className="bottom-nav">
          <button className="nav-btn active" onClick={() => setCurrentView('chats-list')}>Chats</button>
          <button className="nav-btn" onClick={() => setCurrentView('updates')}>
            Updates
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('tools')}>
            Tools
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('calls')}>
            Calls
          </button>
          <button className="nav-btn" onClick={() => setCurrentView('settings')}>
            Settings
          </button>
        </div>
      </div>

      <div className="chat-panel">
        {selectedConversation ? (
          <>
            <div className="chat-header">
              <div className="chat-info">
                <div className="chat-avatar">
                  {selectedConversation.avatar_url ? (
                    <img src={selectedConversation.avatar_url} alt={selectedConversation.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {selectedConversation.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div>
                  <h2>{selectedConversation.name}</h2>
                  <p className="status">Online</p>
                </div>
              </div>
              <button className="menu-btn">
                <MoreVertical size={24} />
              </button>
            </div>

            <div className="messages-container">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`message ${msg.sender_id === user?.id ? 'sent' : 'received'}`}
                >
                  {msg.type === 'voice' ? (
                    <div className="voice-message">
                      <button className="play-btn">
                        <Play size={16} />
                      </button>
                      <span>{msg.duration}s</span>
                    </div>
                  ) : (
                    <div className="message-bubble">{msg.content}</div>
                  )}
                </div>
              ))}
            </div>

            <div className="message-input-container">
              <div className="input-wrapper">
                <button className="input-btn">
                  <Paperclip size={20} />
                </button>
                <input
                  type="text"
                  placeholder="Message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <button className="input-btn">
                  <Smile size={20} />
                </button>
                <button className="send-btn" onClick={handleSendMessage}>
                  {messageInput.trim() ? <Send size={20} /> : <Mic size={20} />}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="empty-state">
            <h2>Select a chat</h2>
            <p>Choose a conversation to start messaging</p>
          </div>
        )}
      </div>
    </div>
    </>
  );
}
