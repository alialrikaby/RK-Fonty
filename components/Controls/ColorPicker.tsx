
import React, { useState, useEffect, useRef } from 'react';
import { ColorSettings } from '../../types';

interface ColorPickerProps {
    colors: ColorSettings;
    onChange: (colors: ColorSettings) => void;
}

// Helper functions for color conversion
const hexToHsv = (hex: string) => {
    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
        r = parseInt("0x" + hex[1] + hex[1]);
        g = parseInt("0x" + hex[2] + hex[2]);
        b = parseInt("0x" + hex[3] + hex[3]);
    } else if (hex.length === 7) {
        r = parseInt("0x" + hex[1] + hex[2]);
        g = parseInt("0x" + hex[3] + hex[4]);
        b = parseInt("0x" + hex[5] + hex[6]);
    }
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, v = max;
    const d = max - min;
    s = max === 0 ? 0 : d / max;
    if (max === min) {
        h = 0;
    } else {
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), v: Math.round(v * 100) };
};

const hsvToHex = (h: number, s: number, v: number) => {
    s /= 100;
    v /= 100;
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; b = 0; }
    else if (h < 120) { r = x; g = c; b = 0; }
    else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; }
    else if (h < 300) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }
    
    const toHex = (n: number) => {
        const hex = Math.round((n + m) * 255).toString(16);
        return hex.length === 1 ? "0" + hex : hex;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
};

