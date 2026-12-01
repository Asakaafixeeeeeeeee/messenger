import React, { useState, useRef } from 'react';
import { Camera, ChevronLeft, AlertCircle } from 'lucide-react';
import './Auth.css';

interface FinishProfileProps {
  onContinue: (profilePhoto?: File) => Promise<void>;
  onSkip: () => Promise<void>;
  onBack?: () => void;
}

export default function FinishProfile({ onContinue, onSkip, onBack }: FinishProfileProps) {
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be less than 5MB');
      return;
    }

    setProfilePhoto(file);
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
    setError(null);
  };

  const handleRemovePhoto = () => {
    setProfilePhoto(null);
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleContinue = async () => {
    setLoading(true);
    try {
      await onContinue(profilePhoto || undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    setLoading(true);
    try {
      await onSkip();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to skip');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="registration-screen">
      {/* Header */}
      <div className="registration-header">
        {onBack ? (
          <button 
            type="button"
            className="registration-header-back"
            onClick={onBack}
            disabled={loading}
          >
            <ChevronLeft size={24} />
          </button>
        ) : (
          <div style={{ width: 44 }} />
        )}
        <h1>Add Photo</h1>
        <div style={{ width: 44 }} />
      </div>

      {/* Content */}
      <div className="registration-content">
        <div className="registration-form">
          {/* Title and description */}
          <div>
            <h2 className="registration-form-title">Add a Profile Photo</h2>
            <p className="registration-form-description">
              Make your profile more personal with a photo (optional)
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className="registration-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Photo Upload Section */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            padding: '32px 24px',
            background: '#f9fafb',
            borderRadius: 12,
            border: '1px solid #f0f0f0',
          }}>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              ref={fileInputRef}
              hidden
            />

            {preview ? (
              <>
                <div className="profile-photo-preview">
                  <img src={preview} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>

                <div style={{ display: 'flex', gap: 8, width: '100%' }}>
                  <button
                    type="button"
                    className="profile-photo-upload-btn"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    style={{ flex: 1 }}
                  >
                    <Camera size={18} />
                    Change
                  </button>
                  <button
                    type="button"
                    className="profile-photo-upload-btn"
                    onClick={handleRemovePhoto}
                    disabled={loading}
                    style={{ 
                      flex: 1,
                      color: '#ef4444',
                      borderColor: '#fecaca'
                    }}
                  >
                    Remove
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                className="profile-photo-upload-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '24px 20px',
                  gap: 12,
                  flexDirection: 'column',
                  borderColor: '#25D366',
                  color: '#25D366'
                }}
              >
                <Camera size={32} />
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontWeight: 600, fontSize: 16 }}>Tap to Upload Photo</div>
                  <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>or drag & drop</div>
                </div>
              </button>
            )}

            <p style={{ 
              fontSize: 12, 
              color: '#999', 
              textAlign: 'center' 
            }}>
              JPG or PNG, max 5MB
            </p>
          </div>

          {/* Actions */}
          <div className="registration-actions">
            <button
              onClick={handleContinue}
              disabled={loading}
              className="registration-action-primary"
            >
              {loading ? (
                <>
                  <span className="registration-loading-spinner" />
                  Saving...
                </>
              ) : (
                'Continue'
              )}
            </button>

            <button
              onClick={handleSkip}
              disabled={loading}
              className="registration-action-secondary"
            >
              Skip for now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
