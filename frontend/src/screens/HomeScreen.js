import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, TextInput, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import { ShowCard } from '../components/ShowCard';
import usePlayerStore from '../store/playerStore';
import { GradientText } from '../components/GradientText';
import { useTheme } from '../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

export const HomeScreen = ({ navigation }) => {
    const [shows, setShows] = useState([]);
    const [loading, setLoading] = useState(true);
    const { currentTrack, playSound, isPlaying, pauseSound, resumeSound } = usePlayerStore();
    const { isDarkMode, toggleTheme, colors, gradients } = useTheme();

    useEffect(() => {
        fetchTrending();
    }, []);

    const fetchTrending = async () => {
        try {
            const response = await api.get('podcasts/trending');
            console.log('Trending Pods Count:', response.data.feeds?.length);
            setShows(response.data.feeds || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handlePress = (show) => {
        playSound(show, shows); 
        navigation.navigate('Player', { show });
    };

    const handleContinuePress = () => {
         if (currentTrack) {
             navigation.navigate('Player', { show: currentTrack });
         }
    };

    const toggleContinuePlay = () => {
        if (!currentTrack) return;
        if (isPlaying) {
            pauseSound();
        } else {
            resumeSound();
        }
    };

    const Header = () => (
        <View style={styles.headerContainer}>
            {}
                <View style={styles.greetingRow}>
                    <View>
                        <GradientText 
                            style={styles.greetingText}
                            colors={gradients.header}
                        >
                            Good Morning
                        </GradientText>
                        <Text style={[styles.subGreeting, { color: colors.textSecondary }]}>Ready to listen?</Text>
                    </View>
                <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('Account')}>
                    <Ionicons name="person" size={20} color="white" />
                </TouchableOpacity>
            </View>

            {}
            <TouchableOpacity 
                style={[styles.searchBar, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f3f4f6' }]} 
                onPress={() => navigation.navigate('Search')}
            >
                <Ionicons name="search" size={20} color={colors.textSecondary} style={{marginRight: 10}} />
                <Text style={{color: colors.textSecondary, fontSize: 16}}>Search podcasts, episodes...</Text>
            </TouchableOpacity>

            {}
            <GradientText style={styles.sectionTitle} colors={gradients.header}>Continue Listening</GradientText>
            {currentTrack ? (
                <TouchableOpacity style={[styles.continueCard, { backgroundColor: isDarkMode ? '#1a1a1a' : '#fff' }]} onPress={handleContinuePress}>
                    <View style={styles.continueContent}>
                        <Image 
                            source={{ uri: currentTrack.image || 'https://images.unsplash.com/photo-1478737270239-2fccd2cdea0b?w=800' }} 

                            style={styles.continueImagePlaceholder} 
                        />
                        <View style={styles.continueInfo}>
                            <Text style={[styles.continueTitle, { color: colors.text }]} numberOfLines={1}>{currentTrack.title || currentTrack.name}</Text>
                            <Text style={[styles.continueSubtitle, { color: colors.textSecondary }]} numberOfLines={1}>{currentTrack.author || currentTrack.publisher}</Text>
                            <View style={[styles.progressBarBg, { backgroundColor: isDarkMode ? '#333' : '#eee' }]}>
                                <View style={[styles.progressBarFill, { backgroundColor: colors.primary, width: '45%' }]} /> 
                            </View>
                        </View>
                        <TouchableOpacity style={[styles.playButton, { backgroundColor: isDarkMode ? '#333' : colors.primary }]} onPress={toggleContinuePlay}>
                            <Ionicons name={isPlaying ? "pause" : "play"} size={24} color={isDarkMode ? colors.primary : "white"} />
                        </TouchableOpacity>
                    </View> 
                </TouchableOpacity>
            ) : (
                <View style={[styles.continueCard, { opacity: 0.5, borderStyle: 'dashed', backgroundColor: 'transparent', borderColor: colors.border, borderWidth: 1 }]}>
                    <View style={styles.continueContent}>
                        <View style={[styles.continueImagePlaceholder, { backgroundColor: isDarkMode ? '#333' : '#eee' }]} />
                        <View style={styles.continueInfo}>
                            <Text style={[styles.continueTitle, { color: colors.text }]}>Nothing yet</Text>
                            <Text style={[styles.continueSubtitle, { color: colors.textSecondary }]}>Start listening to a podcast</Text>
                        </View>
                    </View>
                </View>
            )}

            <View style={styles.trendingHeader}>
                <GradientText style={styles.sectionTitle} colors={gradients.header}>Trending Now</GradientText>
                <Ionicons name="trending-up" size={20} color={colors.primary} />
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#22c55e" />
            </View>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <LinearGradient
                colors={gradients.mainBg}
                style={StyleSheet.absoluteFill}
            />
            <FlatList
                key={isDarkMode ? "dark-grid" : "light-grid"}
                ListHeaderComponent={Header}
                data={shows}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.gridWrapper}>
                        <ShowCard show={item} onPress={() => handlePress(item)} variant="grid" />
                    </View>
                )}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                numColumns={3}
                columnWrapperStyle={styles.columnWrapper}
            />
            {}
            <TouchableOpacity 
                style={[styles.themeToggle, { backgroundColor: isDarkMode ? '#333' : '#eee' }]} 
                onPress={toggleTheme}
            >
                <Ionicons name={isDarkMode ? "sunny" : "moon"} size={24} color={isDarkMode ? "#fff" : "#000"} />
            </TouchableOpacity>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 10,
    },
    gridWrapper: {
        flex: 1 / 3,
        margin: 4,
    },
    themeToggle: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowRadius: 3,
        zIndex: 10,
    },
    greetingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    greetingText: {
        fontSize: 32,
        fontWeight: '900',
    },
    subGreeting: {
        fontSize: 16,
    },
    profileButton: {
        backgroundColor: '#1DB954',
        padding: 10,
        borderRadius: 20,
    },
    searchBar: {
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 12,
        marginBottom: 25,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: '900',
        marginBottom: 15,
        marginTop: 10,
        letterSpacing: -0.5,
    },
    continueCard: {
        borderRadius: 20,
        padding: 15,
        marginBottom: 25,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 3,
    },
    continueContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    continueImagePlaceholder: {
        width: 60,
        height: 60,
        backgroundColor: '#fff',
        borderRadius: 12,
        marginRight: 15,
    },
    continueInfo: {
        flex: 1,
        marginRight: 10,
    },
    continueTitle: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
        marginBottom: 4,
    },
    continueSubtitle: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 12,
        marginBottom: 10,
    },
    progressBarBg: {
        height: 4,
        backgroundColor: 'rgba(255,255,255,0.3)',
        borderRadius: 2,
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: 'white',
        borderRadius: 2,
    },
    playButton: {
        width: 44,
        height: 44,
        backgroundColor: 'white',
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    trendingHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    listContent: {
        paddingBottom: 20,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
