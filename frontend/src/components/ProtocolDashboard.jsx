import { useState, useEffect } from 'react';
import { FiCheckSquare, FiAlertTriangle, FiShield, FiActivity, FiArrowRight } from 'react-icons/fi';
import { toast } from 'react-toastify';

const PROTOCOLS = {
    'ACTIVE SHOOTER': [
        "IMMEDIATE ACTION: Initiate LOCKDOWN Protocol.",
        "ASK: Exact location of shooter?",
        "ASK: Number of shooters?",
        "ASK: Type of weapon (Rifle/Handgun)?",
        "INSTRUCT: Barricade doors, stay low, silence phones.",
        "NOTIFY: SWAT Team Deployed.",
        "ESTABLISH: Perimeter control.",
        "COORDINATE: Medical triage zone outside hot zone."
    ],
    'FIRE': [
        "IMMEDIATE ACTION: Trigger Alarm System.",
        "ASK: Visible flames or smoke only?",
        "ASK: Color of smoke (Black/White)?",
        "ASK: People trapped inside?",
        "INSTRUCT: Evacuate to assembly point.",
        "CHECK: Hydrant access clear?",
        "NOTIFY: Utility company to cut gas/power.",
        "ESTABLISH: Command Post."
    ],
    'MEDICAL': [
        "ASSESS: Is patient breathing?",
        "ASSESS: Is patient conscious?",
        "INSTRUCT: Start CPR if unconscious/no pulse.",
        "ASK: History of heart condition?",
        "PREPARE: Clear entrance for paramedics.",
        "CHECK: AED availability nearby.",
        "GATHER: Medications list."
    ]
};

