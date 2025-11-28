import React, { useState, useRef } from 'react';
import Sidebar from './components/Sidebar';
import MainCanvas from './components/MainCanvas';
import FontInfoModal from './components/Modals/FontInfoModal';
import { UploadedFontData, TextSettings, ColorSettings, ViewMode } from './types';
import { DEFAULT_TEXTS } from './constants';
import opentype from 'opentype.js';

const App: React.FC = () => {
    // --- State ---
    const [fontData, setFontData] = useState<UploadedFontData | null>(null);
    const [textSettings, setTextSettings] = useState<TextSettings>({
        fontSize: 100,
        lineHeight: 1.3,
        letterSpacing: 0,
        align: 'center',
        direction: 'rtl'
    });
    const [activeAxes, setActiveAxes] = useState<Record<string, number>>({});
    
    // Add Reset Counter for Axes
    const [axisResetCounter, setAxisResetCounter] = useState(0);
    
    // FIX: Start with empty set to allow browser's default Arabic shaping (init, medi, fina) to work.
    const [activeFeatures, setActiveFeatures] = useState<Set<string>>(new Set());
    
    const [colors, setColors] = useState<ColorSettings>({ fg: '#000000', bg: '#F5F7FA' });
    const [viewMode, setViewMode] = useState<ViewMode>('editor');
    
    // FIX: Default text set to "أبجد هوز" to match Waterfall default visual
    const [editorText, setEditorText] = useState<string>("أبجد هوز");

    // Modal State
    const [isFontInfoOpen, setIsFontInfoOpen] = useState(false);

    const editorRef = useRef<HTMLDivElement>(null);

    // --- Split View / Resizer Logic (Mobile) ---
    const [sidebarHeight, setSidebarHeight] = useState(() => 
        typeof window !== 'undefined' ? window.innerHeight / 2 : 400
    );
    const isDragging = useRef(false);

    const handlePointerDown = (e: React.PointerEvent) => {
        isDragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!isDragging.current) return;
        const newHeight = window.innerHeight - e.clientY;
        const clamped = Math.max(150, Math.min(newHeight, window.innerHeight * 0.8));
        setSidebarHeight(clamped);
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        isDragging.current = false;
        e.currentTarget.releasePointerCapture(e.pointerId);
    };

    // --- Feature Name Parser ---
    const getFeatureNames = (font: any, buffer: ArrayBuffer): Record<string, string> => {
        const featureNames: Record<string, string> = {};
        try {
            const view = new DataView(buffer);
            const signature = view.getUint32(0);
            if (signature !== 0x00010000 && signature !== 0x4F54544F) return {};

            let gsubOffset = 0;
            const numTables = view.getUint16(4);
            
            for (let i = 0; i < numTables; i++) {
                const offset = 12 + i * 16;
                const tag = String.fromCharCode(
                    view.getUint8(offset), view.getUint8(offset + 1),
                    view.getUint8(offset + 2), view.getUint8(offset + 3)
                );
                if (tag === 'GSUB') {
                    gsubOffset = view.getUint32(offset + 8);
                    break;
                }
            }
            
            if (!gsubOffset) return {};

            const featureListOffset = view.getUint16(gsubOffset + 6);
            const featureListAbsOffset = gsubOffset + featureListOffset;
            const featureCount = view.getUint16(featureListAbsOffset);

            for (let i = 0; i < featureCount; i++) {
                const recordOffset = featureListAbsOffset + 2 + (i * 6);
                const tag = String.fromCharCode(
                    view.getUint8(recordOffset), view.getUint8(recordOffset + 1),
                    view.getUint8(recordOffset + 2), view.getUint8(recordOffset + 3)
                );
                
                const featureOffset = view.getUint16(recordOffset + 4);
                const featureTableAbsOffset = featureListAbsOffset + featureOffset;
                const featureParamsOffset = view.getUint16(featureTableAbsOffset);
                
                if (featureParamsOffset > 0) {
                    const paramsAbsOffset = featureTableAbsOffset + featureParamsOffset;
                    let nameID = 0;
                    if (tag.startsWith('ss') || tag.startsWith('cv')) {
                         nameID = view.getUint16(paramsAbsOffset + 2);
                    }
                    
                    if (nameID > 0 && font.tables.name) {
                        const nameRecord = font.tables.name[nameID];
                        if (nameRecord) {
                             let extractedName = "";
                             if (typeof nameRecord === 'string') {
                                 extractedName = nameRecord;
                             } else if (typeof nameRecord === 'object') {
                                 extractedName = nameRecord.en || nameRecord['en-US'] || Object.values(nameRecord)[0] as string;
                             }
                             if (extractedName) featureNames[tag] = extractedName;
                        }
                    }
                }
            }
        } catch (e) {
            console.error("Error parsing feature names", e);
        }
        return featureNames;
    };

    // --- Handlers ---

    const handleUpload = async (file: File) => {
        try {
            const buffer = await file.arrayBuffer();
            const uniqueId = `UploadedFont-${Date.now()}`;
            const fontFace = new FontFace(uniqueId, buffer);
            const loadedFace = await fontFace.load();
            document.fonts.add(loadedFace);

            const font = opentype.parse(buffer);
            
            let axes: any[] = [];
            if (font.tables.fvar && font.tables.fvar.axes) {
                axes = font.tables.fvar.axes.map((a: any) => ({
                    tag: a.tag,
                    name: a.name.en || a.tag,
                    defaultValue: a.defaultValue,
                    minValue: a.minValue,
                    maxValue: a.maxValue
                }));
            }

            const initialAxes: Record<string, number> = {};
            // Revert to using font default value as per correction
            axes.forEach(a => {
                initialAxes[a.tag] = a.defaultValue;
            });

            const displayName = font.names?.fullName?.en || font.names?.fontFamily?.en || file.name;

            const featureNames = getFeatureNames(font, buffer);

            setFontData({
                name: displayName,
                cssFontFamily: uniqueId,
                numGlyphs: font.numGlyphs,
                axes,
                opentypeFont: font,
                featureNames
            });
            setActiveAxes(initialAxes);
            
        } catch (err) {
            console.error("Font loading error:", err);
            alert("Could not load font. Please ensure it is a valid OTF/TTF/WOFF file.");
        }
    };

    const handleUpdateTextSettings = (settings: Partial<TextSettings>) => {
        setTextSettings(prev => ({ ...prev, ...settings }));
    };

    const handleUpdateAxis = (tag: string, val: number) => {
        setActiveAxes(prev => ({ ...prev, [tag]: val }));
    };

    // Reset Axes to Defaults (Font Default)
    const handleResetAxes = () => {
        if (!fontData || !fontData.axes) return;
        const defaultAxes: Record<string, number> = {};
        fontData.axes.forEach(axis => {
            // Reset to font default value
            defaultAxes[axis.tag] = axis.defaultValue;
        });
        setActiveAxes(defaultAxes);
        setAxisResetCounter(c => c + 1);
    };

    const handleToggleFeature = (tag: string) => {
        setActiveFeatures(prev => {
            const next = new Set(prev);
            if (next.has(tag)) next.delete(tag);
            else next.add(tag);
            return next;
        });
    };

    const handleResetFeatures = () => {
        setActiveFeatures(new Set());
    };

    const handleSetPredefinedText = (key: string) => {
        // @ts-ignore
        const txt = DEFAULT_TEXTS[key];
        if (txt) setEditorText(txt);
    };

    const handleAutoFit = () => {
        const el = editorRef.current;
        if (!el || viewMode !== 'editor') return;
        const prevWS = el.style.whiteSpace;
        el.style.whiteSpace = 'nowrap';
        const containerW = el.parentElement?.clientWidth ? el.parentElement.clientWidth - 40 : 0; 
        const textW = el.scrollWidth;
        const currentSize = textSettings.fontSize;
        if (textW > 0 && containerW > 0) {
            let newSize = (containerW / textW) * currentSize;
            newSize = Math.min(Math.max(newSize, 10), 500);
            setTextSettings(prev => ({ ...prev, fontSize: newSize }));
        }
        el.style.whiteSpace = prevWS;
    };

    return (
        <div className="flex flex-col lg:flex-row-reverse h-screen w-screen bg-[#F5F7FA] text-[#1A1A1A] font-sans overflow-hidden relative" dir="rtl">
            
            <MainCanvas 
                ref={editorRef}
                fontData={fontData}
                textSettings={textSettings}
                activeAxes={activeAxes}
                activeFeatures={activeFeatures}
                colors={colors}
                viewMode={viewMode}
                text={editorText}
                setText={setEditorText}
                onUpload={handleUpload}
            />

            <div 
                className="lg:hidden h-8 bg-[#F5F7FA] flex items-center justify-center flex-shrink-0 cursor-row-resize touch-none border-t border-[#E0E0E0] -mb-1 z-30"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
            >
                <div className="w-12 h-1.5 bg-[#E0E0E0] rounded-full" />
            </div>

            <Sidebar 
                style={{ 
                    height: window.innerWidth < 1024 ? `${sidebarHeight}px` : undefined 
                }}
                className="lg:!h-full"
                fontData={fontData}
                onUpload={handleUpload}
                textSettings={textSettings}
                onUpdateTextSettings={handleUpdateTextSettings}
                activeAxes={activeAxes}
                onUpdateAxis={handleUpdateAxis}
                onResetAxes={handleResetAxes}
                axisResetTrigger={axisResetCounter}
                activeFeatures={activeFeatures}
                onToggleFeature={handleToggleFeature}
                onResetFeatures={handleResetFeatures}
                colors={colors}
                onUpdateColors={setColors}
                viewMode={viewMode}
                onSetViewMode={setViewMode}
                onSetPredefinedText={handleSetPredefinedText}
                onAutoFit={handleAutoFit}
                onOpenFontInfo={() => setIsFontInfoOpen(true)}
            />

            {isFontInfoOpen && fontData && (
                <FontInfoModal 
                    fontData={fontData} 
                    onClose={() => setIsFontInfoOpen(false)} 
                />
            )}

        </div>
    );
};

export default App;