const ColorPicker: React.FC<ColorPickerProps> = ({ colors, onChange }) => {
    const [activeMode, setActiveMode] = useState<'fg' | 'bg'>('fg');
    const currentColor = activeMode === 'fg' ? colors.fg : colors.bg;
    
    // Internal HSV state to keep sliders in sync even if hex is manually changed
    const [hsv, setHsv] = useState(hexToHsv(currentColor));
    
    useEffect(() => {
        const newHsv = hexToHsv(currentColor);
        if (hsvToHex(newHsv.h, newHsv.s, newHsv.v) !== hsvToHex(hsv.h, hsv.s, hsv.v)) {
            setHsv(newHsv);
        }
    }, [currentColor]);

    const handleColorChange = (newHsv: { h: number, s: number, v: number }) => {
        setHsv(newHsv);
        const hex = hsvToHex(newHsv.h, newHsv.s, newHsv.v);
        onChange({ ...colors, [activeMode]: hex });
    };

    const handleHexChange = (val: string) => {
        onChange({ ...colors, [activeMode]: val });
    };

    const swapColors = () => {
        onChange({ fg: colors.bg, bg: colors.fg });
    };

    // Drag handlers
    const sbRef = useRef<HTMLDivElement>(null);
    const hueRef = useRef<HTMLDivElement>(null);

    // Mouse Handlers for SB Area
    const handleSbMouseDown = (e: React.MouseEvent) => {
        updateSb(e.clientX, e.clientY);
        const moveHandler = (ev: MouseEvent) => updateSb(ev.clientX, ev.clientY);
        const upHandler = () => {
            document.removeEventListener('mousemove', moveHandler);
            document.removeEventListener('mouseup', upHandler);
        };
        document.addEventListener('mousemove', moveHandler);
        document.addEventListener('mouseup', upHandler);
    };

    // Touch Handlers for SB Area
    const handleSbTouchStart = (e: React.TouchEvent) => {
        const touch = e.touches[0];
        updateSb(touch.clientX, touch.clientY);

        const moveHandler = (ev: TouchEvent) => {
            if (ev.cancelable) ev.preventDefault(); // Prevent scrolling
            const t = ev.touches[0];
            updateSb(t.clientX, t.clientY);
        };
        const upHandler = () => {
            document.removeEventListener('touchmove', moveHandler);
            document.removeEventListener('touchend', upHandler);
        };
        document.addEventListener('touchmove', moveHandler, { passive: false });
        document.addEventListener('touchend', upHandler);
    };

    const updateSb = (clientX: number, clientY: number) => {
        if (!sbRef.current) return;
        const rect = sbRef.current.getBoundingClientRect();
        let x = Math.max(0, Math.min(clientX - rect.left, rect.width));
        let y = Math.max(0, Math.min(clientY - rect.top, rect.height));
        
        const s = Math.round((x / rect.width) * 100);
        const v = Math.round(100 - (y / rect.height) * 100);
        handleColorChange({ ...hsv, s, v });
    };

    // Mouse Handlers for Hue
    const handleHueMouseDown = (e: React.MouseEvent) => {
        updateHue(e.clientX);
        const moveHandler = (ev: MouseEvent) => updateHue(ev.clientX);
        const upHandler = () => {
            document.removeEventListener('mousemove', moveHandler);
            document.removeEventListener('mouseup', upHandler);
        };
        document.addEventListener('mousemove', moveHandler);
        document.addEventListener('mouseup', upHandler);
    };

    // Touch Handlers for Hue
    const handleHueTouchStart = (e: React.TouchEvent) => {
        const touch = e.touches[0];
        updateHue(touch.clientX);

        const moveHandler = (ev: TouchEvent) => {
            if (ev.cancelable) ev.preventDefault();
            const t = ev.touches[0];
            updateHue(t.clientX);
        };
        const upHandler = () => {
            document.removeEventListener('touchmove', moveHandler);
            document.removeEventListener('touchend', upHandler);
        };
        document.addEventListener('touchmove', moveHandler, { passive: false });
        document.addEventListener('touchend', upHandler);
    };

    const updateHue = (clientX: number) => {
        if (!hueRef.current) return;
        const rect = hueRef.current.getBoundingClientRect();
        let x = Math.max(0, Math.min(clientX - rect.left, rect.width));
        const h = Math.round((x / rect.width) * 360);
        handleColorChange({ ...hsv, h });
    };

    return (
        <div className="flex flex-col gap-3">
            {/* Switcher */}
            <div className="flex bg-[#F0F2F5] rounded-lg p-1 h-10 gap-1">
                <button 
                    onClick={() => setActiveMode('fg')}
                    className={`flex-1 border-none text-[12px] font-semibold cursor-pointer transition-all rounded-md flex items-center justify-center ${activeMode === 'fg' ? 'bg-white text-[#1A1A1A] shadow-sm' : 'bg-transparent text-[#666666]'}`}
                >
                    النص (Foreground)
                </button>
                <div 
                    onClick={swapColors}
                    className="w-8 flex items-center justify-center text-[#666666] text-xs cursor-pointer rounded-md hover:bg-black/5"
                    title="تبديل"
                >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z"/></svg>
                </div>
                <button 
                    onClick={() => setActiveMode('bg')}
                    className={`flex-1 border-none text-[12px] font-semibold cursor-pointer transition-all rounded-md flex items-center justify-center ${activeMode === 'bg' ? 'bg-white text-[#1A1A1A] shadow-sm' : 'bg-transparent text-[#666666]'}`}
                >
                    الخلفية (Background)
                </button>
            </div>

            {/* Saturation/Brightness Area */}
            <div 
                ref={sbRef}
                onMouseDown={handleSbMouseDown}
                onTouchStart={handleSbTouchStart}
                className="w-full h-[120px] rounded-lg relative cursor-crosshair overflow-hidden shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] touch-none"
                style={{ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
            >
                <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
                <div 
                    className="w-3.5 h-3.5 rounded-full border-2 border-white shadow-[0_0_2px_rgba(0,0,0,0.5)] absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ 
                        left: `${hsv.s}%`, 
                        top: `${100 - hsv.v}%`,
                        backgroundColor: currentColor
                    }}
                />
            </div>

            {/* Hue Slider */}
            <div className="relative h-3 rounded-md mt-1 hue-slider-bg touch-none" dir="ltr">
                <div 
                    ref={hueRef}
                    onMouseDown={handleHueMouseDown}
                    onTouchStart={handleHueTouchStart}
                    className="absolute inset-0 opacity-0 cursor-pointer z-10 touch-none"
                />
                <div 
                    className="w-3.5 h-3.5 rounded-full bg-transparent border-2 border-white shadow-[0_0_2px_rgba(0,0,0,0.5)] absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none z-0"
                    style={{ left: `${(hsv.h / 360) * 100}%` }}
                />
            </div>

            {/* Hex Input Row */}
            <div className="flex items-center gap-2.5 font-semibold text-[13px] mt-1">
                <div className="flex-1 bg-[#F0F2F5] rounded-md flex items-center px-2.5 h-9 border border-transparent focus-within:border-[#00D26A] focus-within:bg-white transition-colors">
                    <input 
                        type="text" 
                        value={currentColor}
                        onChange={(e) => handleHexChange(e.target.value)}
                        className="border-none bg-transparent w-full font-mono text-[#1A1A1A] text-[13px] outline-none uppercase"
                        maxLength={7}
                    />
                </div>
                <span className="text-[#666666]">HEX</span>
            </div>
        </div>
    );
};

export default ColorPicker;
