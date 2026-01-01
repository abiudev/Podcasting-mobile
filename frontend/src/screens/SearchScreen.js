import React, { useState } from 'react';
import { View, TextInput, FlatList, ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import { ShowCard } from '../components/ShowCard';

import usePlayerStore from '../store/playerStore';

export const SearchScreen = ({ navigation }) => {
    const { playSound } = usePlayerStore();
    const [term, setTerm] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);

    React.useEffect(() => {
        const timer = setTimeout(() => {
            if (term.length >= 2) {
                handleSearch();
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [term]);

    const handleSearch = async () => {
        if (!term) return;
        setLoading(true);
        try {
            const response = await api.get('spotify/search', {
                params: {
                    q: term,
                    type: 'show,episode', 
                    market: 'US',
                    limit: 15,
                },
            });
            const shows = response.data.shows?.items || [];
            const episodes = response.data.episodes?.items || [];
            console.log('Search Results - Shows:', shows.length, 'Episodes:', episodes.length);
            if (episodes.length > 0) console.log('First Episode Example:', JSON.stringify(episodes[0], null, 2));
            setResults([...shows, ...episodes]);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Search</Text>
            </View>
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color="#9ca3af" style={{marginRight: 10}} />
                    <TextInput
                        style={styles.input}
                        placeholder="Search podcasts..."
                        placeholderTextColor="#9ca3af"
                        value={term}
                        onChangeText={setTerm}
                        onSubmitEditing={handleSearch}
                        returnKeyType="search"
                        autoFocus
                    />
                    {term.length > 0 && (
                        <TouchableOpacity onPress={() => setTerm('')}>
                            <Ionicons name="close-circle" size={20} color="#9ca3af" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
            
            {loading ? (
                <ActivityIndicator size="large" color="#22c55e" style={{ marginTop: 20 }} />
            ) : results.length === 0 ? (
                <View style={styles.center}>
                    <Ionicons name="search-outline" size={60} color="#e5e7eb" />
                    <Text style={styles.emptyText}>Find your next favorite show</Text>
                </View>
            ) : (
                <FlatList
                    data={results}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <ShowCard show={item} onPress={() => {
                            playSound(item, results); 
                            navigation.navigate('Player', { show: item });
                        }} variant="list-modern" />
                    )}
                    contentContainerStyle={styles.list}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#22c55e',
    },
    searchContainer: {
        paddingHorizontal: 20,
        paddingBottom: 10,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f3f4f6',
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#1f2937',
    },
    list: {
        padding: 20,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        color: '#9ca3af',
        marginTop: 10,
        fontSize: 16,
    },
});
