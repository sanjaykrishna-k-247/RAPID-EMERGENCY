import { useState, useEffect } from 'react';
import { FiVideo, FiMaximize, FiTarget, FiCrosshair } from 'react-icons/fi';

const CAMERAS = [
    { id: 'CAM-01', label: 'MAIN_ENTRANCE', status: 'LIVE', type: 'CCTV' },
    { id: 'CAM-02', label: 'HALLWAY_NORTH', status: 'LIVE', type: 'CCTV' },
    { id: 'DRONE-A', label: 'AERIAL_VANTAGE', status: 'CONNECTING...', type: 'DRONE' },
    { id: 'BODY-12', label: 'OFFICER_MILLER', status: 'STANDBY', type: 'BODYCAM' }
];

export default function SurveillanceView() {
    return (
        <div className="glass-card animate-slide-up" style={{ height: '100%', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <FiVideo size={24} color="var(--accent-primary)" />
                    <div>
                        <h2 className="tech-label" style={{ fontSize: '18px', color: 'var(--text-vibrant)' }}>SURVEILLANCE_GRID_V4</h2>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>LIVE FEED AGGREGATION</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                    <span className="tech-label text-xs">RECORDING</span>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: '16px', flex: 1 }}>
                {CAMERAS.map((cam) => (
                    <div key={cam.id} className="relative bg-black rounded overflow-hidden border border-[var(--border-subtle)] group">
                        {/* Feed Simulation */}
                        <div className="absolute inset-0 flex items-center justify-center bg-[#0a0f1c]">
                            {cam.status === 'LIVE' ? (
                                <div className="w-full h-full relative">
                                    <div className="absolute inset-0 bg-[url('https://media.istockphoto.com/id/1169363579/photo/security-camera-view.jpg?s=612x612&w=0&k=20&c=XgJ9c3g2_qgI_8_w_2_2_X_X_X_X_X_X_X_X')] bg-cover opacity-20 filter grayscale"></div>
                                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/50"></div>
                                    <div className="w-full h-full opacity-10 animate-scanline"></div>
                                    <FiCrosshair className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white/20 w-32 h-32" />
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-2 text-[var(--text-dead)]">
                                    <FiVideo size={32} />
                                    <span className="tech-label text-xs">{cam.status}</span>
                                </div>
                            )}
                        </div>

                        {/* Overlay Data */}
                        <div className="absolute top-4 left-4 flex flex-col gap-1">
                            <span className="tech-label text-xs text-white bg-black/50 px-2 py-1 rounded">{cam.id}</span>
                            <span className="text-[10px] text-white/70 font-mono">{cam.label}</span>
                        </div>

                        <div className="absolute top-4 right-4 text-xs font-mono text-green-500 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                            {cam.status === 'LIVE' && 'REC'}
                        </div>

                        {/* Target Box (CSS Animation) */}
                        {cam.status === 'LIVE' && (
                            <div className="absolute top-1/2 left-1/2 w-16 h-16 border border-white/30 transform -translate-x-1/2 -translate-y-1/2 animate-ping-slow rounded-sm"></div>
                        )}

                        <div className="absolute bottom-4 left-4 text-[9px] text-[var(--text-muted)] font-mono">
                            ISO 800 | F/2.8 | 1/60
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
