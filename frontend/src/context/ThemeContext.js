import React, { createContext, useState, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
    const systemColorScheme = useColorScheme();
    const [isDarkMode, setIsDarkMode] = useState(systemColorScheme === 'dark');

    useEffect(() => {
        const loadTheme = async () => {
            const savedTheme = await AsyncStorage.getItem('userTheme');
            if (savedTheme !== null) {
                setIsDarkMode(savedTheme === 'dark');
            }
        };
        loadTheme();
    }, []);

    const toggleTheme = async () => {
        const newMode = !isDarkMode;
        setIsDarkMode(newMode);
        await AsyncStorage.setItem('userTheme', newMode ? 'dark' : 'light');
    };

    const theme = {
        isDarkMode,
        toggleTheme,
        colors: isDarkMode ? darkColors : lightColors,
        gradients: isDarkMode ? darkGradients : lightGradients,
    };

    return (
        <ThemeContext.Provider value={theme}>
            {children}
        </ThemeContext.Provider>
    );
};

const lightColors = {
    background: '#ffffff',
    surface: '#f9fafb',
    text: '#1f2937',
    textSecondary: '#6b7280',
    primary: '#1DB954',
    border: '#e5e7eb',
    card: '#ffffff',
};

const darkColors = {
    background: '#000000',
    surface: '#121212',
    text: '#ffffff',
    textSecondary: '#b3b3b3',
    primary: '#1DB954',
    border: '#333333',
    card: '#121212',
};

const lightGradients = {
    mainBg: ['#f0fff4', '#ffffff', '#ffffff'],
    cardBorder: ['#1DB954', '#e5e7eb'],
    header: ['#1DB954', '#1f2937'],
};

const darkGradients = {
    mainBg: ['#000000', '#000000'],
    cardBorder: ['#1DB954', '#333333'],
    header: ['#1DB954', '#ffffff'],
};
