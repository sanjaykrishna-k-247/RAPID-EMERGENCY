import { useState, useCallback, useEffect } from 'react';

const initialState = {
    transcription: { text: '', language: 'en', language_name: 'English', confidence: 0, word_count: 0, chunks: [] },
    classification: { emergency_types: [], type_scores: {}, classification_confidence: 0 },
    emotion: { emotions: {}, dominant_emotion: 'neutral', emotion_confidence: 0 },
    priority: { priority_level: 'Low', priority_score: 0, risk_flags: [] },
    routing: { service_type: '', reasoning: '' },
    entities: { location: '', victim_count: 0, injuries: [], threats: [], caller_name: '' },
    summary: '',
    llm_analysis: {},
    instructions: [],
    sentiment_history: [],
    confidence: { overall: 0, transcription: 0, classification: 0, emotion: 0, human_review_needed: false },
    isProcessing: false,
    callActive: false,
    callStartTime: null,
};

export default function useTriageData(wsMessages) {
    const [triageData, setTriageData] = useState(initialState);

    useEffect(() => {
        if (!wsMessages || wsMessages.length === 0) return;
        const latest = wsMessages[wsMessages.length - 1];
        if (!latest || !latest.stage) return;

        setTriageData(prev => {
            const next = { ...prev, isProcessing: true };

            switch (latest.stage) {
                case 'transcription':
                    next.transcription = {
                        ...prev.transcription,
                        text: latest.data.text || prev.transcription.text,
                        language: latest.data.language || prev.transcription.language,
                        language_name: latest.data.language_name || prev.transcription.language_name,
                        confidence: latest.data.confidence || prev.transcription.confidence,
                        word_count: latest.data.word_count || prev.transcription.word_count,
                        chunks: [...prev.transcription.chunks, latest.data.chunk].filter(Boolean),
                    };
                    break;
                case 'classification':
                    next.classification = { ...prev.classification, ...latest.data };
                    break;
                case 'emotion':
                    next.emotion = { ...prev.emotion, ...latest.data };
                    break;
                case 'priority':
                    next.priority = { ...prev.priority, ...latest.data };
                    break;
                case 'routing':
                    next.routing = { ...prev.routing, ...latest.data };
                    break;
                case 'entities':
                    next.entities = { ...prev.entities, ...latest.data };
                    break;
                case 'summary':
                    next.summary = latest.data.summary || '';
                    break;
                case 'llm_analysis':
                    next.llm_analysis = latest.data || {};
                    break;
                case 'instructions':
                    next.instructions = latest.data.instructions || [];
                    next.sentiment_history = latest.data.sentiment_history || [];
                    break;
                case 'confidence':
                    next.confidence = { ...prev.confidence, ...latest.data };
                    break;
                case 'complete':
                    next.isProcessing = false;
                    next.callActive = false;
                    break;
                case 'error':
                    next.isProcessing = false;
                    break;
                default:
                    break;
            }
            return next;
        });
    }, [wsMessages]);

    const reset = useCallback(() => {
        setTriageData(initialState);
    }, []);

    const startCall = useCallback(() => {
        setTriageData(prev => ({ ...initialState, callActive: true, callStartTime: Date.now(), isProcessing: true }));
    }, []);

    const endCallState = useCallback(() => {
        setTriageData(prev => ({ ...prev, callActive: false, isProcessing: false }));
    }, []);

    return { triageData, reset, startCall, endCallState };
}
