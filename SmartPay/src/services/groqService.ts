// API key loaded from environment variable - never hardcode secrets in source code
export const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY || '';

interface TranslationResponse {
    translatedText: string;
    error?: string;
}

const fetchWithRetry = async (url: string, options: RequestInit, retries = 3, backoff = 1000): Promise<Response> => {
    try {
        const response = await fetch(url, options);

        if (response.status === 429 && retries > 0) {
            let waitTime = backoff;
            try {
                // Try to get wait time from error body since headers might be missing
                const clone = response.clone();
                const errData = await clone.json();
                if (errData?.error?.message) {
                    const matchIds = errData.error.message.match(/try again in (\d+)ms/);
                    if (matchIds) {
                        waitTime = parseInt(matchIds[1], 10) + 500; // Add buffer
                    } else {
                        const matchSec = errData.error.message.match(/try again in (\d+\.?\d*)s/);
                        if (matchSec) {
                            waitTime = parseFloat(matchSec[1]) * 1000 + 500;
                        }
                    }
                }
            } catch (e) {
                console.warn('Failed to parse error response for retry time');
            }

            console.log(`Rate limit hit. Retrying in ${waitTime}ms... (${retries} retries left)`);
            await new Promise(resolve => setTimeout(resolve, waitTime));
            return fetchWithRetry(url, options, retries - 1, waitTime * 1.5); // Increase backoff slightly
        }

        return response;
    } catch (error) {
        if (retries > 0) {
            console.log(`Network error. Retrying in ${backoff}ms... (${retries} retries left)`);
            await new Promise(resolve => setTimeout(resolve, backoff));
            return fetchWithRetry(url, options, retries - 1, backoff * 2);
        }
        throw error;
    }
};

export const translateText = async (text: string, targetLanguage: string): Promise<TranslationResponse> => {
    try {
        const response = await fetchWithRetry('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${GROQ_API_KEY}`
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    {
                        role: "system",
                        content: `You are a helpful translator. Translate the following text to ${targetLanguage}. Return ONLY the translated text, no explanations or other words.`
                    },
                    {
                        role: "user",
                        content: text
                    }
                ],
                temperature: 0.3,
                max_tokens: 1000 // Keep smaller for single text
            })
        });

        const data = await response.json();

        if (data.choices && data.choices.length > 0) {
            return { translatedText: data.choices[0].message.content.trim() };
        } else {
            console.error('Groq API Error:', data);
            return { translatedText: text, error: 'Translation failed' };
        }
    } catch (error) {
        console.error('Translation Service Error:', error);
        return { translatedText: text, error: 'Network error' };
    }
};

export const translateBatch = async (texts: string[], targetLanguage: string): Promise<string[]> => {
    try {
        const response = await fetchWithRetry('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${GROQ_API_KEY}`
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    {
                        role: "system",
                        content: `You are a helpful translator. Translate the following array of texts to ${targetLanguage}. Return a RAW JSON array of strings containing ONLY the translated texts in the same order. Do not use markdown code blocks. Do not add any explanations. Example input: ["Hello", "World"] -> Output: ["Vanakkam", "Ulagam"]`
                    },
                    {
                        role: "user",
                        content: JSON.stringify(texts)
                    }
                ],
                temperature: 0.1,
                max_tokens: 4096
            })
        });

        const data = await response.json();

        if (data.choices && data.choices.length > 0) {
            let content = data.choices[0].message.content.trim();
            // Clean up code blocks if present
            content = content.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');

            // Extract JSON array if implied
            const firstBracket = content.indexOf('[');
            const lastBracket = content.lastIndexOf(']');
            if (firstBracket !== -1 && lastBracket !== -1) {
                content = content.substring(firstBracket, lastBracket + 1);
            }

            try {
                const parsed = JSON.parse(content);
                if (Array.isArray(parsed) && parsed.length === texts.length) {
                    return parsed;
                }
                console.error('Groq API returned invalid JSON structure:', content);
                return texts; // Fallback to original
            } catch (e) {
                console.error('Failed to parse Groq response:', content);
                return texts; // Fallback
            }
        } else {
            console.error('Groq API Error:', data);
            return texts; // Fallback
        }
    } catch (error) {
        console.error('Translation Batch Service Error:', error);
        return texts; // Fallback
    }
};
