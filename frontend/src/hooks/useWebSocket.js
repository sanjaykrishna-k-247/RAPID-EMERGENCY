import { useState, useRef, useCallback, useEffect } from 'react';
import { WS_URL } from '../utils/constants';

export default function useWebSocket() {
    const [connected, setConnected] = useState(false);
    const [messages, setMessages] = useState([]);
    const wsRef = useRef(null);
    const reconnectTimer = useRef(null);

    const queueRef = useRef([]);

    const connect = useCallback(() => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) return;

        const ws = new WebSocket(WS_URL);

        ws.onopen = () => {
            setConnected(true);
            console.log('WebSocket connected');

            // Process any queued messages
            if (queueRef.current.length > 0) {
                console.log(`Processing ${queueRef.current.length} queued messages`);
                queueRef.current.forEach(msg => {
                    ws.send(JSON.stringify(msg));
                });
                queueRef.current = [];
            }
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                setMessages(prev => [...prev, data]);
            } catch (err) {
                console.error('WS parse error', err);
            }
        };

        ws.onclose = () => {
            setConnected(false);
            console.log('WebSocket disconnected');
        };

        ws.onerror = (err) => {
            console.error('WebSocket error', err);
        };

        wsRef.current = ws;
    }, []);

    const disconnect = useCallback(() => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }
        if (reconnectTimer.current) {
            clearTimeout(reconnectTimer.current);
        }
        queueRef.current = [];
    }, []);

    const sendMessage = useCallback((data) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify(data));
        } else {
            // Queue message if connection is opening
            console.log('Queuing message - connection not ready');
            queueRef.current.push(data);
        }
    }, []);

    const sendTextChunk = useCallback((text) => {
        sendMessage({ type: 'text_chunk', text });
    }, [sendMessage]);

    const endCall = useCallback(() => {
        sendMessage({ type: 'end_call' });
    }, [sendMessage]);

    const clearMessages = useCallback(() => {
        setMessages([]);
    }, []);

    useEffect(() => {
        return () => disconnect();
    }, [disconnect]);

    return {
        connected,
        messages,
        connect,
        disconnect,
        sendTextChunk,
        sendMessage,
        endCall,
        clearMessages,
    };
}
