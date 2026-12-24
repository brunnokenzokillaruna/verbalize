/** v4 keeps the Québec accent of the voices; v3 turns them all Parisian. Same price. */
export const ELEVENLABS_MODEL_ID = 'eleven_v4';

/** Learner-safe delivery: clearer, less theatrical than the default expressiveness. */
export const LEARNER_VOICE_SETTINGS = {
  stability: 0.68,
  similarity_boost: 0.75,
  style: 0.25,
  speed: 1.0,
  use_speaker_boost: true,
} as const;
