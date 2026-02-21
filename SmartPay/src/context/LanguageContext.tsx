import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { translateText, translateBatch } from '../services/groqService';

type LanguageContextType = {
    language: string;
    setLanguage: (lang: string) => void;
    translate: (text: string) => Promise<string>;
    getCachedTranslation: (text: string) => string | null;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
    const [language, setLanguageState] = useState('en');
    const [translations, setTranslations] = useState<Record<string, Record<string, string>>>({}); // { 'ta': { 'Hello': 'Vanakkam' } }

    // Batching queue
    const queueRef = useRef<{ text: string; resolve: (val: string) => void }[]>([]);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        loadLanguage();
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    const loadLanguage = async () => {
        try {
            const savedLanguage = await AsyncStorage.getItem('user_language');
            if (savedLanguage) {
                setLanguageState(savedLanguage);
            }
        } catch (error) {
            console.error('Error loading language:', error);
        }
    };

    const setLanguage = async (lang: string) => {
        setLanguageState(lang);
        try {
            await AsyncStorage.setItem('user_language', lang);
        } catch (error) {
            console.error('Error saving language:', error);
        }
    };

    const getCachedTranslation = (text: string): string | null => {
        if (language === 'en') return text;
        return translations[language]?.[text] || null;
    };

    const isProcessingRef = useRef(false);

    const processQueue = async () => {
        if (isProcessingRef.current) return;

        isProcessingRef.current = true;

        try {
            while (queueRef.current.length > 0) {
                const currentQueue = [...queueRef.current];
                queueRef.current = []; // Clear queue immediately

                const uniqueTexts = Array.from(new Set(currentQueue.map(item => item.text)));

                if (uniqueTexts.length === 0) continue;

                const langNameMap: Record<string, string> = {
                    'hi': 'Hindi',
                    'kn': 'Kannada',
                    'ta': 'Tamil',
                    'te': 'Telugu',
                    'ml': 'Malayalam',
                    'mr': 'Marathi',
                    'gu': 'Gujarati',
                    'bn': 'Bengali',
                    'pa': 'Punjabi'
                };
                const targetLangName = langNameMap[language] || language;
                const CHUNK_SIZE = 10;

                for (let i = 0; i < uniqueTexts.length; i += CHUNK_SIZE) {
                    if (i > 0) {
                        // Wait 2 seconds between chunks to respect rate limits
                        await new Promise(resolve => setTimeout(resolve, 2000));
                    }

                    const chunk = uniqueTexts.slice(i, i + CHUNK_SIZE);

                    try {
                        console.log(`Batch translating chunk ${Math.floor(i / CHUNK_SIZE) + 1} (${chunk.length} items) to ${targetLangName}`);
                        const translatedChunk = await translateBatch(chunk, targetLangName);

                        const translationMap: Record<string, string> = {};
                        chunk.forEach((text, index) => {
                            translationMap[text] = translatedChunk[index] || text;
                        });

                        // Update cache
                        setTranslations(prev => ({
                            ...prev,
                            [language]: {
                                ...(prev[language] || {}),
                                ...translationMap
                            }
                        }));

                        // Resolve promises for items in this chunk
                        currentQueue.forEach(item => {
                            if (translationMap[item.text] !== undefined) {
                                item.resolve(translationMap[item.text]);
                            }
                        });

                    } catch (error) {
                        console.error('Chunk translation failed:', error);
                        // Fallback: resolve with original text for this chunk's items
                        chunk.forEach(text => {
                            currentQueue.filter(q => q.text === text).forEach(q => q.resolve(text));
                        });
                    }
                }
            }
        } finally {
            isProcessingRef.current = false;
        }
    };

    const translate = async (text: string): Promise<string> => {
        if (language === 'en' || !text) return text;

        // Check cache (in-memory) first and return immediately if found
        if (translations[language]?.[text]) {
            return translations[language][text];
        }

        return new Promise((resolve) => {
            // Add to queue
            queueRef.current.push({ text, resolve });

            // Debounce
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            timeoutRef.current = setTimeout(processQueue, 100); // Wait 100ms to collect requests
        });
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, translate, getCachedTranslation }}>
            {children}
        </LanguageContext.Provider>
    );
};
