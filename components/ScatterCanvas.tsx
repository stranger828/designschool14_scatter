'use client';

import React, { useMemo, useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Work } from '@/lib/data';
import styles from './ScatterCanvas.module.css';

interface ScatterCanvasProps {
    works: Work[];
}

interface ScatteredItem extends Work {
    uniqueId: string;
    // Polar coordinates for dynamic spreading
    r: number;      // 0 to 1 (Normalized radius)
    theta: number;  // Angle in radians
    rotation: number;
    zIndex: number;
    scale: number;
}

export default function ScatterCanvas({ works }: ScatterCanvasProps) {
    const [scatteredItems, setScatteredItems] = useState<ScatteredItem[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);

    // Viewport State
    const [viewState, setViewState] = useState({ x: 0, y: 0, scale: 0.8 });
    const [spread, setSpread] = useState(1500); // Default spread radius
    const [rotationMultiplier, setRotationMultiplier] = useState(1); // Default rotation (1x)
    const [isDragging, setIsDragging] = useState(false);
    const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

    // Multiply the works to create a "full" feeling
    const displayWorks = useMemo(() => {
        if (works.length < 50) {
            let expanded: Work[] = [];
            while (expanded.length < 50) {
                expanded = [...expanded, ...works];
            }
            return expanded.slice(0, 60); // Cap at 60 items for performance
        }
        return works;
    }, [works]);

    useEffect(() => {
        // Generate positions (Circular Distribution) ONLY ONCE
        const items = displayWorks.map((work, index) => {
            // Polar coordinates normalization
            // r goes from 0 to 1. 
            // Math.sqrt for uniform distribution, or simple random for center bias.
            // Let's stick to sqrt for a nice cloud.
            const r = Math.sqrt(Math.random());
            const theta = Math.random() * 2 * Math.PI;

            const rotation = Math.random() * 30 - 15;
            const zIndex = Math.floor(Math.random() * 100);
            const scale = 0.8 + Math.random() * 0.4;

            return {
                ...work,
                uniqueId: `${work.id}-${index}`,
                r,
                theta,
                rotation,
                scale,
                zIndex,
            };
        });
        setScatteredItems(items);
    }, [displayWorks]);

    // Wheel Handler for Zoom & Pan
    const handleWheel = useCallback((e: React.WheelEvent) => {
        e.preventDefault();
        e.stopPropagation();

        // 1. Zoom (Ctrl + Wheel)
        if (e.ctrlKey) {
            const zoomSensitivity = 0.001;
            const delta = -e.deltaY * zoomSensitivity;
            setViewState(prev => ({
                ...prev,
                scale: Math.min(Math.max(prev.scale + delta, 0.1), 3) // Clamp scale 0.1 to 3
            }));
            return;
        }

        // 2. Pan (X and Y)
        let dx = e.deltaX;
        let dy = e.deltaY;

        if (e.shiftKey && dx === 0) {
            dx = e.deltaY;
            dy = 0;
        }

        setViewState(prev => ({
            ...prev,
            x: prev.x - dx,
            y: prev.y - dy
        }));
    }, []);

    // Mouse Drag Handlers
    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setLastMousePos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        const dx = e.clientX - lastMousePos.x;
        const dy = e.clientY - lastMousePos.y;

        setViewState(prev => ({
            ...prev,
            x: prev.x + dx,
            y: prev.y + dy
        }));
        setLastMousePos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    if (scatteredItems.length === 0) {
        return <div className={styles.container} />;
    }

    return (
        <div
            className={styles.container}
            ref={containerRef}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
        >
            <div
                className={styles.canvas}
                style={{
                    transform: `translate(${viewState.x}px, ${viewState.y}px) scale(${viewState.scale})`
                }}
            >
                {scatteredItems.map((item) => {
                    // Calculate actual position based on dynamic spread
                    const x = item.r * spread * Math.cos(item.theta);
                    const y = item.r * spread * Math.sin(item.theta);

                    // Apply rotation multiplier
                    const finalRotation = item.rotation * rotationMultiplier;

                    return (
                        <Link
                            href={`/work/${item.id}`}
                            key={item.uniqueId}
                            className={styles.item}
                            draggable={false}
                            style={{
                                left: x,
                                top: y,
                                transform: `translate(-50%, -50%) rotate(${finalRotation}deg) scale(${item.scale})`,
                                zIndex: item.zIndex,
                            }}
                        >
                            <div className={styles.imageWrapper}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={item.imageUrl}
                                    alt={item.title}
                                    className={styles.image}
                                />
                            </div>
                            <div className={styles.caption}>
                                {item.studentName}
                            </div>
                        </Link>
                    );
                })}
            </div>

            {/* Controls Overlay */}
            <div style={{
                position: 'fixed',
                bottom: 20,
                left: 20,
                background: 'rgba(255,255,255,0.9)',
                padding: '15px',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                fontSize: '0.8rem',
                zIndex: 9999,
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                width: '180px'
            }}>
                <div>
                    <b>Scatter Spread</b><br />
                    <input
                        type="range"
                        min="500"
                        max="3000"
                        value={spread}
                        onChange={(e) => setSpread(Number(e.target.value))}
                        style={{ width: '100%' }}
                    />
                </div>
                <div>
                    <b>Rotation Chaos</b><br />
                    <input
                        type="range"
                        min="0"
                        max="3"
                        step="0.1"
                        value={rotationMultiplier}
                        onChange={(e) => setRotationMultiplier(Number(e.target.value))}
                        style={{ width: '100%' }}
                    />
                </div>
                <div style={{ opacity: 0.7, fontSize: '0.75rem', borderTop: '1px solid #ddd', paddingTop: '8px' }}>
                    Wheel: Pan Up/Down<br />
                    Shift+Wheel: Pan L/R<br />
                    Ctrl+Wheel: Zoom<br />
                    Drag to move
                </div>
            </div>
        </div>
    );
}
