import { useState, useEffect, useRef } from 'react';
import { FiPlay, FiSquare, FiChevronDown, FiType, FiZap } from 'react-icons/fi';
import { fetchSampleCalls } from '../api/client';

export default function CallSimulator({ onStartCall, onEndCall, callActive, wsConnected, sendTextChunk, sendMessage }) {
    const [samples, setSamples] = useState([]);
    const [selectedSample, setSelectedSample] = useState(null);
    const [customText, setCustomText] = useState('');
    const [mode, setMode] = useState('sample');
    const [streaming, setStreaming] = useState(false);
    const intervalRef = useRef(null);
    const wordIndexRef = useRef(0);

    useEffect(() => {
        fetchSampleCalls()
            .then(r => setSamples(r.data || []))
            .catch(() => setSamples([]));
    }, []);

    const startStreaming = () => {
        const text = mode === 'sample' ? selectedSample?.text : customText;
        if (!text || !text.trim()) return;

        onStartCall();
        setStreaming(true);
        wordIndexRef.current = 0;

        // Send metadata hints first
        if (mode === 'sample' && selectedSample) {
            sendMessage({
                type: 'metadata',
                location: selectedSample.location,
                risk: selectedSample.risk,
                coordinates: selectedSample.coordinates || null
            });
        }

        const words = text.split(/\s+/);
        const chunkSize = 5;

        intervalRef.current = setInterval(() => {
            const start = wordIndexRef.current;
            const end = Math.min(start + chunkSize, words.length);
            const chunk = words.slice(start, end).join(' ');

            if (chunk) sendTextChunk(chunk);
            wordIndexRef.current = end;

            if (end >= words.length) {
                clearInterval(intervalRef.current);
                setTimeout(() => {
                    setStreaming(false);
                    onEndCall();
                }, 1500);
            }
        }, 800);
    };

    const stopStreaming = () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setStreaming(false);
        onEndCall();
    };

    return (
        <div className="glass-card" style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '10px', flexShrink: 0 }}>
            {/* Header + Mode Toggle Row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FiZap size={14} color="var(--accent-warning)" />
                    <span className="tech-label" style={{ fontWeight: 800 }}>SIM_COMMAND</span>
                </div>

                <div style={{ display: 'flex', gap: '2px', background: 'var(--bg-panel)', borderRadius: '4px', padding: '2px', border: '1px solid var(--border-standard)' }}>
                    <button onClick={() => setMode('sample')} style={{
                        padding: '4px 8px', borderRadius: '2px', border: 'none', fontSize: '9px', fontWeight: 800,
                        background: mode === 'sample' ? 'var(--accent-primary-dim)' : 'transparent',
                        color: mode === 'sample' ? 'var(--accent-primary)' : 'var(--text-dead)', cursor: 'pointer',
                        fontFamily: 'var(--font-technical)'
                    }}>
                        SCENARIO
                    </button>
                    <button onClick={() => setMode('custom')} style={{
                        padding: '4px 8px', borderRadius: '2px', border: 'none', fontSize: '9px', fontWeight: 800,
                        background: mode === 'custom' ? 'var(--accent-primary-dim)' : 'transparent',
                        color: mode === 'custom' ? 'var(--accent-primary)' : 'var(--text-dead)', cursor: 'pointer',
                        fontFamily: 'var(--font-technical)'
                    }}>
                        CUSTOM
                    </button>
                </div>
            </div>

            {/* Selector */}
            {mode === 'sample' ? (
                <div style={{ position: 'relative' }}>
                    <select
                        value={selectedSample?.id || ''}
                        onChange={e => {
                            const s = samples.find(x => x.id === parseInt(e.target.value));
                            setSelectedSample(s || null);
                        }}
                        style={{
                            width: '100%', padding: '8px 30px 8px 10px', borderRadius: '4px',
                            border: '1px solid var(--border-standard)', background: 'rgba(0,0,0,0.2)',
                            color: 'var(--text-standard)', fontSize: '11px', fontFamily: 'var(--font-technical)',
                            appearance: 'none', cursor: 'pointer', outline: 'none', fontWeight: 600
                        }}
                    >
                        <option value="">SELECT_SIM_SCENARIO...</option>
                        {samples.map(s => (
                            <option key={s.id} value={s.id} style={{ background: 'var(--bg-card)' }}>{s.title.toUpperCase()}</option>
                        ))}
                    </select>
                    <FiChevronDown size={14} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dead)', pointerEvents: 'none' }} />
                </div>
            ) : (
                <textarea
                    value={customText}
                    onChange={e => setCustomText(e.target.value)}
                    placeholder="INPUT_TRANSCRIPT_DATA..."
                    style={{
                        width: '100%', height: '40px', padding: '8px 10px',
                        borderRadius: '4px', border: '1px solid var(--border-standard)',
                        background: 'rgba(0,0,0,0.2)', color: 'var(--text-standard)',
                        fontFamily: 'var(--font- तकनीकी)', fontSize: '11px', resize: 'none',
                        outline: 'none',
                    }}
                />
            )}

            {/* Action Button */}
            {!streaming ? (
                <button
                    className="btn btn-primary"
                    style={{ width: '100%', padding: '10px', justifyContent: 'center', fontSize: '11px', borderRadius: '4px', fontWeight: 900, fontFamily: 'var(--font-technical)', letterSpacing: '0.05em' }}
                    onClick={startStreaming}
                    disabled={callActive || (!selectedSample && !customText.trim())}
                >
                    <FiPlay size={12} />
                    INITIALIZE_CALL_STREAM
                </button>
            ) : (
                <button
                    className="btn"
                    style={{ width: '100%', padding: '10px', justifyContent: 'center', fontSize: '11px', borderRadius: '4px', fontWeight: 900, fontFamily: 'var(--font-technical)', background: 'var(--accent-danger)', color: 'white', border: 'none' }}
                    onClick={stopStreaming}
                >
                    <FiSquare size={12} />
                    TERMINATE_STREAM
                </button>
            )}

            {/* Status Link */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '9px', fontWeight: 700, fontFamily: 'var(--font-technical)', color: 'var(--text-dead)' }}>
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: wsConnected ? 'var(--accent-success)' : 'var(--accent-danger)' }} />
                WS_STATUS: {wsConnected ? 'CONNECTED' : 'OFFLINE'}
            </div>
        </div>
    );
}
