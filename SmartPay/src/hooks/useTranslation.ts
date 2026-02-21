import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';

export const useTranslation = (text: string) => {
    const { language, translate, getCachedTranslation } = useLanguage();
    const [translatedText, setTranslatedText] = useState(text);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (language === 'en') {
            setTranslatedText(text);
            return;
        }

        const cached = getCachedTranslation(text);
        if (cached) {
            setTranslatedText(cached);
            return;
        }

        let isMounted = true;
        setLoading(true);

        translate(text).then((result) => {
            if (isMounted) {
                setTranslatedText(result);
                setLoading(false);
            }
        });

        return () => {
            isMounted = false;
        };
    }, [text, language, translate, getCachedTranslation]);

    return { t: translatedText, loading };
};
