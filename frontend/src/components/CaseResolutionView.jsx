import { useState, useEffect } from 'react';
import { FiCheckSquare, FiAlertCircle, FiClock, FiActivity } from 'react-icons/fi';
import { fetchCalls } from '../api/client';
import { toast } from 'react-toastify';

export default function CaseResolutionView() {
    const [cases, setCases] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const MOCK_CASES = [
            { id: 1024, created_at: new Date().toISOString(), triage: { priority_level: 'CRITICAL' }, status: 'analyzed' },
            { id: 1023, created_at: new Date(Date.now() - 300000).toISOString(), triage: { priority_level: 'HIGH' }, status: 'processed' },
            { id: 1022, created_at: new Date(Date.now() - 600000).toISOString(), triage: { priority_level: 'MEDIUM' }, status: 'dispatched' },
        ];

        fetchCalls().then(res => {
            const active = res.data.filter(c => c.status !== 'archived').slice(0, 10);
            if (active.length > 0) {
                setCases(active.map(c => ({ ...c, resolved: false })));
            } else {
                setCases(MOCK_CASES.map(c => ({ ...c, resolved: false })));
            }
            setLoading(false);
        }).catch(() => {
            setCases(MOCK_CASES.map(c => ({ ...c, resolved: false })));
            setLoading(false);
        });
    }, []);

    const toggleResolution = (id) => {
        const updated = cases.map(c => {
            if (c.id === id) {
                const newState = !c.resolved;
                if (newState) toast.success(`CASE #${id} MARKED RESOLVED`);
                return { ...c, resolved: newState };
            }
            return c;
        });
        setCases(updated);
    };

    if (loading) return <div className="p-4 text-center tech-label">SYNCING_CASE_FILES...</div>;

    return (
        <div className="glass-card animate-slide-up" style={{ height: '100%', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                    <h2 className="tech-label" style={{ fontSize: '18px', color: 'var(--text-vibrant)' }}>CASE_RESOLUTION_CENTER</h2>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>INCIDENT LIFECYCLE MANAGEMENT</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="tech-label" style={{ color: 'var(--accent-success)' }}>RESOLVED: {cases.filter(c => c.resolved).length}</span>
                    <span className="tech-label" style={{ color: 'var(--accent-warning)' }}>ACTIVE: {cases.filter(c => !c.resolved).length}</span>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
                {cases.map(c => (
                    <div key={c.id} style={{
                        padding: '16px', borderRadius: '4px',
                        background: c.resolved ? 'rgba(16, 185, 129, 0.1)' : 'rgba(0,0,0,0.3)',
                        border: c.resolved ? '1px solid var(--accent-success)' : '1px solid var(--border-subtle)',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        transition: 'all 0.3s ease'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{
                                width: '40px', height: '40px', borderRadius: '50%',
                                background: c.resolved ? 'var(--accent-success)' : 'var(--bg-panel)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                border: '1px solid var(--border-standard)'
                            }}>
                                {c.resolved ? <FiCheckSquare color="white" /> : <FiActivity color="var(--text-muted)" />}
                            </div>
                            <div>
                                <div style={{ fontSize: '14px', fontWeight: 700, color: c.resolved ? 'var(--accent-success)' : 'var(--text-vibrant)' }}>
                                    CASE ID: {c.id.toString().padStart(6, '0')}
                                </div>
                                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-technical)' }}>
                                    {new Date(c.created_at).toLocaleTimeString()} // PRIORITY: {c.triage?.priority_level || 'PENDING'}
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={() => toggleResolution(c.id)}
                            style={{
                                padding: '8px 16px', borderRadius: '4px',
                                background: c.resolved ? 'transparent' : 'var(--accent-primary)',
                                border: c.resolved ? '1px solid var(--accent-success)' : 'none',
                                color: c.resolved ? 'var(--accent-success)' : 'white',
                                cursor: 'pointer', fontFamily: 'var(--font-technical)', fontSize: '11px', fontWeight: 700
                            }}
                        >
                            {c.resolved ? 'REOPEN_CASE' : 'MARK_RESOLVED'}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
