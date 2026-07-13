import React, { useEffect, useRef } from 'react';

function SpiralLoader() {
    const svgRef = useRef(null);
    const pathRef = useRef(null);
    const groupRef = useRef(null);

    const config = {
        particleCount: 86,
        trailSpan: 0.28,
        durationMs: 7800,
        rotationDurationMs: 44000,
        pulseDurationMs: 6800,
        strokeWidth: 4.3,
        searchTurns: 4,
        searchBaseRadius: 8,
        searchRadiusAmp: 8.5,
        searchPulse: 2.4,
        searchScale: 1.0,
        point(progress, detailScale) {
            const t = progress * Math.PI * 2;
            const angle = t * this.searchTurns;
            const radius =
                this.searchBaseRadius +
                (1 - Math.cos(t)) * (this.searchRadiusAmp + detailScale * this.searchPulse);
            return {
                x: 50 + Math.cos(angle) * radius * this.searchScale,
                y: 50 + Math.sin(angle) * radius * this.searchScale,
            };
        }
    };

    useEffect(() => {
        const svg = svgRef.current;
        const path = pathRef.current;
        const group = groupRef.current;
        if (!svg || !path || !group) return;

        const SVG_NS = 'http://www.w3.org/2000/svg';
        
        const particles = Array.from({ length: config.particleCount }, () => {
            const circle = document.createElementNS(SVG_NS, 'circle');
            circle.setAttribute('fill', 'currentColor');
            group.appendChild(circle);
            return circle;
        });

        path.setAttribute('stroke-width', String(config.strokeWidth));

        function normalizeProgress(p) {
            return ((p % 1) + 1) % 1;
        }

        function getDetailScale(time) {
            const pulseProgress = (time % config.pulseDurationMs) / config.pulseDurationMs;
            const pulseAngle = pulseProgress * Math.PI * 2;
            return 0.52 + ((Math.sin(pulseAngle + 0.55) + 1) / 2) * 0.48;
        }

        function buildPath(detailScale, steps = 480) {
            return Array.from({ length: steps + 1 }, (_, index) => {
                const point = config.point(index / steps, detailScale);
                return `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
            }).join(' ');
        }

        function getParticle(index, progress, detailScale) {
            const tailOffset = index / (config.particleCount - 1);
            const point = config.point(normalizeProgress(progress - tailOffset * config.trailSpan), detailScale);
            const fade = Math.pow(1 - tailOffset, 0.56);
            return {
                x: point.x,
                y: point.y,
                radius: 0.9 + fade * 2.7,
                opacity: 0.04 + fade * 0.96,
            };
        }

        const startedAt = performance.now();
        let animationFrameId;

        function render(now) {
            const time = now - startedAt;
            const progress = (time % config.durationMs) / config.durationMs;
            const detailScale = getDetailScale(time);

            path.setAttribute('d', buildPath(detailScale));

            particles.forEach((node, index) => {
                const particle = getParticle(index, progress, detailScale);
                node.setAttribute('cx', particle.x.toFixed(2));
                node.setAttribute('cy', particle.y.toFixed(2));
                node.setAttribute('r', particle.radius.toFixed(2));
                node.setAttribute('opacity', particle.opacity.toFixed(3));
            });

            animationFrameId = requestAnimationFrame(render);
        }

        animationFrameId = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(animationFrameId);
            while (group.firstChild) {
                if (group.firstChild !== path) {
                    group.removeChild(group.firstChild);
                } else {
                    break;
                }
            }
        };
    }, []);

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            width: '100%',
            background: '#b8dce8',
            color: '#1d5d6f',
            fontFamily: 'Inter, system-ui, sans-serif'
        }}>
            <div style={{
                display: 'grid',
                gap: '20px',
                justifyItems: 'center',
                padding: '32px'
            }}>
                <div style={{
                    width: 'min(50vmin, 260px)',
                    aspectRatio: '1',
                    display: 'grid',
                    placeItems: 'center'
                }}>
                    <svg ref={svgRef} viewBox="0 0 100 100" fill="none" aria-hidden="true" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                        <g ref={groupRef}>
                            <path ref={pathRef} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" opacity="0.1" />
                        </g>
                    </svg>
                </div>
                <div style={{ display: 'grid', gap: '6px', textAlign: 'center' }}>
                    <div style={{ fontSize: '18px', fontWeight: '700', letterSpacing: '-0.01em' }}>Connecting Database...</div>
                    <div style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(29, 93, 111, 0.6)' }}>Archimedean Spiral Search</div>
                </div>
            </div>
        </div>
    );
}

export default SpiralLoader;
