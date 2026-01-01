import { create } from 'zustand';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const usePlayerStore = create((set, get) => ({
    sound: null,
    isPlaying: false,
    currentTrack: null,
    queue: [],
    position: 0,
    duration: 0,
    isPlayerScreenVisible: false,
    hasOpenedPlayerOnce: false,

    setupAudio: async () => {
        try {
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: false,
                staysActiveInBackground: true,
                interruptionModeIOS: Audio.INTERRUPTION_MODE_IOS_DO_NOT_MIX,
                playsInSilentModeIOS: true,
                shouldDuckAndroid: true,
                interruptionModeAndroid: Audio.INTERRUPTION_MODE_ANDROID_DO_NOT_MIX,
                playThroughEarpieceAndroid: false,
            });
        } catch (e) {
            console.error('Audio Setup Error', e);
        }
    },

    loadHistory: async () => {
        try {
            const navState = await AsyncStorage.getItem('lastPlayedTrack');
            if (navState) {
                const track = JSON.parse(navState);
                set({ currentTrack: track });
            }
        } catch (e) {
            console.error('Failed to load history', e);
        }
    },

    playSound: async (track, newQueue = []) => {
        const { currentTrack, sound, isPlaying, pauseSound, resumeSound, onPlaybackStatusUpdate } = get();
        
        if (currentTrack?.id === track.id && sound) {
            if (isPlaying) {
                await pauseSound();
            } else {
                await resumeSound();
            }
            return;
        }

        let audioTrack = { ...track };
        const hasAudioUrl = track.enclosureUrl || track.audio_preview_url || track.preview_url || track.audio;
        const isShow = !hasAudioUrl;

        if (isShow) {
            try {
                let response;
                if (track.type === 'show') {
                    response = await api.get(`spotify/episodes`, { params: { id: track.id, limit: 1 } });
                    audioTrack = response.data.items?.[0];
                } else {
                    response = await api.get(`podcasts/episodes?id=${track.id}&url=${encodeURIComponent(track.url || '')}&max=1`);
                    audioTrack = response.data.items?.[0];
                }
                
                if (!audioTrack) {
                    throw new Error('No playable episodes found for this show.');
                }
                
                audioTrack.image = audioTrack.image || track.image || (track.images && track.images[0]?.url);
                audioTrack.title = audioTrack.title || audioTrack.name || track.title || track.name;
                audioTrack.author = audioTrack.author || audioTrack.publisher || track.author || track.publisher;
            } catch (e) {
                console.error('Playback Error:', e);
                return;
            }
        }

        if (newQueue.length > 0) {
            set({ queue: newQueue });
        }

        try {
            if (sound) {
                await sound.unloadAsync();
            }

            const uri = audioTrack.enclosureUrl || 
                        audioTrack.audio_preview_url || 
                        audioTrack.preview_url || 
                        audioTrack.audio;

            const finalUri = uri || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';

            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri: finalUri },
                { shouldPlay: true },
                onPlaybackStatusUpdate
            );

            set({ 
                sound: newSound, 
                currentTrack: audioTrack, 
                isPlaying: true 
            });
            
            await AsyncStorage.setItem('lastPlayedTrack', JSON.stringify(audioTrack));
        } catch (error) {
            console.error('Audio Playback Error:', error);
        }
    },

    pauseSound: async () => {
        const { sound } = get();
        if (sound) {
            try {
                await sound.pauseAsync();
                set({ isPlaying: false });
            } catch (e) {
                console.error('Pause Error:', e);
            }
        }
    },

    resumeSound: async () => {
        const { sound, currentTrack, playSound } = get();
        if (sound) {
            try {
                const status = await sound.getStatusAsync();
                if (status.isLoaded) {
                    await sound.playAsync();
                    set({ isPlaying: true });
                }
            } catch (e) {
                console.error('Resume Error:', e);
            }
        } else if (currentTrack) {
            playSound(currentTrack);
        }
    },

    onPlaybackStatusUpdate: (status) => {
        if (status.isLoaded) {
            set({
                position: status.positionMillis,
                duration: status.durationMillis,
                isPlaying: status.isPlaying
            });
            if (status.didJustFinish) {
                get().playNext();
            }
        }
    },

    playNext: () => {
        const { queue, currentTrack, playSound } = get();
        if (queue.length === 0 || !currentTrack) return;
        const currentIndex = queue.findIndex(t => t.id === currentTrack.id);
        if (currentIndex !== -1 && currentIndex < queue.length - 1) {
            playSound(queue[currentIndex + 1]);
        }
    },

    playPrevious: () => {
        const { queue, currentTrack, playSound } = get();
        if (queue.length === 0 || !currentTrack) return;
        const currentIndex = queue.findIndex(t => t.id === currentTrack.id);
        if (currentIndex > 0) {
            playSound(queue[currentIndex - 1]);
        }
    },

    stopSound: async () => {
        const { sound } = get();
        if (sound) {
            await sound.unloadAsync();
            set({
                sound: null,
                currentTrack: null,
                isPlaying: false,
                position: 0,
                duration: 0
            });
        }
    },

    seekTo: async (value) => {
        const { sound } = get();
        if (sound) {
            await sound.setPositionAsync(value);
        }
    },

    setIsPlayerScreenVisible: (visible) => set({ isPlayerScreenVisible: visible }),
    setHasOpenedPlayerOnce: (hasOpened) => set({ hasOpenedPlayerOnce: hasOpened }),
}));

export default usePlayerStore;
