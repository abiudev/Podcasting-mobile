import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';

export const ShowCard = ({ show, onPress, variant = 'list' }) => {
    const { colors, gradients, isDarkMode } = useTheme();
    
    const title = show.title || show.name;
    const author = show.author || show.publisher;
    const image = show.image || (show.images && show.images[0]?.url) || 'https://images.unsplash.com/photo-1478737270239-2fccd2cdea0b?w=800';

    
    if (variant === 'grid') {
        return (
            <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
                <LinearGradient
                    colors={gradients.cardBorder}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.gradientBorder}
                >
                    <View style={[styles.gridCardInner, { backgroundColor: colors.surface }]}>
                        <Image source={{ uri: image }} style={styles.gridImage} />
                        <View style={styles.gridInfo}>
                            <Text style={[styles.gridTitle, { color: colors.text }]} numberOfLines={1}>{title}</Text>
                        </View>
                        <View style={styles.gridPlayCircle}>
                            <Text style={styles.playIconArrow}>▶</Text>
                        </View>
                    </View>
                </LinearGradient>
            </TouchableOpacity>
        );
    }

    
    if (variant === 'list-modern') {
        return (
            <TouchableOpacity 
                style={[styles.modernCard, { backgroundColor: colors.surface, borderColor: colors.border }]} 
                onPress={onPress}
            >
                <Image source={{ uri: image }} style={styles.modernImage} />
                <View style={styles.modernInfo}>
                    <Text style={[styles.modernTitle, { color: colors.text }]} numberOfLines={1}>{title}</Text>
                    <Text style={[styles.modernAuthor, { color: colors.textSecondary }]} numberOfLines={1}>{author}</Text>
                </View>
                <View style={styles.arrowContainer}>
                     <Text style={{ color: colors.textSecondary }}>›</Text>
                </View>
            </TouchableOpacity>
        );
    }

    
    return (
        <TouchableOpacity 
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]} 
            onPress={onPress}
        >
            <Image source={{ uri: image }} style={styles.image} />
            <View style={styles.info}>
                <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>{title}</Text>
                <Text style={[styles.author, { color: colors.textSecondary }]} numberOfLines={1}>{author}</Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    
    card: {
        flexDirection: 'row',
        padding: 12,
        marginBottom: 12,
        borderRadius: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
        borderWidth: 1,
    },
    image: {
        width: 80,
        height: 80,
        borderRadius: 8,
    },
    info: {
        flex: 1,
        marginLeft: 12,
        justifyContent: 'center',
    },
    title: {
        fontSize: 15,
        fontWeight: '700',
        marginBottom: 4,
    },
    author: {
        fontSize: 13,
    },
    
    
    gradientBorder: {
        padding: 1.5, 
        borderRadius: 14,
        marginBottom: 10,
    },
    gridCardInner: {
        backgroundColor: '#121212', 
        borderRadius: 13,
        overflow: 'hidden',
        position: 'relative',
    },
    gridImage: {
        width: '100%',
        height: 100, 
        resizeMode: 'cover',
    },
    gridInfo: {
        padding: 6,
    },
    gridTitle: {
        fontSize: 10, 
        fontWeight: '700',
        color: '#fff',
        textAlign: 'center',
    },
    gridPlayCircle: {
        position: 'absolute',
        top: 5,
        right: 5,
        backgroundColor: 'rgba(29, 185, 84, 0.9)',
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    playIconArrow: {
        color: '#000',
        fontSize: 10,
        marginLeft: 1.5,
    },

    
    modernCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        marginBottom: 12,
        borderRadius: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
        borderWidth: 1,
    },
    modernImage: {
        width: 50,
        height: 50,
        borderRadius: 12,
    },
    modernInfo: {
        flex: 1,
        marginLeft: 15,
        justifyContent: 'center',
    },
    modernTitle: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    modernAuthor: {
        fontSize: 13,
    },
    arrowContainer: {
        paddingHorizontal: 5,
    },
});
