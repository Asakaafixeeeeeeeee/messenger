import { useState, useRef } from 'react';
import { ArrowLeft, Upload, Check, AlertCircle, Plus } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { useAuthStore } from '../../stores/authStore';
import '../ChatsPage.css';

interface CreateGroupProps {
  onBack: () => void;
  onGroupCreated: (groupId: string) => void;
}

export default function CreateGroup({ onBack, onGroupCreated }: CreateGroupProps) {
  const { user } = useAuthStore();
  const [groupName, setGroupName] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<'everyone' | 'admins'>('everyone');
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
      const filename = `group_${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from('chat-media')
        .upload(filename, file);

      if (uploadError) {
        // If bucket doesn't exist, allow continuing without photo
        if (uploadError.message.includes('Bucket not found') || uploadError.message.includes('404')) {
          console.warn('Storage bucket not configured. Group photo upload skipped.');
          setError('Storage not configured. You can still create the group without a photo.');
          setPhotoUrl(null);
        } else {
          throw uploadError;
        }
      } else {
        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('chat-media')
          .getPublicUrl(filename);

        setPhotoUrl(publicUrl);
      }
    } catch (err) {
      const errMessage = err instanceof Error ? err.message : 'Failed to upload photo';
      if (errMessage.includes('Bucket') || errMessage.includes('404')) {
        setError('Storage bucket not found. You can create the group without a photo.');
      } else {
        setError(errMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      setError('Please enter a group name');
      return;
    }

    if (!user?.id) {
      setError('User not authenticated');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Create conversation (group)
      const conversationData: any = {
        type: 'group',
        name: groupName,
        avatar_url: photoUrl,
        created_by: user.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      // Only add permissions if the column exists on the backend
      // This will be: conversationData.permissions = permissions;
      // For now, we store it locally and handle via app logic

      const { data: conversation, error: conversationError } = await supabase
        .from('conversations')
        .insert(conversationData)
        .select()
        .single();

      if (conversationError) {
        console.error('Conversation creation error:', conversationError);
        throw conversationError;
      }

      // Add creator as admin member
      const { error: memberError } = await supabase
        .from('conversation_members')
        .insert({
          conversation_id: conversation.id,
          user_id: user.id,
          role: 'admin',
          joined_at: new Date().toISOString(),
        });

      if (memberError) {
        console.error('Member add error:', memberError);
        throw memberError;
      }

      // Create a system message
      await supabase
        .from('messages')
        .insert({
          conversation_id: conversation.id,
          sender_id: user.id,
          content: `${user.display_name} created this group. ${
            permissions === 'admins'
              ? 'Only admins can send messages.'
              : 'Everyone can send messages.'
          }`,
          message_type: 'text',
          created_at: new Date().toISOString(),
        });

      setSuccess(true);
      setTimeout(() => onGroupCreated(conversation.id), 1500);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to create group';
      console.error('Full error:', err);
      setError(errorMsg);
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
          <h1 className="auth-title">Group created!</h1>
          <p className="auth-description">Setting up your group...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="creation-container">
      <div className="creation-header">
        <button onClick={onBack} className="back-btn" disabled={loading}>
          <ArrowLeft size={24} />
        </button>
        <h1>New group</h1>
        <button
          onClick={handleCreateGroup}
          disabled={loading || !groupName.trim()}
          className="create-btn"
        >
          {loading ? '...' : 'Create'}
        </button>
      </div>

      <div className="creation-content safe-area">
        <div className="creation-card">
          {error && (
            <div className="verification-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Photo + Name Section */}
          <div className="creation-form-section">
            <div className="creation-form-row">
              <div className="creation-photo-section">
                <div className="photo-placeholder">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Group photo" />
                  ) : (
                    '📷'
                  )}
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  className="photo-upload-btn"
                >
                  <Upload size={16} />
                  <span>{photoUrl ? 'Change' : 'Add photo'}</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  style={{ display: 'none' }}
                />
              </div>

              <div className="creation-form-col">
                <div className="form-group">
                  <label>Group name *</label>
                  <input
                    type="text"
                    placeholder="Group name"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    disabled={loading}
                    className="auth-input"
                    maxLength={50}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Permissions Section */}
          <div className="creation-form-section">
            <h3>Group Permissions</h3>
            <div className="permissions-section">
              <div className="radio-group">
                <label className="radio-option">
                  <input
                    type="radio"
                    value="everyone"
                    checked={permissions === 'everyone'}
                    onChange={(e) => setPermissions(e.target.value as 'everyone' | 'admins')}
                    disabled={loading}
                  />
                  <span>Everyone can send messages</span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    value="admins"
                    checked={permissions === 'admins'}
                    onChange={(e) => setPermissions(e.target.value as 'everyone' | 'admins')}
                    disabled={loading}
                  />
                  <span>Only admins can send messages</span>
                </label>
              </div>
            </div>
          </div>

          {/* Members Section */}
          <div className="creation-form-section">
            <h3>Members</h3>
            <p className="members-info">MEMBERS: 0 OF 1,499</p>
            <button className="members-add-btn" disabled={loading}>
              <Plus size={20} />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
