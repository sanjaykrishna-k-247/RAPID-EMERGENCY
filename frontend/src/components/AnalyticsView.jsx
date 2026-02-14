import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts';
import { FiTrendingUp, FiBarChart2, FiPieChart, FiZap } from 'react-icons/fi';

const COLORS = ['var(--accent-primary)', 'var(--accent-danger)', 'var(--accent-warning)', 'var(--accent-success)', 'var(--accent-cyan)'];

const distributionData = [
    { name: 'Medical', value: 45 },
    { name: 'Fire', value: 15 },
    { name: 'Police', value: 25 },
    { name: 'Rescue', value: 10 },
    { name: 'Traffic', value: 5 },
];

const timelineData = [
    { time: '08:00', confidence: 85, calls: 12 },
    { time: '10:00', confidence: 88, calls: 18 },
    { time: '12:00', confidence: 82, calls: 25 },
    { time: '14:00', confidence: 91, calls: 15 },
    { time: '16:00', confidence: 89, calls: 22 },
    { time: '18:00', confidence: 93, calls: 30 },
];

export default function AnalyticsView() {
    const KpiCard = ({ title, value, icon: Icon, color }) => (
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="tech-label">{title}</span>
                <Icon size={18} color={color} />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-vibrant)', fontFamily: 'var(--font-technical)' }}>{value}</div>
            <div style={{ fontSize: '9px', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700, fontFamily: 'var(--font-technical)' }}>
                <FiTrendingUp size={12} />
                <span>+12.5% PERFORMANCE_DELTA</span>
            </div>
        </div>
    );

    return (
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                <KpiCard title="Total Calls" value="1,284" icon={FiZap} color="var(--accent-primary)" />
                <KpiCard title="Avg Priority" value="8.4" icon={FiTrendingUp} color="var(--accent-danger)" />
                <KpiCard title="AI Accuracy" value="96.2%" icon={FiBarChart2} color="var(--accent-success)" />
                <KpiCard title="Avg Response" value="1.4m" icon={FiTrendingUp} color="var(--accent-warning)" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '20px' }}>
                <div className="glass-card" style={{ padding: '24px', height: '380px' }}>
                    <div className="section-label" style={{ marginBottom: '24px' }}>System Confidence & Workload Timeline</div>
                    <ResponsiveContainer width="100%" height="85%">
                        <AreaChart data={timelineData}>
                            <defs>
                                <linearGradient id="colorConf" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                            <XAxis dataKey="time" stroke="var(--text-dead)" fontSize={10} tickLine={false} axisLine={false} fontFamily="var(--font-technical)" />
                            <YAxis stroke="var(--text-dead)" fontSize={10} tickLine={false} axisLine={false} fontFamily="var(--font-technical)" />
                            <Tooltip
                                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-standard)', borderRadius: '4px', fontFamily: 'var(--font-technical)', fontSize: '11px' }}
                                itemStyle={{ color: 'var(--accent-primary)' }}
                            />
                            <Area type="monotone" dataKey="confidence" stroke="var(--accent-primary)" fillOpacity={1} fill="url(#colorConf)" strokeWidth={2} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="glass-card" style={{ padding: '24px', height: '380px' }}>
                    <div className="section-label" style={{ marginBottom: '24px' }}>Emergency Distribution</div>
                    <ResponsiveContainer width="100%" height="85%">
                        <PieChart>
                            <Pie
                                data={distributionData}
                                cx="50%"
                                cy="50%"
                                innerRadius={65}
                                outerRadius={90}
                                paddingAngle={6}
                                dataKey="value"
                                stroke="none"
                            >
                                {distributionData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-standard)', borderRadius: '4px', fontFamily: 'var(--font-technical)', fontSize: '11px' }}
                            />
                            <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontFamily: 'var(--font-technical)', color: 'var(--text-muted)' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="glass-card" style={{ padding: '24px', height: '320px' }}>
                <div className="section-label" style={{ marginBottom: '24px' }}>Routing Accuracy by Agency Delta</div>
                <ResponsiveContainer width="100%" height="80%">
                    <BarChart data={distributionData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                        <XAxis dataKey="name" stroke="var(--text-dead)" fontSize={10} tickLine={false} axisLine={false} fontFamily="var(--font-technical)" />
                        <YAxis stroke="var(--text-dead)" fontSize={10} tickLine={false} axisLine={false} fontFamily="var(--font-technical)" />
                        <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-standard)', borderRadius: '4px', fontFamily: 'var(--font-technical)', fontSize: '11px' }} />
                        <Bar dataKey="value" fill="var(--accent-success)" radius={[2, 2, 0, 0]} barSize={40} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
