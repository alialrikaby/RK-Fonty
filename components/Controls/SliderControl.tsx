import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Zap, Activity, ChevronLeft, ChevronRight } from 'lucide-react';

interface SliderControlProps {
    label: string;
    tag?: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (val: number) => void;
    canAnimate?: boolean;
    resetTrigger?: number; // New prop to signal reset
}

type EasingType = 'Linear' | 'Ease Quad' | 'Ease Cubic' | 'Ease Quart' | 'Ease Quint';

const EASING_FUNCTIONS: Record<EasingType, (t: number) => number> = {
    'Linear': (t) => t,
    'Ease Quad': (t) => t < .5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
    'Ease Cubic': (t) => t < .5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
    'Ease Quart': (t) => t < .5 ? 8 * t * t * t * t : 1 - 8 * (--t) * t * t * t,
    'Ease Quint': (t) => t < .5 ? 16 * t * t * t * t * t : 1 + 16 * (--t) * t * t * t * t,
};

const SPEEDS = [0.5, 1.0, 2.0, 3.0, 4.0];

const SliderControl: React.FC<SliderControlProps> = ({ label, tag, value, min, max, step, onChange, canAnimate, resetTrigger }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(1.0);
    const [easing, setEasing] = useState<EasingType>('Linear');
    const [showEasingMenu, setShowEasingMenu] = useState(false);
    const [showSpeedMenu, setShowSpeedMenu] = useState(false);
    
    // Axis Clipping State
    const [clipMin, setClipMin] = useState(min);
    const [clipMax, setClipMax] = useState(max);
    
    const requestRef = useRef<number | undefined>(undefined);
    const startTimeRef = useRef<number | undefined>(undefined);
    const trackRef = useRef<HTMLDivElement>(null);
    
    // Dragging State for Clips
    const [draggingClip, setDraggingClip] = useState<'min' | 'max' | null>(null);

    // Refs for click outside handling
    const easingMenuRef = useRef<HTMLDivElement>(null);
    const speedMenuRef = useRef<HTMLDivElement>(null);

    // Sync clips if min/max props change (e.g. new font)
    useEffect(() => {
        setClipMin(min);
        setClipMax(max);
    }, [min, max]);

    // Reset Trigger Effect
    useEffect(() => {
        if (resetTrigger !== undefined) {
            setClipMin(min);
            setClipMax(max);
            setIsPlaying(false); // Stop animation on reset
        }
    }, [resetTrigger, min, max]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (easingMenuRef.current && !easingMenuRef.current.contains(event.target as Node)) {
                setShowEasingMenu(false);
            }
            if (speedMenuRef.current && !speedMenuRef.current.contains(event.target as Node)) {
                setShowSpeedMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Clip Dragging Logic
    useEffect(() => {
        const handleMove = (e: MouseEvent | TouchEvent) => {
            if (!draggingClip || !trackRef.current) return;
            
            const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
            const rect = trackRef.current.getBoundingClientRect();
            
            // Calculate percent based on LTR direction since we force dir="ltr" on the track
            const percent = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
            const rawValue = min + percent * (max - min);
            
            if (draggingClip === 'min') {
                // Constrain clipMin to stay below clipMax
                setClipMin(Math.min(rawValue, clipMax));
            } else {
                // Constrain clipMax to stay above clipMin
                setClipMax(Math.max(rawValue, clipMin));
            }
        };

        const handleUp = () => {
            setDraggingClip(null);
        };

        if (draggingClip) {
            window.addEventListener('mousemove', handleMove);
            window.addEventListener('touchmove', handleMove);
            window.addEventListener('mouseup', handleUp);
            window.addEventListener('touchend', handleUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMove);
            window.removeEventListener('touchmove', handleMove);
            window.removeEventListener('mouseup', handleUp);
            window.removeEventListener('touchend', handleUp);
        };
    }, [draggingClip, clipMax, clipMin, min, max]);

    const animate = (time: number) => {
        if (!startTimeRef.current) startTimeRef.current = time;
        const duration = 2000 / speed; // Adjust duration based on speed
        const elapsed = time - startTimeRef.current;
        const progress = (elapsed % (duration * 2)) / duration;
        
        // Ping-pong logic
        let linearT = progress > 1 ? 2 - progress : progress;
        
        // Apply easing
        const easedT = EASING_FUNCTIONS[easing](linearT);
        
        // Animate within Clipped Range
        const range = clipMax - clipMin;
        
        // If range is effectively zero, don't animate
        if (range <= 0) {
             onChange(clipMin);
             return;
        }

        const nextVal = clipMin + (range * easedT);
        
        onChange(nextVal);
        requestRef.current = requestAnimationFrame(animate);
    };

    useEffect(() => {
        if (isPlaying) {
            requestRef.current = requestAnimationFrame(animate);
        } else {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
            startTimeRef.current = undefined;
        }
        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, [isPlaying, speed, easing, clipMin, clipMax]);

    const togglePlay = () => setIsPlaying(!isPlaying);

    const getPercent = (v: number) => {
        if (max === min) return 0;
        return ((v - min) / (max - min)) * 100;
    };

    return (
        <div className="mb-6">
            {/* Top Row: Label and Config Controls */}
            <div className="flex justify-between items-center mb-2">
                {/* Label Side */}
                <span className="font-semibold text-[13px] flex items-center gap-2 text-[#1A1A1A]">
                    {label}
                    {tag && (
                        <span className="font-mono text-[11px] opacity-60 text-[#666]">({tag})</span>
                    )}
                </span>

                {/* Controls Side (Easing, Speed) */}
                {canAnimate && (
                    <div className="flex items-center gap-2">
                        {/* Easing Control */}
                        <div className="relative" ref={easingMenuRef}>
                            <button 
                                onClick={() => setShowEasingMenu(!showEasingMenu)}
                                className="w-7 h-6 bg-transparent hover:bg-[#F0F2F5] rounded flex items-center justify-center transition-colors text-[#666666]"
                                title="Animation Curve"
                            >
                                <Activity size={14} strokeWidth={2} />
                            </button>
                            {showEasingMenu && (
                                <div className="absolute top-full left-0 mt-1 bg-white border border-[#E0E0E0] rounded-lg shadow-lg z-50 min-w-[120px] py-1 text-left" dir="ltr">
                                    {(Object.keys(EASING_FUNCTIONS) as EasingType[]).map(e => (
                                        <button
                                            key={e}
                                            onClick={() => { setEasing(e); setShowEasingMenu(false); }}
                                            className={`w-full px-3 py-1.5 text-[12px] text-left hover:bg-[#F5F7FA] transition-colors ${easing === e ? 'font-bold text-[#00D26A] bg-[#F0F2F5]' : 'text-[#1A1A1A]'}`}
                                        >
                                            {e}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Speed Control */}
                        <div className="relative" ref={speedMenuRef}>
                            <button 
                                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                                className="h-6 px-1.5 bg-transparent hover:bg-[#F0F2F5] rounded flex items-center justify-center text-[11px] font-mono font-medium transition-colors text-[#666666] gap-0.5"
                                title="Animation Speed"
                            >
                                <Zap size={12} strokeWidth={2} className={speed > 1.0 ? "text-amber-500 fill-amber-500" : "text-gray-400"} /> 
                                <span>{speed}x</span>
                            </button>
                            {showSpeedMenu && (
                                <div className="absolute top-full left-0 mt-1 bg-white border border-[#E0E0E0] rounded-lg shadow-lg z-50 min-w-[80px] py-1" dir="ltr">
                                    {SPEEDS.map(s => (
                                        <button
                                            key={s}
                                            onClick={() => { setSpeed(s); setShowSpeedMenu(false); }}
                                            className={`w-full px-3 py-1.5 text-[12px] text-left hover:bg-[#F5F7FA] transition-colors ${speed === s ? 'font-bold text-[#00D26A] bg-[#F0F2F5]' : 'text-[#1A1A1A]'}`}
                                        >
                                            ×{s.toFixed(1)}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Row: Play Button, Value, Slider */}
            <div className="flex items-center gap-3 h-10">
                {canAnimate && (
                    <button 
                        onClick={togglePlay}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${isPlaying ? 'bg-[#1A1A1A] text-white hover:bg-black' : 'bg-[#E0E0E0] text-[#1A1A1A] hover:bg-[#D0D0D0]'}`}
                    >
                        {isPlaying ? (
                            <Pause size={12} fill="currentColor" />
                        ) : (
                            <Play size={12} fill="currentColor" className="ml-0.5" />
                        )}
                    </button>
                )}

                {/* Value Badge */}
                <div className="bg-[#00D26A] text-white text-[12px] font-bold py-1 px-2.5 rounded-md min-w-[48px] text-center shadow-sm font-mono">
                    {value.toFixed(0)}
                </div>

                {/* Slider Track Container - Forced LTR for correct slider mechanics */}
                <div className="flex-1 relative h-8 flex items-center select-none group" ref={trackRef} dir="ltr">
                    
                    {/* 1. Full Track Background - Vertically Centered */}
                    <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1.5 bg-[#E5E7EB] rounded-full z-0" />

                    {/* 2. Clip Range Active Highlight - Vertically Centered */}
                    {canAnimate && (
                        <div 
                            className="absolute top-1/2 -translate-y-1/2 h-1.5 bg-blue-200 rounded-full z-10 pointer-events-none"
                            style={{ 
                                left: `${getPercent(clipMin)}%`, 
                                width: `${getPercent(clipMax) - getPercent(clipMin)}%` 
                            }}
                        />
                    )}

                    {/* 3. Invisible Main Input (For standard interaction) */}
                    <input
                        type="range"
                        min={min}
                        max={max}
                        step={step}
                        value={value}
                        onChange={(e) => {
                            setIsPlaying(false);
                            onChange(parseFloat(e.target.value));
                        }}
                        className="absolute w-full h-full opacity-0 cursor-pointer z-20"
                    />

                    {/* 4. Clip Handles (Min) - Centered vertically */}
                    {canAnimate && (
                        <div 
                            className="absolute w-4 h-4 bg-white border-2 border-blue-500 rounded-full z-30 shadow-md hover:scale-125 transition-transform cursor-ew-resize flex items-center justify-center"
                            style={{ 
                                left: `${getPercent(clipMin)}%`, 
                                top: '50%',
                                transform: 'translate(-50%, -50%)'
                            }}
                            onMouseDown={(e) => { e.stopPropagation(); setDraggingClip('min'); }}
                            onTouchStart={(e) => { e.stopPropagation(); setDraggingClip('min'); }}
                            title={`Loop Start: ${clipMin.toFixed(0)}`}
                        >
                            <ChevronRight size={10} className="text-blue-500 -mr-[1px]" strokeWidth={3} />
                        </div>
                    )}

                    {/* 5. Clip Handles (Max) - Centered vertically */}
                    {canAnimate && (
                        <div 
                            className="absolute w-4 h-4 bg-white border-2 border-blue-500 rounded-full z-30 shadow-md hover:scale-125 transition-transform cursor-ew-resize flex items-center justify-center"
                            style={{ 
                                left: `${getPercent(clipMax)}%`, 
                                top: '50%',
                                transform: 'translate(-50%, -50%)'
                            }}
                            onMouseDown={(e) => { e.stopPropagation(); setDraggingClip('max'); }}
                            onTouchStart={(e) => { e.stopPropagation(); setDraggingClip('max'); }}
                            title={`Loop End: ${clipMax.toFixed(0)}`}
                        >
                            <ChevronLeft size={10} className="text-blue-500 -ml-[1px]" strokeWidth={3} />
                        </div>
                    )}

                    {/* 6. Main Value Thumb (Green Pill) - Centered vertically */}
                    <div 
                        className="absolute top-1/2 z-40 pointer-events-none transition-transform duration-75 ease-linear"
                        style={{ left: `${getPercent(value)}%`, transform: 'translate(-50%, -50%)' }}
                    >
                        <div className="w-4 h-4 bg-[#00D26A] border-[3px] border-white rounded-full shadow-[0_0_0_1px_rgba(0,0,0,0.1),0_2px_4px_rgba(0,0,0,0.2)]"></div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default SliderControl;