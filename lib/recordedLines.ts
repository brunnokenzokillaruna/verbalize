import { recordedLinePath, type CharacterVoice } from '@/lib/characterVoices';
import { mediaUrl } from '@/lib/media';

/** The recording made in advance, as base64 MP3, or null when this line has none. */
export async function fetchRecordedLine(
  voice: CharacterVoice,
  text: string,
): Promise<string | null> {
  try {
    const res = await fetch(mediaUrl(recordedLinePath(voice, text)));
    if (!res.ok || !res.headers.get('content-type')?.startsWith('audio/')) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    return btoa(binary);
  } catch {
    return null;
  }
}
