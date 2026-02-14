import { useRef, useEffect } from 'react';
import { FiMapPin, FiCrosshair } from 'react-icons/fi';

export default function LiveMap({ location, coordinates, emergencyType }) {
    const canvasRef = useRef(null);

    // Default LA coordinates if none provided
    const displayLat = coordinates ? coordinates.lat : 34.0522;
    const displayLng = coordinates ? coordinates.lng : -118.2437;

    // Zoom level: 13 for general, 17 for locked incident (Close air support view)
    const zoomLevel = coordinates ? 17 : 13;

    // Determine color based on emergency type
    const getThemeColor = () => {
        if (!emergencyType) return 'var(--accent-primary)'; // Default Blue
        const type = emergencyType.toLowerCase();
        if (type.includes('fire') || type.includes('explosion')) return 'var(--accent-danger)'; // Red
        if (type.includes('medical') || type.includes('cardiac') || type.includes('breathing')) return 'var(--accent-success)'; // Green
        if (type.includes('traffic') || type.includes('crash')) return 'var(--accent-warning)'; // Orange
        if (type.includes('police') || type.includes('shooter') || type.includes('gun')) return 'var(--accent-cyan)'; // Cyan/Blue
        if (type.includes('hazmat')) return '#a855f7'; // Purple
        return 'var(--accent-primary)';
    };

    const themeColor = getThemeColor();

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let animationFrameId;

        const render = () => {
            const w = canvas.width;
            const h = canvas.height;
            ctx.clearRect(0, 0, w, h);

            // Crosshairs around center (Target Reticle)
            ctx.strokeStyle = themeColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(w / 2 - 15, h / 2); ctx.lineTo(w / 2 - 5, h / 2);
            ctx.moveTo(w / 2 + 5, h / 2); ctx.lineTo(w / 2 + 15, h / 2);
            ctx.moveTo(w / 2, h / 2 - 15); ctx.lineTo(w / 2, h / 2 - 5);
            ctx.moveTo(w / 2, h / 2 + 5); ctx.lineTo(w / 2, h / 2 + 15);
            ctx.stroke();

            // Center Dot (Pulsing)
            const time = Date.now() / 1000;
            const pulse = (Math.sin(time * 4) + 1) / 2; // 0 to 1
            ctx.fillStyle = themeColor.replace(')', `, ${0.3 + pulse * 0.4})`).replace('rgb', 'rgba').replace('var(--accent-danger)', 'rgba(239, 68, 68');
            // Note: CSS var parsing in canvas is tricky, falling back to approximation if needed, 
            // but for simplicity we'll just set fillStyle to the raw color with opacity if possible,
            // or just use the themeColor directly if it's a simple hex/rgb.
            // For now, let's keep it simple:
            ctx.fillStyle = themeColor;
            ctx.globalAlpha = 0.5 + pulse * 0.5;
            ctx.beginPath();
            ctx.arc(w / 2, h / 2, 4 + pulse * 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1.0;

            // Simulate Units (Moving dots) - Overlay on top of Map
            if (coordinates) {
                [0, 1, 2].forEach(i => {
                    const offset = i * (Math.PI * 2 / 3);
                    const dist = 60 + Math.sin(time + offset) * 20;
                    const angle = time * 0.5 + offset;
                    const ux = w / 2 + Math.cos(angle) * dist;
                    const uy = h / 2 + Math.sin(angle) * dist;

                    // Unit Dot
                    ctx.fillStyle = '#10b981';
                    ctx.beginPath();
                    ctx.arc(ux, uy, 4, 0, Math.PI * 2);
                    ctx.fill();

                    // Unit Ring
                    ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
                    ctx.beginPath();
                    ctx.arc(ux, uy, 8, 0, Math.PI * 2);
                    ctx.stroke();

                    // Unit label (Background for readability)
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                    ctx.fillRect(ux + 6, uy - 10, 24, 10);
                    ctx.fillStyle = '#10b981';
                    ctx.font = 'bold 8px monospace';
                    ctx.fillText(`U-${i + 1}`, ux + 8, uy - 2);
                });
            }

            animationFrameId = requestAnimationFrame(render);
        };

        render();
        return () => cancelAnimationFrame(animationFrameId);
    }, [coordinates, themeColor]);

    return (
        <div className="glass-card" style={{ padding: '12px', height: '100%', display: 'flex', flexDirection: 'column', gap: '8px', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FiCrosshair size={14} color={themeColor} />
                    <span className="tech-label" style={{ color: themeColor }}>Tactical HUD / Map</span>
                </div>
                <div style={{ fontSize: '9px', color: themeColor, background: 'rgba(255, 255, 255, 0.1)', padding: '2px 6px', borderRadius: '4px', fontWeight: 800, fontFamily: 'var(--font-technical)' }}>
                    GPS: {coordinates ? 'LOCKED' : 'SEARCHING'}
                </div>
            </div>

            <div style={{ position: 'relative', flex: 1, background: '#0f172a', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                {/* Google Maps Iframe */}
                <iframe
                    width="100%"
                    height="100%"
                    style={{ border: 0, opacity: 0.8, filter: 'invert(90%) hue-rotate(180deg) contrast(90%)' }} // Custom dark mode filter
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                    src={`https://www.google.com/maps?q=${displayLat},${displayLng}&z=${zoomLevel}&output=embed`}
                ></iframe>

                {/* Tactical Overlay Canvas */}
                <canvas
                    ref={canvasRef}
                    width={400}
                    height={200}
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        pointerEvents: 'none' // Allow clicking through to the map
                    }}
                />

                {/* Overlay UI elements */}
                <div style={{ position: 'absolute', bottom: '8px', left: '8px', fontSize: '10px', color: themeColor, fontFamily: 'var(--font-technical)', fontWeight: 700, background: 'rgba(0,0,0,0.8)', padding: '4px', borderRadius: '4px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                    LAT: {displayLat.toFixed(4)}° N<br />LONG: {displayLng.toFixed(4)}° W
                </div>

                {/* Tactical Corners */}
                <div style={{ position: 'absolute', top: '8px', right: '8px', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end', pointerEvents: 'none' }}>
                    <div style={{ fontSize: '9px', color: themeColor, fontFamily: 'var(--font-technical)' }}>SAT_LINK: 100%</div>
                    <div style={{ height: '2px', width: '40px', background: themeColor }} />
                </div>
            </div>
        </div>
    );
}
