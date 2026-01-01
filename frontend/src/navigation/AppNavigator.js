import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LoginScreen, RegisterScreen, HomeScreen, SearchScreen, PlayerScreen, CategoriesScreen } from '../screens';
import { checkAuth } from '../services/auth';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();


const LibraryScreen = () => <View><SearchScreen navigation={{navigate:()=>{}}} /></View>; 
const AccountScreen = () => <View><LoginScreen navigation={{navigate:()=>{}}} /></View>; 

const HomeTabs = () => (
    <Tab.Navigator
        screenOptions={({ route }) => ({
            headerShown: false,
            tabBarIcon: ({ focused, color, size }) => {
                let iconName;
                if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
                else if (route.name === 'Categories') iconName = focused ? 'apps' : 'apps-outline';
                else if (route.name === 'Library') iconName = focused ? 'library' : 'library-outline';
                else if (route.name === 'Account') iconName = focused ? 'person' : 'person-outline';
                return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: '#22c55e',
            tabBarInactiveTintColor: 'gray',
        })}
    >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Categories" component={CategoriesScreen} />
        <Tab.Screen name="Library" component={SearchScreen} />
        <Tab.Screen name="Account" component={LoginScreen} /> 
    </Tab.Navigator>
);

import { MiniPlayer } from '../components/MiniPlayer';
import usePlayerStore from '../store/playerStore';

const AppNavigator = () => {
    const [isLoading, setIsLoading] = useState(true);
    const { setupAudio, loadHistory } = usePlayerStore();
    
    useEffect(() => {
        const check = async () => {
            await setupAudio();
            await loadHistory();
            await checkAuth();
            setIsLoading(false);
        };
        check();
    }, []);

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#22c55e" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <View style={{ flex: 1 }}>
                <Stack.Navigator 
                    initialRouteName="MainTabs" 
                    screenOptions={{ headerShown: false }}
                >
                    <Stack.Screen name="MainTabs" component={HomeTabs} />
                    <Stack.Screen name="Search" component={SearchScreen} />
                    <Stack.Screen name="Player" component={PlayerScreen} options={{ presentation: 'modal' }} />
                    <Stack.Screen name="Login" component={LoginScreen} options={{ presentation: 'modal' }} />
                    <Stack.Screen name="Register" component={RegisterScreen} options={{ presentation: 'modal' }} />
                </Stack.Navigator>
                <MiniPlayer />
            </View>
        </NavigationContainer>
  );
};

export default AppNavigator;
