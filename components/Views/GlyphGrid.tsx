
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { UploadedFontData } from '../../types';

interface GlyphGridProps {
    fontData: UploadedFontData | null;
}

const BATCH_SIZE = 100;

interface TooltipState {
    visible: boolean;
    x: number;
    y: number;
    data: any | null;
}

const GlyphGrid: React.FC<GlyphGridProps> = ({ fontData }) => {
    const [renderCount, setRenderCount] = useState(BATCH_SIZE);
    const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, x: 0, y: 0, data: null });
    const containerRef = useRef<HTMLDivElement>(null);

    // Reset when font changes
    useEffect(() => {
        setRenderCount(BATCH_SIZE);
    }, [fontData]);

    const glyphs = useMemo(() => {
        if (!fontData || !fontData.opentypeFont) return [];
        const list = [];
        const count = Math.min(renderCount, fontData.numGlyphs);
        
        for (let i = 0; i < count; i++) {
            const glyph = fontData.opentypeFont.glyphs.get(i);
            const path = glyph.getPath(0, 0, 40);
            const box = path.getBoundingBox();
            const width = box.x2 - box.x1;
            const height = box.y2 - box.y1;
            const margin = 10;
            
            // Normalize viewBox
            const viewBox = `${box.x1 - margin} ${box.y1 - margin} ${width + margin * 2} ${height + margin * 2}`;

            list.push({
                index: i,
                name: glyph.name || 'Unavailable',
                unicode: glyph.unicode ? 'U+' + glyph.unicode.toString(16).toUpperCase().padStart(4, '0') : '-',
                advanceWidth: glyph.advanceWidth,
                d: path.toPathData(2),
                viewBox
            });
        }
        return list;
    }, [fontData, renderCount]);

    const handleMouseMove = (e: React.MouseEvent, glyph: any) => {
        const x = e.clientX;
        const y = e.clientY;
        
        setTooltip({
            visible: true,
            x,
            y,
            data: glyph
        });
    };

    const handleMouseLeave = () => {
        setTooltip(prev => ({ ...prev, visible: false }));
    };

    if (!fontData) return null;

    return (
        <div 
            ref={containerRef}
            className="w-full h-full overflow-y-auto p-10 relative bg-[#F5F7FA]"
            onScroll={() => setTooltip(prev => ({ ...prev, visible: false }))}
        >
            <div className="text-xs text-gray-500 mb-4 font-mono text-right">
                Showing {glyphs.length} / {fontData.numGlyphs} Glyphs
            </div>
            
            <div className="grid grid-cols-[repeat(auto-fill,minmax(80px,1fr))] gap-3 pb-20 direction-ltr" dir="ltr">
                {glyphs.map((g) => (
                    <div 
                        key={g.index} 
                        className="aspect-square bg-white rounded-xl border border-gray-200 hover:border-[#00D26A] hover:shadow-lg hover:-translate-y-1 transition-all duration-200 relative group cursor-pointer"
                        onMouseMove={(e) => handleMouseMove(e, g)}
                        onMouseLeave={handleMouseLeave}
                    >
                        {/* Index - Top Left */}
                        <span className="absolute top-2 left-3 text-[10px] text-gray-300 font-mono group-hover:text-[#00D26A] transition-colors">{g.index}</span>
                        
                        {/* Glyph - Center */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-4">
                            <svg viewBox={g.viewBox} className="w-full h-full overflow-visible">
                                <path d={g.d} fill="#333333" />
                            </svg>
                        </div>
                        
                        {/* Unicode - Bottom Center */}
                        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[9px] text-gray-400 font-mono opacity-70 group-hover:opacity-100 transition-opacity whitespace-nowrap">{g.unicode}</span>
                    </div>
                ))}
            </div>

            {renderCount < fontData.numGlyphs && (
                <button 
                    onClick={() => setRenderCount(c => c + BATCH_SIZE)}
                    className="w-full py-4 mt-4 bg-white hover:bg-[#E4E6EB] text-[#1A1A1A] rounded-xl font-bold transition-colors shadow-sm border border-gray-200"
                >
                    Load More Glyphs
                </button>
            )}

            {/* Custom Tooltip Portal/Overlay */}
            {tooltip.visible && tooltip.data && (
                <div 
                    className="fixed z-[2000] bg-[#1A1A1A]/95 backdrop-blur-md text-white p-5 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.3)] border border-white/10 min-w-[240px] pointer-events-none flex flex-col gap-1"
                    style={{
                        top: tooltip.y + 20,
                        left: tooltip.x + 20,
                        transform: (tooltip.x > window.innerWidth - 300) ? 'translateX(-100%)' : 'none',
                    }}
                >
                    <div className="w-full h-[100px] flex items-center justify-center border-b border-white/10 mb-3 pb-3">
                         <svg viewBox={tooltip.data.viewBox} className="h-full w-full overflow-visible">
                            <path d={tooltip.data.d} fill="#FFFFFF" />
                        </svg>
                    </div>

                    <div className="flex justify-between items-center mb-1">
                        <span className="text-[#888] font-medium text-[10px] uppercase tracking-wider">Name</span>
                        <span className="text-[#00D26A] font-bold font-mono text-[13px]">{tooltip.data.name}</span>
                    </div>
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-[#888] font-medium text-[10px] uppercase tracking-wider">GID (Index)</span>
                        <span className="text-[#00D26A] font-bold font-mono text-[13px]">{tooltip.data.index}</span>
                    </div>
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-[#888] font-medium text-[10px] uppercase tracking-wider">Unicode</span>
                        <span className="text-[#00D26A] font-bold font-mono text-[13px]">{tooltip.data.unicode}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-[#888] font-medium text-[10px] uppercase tracking-wider">Adv. Width</span>
                        <span className="text-[#00D26A] font-bold font-mono text-[13px]">{tooltip.data.advanceWidth}</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GlyphGrid;
