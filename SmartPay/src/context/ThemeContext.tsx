import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { Appearance, ColorSchemeName } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Theme types
export type ThemeMode = 'light' | 'dark' | 'system' | 'quiet-light' | 'solarized-light' | 'tokyo-night-light';

// Color definitions
export interface ThemeColors {
    // Background colors
    background: string;
    surface: string;
    card: string;

    // Text colors
    text: string;
    textSecondary: string;
    textTertiary: string;

    // Primary colors
    primary: string;
    primaryLight: string;
    primaryDark: string;

    // Status colors
    success: string;
    error: string;
    warning: string;
    info: string;

    // UI elements
    border: string;
    divider: string;
    shadow: string;
    overlay: string;

    // Interactive elements
    buttonText: string;
    link: string;
    disabled: string;
}

// Light Modern (Standard Light)
const lightColors: ThemeColors = {
    background: '#F5F5F5',
    surface: '#FFFFFF',
    card: '#FFFFFF',

    text: '#1E1E1E',
    textSecondary: '#666666',
    textTertiary: '#999999',

    primary: '#6C63FF',
    primaryLight: '#8B84FF',
    primaryDark: '#5449CC',

    success: '#2ECC71',
    error: '#E74C3C',
    warning: '#F1C40F',
    info: '#3498DB',

    border: '#E0E0E0',
    divider: '#EEEEEE',
    shadow: '#000000',
    overlay: 'rgba(0, 0, 0, 0.5)',

    buttonText: '#FFFFFF',
    link: '#6C63FF',
    disabled: '#CCCCCC',
};

// Quiet Light
const quietLightColors: ThemeColors = {
    background: '#F5F3F0', // Warm beige/grey
    surface: '#FBFBF9',
    card: '#FFFFFF',

    text: '#37352F', // Soft charcoal
    textSecondary: '#787672',
    textTertiary: '#9B9A97',

    primary: '#6C63FF',
    primaryLight: '#8B84FF',
    primaryDark: '#5449CC',

    success: '#40A02B',
    error: '#E64553',
    warning: '#DF8E1D',
    info: '#1E66F5',

    border: '#E0E0E0',
    divider: '#EBEBEB',
    shadow: '#000000',
    overlay: 'rgba(0, 0, 0, 0.5)',

    buttonText: '#FFFFFF',
    link: '#6C63FF',
    disabled: '#D4D4D4',
};

// Solarized Light
const solarizedLightColors: ThemeColors = {
    background: '#FDF6E3',
    surface: '#EEE8D5',
    card: '#EEE8D5',

    text: '#586E75', // Base01
    textSecondary: '#93A1A1', // Base1
    textTertiary: '#657B83', // Base00

    primary: '#268BD2', // Blue
    primaryLight: '#2AA198', // Cyan
    primaryDark: '#268BD2',

    success: '#859900',
    error: '#DC322F',
    warning: '#B58900',
    info: '#268BD2',

    border: '#E0E2E4',
    divider: '#D1D5D8',
    shadow: '#000000',
    overlay: 'rgba(0, 0, 0, 0.5)',

    buttonText: '#FDF6E3',
    link: '#268BD2',
    disabled: '#93A1A1',
};

// Tokyo Night Light
const tokyoNightLightColors: ThemeColors = {
    background: '#E1E2E7', // Storm / Moon
    surface: '#FDFDFE', // Storm / Moon Surface
    card: '#FFFFFF',

    text: '#343B58',
    textSecondary: '#565A6E',
    textTertiary: '#9699A3',

    primary: '#34548A', // Deep Blue
    primaryLight: '#7AA2F7',
    primaryDark: '#3D59A1',

    success: '#485E30',
    error: '#8C4351',
    warning: '#8F5E15',
    info: '#0F4B6E',

    border: '#D0D5E3',
    divider: '#D0D5E3',
    shadow: '#000000',
    overlay: 'rgba(0, 0, 0, 0.5)',

    buttonText: '#FFFFFF',
    link: '#34548A',
    disabled: '#A9B1D6',
};

// Dark theme colors (Standard Dark)
const darkColors: ThemeColors = {
    background: '#121212',
    surface: '#1E1E1E',
    card: '#2C2C2C',

    text: '#FFFFFF',
    textSecondary: '#AAAAAA',
    textTertiary: '#888888',

    primary: '#6C63FF',
    primaryLight: '#8B84FF',
    primaryDark: '#5449CC',

    success: '#2ECC71',
    error: '#E74C3C',
    warning: '#F1C40F',
    info: '#3498DB',

    border: '#3A3A3A',
    divider: '#2C2C2C',
    shadow: '#000000',
    overlay: 'rgba(0, 0, 0, 0.7)',

    buttonText: '#FFFFFF',
    link: '#8B84FF',
    disabled: '#555555',
};

// Theme context type
interface ThemeContextType {
    themeMode: ThemeMode;
    colors: ThemeColors;
    isDark: boolean;
    setThemeMode: (mode: ThemeMode) => void;
}

// Create context
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Theme provider props
interface ThemeProviderProps {
    children: ReactNode;
}

// Theme provider component
export function ThemeProvider({ children }: ThemeProviderProps) {
    const [themeMode, setThemeModeState] = useState<ThemeMode>('dark');
    const [systemColorScheme, setSystemColorScheme] = useState<ColorSchemeName>(
        Appearance.getColorScheme()
    );

    // Load saved theme preference on mount
    useEffect(() => {
        loadThemePreference();

        // Listen for system theme changes
        const subscription = Appearance.addChangeListener(({ colorScheme }) => {
            setSystemColorScheme(colorScheme);
        });

        return () => subscription.remove();
    }, []);

    // Load theme preference from storage
    const loadThemePreference = async () => {
        try {
            const savedTheme = await AsyncStorage.getItem('themeMode');
            if (savedTheme) {
                setThemeModeState(savedTheme as ThemeMode);
            }
        } catch (error) {
            console.error('Error loading theme preference:', error);
        }
    };

    // Save theme preference
    const setThemeMode = async (mode: ThemeMode) => {
        try {
            await AsyncStorage.setItem('themeMode', mode);
            setThemeModeState(mode);
        } catch (error) {
            console.error('Error saving theme preference:', error);
        }
    };

    // Determine actual theme to use
    const getActualTheme = (): 'dark' | 'light' | 'light-variant' => {
        if (themeMode === 'system') {
            return systemColorScheme === 'dark' ? 'dark' : 'light';
        }
        if (themeMode === 'dark') {
            return 'dark';
        }
        // All others are treated as light variants
        return 'light-variant';
    };

    const actualTheme = getActualTheme();
    const isDark = actualTheme === 'dark';

    // Select colors based on specific mode
    let colors: ThemeColors;
    if (themeMode === 'system') {
        colors = systemColorScheme === 'dark' ? darkColors : lightColors;
    } else if (themeMode === 'dark') {
        colors = darkColors;
    } else if (themeMode === 'quiet-light') {
        colors = quietLightColors;
    } else if (themeMode === 'solarized-light') {
        colors = solarizedLightColors;
    } else if (themeMode === 'tokyo-night-light') {
        colors = tokyoNightLightColors;
    } else {
        // Default light / 'light'
        colors = lightColors;
    }

    const value: ThemeContextType = {
        themeMode,
        colors,
        isDark,
        setThemeMode,
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
}

// Custom hook to use theme
export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}

// Export colors for direct access if needed
export { lightColors, darkColors };
