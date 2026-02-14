import { FiAlertOctagon, FiClock, FiShield, FiHeart } from 'react-icons/fi';

function FlagItem({ icon: Icon, text, severity = 'warning' }) {
    const colors = {
        critical: { bg: 'rgba(239, 68, 68, 0.1)', border: 'var(--accent-danger)', color: 'var(--accent-danger)' },
        warning: { bg: 'rgba(249, 115, 22, 0.1)', border: 'var(--accent-warning)', color: 'var(--accent-warning)' },
        info: { bg: 'rgba(59, 130, 246, 0.1)', border: 'var(--accent-primary)', color: 'var(--accent-primary)' },
    };
    const c = colors[severity] || colors.warning;

    return (
        <div className="animate-slide-up" style={{
            display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px',
            borderRadius: '4px', background: 'var(--bg-card-hover)', border: `1px solid var(--border-standard)`,
            borderLeft: `3px solid ${c.color}`,
        }}>
            <Icon size={14} color={c.color} style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '11px', color: 'var(--text-standard)', fontWeight: 600, fontFamily: 'var(--font-technical)' }}>
                {text.toUpperCase()}
            </span>
        </div>
    );
}

export default function AlertFlags({ riskFlags, entities }) {
    const flags = riskFlags || [];

    // Add extra flags from entities if they exist
    const items = [...flags];
    if (entities?.injuries?.length > 0) items.push(`REPORTED_INJURIES: ${entities.injuries.join(', ')}`);
    if (entities?.threats?.length > 0) items.push(`THREAT_DETECTED: ${entities.threats.join(', ')}`);

    if (items.length === 0) {
        return (
            <div className="glass-card" style={{ padding: '20px', textAlign: 'center', opacity: 0.5 }}>
                <div className="tech-label" style={{ fontSize: '9px' }}>NO_THREATS_DETECTED</div>
            </div>
        );
    }

    const getIconForFlag = (flag) => {
        const flagLower = flag.toLowerCase();
        if (flagLower.includes('weapon') || flagLower.includes('gun') || flagLower.includes('knife') || flagLower.includes('threat'))
            return { icon: FiShield, severity: 'critical' };
        if (flagLower.includes('critical') || flagLower.includes('multiple victim') || flagLower.includes('injur'))
            return { icon: FiAlertOctagon, severity: 'critical' };
        if (flagLower.includes('time') || flagLower.includes('urgency'))
            return { icon: FiClock, severity: 'warning' };
        if (flagLower.includes('vulnerable') || flagLower.includes('child') || flagLower.includes('elderly'))
            return { icon: FiHeart, severity: 'warning' };
        return { icon: FiAlertOctagon, severity: 'warning' };
    };

    return (
        <div className="glass-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FiAlertOctagon size={14} color="var(--accent-warning)" />
                    <span className="tech-label">RISK_ALERTS_STACK</span>
                </div>
                <span style={{
                    padding: '2px 6px', borderRadius: '4px', background: 'var(--bg-panel)',
                    fontSize: '10px', color: 'var(--accent-warning)', fontWeight: 800, fontFamily: 'var(--font-technical)',
                    border: '1px solid var(--border-standard)'
                }}>{items.length}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {items.map((flag, i) => {
                    const { icon, severity } = getIconForFlag(flag);
                    return <FlagItem key={i} icon={icon} text={flag} severity={severity} />;
                })}
            </div>
        </div>
    );
}
