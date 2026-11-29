import { supabase } from '../config/supabase';

export const uploadFile = async (
  bucket: string,
  file: File,
  path?: string
): Promise<string | null> => {
  try {
    const fileName = path || `${Date.now()}-${file.name}`;
    
    const { error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, {
        upsert: false,
      });

    if (error) throw error;

    const { data: publicUrl } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);

    return publicUrl.publicUrl;
  } catch (error) {
    console.error('Error uploading file:', error);
    return null;
  }
};

export const getSignedUrl = async (
  bucket: string,
  path: string,
  expiresIn = 3600
): Promise<string | null> => {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresIn);

    if (error) throw error;
    return data?.signedUrl || null;
  } catch (error) {
    console.error('Error getting signed URL:', error);
    return null;
  }
};

export const deleteFile = async (bucket: string, path: string): Promise<boolean> => {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
};

export const recordVoiceNote = async (
  conversationId: string,
  audioBlob: Blob
): Promise<string | null> => {
  try {
    const fileName = `${conversationId}/${Date.now()}.webm`;
    const file = new File([audioBlob], fileName, { type: 'audio/webm' });
    
    return await uploadFile('chat-attachments', file);
  } catch (error) {
    console.error('Error recording voice note:', error);
    return null;
  }
};

export const uploadMedia = async (
  conversationId: string,
  file: File
): Promise<{ url: string; type: string } | null> => {
  try {
    const isAudio = file.type.startsWith('audio/');
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    let type = 'document';
    if (isAudio) type = 'audio';
    if (isVideo) type = 'video';
    if (isImage) type = 'image';

    const fileName = `${conversationId}/${Date.now()}-${file.name}`;
    const url = await uploadFile('chat-attachments', file, fileName);

    if (!url) return null;

    return { url, type };
  } catch (error) {
    console.error('Error uploading media:', error);
    return null;
  }
};
