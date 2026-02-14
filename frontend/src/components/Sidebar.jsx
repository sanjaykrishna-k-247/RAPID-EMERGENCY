import { FiHome, FiPhone, FiList, FiBarChart2, FiShield, FiCheckSquare, FiGrid, FiClipboard, FiVideo } from 'react-icons/fi';

const navItems = [
    { id: 'dashboard', icon: FiHome, label: 'Tac_Dashboard' },
    { id: 'risk', icon: FiShield, label: 'Risk_Command' },
    { id: 'resolution', icon: FiCheckSquare, label: 'Case_Resolution' },
    { id: 'units', icon: FiGrid, label: 'Unit_Matrix' },
    { id: 'protocols', icon: FiClipboard, label: 'Protocols_SOP' },
    { id: 'surveillance', icon: FiVideo, label: 'Live_Uplink' },
    { id: 'history', icon: FiList, label: 'Audit_History' },
];

export default function Sidebar({ activeView, onViewChange, callCount = 0 }) {
    return (
        <aside className="sidebar-nav" style={{ zIndex: 10 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', alignItems: 'center' }}>
                {navItems.map((item) => {
                    const Icon = item.icon;
                    // Home and Call icons both highlight if either view is active
                    const isDashboardGroup = item.id === 'dashboard' || item.id === 'active-calls';
                    const isActiveViewDashboard = activeView === 'dashboard' || activeView === 'active-calls';

                    const isActive = isDashboardGroup
                        ? (isActiveViewDashboard && item.id === activeView)
                        : (activeView === item.id);

                    return (
                        <div
                            key={item.id}
                            title={item.label}
                            onClick={() => onViewChange(item.id)}
                            className={`nav-item ${isActive ? 'active' : ''}`}
                        >
                            <Icon size={18} />
                            {item.id === 'active-calls' && callCount > 0 && (
                                <span style={{
                                    position: 'absolute', top: '8px', right: '8px', width: '6px', height: '6px',
                                    borderRadius: '50%', background: 'var(--accent-danger)',
                                    boxShadow: '0 0 6px var(--accent-danger)'
                                }} />
                            )}
                        </div>
                    );
                })}
            </div>

            <div style={{
                marginTop: 'auto', width: '32px', height: '32px',
                borderRadius: '4px', background: 'var(--bg-card-hover)',
                border: '1px solid var(--border-standard)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '9px', fontWeight: 800, color: 'var(--text-dead)', fontFamily: 'var(--font-technical)'
            }}>
                SYS
            </div>
        </aside>
    );
}
