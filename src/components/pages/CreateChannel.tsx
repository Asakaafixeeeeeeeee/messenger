import { useState, useRef } from 'react';
import { ArrowLeft, Upload, Check, AlertCircle } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { useAuthStore } from '../../stores/authStore';
import '../ChatsPage.css';

interface CreateChannelProps {
  onBack: () => void;
  onChannelCreated: (channelId: string) => void;
}

export default function CreateChannel({ onBack, onChannelCreated }: CreateChannelProps) {
  const { user } = useAuthStore();
  const [channelName, setChannelName] = useState('');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [isPrivate, setIsPrivate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      setError(null);

      // Upload to Supabase storage
      const filename = `channel_${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from('chat-media')
        .upload(filename, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('chat-media')
        .getPublicUrl(filename);

      setPhotoUrl(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload photo');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChannel = async () => {
    if (!channelName.trim()) {
      setError('Please enter a channel name');
      return;
    }

    if (!user?.id) {
      setError('User not authenticated');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Create conversation (channel)
      const { data: conversation, error: conversationError } = await supabase
        .from('conversations')
        .insert({
          type: 'channel',
          name: channelName,
          photo_url: photoUrl,
          created_by_id: user.id,
          description: description,
          is_private: isPrivate,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (conversationError) throw conversationError;

      // Add creator as admin member
      const { error: memberError } = await supabase
        .from('conversation_members')
        .insert({
          conversation_id: conversation.id,
          user_id: user.id,
          role: 'admin',
          joined_at: new Date().toISOString(),
        });

      if (memberError) throw memberError;

      // Create a system message
      await supabase
        .from('messages')
        .insert({
          conversation_id: conversation.id,
          sender_id: user.id,
          content: `${user.display_name} created this ${isPrivate ? 'private' : 'public'} channel.`,
          type: 'system',
          created_at: new Date().toISOString(),
        });

      setSuccess(true);
      setTimeout(() => onChannelCreated(conversation.id), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create channel');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="creation-container">
        <div className="creation-card">
          <div className="success-animation">
            <div className="success-icon">
              <Check size={48} />
            </div>
          </div>
          <h1 className="auth-title">Channel created!</h1>
          <p className="auth-description">Setting up your channel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="creation-container">
      <div className="creation-header">
        <button onClick={onBack} className="back-btn">
          <ArrowLeft size={24} />
        </button>
        <h1>Create Channel</h1>
        <div />
      </div>

      <div className="creation-card">
        {error && (
          <div className="verification-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div className="form-group">
          <label>Channel Name *</label>
          <input
            type="text"
            placeholder="Enter channel name"
            value={channelName}
            onChange={(e) => setChannelName(e.target.value)}
            disabled={loading}
            className="auth-input"
            maxLength={50}
          />
        </div>

        <div className="form-group">
          <label>Description (Optional)</label>
          <textarea
            placeholder="What is this channel about?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={loading}
            className="auth-input"
            maxLength={200}
            rows={3}
          />
        </div>

        <div className="form-group">
          <label>Channel Photo (Optional)</label>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="photo-upload-btn"
          >
            <Upload size={20} />
            <span>{photoUrl ? 'Change Photo' : 'Choose Photo'}</span>
          </button>
          {photoUrl && <img src={photoUrl} alt="Channel photo" className="photo-preview" />}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoSelect}
            style={{ display: 'none' }}
          />
        </div>

        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              disabled={loading}
            />
            <span>Make this channel private</span>
          </label>
        </div>

        <button
          onClick={handleCreateChannel}
          disabled={loading || !channelName.trim()}
          className="auth-button"
        >
          {loading ? 'Creating...' : 'Create Channel'}
        </button>
      </div>
    </div>
  );
}
