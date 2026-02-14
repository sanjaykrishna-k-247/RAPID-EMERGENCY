import { FiShield, FiPlusSquare, FiZap, FiTarget, FiAlertCircle } from 'react-icons/fi';

export default function DispatchConsole({ onDispatch, recommended }) {
    const units = [
        { id: 'police', label: 'POL', icon: FiShield, color: 'var(--accent-primary)', fullLabel: 'METRO_POLICE', match: 'Police' },
        { id: 'fire', label: 'FIRE', icon: FiZap, color: 'var(--accent-danger)', fullLabel: 'FIRE_RESCUE', match: 'Fire' },
        { id: 'ambulance', label: 'AMB', icon: FiPlusSquare, color: 'var(--accent-success)', fullLabel: 'MEDICAL_EMER', match: 'Medical' },
        { id: 'multi', label: 'TAC', icon: FiTarget, color: 'var(--accent-warning)', fullLabel: 'MULTI_AGENCY', match: 'Multi-Agency' },
    ];

    return (
        <div className="glass-card" style={{
            padding: '12px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            flexShrink: 0
        }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FiAlertCircle size={12} color="var(--accent-tactical-blue)" />
                    <span className="tech-label" style={{ color: 'var(--accent-tactical-blue)', fontWeight: 800 }}>DISPATCH_MATRIX_v3</span>
                </div>
                <div style={{ fontSize: '9px', color: 'var(--text-dead)', fontFamily: 'var(--font-technical)', fontWeight: 700 }}>
                    AUTO_READY: TRUE
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                {units.map((unit) => {
                    const Icon = unit.icon;
                    const isRecommended = recommended === unit.match;

                    return (
                        <button
                            key={unit.id}
                            title={unit.fullLabel}
                            onClick={() => onDispatch(unit.fullLabel)}
                            style={{
                                background: isRecommended ? `rgba(var(--accent-primary-rgb), 0.1)` : 'var(--bg-panel)',
                                border: isRecommended ? `1px solid ${unit.color}` : `1px solid var(--border-standard)`,
                                borderRadius: '4px',
                                padding: '10px 4px',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '6px',
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                                position: 'relative',
                                boxShadow: isRecommended ? `0 0 10px ${unit.color}33` : 'none'
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.borderColor = unit.color;
                                e.currentTarget.style.background = 'var(--bg-card-hover)';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.borderColor = isRecommended ? unit.color : 'var(--border-standard)';
                                e.currentTarget.style.background = isRecommended ? `rgba(var(--accent-primary-rgb), 0.1)` : 'var(--bg-panel)';
                            }}
                        >
                            <Icon size={16} color={unit.color} />
                            <span style={{
                                fontSize: '8px',
                                fontWeight: 800,
                                color: 'var(--text-standard)',
                                fontFamily: 'var(--font-technical)',
                                letterSpacing: '0.02em'
                            }}>
                                {unit.label}
                            </span>

                            {/** Recommended Indicator **/}
                            {isRecommended && (
                                <div style={{
                                    position: 'absolute', top: '-4px', right: '-4px',
                                    background: unit.color, color: 'black',
                                    fontSize: '8px', padding: '1px 4px', borderRadius: '4px',
                                    fontWeight: 900
                                }}>
                                    REC
                                </div>
                            )}

                            {/* Status Pip */}
                            <div style={{
                                position: 'absolute', top: '4px', right: '4px', width: '3px', height: '3px',
                                borderRadius: '50%', background: unit.color, opacity: 0.6,
                                display: isRecommended ? 'none' : 'block' // Hide pip if tag is shown
                            }} />
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
