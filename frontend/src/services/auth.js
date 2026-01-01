import api, { setAuthToken } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const login = async (email, password) => {
    try {
        const response = await api.post('/auth/login', { email, password });
        const { token, user } = response.data;
        await AsyncStorage.setItem('token', token);
        await AsyncStorage.setItem('user', JSON.stringify(user));
        setAuthToken(token);
        return user;
    } catch (error) {
        throw error.response?.data?.error || 'Login failed';
    }
};

export const register = async (name, email, password) => {
    try {
        const response = await api.post('/auth/register', { name, email, password });
        const { token, user } = response.data;
        await AsyncStorage.setItem('token', token);
        await AsyncStorage.setItem('user', JSON.stringify(user));
        setAuthToken(token);
        return user;
    } catch (error) {
        throw error.response?.data?.error || 'Registration failed';
    }
};

export const logout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    setAuthToken(null);
};

export const checkAuth = async () => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
        setAuthToken(token);
        return true;
    }
    return false;
};
