import React, { useState, useRef } from 'react';
import { Camera, ChevronRight } from 'lucide-react';
import './Auth.css';

interface FinishProfileProps {
  onContinue: (profilePhoto?: File) => Promise<void>;
  onSkip: () => Promise<void>;
}

export default function FinishProfile({ onContinue, onSkip }: FinishProfileProps) {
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
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Finish your profile</h1>
        <p className="auth-description">Add a photo (optional)</p>

        <div className="profile-setup-content">
          {error && <div className="auth-error">{error}</div>}

          {/* Profile Photo */}
          <div className="photo-section">
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              ref={fileInputRef}
              hidden
            />

            <button
              type="button"
              className="photo-button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
            >
              {preview ? (
                <img src={preview} alt="Profile" className="photo-preview" />
              ) : (
                <>
                  <Camera size={40} />
                  <span>Add photo</span>
                </>
              )}
            </button>
          </div>

          {/* Action Buttons */}
          <div className="profile-actions">
            <button
              onClick={handleContinue}
              disabled={loading}
              className="auth-button"
            >
              {loading ? (
                <>
                  <span className="button-loader" />
                  Saving...
                </>
              ) : (
                <>
                  Continue
                  <ChevronRight size={20} />
                </>
              )}
            </button>

            <button
              onClick={handleSkip}
              disabled={loading}
              className="auth-link-button"
            >
              Skip for now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
