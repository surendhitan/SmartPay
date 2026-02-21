import React from 'react';
import { Text, TextProps, ActivityIndicator, View } from 'react-native';
import { useTranslation } from '../hooks/useTranslation';
import { useTheme } from '../context/ThemeContext';

interface TranslatedTextProps extends TextProps {
    text: string;
    showLoading?: boolean;
}

export const TranslatedText = ({ text, style, showLoading = false, ...props }: TranslatedTextProps) => {
    const { t, loading } = useTranslation(text);
    const { colors } = useTheme();

    if (loading && showLoading) {
        return <ActivityIndicator size="small" color={colors.primary} />;
    }

    return (
        <Text style={style} {...props}>
            {t}
        </Text>
    );
};
