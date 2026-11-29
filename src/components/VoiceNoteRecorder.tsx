import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Trash2, Send, AlertCircle } from 'lucide-react';
import { VoiceNoteService } from '../../services/VoiceNoteService';
import './VoiceNoteRecorder.css';

interface VoiceNoteRecorderProps {
  onSend: (blob: Blob, duration: number) => Promise<void>;
  onCancel: () => void;
  disabled?: boolean;
}

export default function VoiceNoteRecorder({ onSend, onCancel, disabled = false }: VoiceNoteRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Clear interval on unmount
  useEffect(() => {
    return () => {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      // Revoke preview URL
      if (previewUrl) {
        VoiceNoteService.revokePreviewUrl(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleStartRecording = async () => {
    setError(null);
    try {
      const { stream, startTime } = await VoiceNoteService.startRecording();
      streamRef.current = stream;
      setIsRecording(true);
      setRecordingTime(0);

      // Update timer every second
      recordingIntervalRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        setRecordingTime(elapsed);

        // Max 5 minutes (300 seconds)
        if (elapsed >= 300) {
          handleStopRecording();
        }
      }, 100);
    } catch (err: any) {
      setError(err.message || 'Failed to start recording');
      setIsRecording(false);
    }
  };

  const handleStopRecording = async () => {
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
    }

    // Stop all tracks in stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }

    setIsRecording(false);

    try {
      const { blob, duration: recordedDuration } = await VoiceNoteService.stopRecording();
      setRecordedBlob(blob);
      setDuration(recordedDuration);

      // Create preview URL
      const url = VoiceNoteService.createPreviewUrl(blob);
      setPreviewUrl(url);
    } catch (err: any) {
      setError(err.message || 'Failed to stop recording');
    }
  };

  const handleCancelRecording = () => {
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
    }

    // Stop all tracks in stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }

    VoiceNoteService.cancelRecording();
    setIsRecording(false);
    setRecordingTime(0);
    setRecordedBlob(null);
    setDuration(0);

    if (previewUrl) {
      VoiceNoteService.revokePreviewUrl(previewUrl);
      setPreviewUrl(null);
    }

    setError(null);
    onCancel();
  };

  const handleDeleteRecording = () => {
    if (previewUrl) {
      VoiceNoteService.revokePreviewUrl(previewUrl);
    }
    setRecordedBlob(null);
    setPreviewUrl(null);
    setDuration(0);
    setRecordingTime(0);
    setError(null);
  };

  const handleSendRecording = async () => {
    if (!recordedBlob) return;

    try {
      setIsSending(true);
      await onSend(recordedBlob, duration);
      handleDeleteRecording();
      onCancel();
    } catch (err: any) {
      setError(err.message || 'Failed to send voice note');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="voice-note-recorder">
      {error && (
        <div className="voice-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {isRecording && (
        <div className="voice-recording">
          <div className="recording-indicator">
            <div className="pulse"></div>
            Recording
          </div>
          <div className="recording-time">
            {String(Math.floor(recordingTime / 60)).padStart(2, '0')}:
            {String(recordingTime % 60).padStart(2, '0')}
          </div>
          <button
            className="voice-btn stop"
            onClick={handleStopRecording}
            disabled={disabled}
            title="Stop recording"
          >
            <Square size={20} />
          </button>
          <button
            className="voice-btn cancel"
            onClick={handleCancelRecording}
            disabled={disabled}
            title="Cancel recording"
          >
            ✕
          </button>
        </div>
      )}

      {!isRecording && !previewUrl && (
        <button
          className="voice-btn start"
          onClick={handleStartRecording}
          disabled={disabled}
          title="Start recording"
        >
          <Mic size={20} />
          <span>Start Recording</span>
        </button>
      )}

      {previewUrl && !isRecording && (
        <div className="voice-preview">
          <div className="preview-info">
            <Play size={18} />
            <span className="duration">{VoiceNoteService.formatDuration(duration)}</span>
          </div>
          <audio
            src={previewUrl}
            controls
            className="preview-audio"
            controlsList="nodownload"
          />
          <div className="preview-actions">
            <button
              className="voice-btn delete"
              onClick={handleDeleteRecording}
              disabled={disabled || isSending}
              title="Delete recording"
            >
              <Trash2 size={18} />
            </button>
            <button
              className="voice-btn send"
              onClick={handleSendRecording}
              disabled={disabled || isSending}
              title="Send voice note"
            >
              {isSending ? (
                <span className="spinner"></span>
              ) : (
                <>
                  <Send size={18} />
                  <span>Send</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