export default function ProtocolDashboard({ priorityData = {}, entities = {} }) {
    const [selectedProtocol, setSelectedProtocol] = useState('ACTIVE SHOOTER');
    const [checkedSteps, setCheckedSteps] = useState({});
    const [notes, setNotes] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const steps = PROTOCOLS[selectedProtocol] || [];
    const progress = Math.round((Object.keys(checkedSteps).filter(k => k.startsWith(selectedProtocol) && checkedSteps[k]).length / steps.length) * 100) || 0;

    const protocolStatus = priorityData.protocol_status || 'STANDBY';
    const authorityLevel = priorityData.authority_level || 'STANDARD DISPATCH';
    const pLevel = priorityData.priority_level || 'Low';

    const toggleStep = (step) => {
        const key = `${selectedProtocol}-${step}`;
        setCheckedSteps(prev => ({ ...prev, [key]: !prev[key] }));
        if (!checkedSteps[key]) toast.success("STEP COMPLETED");
    };

    const handleNotesChange = (e) => {
        setNotes(e.target.value);
        setIsSaving(true);
        // Simulate saving
        setTimeout(() => setIsSaving(false), 1000);
    };

    return (
        <div className="glass-card animate-slide-up" style={{ height: '100%', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <FiShield size={28} color="var(--accent-primary)" />
                    <div>
                        <h2 className="tech-label" style={{ fontSize: '20px', color: 'var(--text-vibrant)' }}>TACTICAL_PROTOCOL_MANAGER</h2>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>STANDARD OPERATING PROCEDURES (SOP)</span>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    {Object.keys(PROTOCOLS).map(p => (
                        <button
                            key={p}
                            onClick={() => setSelectedProtocol(p)}
                            style={{
                                padding: '8px 16px',
                                background: selectedProtocol === p ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)',
                                border: selectedProtocol === p ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                                color: selectedProtocol === p ? 'white' : 'var(--text-muted)',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: '11px',
                                fontFamily: 'var(--font-technical)'
                            }}
                        >
                            {p}
                        </button>
                    ))}
                </div>
            </div>

            <div style={{ display: 'flex', gap: '24px', flex: 1 }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <span className="tech-label" style={{ fontSize: '14px', color: 'var(--accent-warning)' }}>ACTIVE PROTOCOL: {selectedProtocol}</span>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <span style={{ fontSize: '10px', color: 'var(--text-dead)' }}>LOC: {entities.location?.toUpperCase() || 'EXTRACTING...'}</span>
                                {entities.coordinates && (
                                    <span style={{ fontSize: '10px', color: 'var(--accent-cyan)', fontFamily: 'var(--font-technical)' }}>
                                        [{entities.coordinates.lat.toFixed(4)}, {entities.coordinates.lng.toFixed(4)}]
                                    </span>
                                )}
                            </div>
                        </div>
                        <span className="tech-label" style={{ fontSize: '14px', color: progress === 100 ? 'var(--accent-success)' : 'var(--text-vibrant)' }}>PROGRESS: {progress}%</span>
                    </div>

                    {/* Progress Bar */}
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${progress}%`, height: '100%', background: progress === 100 ? 'var(--accent-success)' : 'var(--accent-primary)', transition: 'width 0.5s ease' }} />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', paddingRight: '12px' }}>
                        {steps.map((step, idx) => (
                            <div
                                key={idx}
                                onClick={() => toggleStep(step)}
                                style={{
                                    padding: '16px', borderRadius: '4px',
                                    background: checkedSteps[`${selectedProtocol}-${step}`] ? 'rgba(16, 185, 129, 0.1)' : 'rgba(0,0,0,0.2)',
                                    border: checkedSteps[`${selectedProtocol}-${step}`] ? '1px solid var(--accent-success)' : '1px solid var(--border-subtle)',
                                    display: 'flex', alignItems: 'center', gap: '16px',
                                    cursor: 'pointer', transition: 'all 0.2s ease'
                                }}
                            >
                                <div style={{
                                    width: '24px', height: '24px', borderRadius: '4px',
                                    border: checkedSteps[`${selectedProtocol}-${step}`] ? 'none' : '2px solid var(--text-muted)',
                                    background: checkedSteps[`${selectedProtocol}-${step}`] ? 'var(--accent-success)' : 'transparent',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                }}>
                                    {checkedSteps[`${selectedProtocol}-${step}`] && <FiCheckSquare size={16} color="white" />}
                                </div>
                                <span style={{
                                    fontSize: '14px', fontWeight: 500,
                                    color: checkedSteps[`${selectedProtocol}-${step}`] ? 'var(--text-muted)' : 'var(--text-vibrant)',
                                    textDecoration: checkedSteps[`${selectedProtocol}-${step}`] ? 'line-through' : 'none'
                                }}>
                                    {step}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Panel - Info */}
                <div style={{ width: '300px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="glass-card p-4">
                        <div className="section-label mb-2">Protocol Status</div>
                        <div className={`flex items-center gap-2 font-bold ${protocolStatus === 'ACTIVE' ? 'text-green-400' : 'text-yellow-500'}`}>
                            <FiActivity className={protocolStatus === 'ACTIVE' ? 'animate-pulse' : ''} /> {protocolStatus}
                        </div>
                    </div>
                    <div className="glass-card p-4">
                        <div className="section-label mb-2">Authority Level</div>
                        <span className={`priority-badge ${authorityLevel.includes('COMMANDER') ? 'badge-critical' : authorityLevel.includes('SUPERVISOR') ? 'badge-high' : 'badge-low'}`}>
                            {authorityLevel}
                        </span>
                    </div>
                    <div className="glass-card p-4 flex-1">
                        <div className="flex items-center justify-between mb-2">
                            <div className="section-label">Notes</div>
                            {isSaving && <span style={{ fontSize: '9px', color: 'var(--accent-primary)', fontFamily: 'var(--font-technical)' }}>SAVING...</span>}
                        </div>
                        <textarea
                            className="w-full h-full bg-transparent text-white text-sm focus:outline-none resize-none"
                            placeholder="Enter tactical notes..."
                            value={notes}
                            onChange={handleNotesChange}
                            style={{ fontFamily: 'var(--font-technical)' }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
