import { useState, useRef } from 'react';
import { ArrowLeft, Upload, Check, AlertCircle } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { useAuthStore } from '../../stores/authStore';
import '../ChatsPage.css';

interface CreateCommunityProps {
  onBack: () => void;
  onCommunityCreated: (communityId: string) => void;
}

export default function CreateCommunity({ onBack, onCommunityCreated }: CreateCommunityProps) {
  const { user } = useAuthStore();
  const [communityName, setCommunityName] = useState('');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [approvalRequired, setApprovalRequired] = useState(false);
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
      const filename = `community_${Date.now()}_${file.name}`;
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

  const handleCreateCommunity = async () => {
    if (!communityName.trim()) {
      setError('Please enter a community name');
      return;
    }

    if (!user?.id) {
      setError('User not authenticated');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Create a main community conversation (using type 'channel' with community metadata)
      const { data: mainConversation, error: conversationError } = await supabase
        .from('conversations')
        .insert({
          type: 'channel',
          name: communityName,
          photo_url: photoUrl,
          created_by_id: user.id,
          description: description,
          is_private: false,
          is_community: true,
          approval_required: approvalRequired,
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
          conversation_id: mainConversation.id,
          user_id: user.id,
          role: 'admin',
          joined_at: new Date().toISOString(),
        });

      if (memberError) throw memberError;

      // Create a system message
      await supabase
        .from('messages')
        .insert({
          conversation_id: mainConversation.id,
          sender_id: user.id,
          content: `${user.display_name} created this community. ${
            approvalRequired
              ? 'New member requests require approval.'
              : 'Members can join freely.'
          }`,
          type: 'system',
          created_at: new Date().toISOString(),
        });

      setSuccess(true);
      setTimeout(() => onCommunityCreated(mainConversation.id), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create community');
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
          <h1 className="auth-title">Community created!</h1>
          <p className="auth-description">Setting up your community...</p>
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
        <h1>Create Community</h1>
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
          <label>Community Name *</label>
          <input
            type="text"
            placeholder="Enter community name"
            value={communityName}
            onChange={(e) => setCommunityName(e.target.value)}
            disabled={loading}
            className="auth-input"
            maxLength={50}
          />
        </div>

        <div className="form-group">
          <label>Description (Optional)</label>
          <textarea
            placeholder="What is your community about?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={loading}
            className="auth-input"
            maxLength={300}
            rows={4}
          />
        </div>

        <div className="form-group">
          <label>Community Icon (Optional)</label>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="photo-upload-btn"
          >
            <Upload size={20} />
            <span>{photoUrl ? 'Change Icon' : 'Choose Icon'}</span>
          </button>
          {photoUrl && <img src={photoUrl} alt="Community icon" className="photo-preview" />}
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
              checked={approvalRequired}
              onChange={(e) => setApprovalRequired(e.target.checked)}
              disabled={loading}
            />
            <span>Require approval for new members</span>
          </label>
        </div>

        <button
          onClick={handleCreateCommunity}
          disabled={loading || !communityName.trim()}
          className="auth-button"
        >
          {loading ? 'Creating...' : 'Create Community'}
        </button>
      </div>
    </div>
  );
}
