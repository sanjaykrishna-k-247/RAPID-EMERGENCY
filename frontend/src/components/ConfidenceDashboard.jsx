import { FiAlertCircle } from 'react-icons/fi';

function ConfidenceRing({ value, size = 70, label, color }) {
    const radius = (size - 10) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;

    return (
        <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
                    stroke="rgba(255,255,255,0.04)" strokeWidth="4" />
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
                    stroke={color} strokeWidth="4" strokeLinecap="round"
                    strokeDasharray={circumference} strokeDashoffset={offset}
                    style={{ transition: 'stroke-dashoffset 1s ease' }} />
            </svg>
            <div style={{
                position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                textAlign: 'center',
            }}>
                <div style={{ fontSize: size > 60 ? '1rem' : '0.8rem', fontWeight: 800, color, fontFamily: 'var(--font-technical)' }}>
                    {Math.round(value)}%
                </div>
            </div>
        </div>
    );
}

function ConfidenceBar({ label, value, color }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '9px', color: 'var(--text-muted)', width: '70px', flexShrink: 0, fontWeight: 700, fontFamily: 'var(--font-technical)', letterSpacing: '0.02em' }}>
                {label.toUpperCase()}
            </span>
            <div style={{
                flex: 1, height: '4px', borderRadius: '2px',
                background: 'rgba(255, 255, 255, 0.04)', overflow: 'hidden',
            }}>
                <div style={{
                    height: '100%', borderRadius: '2px', background: color,
                    width: `${Math.min(100, value)}%`,
                    transition: 'width 0.8s ease',
                }} />
            </div>
            <span style={{ fontSize: '9px', fontFamily: 'var(--font-technical)', color, width: '25px', textAlign: 'right', fontWeight: 700 }}>
                {Math.round(value)}%
            </span>
        </div>
    );
}

export default function ConfidenceDashboard({ confidence, transcription, classification, emotion }) {
    let overall = confidence?.overall || 0;
    if (overall === 0) {
        const tConf = confidence?.transcription || (transcription?.confidence || 0) * 100;
        const cConf = confidence?.classification || classification?.classification_confidence || 0;
        const eConf = confidence?.emotion || emotion?.emotion_confidence || 0;
        if (tConf > 0) overall = (tConf * 0.4) + (cConf * 0.4) + (eConf * 0.2);
    }

    const needsReview = (overall > 0 && overall < 70);
    const getColor = (v) => {
        if (v >= 80) return 'var(--accent-success)';
        if (v >= 60) return 'var(--accent-warning)';
        return 'var(--accent-danger)';
    };

    return (
        <div className="glass-card" style={{ padding: '12px 14px', flexShrink: 0 }}>
            <div className="tech-label" style={{ marginBottom: '10px' }}>
                Confidence_Assessment_HUD
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <ConfidenceRing value={overall} size={70} color={getColor(overall)} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <ConfidenceBar label="Transcript" value={confidence?.transcription || (transcription?.confidence || 0) * 100}
                        color={getColor(confidence?.transcription || (transcription?.confidence || 0) * 100)} />
                    <ConfidenceBar label="Classify" value={confidence?.classification || classification?.classification_confidence || 0}
                        color={getColor(confidence?.classification || classification?.classification_confidence || 0)} />
                    <ConfidenceBar label="Emotion" value={confidence?.emotion || emotion?.emotion_confidence || 0}
                        color={getColor(confidence?.emotion || emotion?.emotion_confidence || 0)} />
                </div>
            </div>

            {needsReview && (
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 10px',
                    borderRadius: '4px', background: 'rgba(239, 68, 68, 0.05)',
                    border: '1px solid rgba(239, 68, 68, 0.2)', marginTop: '10px'
                }}>
                    <FiAlertCircle size={12} color="var(--accent-danger)" />
                    <span style={{ fontSize: '9px', color: 'var(--accent-danger)', fontWeight: 800, fontFamily: 'var(--font-technical)' }}>
                        HUMAN_INTERVENTION_REQUIRED
                    </span>
                </div>
            )}
        </div>
    );
}
