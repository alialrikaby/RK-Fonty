import React, { forwardRef, useEffect } from 'react';
import { UploadedFontData, TextSettings, ColorSettings, ViewMode } from '../types';
import { WATERFALL_SIZES } from '../constants';
import GlyphGrid from './Views/GlyphGrid';

interface MainCanvasProps {
    fontData: UploadedFontData | null;
    textSettings: TextSettings;
    activeAxes: Record<string, number>;
    activeFeatures: Set<string>;
    colors: ColorSettings;
    viewMode: ViewMode;
    text: string;
    setText: (t: string) => void;
    onUpload: (file: File) => void;
}

const MainCanvas = forwardRef<HTMLDivElement, MainCanvasProps>(({
    fontData,
    textSettings,
    activeAxes,
    activeFeatures,
    colors,
    viewMode,
    text,
    setText,
    onUpload,
}, ref) => {
    // Construct CSS strings
    const variationSettings = Object.entries(activeAxes)
        .map(([tag, val]) => `"${tag}" ${val}`)
        .join(', ');

    const featureSettings = activeFeatures.size > 0 
        ? Array.from(activeFeatures).map(tag => `"${tag}" 1`).join(', ')
        : 'normal';

    const commonStyle: React.CSSProperties = {
        fontFamily: fontData ? `"${fontData.cssFontFamily}"` : 'inherit',
        fontVariationSettings: variationSettings,
        fontFeatureSettings: featureSettings,
        direction: textSettings.direction,
    };

    // Determine colors based on view mode
    // "Glyphs", "Presentation", and "Shaping" ignore user colors to maintain cleaner UI
    const isCustomColorView = viewMode === 'editor' || viewMode === 'waterfall';
    const activeBg = isCustomColorView ? colors.bg : '#F5F7FA';
    const activeFg = isCustomColorView ? colors.fg : '#1A1A1A';

    // Synchronize text content to contentEditable div
    useEffect(() => {
        if (viewMode === 'editor' && ref && typeof ref !== 'function' && ref.current) {
            if (ref.current.innerText !== text) {
                ref.current.innerText = text;
            }
        }
    }, [text, ref, viewMode]);

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onUpload(e.dataTransfer.files[0]);
        }
    };

    return (
        <main 
            className="flex-1 relative flex flex-col overflow-hidden min-h-0 transition-colors duration-200"
            style={{ 
                backgroundColor: activeBg,
                color: activeFg
            }}
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('after:absolute', 'after:inset-0', 'after:bg-[#00d26a1a]', 'after:border-4', 'after:border-dashed', 'after:border-[#00D26A]', 'after:z-50', 'after:pointer-events-none'); }}
            onDragLeave={(e) => { e.preventDefault(); e.currentTarget.classList.remove('after:absolute', 'after:inset-0', 'after:bg-[#00d26a1a]', 'after:border-4', 'after:border-dashed', 'after:border-[#00D26A]', 'after:z-50', 'after:pointer-events-none'); }}
            onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.classList.remove('after:absolute', 'after:inset-0', 'after:bg-[#00d26a1a]', 'after:border-4', 'after:border-dashed', 'after:border-[#00D26A]', 'after:z-50', 'after:pointer-events-none');
                handleDrop(e);
            }}
        >
            {/* Empty State Overlay */}
            {!fontData && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#F5F7FA] text-[#1A1A1A] p-4 text-center">
                    <div className="text-2xl sm:text-[32px] font-light mb-5 leading-tight">
                        أسقط أو <span className="bg-[#E0E0E0] px-4 py-1.5 sm:px-6 sm:py-2.5 rounded-[30px] text-sm sm:text-base font-semibold mx-1 text-[#555] inline-block">افتح</span> ملف الخط<br/>للبدء
                    </div>
                    <div className="text-[#666666] text-sm sm:text-base">يدعم ملفات الخطوط العربية Variable & Static</div>
                    <div className="mt-10 opacity-50 flex gap-2.5 flex-wrap justify-center max-w-[600px]">
                        {['Tajawal', 'Cairo', 'IBM Plex', 'Almarai'].map(t => (
                            <span key={t} className="font-mono text-[10px] sm:text-[11px] opacity-60 bg-gray-200 px-2 py-1 rounded">{t}</span>
                        ))}
                    </div>
                </div>
            )}

            {/* View Containers */}
            <div className="flex-1 relative overflow-hidden flex w-full">
                
                {/* 1. Text Editor */}
                {viewMode === 'editor' && (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 sm:p-10 overflow-auto">
                        <div
                            ref={ref}
                            contentEditable
                            suppressContentEditableWarning
                            dir={textSettings.direction}
                            onInput={(e) => setText(e.currentTarget.innerText)}
                            style={{
                                ...commonStyle,
                                fontSize: `${textSettings.fontSize}px`,
                                lineHeight: textSettings.lineHeight,
                                letterSpacing: `${textSettings.letterSpacing}em`,
                                textAlign: textSettings.align,
                                outline: 'none',
                                whiteSpace: 'pre-wrap',
                                width: '100%',
                                border: 'none',
                                background: 'transparent'
                            }}
                            className="text-center w-full min-h-[50vh] flex items-center justify-center"
                        />
                    </div>
                )}

                {/* 2. Waterfall */}
                {viewMode === 'waterfall' && (
                    <div className="w-full h-full overflow-y-auto p-4 sm:p-10 flex flex-col gap-0 items-stretch">
                        {WATERFALL_SIZES.map(size => (
                            <div key={size} className="flex items-baseline py-2.5 border-b border-[#E0E0E0] w-full" style={{ borderColor: colors.fg + '20' }}>
                                <span className="w-[40px] sm:w-[60px] text-[10px] sm:text-[12px] opacity-60 font-mono flex-shrink-0 select-none">{size}px</span>
                                <div 
                                    style={{ ...commonStyle, fontSize: `${size}px` }}
                                    className="flex-1 whitespace-nowrap overflow-hidden text-ellipsis outline-none"
                                >
                                    {text}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* 3. Presentation */}
                {viewMode === 'presentation' && (
                    <div className="w-full h-full overflow-y-auto p-4 sm:p-10 flex flex-col gap-6 sm:gap-10 items-center">
                        <div className="w-full max-w-[900px] bg-white border border-[#E0E0E0] rounded-xl p-8 sm:p-16 shadow-[0_4px_20px_rgba(0,0,0,0.05)] min-h-[300px] sm:min-h-[400px] flex flex-col justify-center text-center text-[#1A1A1A]">
                            <div className="text-xl sm:text-2xl opacity-70 mb-6 sm:mb-10 font-sans">{fontData?.name || 'Arabic Font'}</div>
                            <div style={{ ...commonStyle, lineHeight: 1 }} className="text-[60px] sm:text-[120px]">أبجد هوز</div>
                        </div>

                        <div 
                            className="w-full max-w-[900px] rounded-xl p-8 sm:p-16 shadow-[0_4px_20px_rgba(0,0,0,0.05)] min-h-[300px] sm:min-h-[400px] flex flex-col justify-center text-center bg-[#1A1A1A] text-white"
                        >
                            <div style={{ ...commonStyle, lineHeight: 1, marginBottom: '20px' }} className="text-[60px] sm:text-[120px]">جمال الخط</div>
                            <div style={{ ...commonStyle, lineHeight: 1.6, margin: '0 auto' }} className="text-[14px] sm:text-[18px] max-w-[90%] sm:max-w-[80%]">
                                {text}
                            </div>
                        </div>
                    </div>
                )}

                {/* 4. Glyphs */}
                {viewMode === 'glyphs' && (
                    <GlyphGrid fontData={fontData} />
                )}

            </div>

            <div className="hidden sm:block absolute bottom-2.5 left-5 font-sans text-[10px] text-[#666666] opacity-50 pointer-events-none">
                Designed by : Ali A. Alrikaby - 2025
            </div>
        </main>
    );
});

export default MainCanvas;