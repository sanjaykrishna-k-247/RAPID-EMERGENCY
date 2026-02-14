import { FiCpu, FiDatabase, FiShuffle, FiMessageSquare, FiTrendingUp } from 'react-icons/fi';

export default function ArchitectureView() {
    return (
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '32px', height: '100%', overflowY: 'auto' }}>
            <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
                <div className="section-label" style={{ justifyContent: 'center' }}>Operational Framework v4</div>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '16px', color: 'var(--text-vibrant)', letterSpacing: '-0.02em', fontFamily: 'var(--font-display)' }}>
                    System <span style={{ color: 'var(--accent-primary)' }}>Architecture</span>
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6, fontFamily: 'var(--font-display)' }}>
                    A high-availability, multi-tier emergency triage engine designed for
                    sub-second latency and mission-critical decision support.
                </p>
            </div>

            <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '20px', maxWidth: '1200px', margin: '0 auto', width: '100%',
            }}>
                {/* Tier 1: Audio Processing */}
                <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{
                        width: '40px', height: '40px', borderRadius: '4px', background: 'var(--accent-primary-dim)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)',
                        border: '1px solid var(--border-active)'
                    }}>
                        <FiMessageSquare size={20} />
                    </div>
                    <div>
                        <div className="tech-label" style={{ marginBottom: '8px', color: 'var(--accent-primary)' }}>Tier_01: Ingestion</div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-vibrant)' }}>Transcription Core</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                            Real-time WebSocket pipeline handling multi-source audio signals.
                            Localized language detection and semantic preparation.
                        </p>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: 'auto' }}>
                        <span className="priority-badge" style={{ background: 'var(--bg-panel)', fontSize: '9px', border: '1px solid var(--border-standard)' }}>WS_STREAMING</span>
                        <span className="priority-badge" style={{ background: 'var(--bg-panel)', fontSize: '9px', border: '1px solid var(--border-standard)' }}>LANG_DETECT</span>
                    </div>
                </div>

                {/* Tier 2: AI Core */}
                <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{
                        width: '40px', height: '40px', borderRadius: '4px', background: 'rgba(139, 92, 246, 0.1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a78bfa',
                        border: '1px solid rgba(139, 92, 246, 0.3)'
                    }}>
                        <FiCpu size={20} />
                    </div>
                    <div>
                        <div className="tech-label" style={{ marginBottom: '8px', color: '#a78bfa' }}>Tier_02: Inference</div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-vibrant)' }}>AI Triage Engine</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                            Multi-model orchestration utilizing HF Transformers and Ollama
                            for contextual classification and emotion analysis.
                        </p>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: 'auto' }}>
                        <span className="priority-badge" style={{ background: 'var(--bg-panel)', fontSize: '9px', border: '1px solid var(--border-standard)' }}>LLAMA_3.2</span>
                        <span className="priority-badge" style={{ background: 'var(--bg-panel)', fontSize: '9px', border: '1px solid var(--border-standard)' }}>HF_BART</span>
                    </div>
                </div>

                {/* Tier 3: Dispatch Core */}
                <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{
                        width: '40px', height: '40px', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-success)',
                        border: '1px solid rgba(16, 185, 129, 0.3)'
                    }}>
                        <FiShuffle size={20} />
                    </div>
                    <div>
                        <div className="tech-label" style={{ marginBottom: '8px', color: 'var(--accent-success)' }}>Tier_03: Logistics</div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-vibrant)' }}>Routing & Logic</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                            Hybrid rule-engine mapping AI predictions to specific agency
                            protocols and life-saving instructions.
                        </p>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: 'auto' }}>
                        <span className="priority-badge" style={{ background: 'var(--bg-panel)', fontSize: '9px', border: '1px solid var(--border-standard)' }}>ESCALATION_ENGINE</span>
                        <span className="priority-badge" style={{ background: 'var(--bg-panel)', fontSize: '9px', border: '1px solid var(--border-standard)' }}>DISPATCH_API</span>
                    </div>
                </div>

                {/* Data Layer */}
                <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{
                        width: '40px', height: '40px', borderRadius: '4px', background: 'rgba(234, 179, 8, 0.1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-warning)',
                        border: '1px solid rgba(234, 179, 8, 0.3)'
                    }}>
                        <FiDatabase size={20} />
                    </div>
                    <div>
                        <div className="tech-label" style={{ marginBottom: '8px', color: 'var(--accent-warning)' }}>Data_Storage</div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-vibrant)' }}>Persistence Layer</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                            SQLite audit trails ensuring compliance and long-term
                            analytics tracking for training and optimization.
                        </p>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: 'auto' }}>
                        <span className="priority-badge" style={{ background: 'var(--bg-panel)', fontSize: '9px', border: '1px solid var(--border-standard)' }}>SQLAlchemy</span>
                        <span className="priority-badge" style={{ background: 'var(--bg-panel)', fontSize: '9px', border: '1px solid var(--border-standard)' }}>AUDIT_LOGS</span>
                    </div>
                </div>
            </div>

            <div className="glass-card" style={{
                marginTop: 'auto', padding: '24px', maxWidth: '1200px', margin: '0 auto', width: '100%',
                background: 'rgba(59, 130, 246, 0.02)', border: '1px solid var(--border-active)'
            }}>
                <div className="section-label" style={{ marginBottom: '20px', color: 'var(--accent-primary)' }}>Performance Benchmarks</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <span className="tech-label">Latency_Transcription</span>
                        <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-vibrant)', fontFamily: 'var(--font-technical)' }}>&lt; 500MS</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <span className="tech-label">Latency_Inference</span>
                        <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-vibrant)', fontFamily: 'var(--font-technical)' }}>&lt; 1.2S</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <span className="tech-label">Accuracy_Target</span>
                        <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-vibrant)', fontFamily: 'var(--font-technical)' }}>99.8%</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <span className="tech-label">Status_Live</span>
                        <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-success)', fontFamily: 'var(--font-technical)' }} className="animate-pulse-slow">OPERATIONAL</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
