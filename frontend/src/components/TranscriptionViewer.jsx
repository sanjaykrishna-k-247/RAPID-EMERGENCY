import { useEffect, useRef } from 'react';

export default function TranscriptionViewer({ transcription, isProcessing }) {
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [transcription.chunks]);

    // Filter out metadata JSON chunks
    const visibleChunks = (transcription.chunks || []).filter(chunk => {
        try {
            const parsed = JSON.parse(chunk);
            return parsed.type !== 'metadata';
        } catch (e) {
            return true;
        }
    });

    return (
        <div
            ref={scrollRef}
            style={{
                flex: 1,
                padding: '16px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                background: 'rgba(0,0,0,0.2)'
            }}
        >
            {visibleChunks.length === 0 ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dead)', flexDirection: 'column', gap: '8px' }}>
                    <div className="animate-pulse-slow" style={{ fontSize: '11px', fontWeight: 700, fontFamily: 'var(--font-technical)' }}>
                        WAITING_FOR_SIGNAL...
                    </div>
                </div>
            ) : (
                visibleChunks.map((chunk, idx) => (
                    <div
                        key={idx}
                        className="animate-slide-up"
                        style={{
                            fontSize: '13px',
                            lineHeight: 1.5,
                            color: idx === visibleChunks.length - 1 ? 'var(--text-vibrant)' : 'var(--text-standard)',
                            borderLeft: idx === visibleChunks.length - 1 ? '2px solid var(--accent-primary)' : '2px solid transparent',
                            paddingLeft: '12px',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        {chunk}
                    </div>
                ))
            )}

            {isProcessing && (
                <div style={{ display: 'flex', gap: '4px', paddingLeft: '12px', marginTop: '4px' }}>
                    <span className="status-dot animate-pulse-slow" style={{ background: 'var(--accent-primary)', width: '4px', height: '4px' }} />
                    <span className="status-dot animate-pulse-slow" style={{ background: 'var(--accent-primary)', width: '4px', height: '4px', animationDelay: '0.2s' }} />
                    <span className="status-dot animate-pulse-slow" style={{ background: 'var(--accent-primary)', width: '4px', height: '4px', animationDelay: '0.4s' }} />
                </div>
            )}
        </div>
    );
}
