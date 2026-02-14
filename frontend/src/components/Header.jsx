import { useState, useEffect } from 'react';
import { FiRadio, FiActivity, FiWifi, FiWifiOff, FiBell } from 'react-icons/fi';
import { checkOllama } from '../api/client';

export default function Header({ callActive, isProcessing }) {
    const [time, setTime] = useState(new Date());
    const [ollamaOk, setOllamaOk] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        checkOllama().then(r => setOllamaOk(r.data.connected)).catch(() => setOllamaOk(false));
        const interval = setInterval(() => {
            checkOllama().then(r => setOllamaOk(r.data.connected)).catch(() => setOllamaOk(false));
        }, 15000);
        return () => clearInterval(interval);
    }, []);

    return (
        <header style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 24px', height: '64px', background: 'var(--bg-app)',
            borderBottom: '1px solid var(--border-standard)',
            zIndex: 100,
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                    width: '32px', height: '32px', borderRadius: '4px',
                    background: 'var(--accent-primary)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', fontSize: '16px',
                    boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)'
                }}>
                    <FiRadio color="white" />
                </div>
                <div>
                    <h1 style={{ fontSize: '1rem', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text-vibrant)', textTransform: 'uppercase', fontFamily: 'var(--font-technical)' }}>
                        RAPID <span style={{ color: 'var(--accent-primary)' }}>Emergency</span>
                    </h1>
                    <div style={{ fontSize: '9px', color: 'var(--text-dead)', letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 700, marginTop: '2px' }}>
                        Command & Triage Interface v4.0.2
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                {/* Stats */}
                <div style={{ display: 'flex', gap: '24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <span className="tech-label">Ollama LLM</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600 }}>
                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: ollamaOk ? 'var(--accent-success)' : 'var(--accent-danger)' }} />
                            <span style={{ color: ollamaOk ? 'var(--text-standard)' : 'var(--accent-danger)' }}>{ollamaOk ? 'OPERATIONAL' : 'OFFLINE'}</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <span className="tech-label">Local Time</span>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-standard)', fontFamily: 'var(--font-technical)' }}>
                            {time.toLocaleTimeString([], { hour12: false })}
                        </div>
                    </div>
                </div>

                {/* Call Status Overlay */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {callActive ? (
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px',
                            borderRadius: '4px', background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                        }}>
                            <FiActivity size={14} color="var(--accent-danger)" className="animate-pulse-slow" />
                            <span style={{ fontSize: '10px', color: 'var(--accent-danger)', fontWeight: 800, letterSpacing: '0.05em', fontFamily: 'var(--font-technical)' }}>LIVE INCIDENT</span>
                        </div>
                    ) : (
                        <div style={{
                            fontSize: '10px', color: 'var(--text-dead)', fontWeight: 600, letterSpacing: '0.05em', fontFamily: 'var(--font-technical)',
                            padding: '6px 12px', border: '1px solid var(--border-subtle)', borderRadius: '4px'
                        }}>
                            STANDBY MODE
                        </div>
                    )}
                </div>

                <div style={{ color: 'var(--text-dead)', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = 'var(--text-muted)'} onMouseLeave={e => e.target.style.color = 'var(--text-dead)'}>
                    <FiBell size={18} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: '16px', borderLeft: '1px solid var(--border-standard)' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--bg-card-hover)', border: '1px solid var(--border-standard)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700, color: 'var(--accent-primary)' }}>
                        DP
                    </div>
                </div>
            </div>
        </header>
    );
}
