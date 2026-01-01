import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import usePlayerStore from '../store/playerStore';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

export const MiniPlayer = () => {
    const { currentTrack, isPlaying, pauseSound, resumeSound, stopSound, isPlayerScreenVisible, hasOpenedPlayerOnce } = usePlayerStore();
    const navigation = useNavigation();
    const { colors, isDarkMode } = useTheme();

    if (!currentTrack || isPlayerScreenVisible || !hasOpenedPlayerOnce) return null;

    const handlePress = () => {
        navigation.navigate('Player', { show: currentTrack });
    };

    const togglePlay = () => {
        console.log('MiniPlayer togglePlay triggered, isPlaying:', isPlaying);
        if (isPlaying) {
            pauseSound();
        } else {
            resumeSound();
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TouchableOpacity style={styles.content} onPress={handlePress} activeOpacity={0.9}>
                <Image 
                    source={{ uri: currentTrack.image || (currentTrack.images && currentTrack.images[0]?.url) || 'https://images.unsplash.com/photo-1478737270239-2fccd2cdea0b?w=800' }} 

                    style={styles.image} 
                />
                <View style={styles.info}>
                    <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{currentTrack.title || currentTrack.name}</Text>
                    <Text style={[styles.author, { color: colors.textSecondary }]} numberOfLines={1}>{currentTrack.author || currentTrack.publisher}</Text>
                </View>
                <View style={styles.controls}>
                    <TouchableOpacity onPress={togglePlay} style={styles.controlButton}>
                        <Ionicons name={isPlaying ? "pause" : "play"} size={26} color={colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={stopSound} style={styles.controlButton}>
                        <Ionicons name="close" size={26} color={colors.textSecondary} />
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 65, 
        left: 8,
        right: 8,
        borderRadius: 12,
        borderWidth: 1,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
    },
    image: {
        width: 44,
        height: 44,
        borderRadius: 8,
    },
    info: {
        flex: 1,
        marginLeft: 12,
    },
    title: {
        fontSize: 14,
        fontWeight: '700',
    },
    author: {
        fontSize: 12,
    },
    controls: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    controlButton: {
        padding: 8,
    },
});
