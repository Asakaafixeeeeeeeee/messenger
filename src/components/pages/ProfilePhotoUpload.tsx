import React, { useState, useRef } from 'react';
import { supabase } from '../../config/supabase';
import { Upload, X, AlertCircle } from 'lucide-react';
import './Auth.css';

interface ProfilePhotoUploadProps {
  userId: string;
  onComplete: () => void;
  onSkip: () => void;
}

export default function ProfilePhotoUpload({ userId, onComplete, onSkip }: ProfilePhotoUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be less than 5MB');
      return;
    }

    setSelectedFile(file);
    setError(null);

    // Create preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError(null);

    try {
      // Upload to Supabase storage
      const filename = `${userId}/${Date.now()}-${selectedFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from('chat-media')
        .upload(filename, selectedFile, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('chat-media')
        .getPublicUrl(filename);

      // Update user profile with avatar URL
      const { error: updateError } = await supabase
        .from('users')
        .update({
          avatar_url: publicUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)
        .select('id');

      if (updateError) throw updateError;

      onComplete();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload photo';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePhoto = () => {
    setSelectedFile(null);
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2 className="auth-title">Add a Profile Photo</h2>
        <p className="auth-subtitle">Make your Y3NCHAT profile stand out (optional)</p>

        <div className="photo-upload-container">
          {preview ? (
            <div className="photo-preview">
              <img src={preview} alt="Profile preview" />
              <button
                className="photo-remove-btn"
                onClick={handleRemovePhoto}
                disabled={loading}
                type="button"
              >
                <X size={20} />
              </button>
            </div>
          ) : (
            <div
              className="photo-upload-area"
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  fileInputRef.current?.click();
                }
              }}
            >
              <Upload size={40} />
              <p>Click to upload a photo</p>
              <span className="upload-hint">JPG, PNG up to 5MB</span>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="photo-input-hidden"
            disabled={loading}
          />
        </div>

        {error && (
          <div className="verification-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div className="photo-actions">
          {preview && (
            <button
              type="button"
              onClick={handleUpload}
              disabled={loading}
              className="auth-button"
            >
              {loading ? 'Uploading...' : 'Continue with Photo'}
            </button>
          )}

          <button
            type="button"
            onClick={onSkip}
            disabled={loading}
            className="auth-link-button"
          >
            {preview ? 'Skip Upload' : 'Skip for Now'}
          </button>
        </div>
      </div>
    </div>
  );
}
