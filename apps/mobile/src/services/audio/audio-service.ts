import { Audio } from 'expo-av';

export interface SoundTrack {
  id: string;
  name: string;
  url: string; // remote URL or local require
  icon: string;
  defaultVolume: number;
}

// Temporary remote sound assets for development
export const AVAILABLE_SOUNDS: SoundTrack[] = [
  { id: 'white_noise', name: 'White Noise', url: 'https://actions.google.com/sounds/v1/water/rain_on_roof.ogg', icon: '🌈', defaultVolume: 0.5 },
  { id: 'rain', name: 'Tiếng Mưa', url: 'https://actions.google.com/sounds/v1/water/rain_on_roof.ogg', icon: '🌧️', defaultVolume: 0.7 },
  { id: 'forest', name: 'Rừng Yên Tĩnh', url: 'https://actions.google.com/sounds/v1/nature/forest_ambience.ogg', icon: '🌲', defaultVolume: 0.6 },
  { id: 'ocean', name: 'Sóng Biển', url: 'https://actions.google.com/sounds/v1/water/waves_crashing_on_rock_beach.ogg', icon: '🌊', defaultVolume: 0.5 },
];

export class AudioService {
  private static activeSounds: Map<string, Audio.Sound> = new Map();

  // Ensure Audio mode allows playback in background and mix with others
  static async init() {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
    });
  }

  // Play a track and loop it
  static async play(trackId: string, url: string, volume: number = 0.5): Promise<boolean> {
    try {
      // If already playing, just update volume
      if (this.activeSounds.has(trackId)) {
        const sound = this.activeSounds.get(trackId)!;
        await sound.setVolumeAsync(volume);
        await sound.playAsync();
        return true;
      }

      // Create new sound
      const { sound } = await Audio.Sound.createAsync(
        { uri: url },
        { shouldPlay: true, isLooping: true, volume }
      );

      this.activeSounds.set(trackId, sound);
      return true;
    } catch (e) {
      console.error(`Failed to play sound ${trackId}`, e);
      return false;
    }
  }

  // Pause a specific track
  static async pause(trackId: string): Promise<void> {
    const sound = this.activeSounds.get(trackId);
    if (sound) {
      await sound.pauseAsync();
    }
  }

  // Set volume for a track
  static async setVolume(trackId: string, volume: number): Promise<void> {
    const sound = this.activeSounds.get(trackId);
    if (sound) {
      await sound.setVolumeAsync(volume);
    }
  }

  // Stop a specific track and unload
  static async stop(trackId: string): Promise<void> {
    const sound = this.activeSounds.get(trackId);
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      this.activeSounds.delete(trackId);
    }
  }

  // Stop all tracks (e.g., when timer ends)
  static async stopAll(): Promise<void> {
    const promises = Array.from(this.activeSounds.keys()).map(id => this.stop(id));
    await Promise.all(promises);
  }

  // Check if a track is actively playing
  static async isPlaying(trackId: string): Promise<boolean> {
    const sound = this.activeSounds.get(trackId);
    if (!sound) return false;
    const status = await sound.getStatusAsync();
    return status.isLoaded && status.isPlaying;
  }
}
