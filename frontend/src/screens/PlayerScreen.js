import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { checkAuth } from '../services/auth';
import Slider from '@react-native-community/slider';
import usePlayerStore from '../store/playerStore';

const { width } = Dimensions.get('window');


const formatTime = (millis) => {
    if (!millis) return '0:00';
    const minutes = Math.floor(millis / 60000);
    const seconds = ((millis % 60000) / 1000).toFixed(0);
    return minutes + ":" + (seconds < 10 ? '0' : '') + seconds;
};

export const PlayerScreen = ({ route, navigation }) => {
    const { show } = route.params || {};
    
    const { isPlaying, playSound, pauseSound, resumeSound, stopSound, position, duration, seekTo, currentTrack, playNext, playPrevious, setIsPlayerScreenVisible, setHasOpenedPlayerOnce } = usePlayerStore();
    
    useEffect(() => {
        setIsPlayerScreenVisible(true);
        setHasOpenedPlayerOnce(true); 
        return () => setIsPlayerScreenVisible(false);
    }, []);
    
    
    React.useEffect(() => {
        if (show && show.id !== currentTrack?.id) {
            playSound(show);
        }
    }, [show]);

    
    useEffect(() => {
        if (currentTrack && currentTrack.id !== show?.id) {
            navigation.setParams({ show: currentTrack });
        }
    }, [currentTrack]);

    const handlePlayPause = () => {
        if (isPlaying) {
            pauseSound();
        } else {
            resumeSound();
        }
    };

    const handleFavorite = async () => {
        const isLoggedIn = await checkAuth();
        if (!isLoggedIn) {
            navigation.navigate('Login');
        } else {
            
            alert('Added to Favorites!');
        }
    };

    if (!show) return null;

    return (
        <SafeAreaView style={styles.container}>
            {}
            <View style={styles.header}>
                <TouchableOpacity onPress={async () => {
                    await stopSound();
                    navigation.goBack();
                }}>
                    <Ionicons name="close-circle-outline" size={30} color="#ef4444" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Now Playing</Text>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="chevron-down" size={30} color="#333" />
                </TouchableOpacity>
            </View>

            {}
            <View style={styles.artworkContainer}>
                <Image 
                    source={{ uri: show.image || 'https://images.unsplash.com/photo-1478737270239-2fccd2cdea0b?w=800' }} 

                    style={styles.artwork} 
                />
            </View>

            {}
            <View style={styles.infoContainer}>
                <View>
                    <Text style={styles.title} numberOfLines={1}>{show.title || show.name}</Text>
                    <Text style={styles.artist} numberOfLines={1}>{show.author || show.publisher}</Text>
                </View>
                <TouchableOpacity onPress={handleFavorite}>
                   <Ionicons name="heart-outline" size={28} color="#22c55e" />
                </TouchableOpacity>
            </View>

            {}
            <View style={styles.progressContainer}>
                <Slider
                    style={styles.progressBar}
                    value={position}
                    minimumValue={0}
                    maximumValue={Math.max(duration, 1)}
                    minimumTrackTintColor="#1DB954"
                    maximumTrackTintColor="#535353"
                    thumbTintColor="#1DB954"
                    onSlidingComplete={seekTo}
                />
                <View style={styles.timeRow}>
                    <Text style={styles.timeText}>{formatTime(position)}</Text>
                    <Text style={styles.timeText}>{formatTime(duration)}</Text>
                </View>
            </View>

            {}
            <View style={styles.controlsContainer}>
                <TouchableOpacity>
                    <Ionicons name="shuffle" size={24} color="#999" />
                </TouchableOpacity>
                <TouchableOpacity onPress={playPrevious}>
                    <Ionicons name="play-skip-back" size={35} color="#333" />
                </TouchableOpacity>
                <TouchableOpacity 
                    style={styles.playButton} 
                    onPress={handlePlayPause}
                >
                    <Ionicons name={isPlaying ? "pause" : "play"} size={40} color="white" />
                </TouchableOpacity>
                <TouchableOpacity onPress={playNext}>
                    <Ionicons name="play-skip-forward" size={35} color="#333" />
                </TouchableOpacity>
                <TouchableOpacity>
                    <Ionicons name="repeat" size={24} color="#999" />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        justifyContent: 'space-between',
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    artworkContainer: {
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
        elevation: 10,
    },
    artwork: {
        width: width - 80,
        height: width - 80,
        borderRadius: 20,
    },
    infoContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 20,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#111827',
        width: width - 100,
    },
    artist: {
        fontSize: 16,
        color: '#6b7280',
        marginTop: 5,
    },
    progressContainer: {
        marginTop: 20,
    },
    progressBarBg: {
        height: 6,
        backgroundColor: '#e5e7eb',
        borderRadius: 3,
    },
    progressBarFill: {
        width: '30%',
        height: '100%',
        backgroundColor: '#22c55e',
        borderRadius: 3,
    },
    timeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    timeText: {
        fontSize: 12,
        color: '#9ca3af',
    },
    controlsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 20,
    },
    playButton: {
        width: 80,
        height: 80,
        backgroundColor: '#22c55e',
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#22c55e",
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 5,
    },
});
