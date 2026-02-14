import { useState, useEffect } from 'react';
import { FiClock, FiAlertTriangle, FiCheckCircle, FiSearch, FiTrash2 } from 'react-icons/fi';
import { fetchCalls, deleteCall } from '../api/client';
import { toast } from 'react-toastify';

export default function CallHistory() {
    const [calls, setCalls] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadCalls = async () => {
        try {
            const res = await fetchCalls();
            setCalls(res.data);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load call history");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCalls();
    }, []);

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!confirm("CONFIRM_DELETION: Purge this record?")) return;

        try {
            await deleteCall(id);
            toast.success("Record purged successfully");
            loadCalls();
        } catch (err) {
            toast.error("Deletion failed");
        }
    };

    if (loading) {
        return (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-technical)' }}>
                LOADING_DATABASE...
            </div>
        );
    }

    return (
        <div style={{ padding: '20px', height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 className="tech-label" style={{ fontSize: '18px', color: 'var(--text-vibrant)' }}>AUDIT_LOG_HISTORY</h2>
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px',
                    border: '1px solid var(--border-standard)', borderRadius: '4px',
                    background: 'rgba(0,0,0,0.2)'
                }}>
                    <FiSearch color="var(--text-muted)" />
                    <input
                        placeholder="SEARCH_LOGS..."
                        style={{ background: 'transparent', border: 'none', color: 'var(--text-standard)', outline: 'none', fontSize: '12px', width: '200px', fontFamily: 'var(--font-technical)' }}
                    />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
                {calls.map(call => (
                    <div key={call.id} className="glass-card animate-slide-up" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', cursor: 'pointer', transition: 'all 0.2s ease', position: 'relative' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{
                                    padding: '2px 6px', borderRadius: '2px', fontSize: '10px', fontWeight: 800,
                                    background: call.status === 'processed' ? 'var(--accent-success-dim)' : 'var(--accent-warning-dim)',
                                    color: call.status === 'processed' ? 'var(--accent-success)' : 'var(--accent-warning)',
                                    border: `1px solid ${call.status === 'processed' ? 'var(--accent-success)' : 'var(--accent-warning)'}`
                                }}>
                                    {call.status.toUpperCase()}
                                </span>
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-technical)' }}>
                                    ID: {call.id.toString().padStart(6, '0')}
                                </span>
                            </div>
                            <button
                                onClick={(e) => handleDelete(call.id, e)}
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px', color: 'var(--text-dead)' }}
                                className="hover-danger"
                            >
                                <FiTrash2 size={14} />
                            </button>
                        </div>

                        <div style={{ fontSize: '13px', color: 'var(--text-standard)', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {call.caller_text || "Audio transcript unavailable..."}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)', marginTop: 'auto', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' }}>
                            <FiClock size={12} />
                            {new Date(call.created_at).toLocaleString()}
                        </div>
                    </div>
                ))}

                {calls.length === 0 && (
                    <div style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center', opacity: 0.5 }}>
                        <FiAlertTriangle size={32} style={{ marginBottom: '12px' }} />
                        <div className="tech-label">NO_RECORDS_FOUND</div>
                    </div>
                )}
            </div>
        </div>
    );
}
