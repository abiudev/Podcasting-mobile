import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import { ShowCard } from '../components/ShowCard';
import { useTheme } from '../context/ThemeContext';
import usePlayerStore from '../store/playerStore';
import { LinearGradient } from 'expo-linear-gradient';

export const CategoriesScreen = ({ navigation }) => {
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [podcasts, setPodcasts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [podcastsLoading, setPodcastsLoading] = useState(false);
    const { colors, gradients, isDarkMode } = useTheme();
    const { playSound } = usePlayerStore();

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await api.get('podcasts/categories');
            setCategories(response.data.feeds || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchPodcastsByCategory = async (category) => {
        setPodcastsLoading(true);
        setSelectedCategory(category);
        try {
            
            const response = await api.get('podcasts/by-category', {
                params: { id: category.name, max: 100 } 
            });
            setPodcasts(response.data.feeds || []);
        } catch (error) {
            console.error(error);
        } finally {
            setPodcastsLoading(false);
        }
    };

    const handlePodcastPress = (show) => {
        playSound(show, podcasts);
        navigation.navigate('Player', { show });
    };

    const renderCategoryItem = ({ item }) => (
        <TouchableOpacity 
            style={[styles.categoryCard, { backgroundColor: isDarkMode ? '#1a1a1a' : '#fff' }]} 
            onPress={() => fetchPodcastsByCategory(item)}
        >
            <View style={[styles.categoryIcon, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name="apps" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.categoryName, { color: colors.text }]}>{item.name}</Text>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={[styles.center, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <LinearGradient colors={gradients.mainBg} style={StyleSheet.absoluteFill} />
            
            <View style={styles.header}>
                {selectedCategory ? (
                    <TouchableOpacity onPress={() => setSelectedCategory(null)} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                ) : null}
                <Text style={[styles.title, { color: colors.text }]}>
                    {selectedCategory ? selectedCategory.name : 'Categories'}
                </Text>
            </View>

            {selectedCategory ? (
                podcastsLoading ? (
                    <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 50 }} />
                ) : (
                    <FlatList
                        data={podcasts}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <ShowCard show={item} onPress={() => handlePodcastPress(item)} variant="list" />
                        )}
                        contentContainerStyle={styles.listContent}
                    />
                )
            ) : (
                <FlatList
                    data={categories}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderCategoryItem}
                    numColumns={2}
                    columnWrapperStyle={styles.columnWrapper}
                    contentContainerStyle={styles.listContent}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    backButton: {
        marginRight: 15,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    categoryCard: {
        flex: 0.5,
        margin: 8,
        padding: 20,
        borderRadius: 15,
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    categoryIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    categoryName: {
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
    },
    columnWrapper: {
        justifyContent: 'space-between',
        paddingHorizontal: 12,
    },
    listContent: {
        paddingBottom: 80,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
