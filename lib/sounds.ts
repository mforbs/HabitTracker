import { useAudioPlayer } from 'expo-audio';

// Synthesized locally (see scripts/generate-sounds.js) rather than sourced
// externally, so there's no licensing question around the sound assets.
const completeSource = require('../assets/sounds/complete.wav');
const fanfareSource = require('../assets/sounds/fanfare.wav');

export function useHabitSounds() {
  const completePlayer = useAudioPlayer(completeSource);
  const fanfarePlayer = useAudioPlayer(fanfareSource);

  async function playComplete() {
    try {
      await completePlayer.seekTo(0);
      completePlayer.play();
    } catch {
      // ignore playback failures (e.g. silent mode edge cases)
    }
  }

  async function playFanfare() {
    try {
      await fanfarePlayer.seekTo(0);
      fanfarePlayer.play();
    } catch {
      // ignore playback failures
    }
  }

  return { playComplete, playFanfare };
}
