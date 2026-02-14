import { useState, useEffect } from 'react';
import { FiActivity, FiCheckCircle, FiInfo, FiCopy, FiZap } from 'react-icons/fi';

const PROTOCOLS = {
    'ACTIVE SHOOTER': [
        "IMMEDIATE ACTION: Initiate LOCKDOWN Protocol.",
        "ASK: Exact location of shooter?",
        "ASK: Number of shooters?",
        "ASK: Type of weapon (Rifle/Handgun)?",
        "INSTRUCT: Barricade doors, stay low, silence phones.",
        "NOTIFY: SWAT Team Deployed."
    ],
    'FIRE': [
        "IMMEDIATE ACTION: Trigger Alarm System.",
        "ASK: Visible flames or smoke only?",
        "ASK: Color of smoke (Black/White)?",
        "ASK: People trapped inside?",
        "INSTRUCT: Evacuate to assembly point.",
        "CHECK: Hydrant access clear?"
    ],
    'MEDICAL': [
        "ASSESS: Is patient breathing?",
        "ASSESS: Is patient conscious?",
        "INSTRUCT: Do not move patient (unless danger).",
        "ASK: History of heart condition?",
        "PREPARE: Clear entrance for paramedics."
    ],
    'TRAFFIC': [
        "ASK: Number of vehicles involved?",
        "ASK: Any injuries visible?",
        "ASK: Is traffic blocked?",
        "INSTRUCT: Move to shoulder if safe.",
        "CHECK: Fuel leak?"
    ],
    'DOMESTIC VIOLENCE': [
        "ASK: Are weapons involved?",
        "ASK: Is assailant still present?",
        "Ask: Are children in the house?",
        "INSTRUCT: Move to a lockable room if possible.",
        "NOTIFY: Unit dispatched silent approach."
    ]
};

export default function AICoach({ instructions, emergencyType }) {
    const [steps, setSteps] = useState([]);

    useEffect(() => {
        if (emergencyType) {
            const normalizedType = emergencyType.toUpperCase();
            // Find creating matching protocol key (partial match)
            const protocolKey = Object.keys(PROTOCOLS).find(key => normalizedType.includes(key) || key.includes(normalizedType));

            if (protocolKey) {
                setSteps(PROTOCOLS[protocolKey]);
            } else if (instructions && instructions.length > 0) {
                setSteps(instructions);
            } else {
                setSteps(["Awaiting classification for protocol generation..."]);
            }
        }
    }, [emergencyType, instructions]);


    return (
        <div className="glass-card animate-slide-up" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', borderLeft: '3px solid var(--accent-success)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FiZap size={16} color="var(--accent-success)" />
                    <span style={{ fontWeight: 800, fontSize: '11px', color: 'var(--accent-success)', fontFamily: 'var(--font-technical)', letterSpacing: '0.05em' }}>AI_PROTOCOL_ASSISTANT</span>
                </div>
                <span className="priority-badge badge-high" style={{ fontSize: '9px', padding: '2px 8px' }}>LIVE_SOP_ACTIVE</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="section-label" style={{ marginBottom: '4px' }}>
                    Operational Directives for Dispatcher:
                </div>
                {steps.map((step, idx) => (
                    <div
                        key={idx}
                        className="animate-slide-in"
                        style={{
                            display: 'flex',
                            gap: '12px',
                            padding: '10px',
                            background: 'rgba(0,0,0,0.3)',
                            borderRadius: '4px',
                            border: '1px solid var(--border-subtle)',
                            fontSize: '12px',
                            lineHeight: 1.4,
                            animationDelay: `${idx * 150}ms`,
                            color: 'var(--text-standard)',
                            alignItems: 'center'
                        }}
                    >
                        <div style={{ marginTop: '2px' }}>
                            <FiCheckCircle size={14} color={step.includes("IMMEDIATE") ? "var(--accent-danger)" : "var(--accent-success)"} />
                        </div>
                        <span style={{ fontWeight: 600, color: step.includes("IMMEDIATE") ? "var(--accent-danger)" : "inherit" }}>{step}</span>
                    </div>
                ))}
            </div>

            <div style={{
                marginTop: '4px',
                padding: '8px 10px',
                background: 'var(--accent-primary-dim)',
                borderRadius: '4px',
                fontSize: '10px',
                color: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: 600,
                fontFamily: 'var(--font-technical)',
                border: '1px solid var(--border-active)'
            }}>
                <FiInfo size={12} />
                <span>DYNAMIC_PROTOCOL_ADAPTATION_ACTIVE</span>
            </div>
        </div>
    );
}
