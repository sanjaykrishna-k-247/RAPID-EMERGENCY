/* API base URL and WebSocket URL */
export const API_BASE = '';
export const WS_URL = `ws://${window.location.hostname}:8000/ws/call`;

export const EMERGENCY_TYPES = ['Medical', 'Fire', 'Police', 'Rescue', 'Traffic', 'Other'];

export const PRIORITY_LEVELS = ['Critical', 'High', 'Medium', 'Low'];

export const SERVICE_TYPES = ['Police', 'Fire', 'EMS', 'Multi-agency'];

export const PRIORITY_COLORS = {
    Critical: { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.12)', border: 'rgba(239, 68, 68, 0.3)' },
    High: { color: '#f97316', bg: 'rgba(249, 115, 22, 0.12)', border: 'rgba(249, 115, 22, 0.3)' },
    Medium: { color: '#eab308', bg: 'rgba(234, 179, 8, 0.12)', border: 'rgba(234, 179, 8, 0.3)' },
    Low: { color: '#22c55e', bg: 'rgba(34, 197, 94, 0.12)', border: 'rgba(34, 197, 94, 0.3)' },
};

export const SERVICE_COLORS = {
    Police: '#6366f1',
    Fire: '#ef4444',
    EMS: '#22c55e',
    'Multi-agency': '#f59e0b',
};

export const SERVICE_ICONS = {
    Police: '🚔',
    Fire: '🚒',
    EMS: '🚑',
    'Multi-agency': '🚨',
};

export const EMOTION_ICONS = {
    fear: '😨',
    anger: '😡',
    sadness: '😢',
    joy: '😊',
    surprise: '😲',
    disgust: '🤢',
    neutral: '😐',
};

export const EMOTION_COLORS = {
    fear: '#ef4444',
    anger: '#f97316',
    sadness: '#3b82f6',
    joy: '#22c55e',
    surprise: '#eab308',
    disgust: '#8b5cf6',
    neutral: '#64748b',
};
