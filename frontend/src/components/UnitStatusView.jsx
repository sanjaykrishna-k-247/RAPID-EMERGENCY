import { useState, useEffect } from 'react';
import { FiGrid, FiActivity, FiMapPin, FiTruck, FiUsers } from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function UnitStatusView() {
    const [units, setUnits] = useState([
        { id: 'P-101', type: 'POLICE', status: 'AVAILABLE', loc: 'SEC-4' },
        { id: 'P-102', type: 'POLICE', status: 'DISPATCHED', loc: 'SEC-2' },
        { id: 'P-103', type: 'POLICE', status: 'AVAILABLE', loc: 'SEC-1' },
        { id: 'F-201', type: 'FIRE', status: 'AVAILABLE', loc: 'STN-1' },
        { id: 'F-202', type: 'FIRE', status: 'MAINTENANCE', loc: 'HQ' },
        { id: 'A-301', type: 'EMS', status: 'DISPATCHED', loc: 'SEC-3' },
        { id: 'A-302', type: 'EMS', status: 'AVAILABLE', loc: 'HOSP' },
        { id: 'K-901', type: 'K9', status: 'AVAILABLE', loc: 'SEC-5' },
    ]);

    useEffect(() => {
        // Simulate real-time status updates for demo effect
        const interval = setInterval(() => {
            setUnits(prev => prev.map(u =>
                Math.random() > 0.9 ? { ...u, status: u.status === 'AVAILABLE' ? 'BUSY' : 'AVAILABLE' } : u
            ));
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const getStatusColor = (s) => {
        if (s === 'AVAILABLE') return 'var(--accent-success)';
        if (s === 'DISPATCHED') return 'var(--accent-warning)';
        if (s === 'BUSY') return 'var(--accent-danger)';
        return 'var(--text-dead)';
    };

    return (
        <div className="glass-card animate-slide-up" style={{ height: '100%', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <FiGrid size={24} color="var(--accent-primary)" />
                    <div>
                        <h2 className="tech-label" style={{ fontSize: '18px', color: 'var(--text-vibrant)' }}>TACTICAL_UNIT_MATRIX</h2>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>REAL-TIME ASSET DEPLOYMENT</span>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span className="tech-label text-xs">LIVE_FEED</span>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                {units.map(u => (
                    <div key={u.id} className="relative overflow-hidden group" style={{
                        padding: '16px', borderRadius: '4px',
                        background: 'rgba(0,0,0,0.3)', border: `1px solid ${getStatusColor(u.status)}`,
                        transition: 'all 0.3s ease'
                    }}>
                        <div style={{ position: 'absolute', top: 0, right: 0, padding: '4px 8px', background: getStatusColor(u.status), color: '#000', fontSize: '9px', fontWeight: 900 }}>
                            {u.status}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                            {u.type === 'POLICE' && <FiUsers size={20} color="var(--accent-tactical-blue)" />}
                            {u.type === 'FIRE' && <FiActivity size={20} color="var(--accent-danger)" />}
                            {u.type === 'EMS' && <FiTruck size={20} color="var(--accent-success)" />}
                            <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-vibrant)' }}>{u.id}</span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-technical)' }}>
                            <FiMapPin size={10} />
                            LOC: {u.loc}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
