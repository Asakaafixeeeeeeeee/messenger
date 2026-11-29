import { supabase } from '../config/supabase';

export interface VoiceNote {
  id: string;
  conversationId: string;
  senderId: string;
  duration: number;
  url: string;
  createdAt: string;
}

export class VoiceNoteService {
  private static mediaRecorder: MediaRecorder | null = null;
  private static audioChunks: Blob[] = [];
  private static recordingStartTime: number = 0;

  /**
   * Request microphone permission and start recording
   */
  static async startRecording(): Promise<{ stream: MediaStream; startTime: number }> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      this.audioChunks = [];
      this.mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      });

      this.recordingStartTime = Date.now();

      this.mediaRecorder.ondataavailable = (event) => {
        this.audioChunks.push(event.data);
      };

      this.mediaRecorder.start();

      return {
        stream,
        startTime: this.recordingStartTime,
      };
    } catch (error: any) {
      if (error.name === 'NotAllowedError') {
        throw new Error('Microphone permission denied. Please enable microphone access in settings.');
      } else if (error.name === 'NotFoundError') {
        throw new Error('No microphone found on this device.');
      }
      throw error;
    }
  }

  /**
   * Stop recording and return audio blob
   */
  static async stopRecording(): Promise<{ blob: Blob; duration: number }> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('No recording in progress'));
        return;
      }

      this.mediaRecorder.onstop = () => {
        const duration = Math.round((Date.now() - this.recordingStartTime) / 1000);
        const blob = new Blob(this.audioChunks, { type: 'audio/webm;codecs=opus' });
        resolve({ blob, duration });
      };

      this.mediaRecorder.onerror = (event) => {
        reject(new Error(`Recording error: ${event.error}`));
      };

      this.mediaRecorder.stop();
    });
  }

  /**
   * Cancel recording without saving
   */
  static cancelRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
      this.audioChunks = [];
    }
  }

  /**
   * Get duration of audio blob
   */
  static async getAudioDuration(blob: Blob): Promise<number> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const audio = new Audio();

      audio.onloadedmetadata = () => {
        URL.revokeObjectURL(url);
        resolve(Math.round(audio.duration));
      };

      audio.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load audio metadata'));
      };

      audio.src = url;
    });
  }

  /**
   * Create a preview URL for audio blob (for playback preview before sending)
   */
  static createPreviewUrl(blob: Blob): string {
    return URL.createObjectURL(blob);
  }

  /**
   * Revoke preview URL to free memory
   */
  static revokePreviewUrl(url: string): void {
    URL.revokeObjectURL(url);
  }

  /**
   * Upload voice note to Supabase storage
   */
  static async uploadVoiceNote(
    blob: Blob,
    userId: string,
    conversationId: string
  ): Promise<string> {
    try {
      const fileName = `${conversationId}/${userId}/${Date.now()}.webm`;
      const { error: uploadError } = await supabase.storage
        .from('voice-notes')
        .upload(fileName, blob, {
          contentType: 'audio/webm;codecs=opus',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Get public URL for the uploaded file
      const { data: publicUrl } = supabase.storage
        .from('voice-notes')
        .getPublicUrl(fileName);

      return publicUrl.publicUrl;
    } catch (error) {
      console.error('Error uploading voice note:', error);
      throw new Error('Failed to upload voice note');
    }
  }

  /**
   * Send a voice note message
   */
  static async sendVoiceNote(
    conversationId: string,
    senderId: string,
    blob: Blob,
    duration: number
  ): Promise<any> {
    try {
      // Upload the blob
      const url = await this.uploadVoiceNote(blob, senderId, conversationId);

      // Create message in database
      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: senderId,
          content: `🎵 Voice note (${this.formatDuration(duration)})`,
          attachment_url: url,
          attachment_type: 'voice',
          duration,
          status: 'sent',
        })
        .select()
        .single();

      if (error) throw error;

      // Update conversation's updated_at
      await supabase
        .from('conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', conversationId);

      return data;
    } catch (error) {
      console.error('Error sending voice note:', error);
      throw error;
    }
  }

  /**
   * Format duration in seconds to readable string
   */
  static formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * Get time remaining for recording (optional limit)
   */
  static getRecordingTime(startTime: number): number {
    return Math.floor((Date.now() - startTime) / 1000);
  }
}
