import { FiActivity, FiEdit3, FiAlertTriangle, FiTarget, FiCornerDownRight } from 'react-icons/fi';
import { FaUserShield, FaFire, FaAmbulance, FaLifeRing, FaCarCrash } from 'react-icons/fa';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';

const PRIORITY_COLORS = {
    Critical: 'var(--accent-danger)',
    High: 'var(--accent-warning)',
    Medium: '#eab308',
    Low: 'var(--accent-success)',
};

const SERVICE_ICONS = {
    Police: FaUserShield,
    Fire: FaFire,
    Medical: FaAmbulance,
    Rescue: FaLifeRing,
    Traffic: FaCarCrash,
    "Multi-Agency": FaUserShield,
};

export default function TriageCard({ classification, priority, routing, entities, summary, sentiment_history }) {
    const pLevel = priority.priority_level || 'Low';
    const hasData = classification.emergency_types?.length > 0;

    // Determine which icon component to use
    const ServiceIcon = SERVICE_ICONS[routing.service_type] || FiAlertTriangle;

    if (!hasData) {
        return (
            <div className="glass-card" style={{ padding: '24px', textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <FiAlertTriangle size={32} color="var(--text-dead)" style={{ marginBottom: '12px', alignSelf: 'center' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600, fontFamily: 'var(--font-technical)' }}>
                    INIT_TRIAGE_PENDING
                </p>
                <p style={{ color: 'var(--text-dead)', fontSize: '0.78rem', marginTop: '4px' }}>
                    Awaiting voice stream ingestion...
                </p>
            </div>
        );
    }

    return (
        <div className="glass-card animate-slide-up" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Intel Banner */}
            <div style={{
                padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid var(--border-subtle)',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className={`priority-badge badge-${pLevel.toLowerCase()}`} style={{ fontSize: '11px' }}>
                        {pLevel.toUpperCase()}
                    </span>
                </div>

                {/* Emotion Badge - High Visibility */}
                <div style={{
                    padding: '4px 10px', background: 'var(--bg-panel)', border: '1px solid var(--border-active)',
                    borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '8px'
                }}>
                    <FiActivity size={12} color="var(--accent-tactical-blue)" className="animate-pulse-slow" />
                    <span className="tech-label" style={{ color: 'var(--accent-tactical-blue)', letterSpacing: '0.1em' }}>
                        MOOD: {(classification.emotion || 'DISTRESSED').toUpperCase()}
                    </span>
                </div>
            </div>

            {/* Mood Telemetry (Sparkline) */}
            {sentiment_history && sentiment_history.length > 0 && (
                <div style={{ height: '50px', background: 'rgba(0,0,0,0.2)', position: 'relative', borderBottom: '1px solid var(--border-subtle)' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={sentiment_history}>
                            <defs>
                                <linearGradient id="colorDistress" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--accent-tactical-blue)" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="var(--accent-tactical-blue)" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Area
                                type="monotone"
                                dataKey="confidence"
                                stroke="var(--accent-tactical-blue)"
                                fillOpacity={1}
                                fill="url(#colorDistress)"
                                strokeWidth={2}
                                isAnimationActive={false}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}

            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px', flex: 1, overflowY: 'auto' }}>
                {/* Classification & Risk Type */}
                <div style={{ display: 'flex', gap: '24px' }}>
                    <div style={{ flex: 1 }}>
                        <div className="section-label">Incident Classification</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {classification.emergency_types.map((type, i) => (
                                <div key={i} style={{
                                    padding: '4px 10px', borderRadius: '2px',
                                    background: 'var(--bg-card-hover)', border: '1px solid var(--border-standard)',
                                    fontSize: '11px', fontWeight: 800, color: 'var(--text-vibrant)',
                                    display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-technical)'
                                }}>
                                    {type.toUpperCase()}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Dispatch Target - Tactical Design */}
                <div style={{
                    padding: '20px', borderRadius: '4px',
                    background: 'var(--accent-primary-dim)', border: '1px solid var(--border-active)',
                    position: 'relative', minHeight: '100px', display: 'flex', flexDirection: 'column', justifyContent: 'center'
                }}>
                    <div style={{ position: 'absolute', top: 0, right: 0, padding: '4px 8px', background: 'var(--accent-primary)', color: 'white', fontSize: '9px', fontWeight: 900, fontFamily: 'var(--font-technical)' }}>
                        TARGET_LOCKED
                    </div>
                    <div className="section-label" style={{ color: 'var(--accent-primary)', opacity: 1, marginBottom: '8px' }}>Tactical Routing Target</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <ServiceIcon size={28} />
                        <span style={{ fontWeight: 800, fontSize: '16px', color: 'var(--text-vibrant)', fontFamily: 'var(--font-technical)', letterSpacing: '0.05em' }}>
                            {(routing.service_type || 'ANALYZING').toUpperCase()}
                        </span>
                    </div>
                    <div style={{ padding: '10px', background: 'rgba(0,0,0,0.2)', borderRadius: '2px', fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5, fontFamily: 'var(--font-display)' }}>
                        <FiCornerDownRight style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                        {routing.reasoning}
                    </div>
                </div>

                {/* Tactical Entities */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div style={{
                        padding: '12px', borderRadius: '2px',
                        background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-standard)',
                    }}>
                        <div className="section-label" style={{ marginBottom: '6px' }}>GEO_LOC</div>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-tactical-blue)', fontFamily: 'var(--font-technical)' }}>
                            {(entities.location || 'TRIANGULATING...').toUpperCase()}
                        </span>
                    </div>
                    <div style={{
                        padding: '12px', borderRadius: '2px',
                        background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-standard)',
                    }}>
                        <div className="section-label" style={{ marginBottom: '6px' }}>CASUALTY_COUNT</div>
                        <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--accent-danger)', fontFamily: 'var(--font-technical)' }}>
                            {entities.victim_count || '00'}
                        </span>
                    </div>
                </div>

                {/* Summary HUD */}
                <div style={{ flex: 1 }}>
                    <div className="section-label">Incident Operational Summary</div>
                    <p style={{ fontSize: '13px', color: 'var(--text-standard)', lineHeight: 1.6, paddingBottom: '12px' }}>
                        {summary || "Awaiting sufficient data for semantic summarization..."}
                    </p>
                </div>
            </div>
        </div>
    );
}
