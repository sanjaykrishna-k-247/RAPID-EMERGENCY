import { useEffect, useRef } from 'react';

export default function AudioWaveform({ active }) {
    const canvasRef = useRef(null);
    const animRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const bars = 44;
        const gap = 2;

        const draw = () => {
            const w = canvas.width;
            const h = canvas.height;
            ctx.clearRect(0, 0, w, h);

            const barWidth = (w - (bars - 1) * gap) / bars;

            for (let i = 0; i < bars; i++) {
                let barHeight;
                if (active) {
                    // Reactive wave logic
                    const freq = Date.now() / 200 + i * 0.2;
                    barHeight = Math.abs(Math.sin(freq)) * (h * 0.6) + h * 0.15 + (Math.random() * 5);
                } else {
                    // Standing wave / heartbeat
                    barHeight = 4 + Math.sin(i * 0.4 + Date.now() / 1000) * 2;
                }

                const x = i * (barWidth + gap);
                const y = (h - barHeight) / 2;

                if (active) {
                    ctx.fillStyle = 'var(--accent-tactical-blue)';
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = 'var(--accent-tactical-blue)';
                } else {
                    ctx.fillStyle = 'var(--text-dead)';
                    ctx.shadowBlur = 0;
                }

                ctx.beginPath();
                ctx.roundRect(x, y, barWidth, barHeight, 1);
                ctx.fill();
            }

            animRef.current = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            if (animRef.current) cancelAnimationFrame(animRef.current);
        };
    }, [active]);

    return (
        <div style={{
            padding: '12px 0', display: 'flex', flexDirection: 'column', gap: '8px', height: '100%'
        }}>
            <canvas ref={canvasRef} width={380} height={50} style={{ width: '100%', height: '50px', opacity: active ? 1 : 0.4 }} />
        </div>
    );
}
