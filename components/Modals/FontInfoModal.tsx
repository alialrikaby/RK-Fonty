import React, { useState } from 'react';
import { UploadedFontData } from '../../types';

interface FontInfoModalProps {
    fontData: UploadedFontData;
    onClose: () => void;
}

// Map IDs to human-readable labels
const NAME_IDS: Record<number, string> = {
    0: 'Copyright',
    1: 'Font Family Name',
    2: 'Font Subfamily Name',
    3: 'Unique Font Identifier',
    4: 'Full Font Name',
    5: 'Version',
    6: 'PostScript Name',
    8: 'Manufacturer Name',
    9: 'Designer',
    10: 'Description',
    11: 'URL Vendor',
    12: 'URL Designer',
    13: 'License Description',
    14: 'License Info URL',
    16: 'Typographic Family Name',
    17: 'Typographic Subfamily Name',
};

// Combined Order:
// 1. Core Identity (Matches Picture 2 Order): 1, 2, 3, 4, 5, 6, 16, 17
// 2. Legal & Origin (Matches Red Rectangle): 0, 8, 9, 10, 11, 12, 13, 14
const GENERAL_SECTION_IDS = [
    1, 2, 3, 4, 5, 6, 16, 17, 
    0, 8, 9, 10, 11, 12, 13, 14
];

// Recursive component for Tree View in Font Source
const JsonTree: React.FC<{ data: any; level?: number; label?: string }> = ({ data, level = 0, label }) => {
    const [isOpen, setIsOpen] = useState(false);
    const isObject = data !== null && typeof data === 'object';
    const isEmpty = isObject && Object.keys(data).length === 0;

    if (!isObject) {
        return (
            <div className="flex gap-2 font-mono text-xs py-1 border-b border-gray-50 last:border-0 hover:bg-gray-50" style={{ paddingLeft: level * 16 }}>
                {label && <span className="text-blue-600 font-medium shrink-0">{label}:</span>}
                <span className="text-gray-600 break-all">{String(data)}</span>
            </div>
        );
    }

    return (
        <div className="font-mono text-xs">
            <div 
                className={`flex gap-2 py-1 cursor-pointer hover:bg-gray-100 rounded-sm px-1 select-none items-center transition-colors`}
                style={{ paddingLeft: level * 16 }}
                onClick={() => !isEmpty && setIsOpen(!isOpen)}
            >
                <span className="text-gray-400 w-4 flex-shrink-0 text-center text-[10px]">
                    {isEmpty ? '•' : (isOpen ? '▼' : '▶')}
                </span>
                {label && <span className="text-blue-700 font-bold">{label}</span>}
                <span className="text-gray-400 text-[10px]">{isEmpty ? '(empty)' : '{...}'}</span>
            </div>
            {isOpen && (
                <div className="border-l border-gray-100 ml-2">
                    {Object.entries(data).map(([key, value]) => (
                        <JsonTree key={key} label={key} data={value} level={level + 1} />
                    ))}
                </div>
            )}
        </div>
    );
};

const FontInfoModal: React.FC<FontInfoModalProps> = ({ fontData, onClose }) => {
    const [activeTab, setActiveTab] = useState<'info' | 'source'>('info');
    const { opentypeFont: font } = fontData;

    // Helper to extract Name Table entries specifically from font.tables.name
    const getName = (id: number) => {
        // Check font.tables.name first (raw structure)
        if (font.tables.name && font.tables.name[id]) {
            const record = font.tables.name[id];
            if (typeof record === 'string') return record;
            // Prefer standard languages (English)
            return record.en || record['en-US'] || Object.values(record)[0] || '';
        }
        return '';
    };

    const os2 = font.tables.os2 || {};
    const hhea = font.tables.hhea || {};
    const post = font.tables.post || {};
    
    // Helper to format values
    const fmt = (val: any) => (val !== undefined && val !== null ? val.toString() : '-');

    // Flags parsing from fsSelection
    const fsSelection = os2.fsSelection || 0;
    const useTypoMetrics = !!(fsSelection & 128); 
    const isItalic = !!(fsSelection & 1); 
    const isBold = !!(fsSelection & 32); 
    const isRegular = !!(fsSelection & 64); 

    // fsType parsing
    const fsType = os2.fsType || 0;
    let fsTypeStr = 'Installable';
    if (fsType & 0x0002) fsTypeStr = 'Restricted License';
    else if (fsType & 0x0004) fsTypeStr = 'Preview & Print';
    else if (fsType & 0x0008) fsTypeStr = 'Editable';
    else if (fsType === 0) fsTypeStr = 'Installable';

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 font-sans text-left" dir="ltr">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
            
            {/* Modal Content */}
            <div className="bg-white w-full max-w-4xl h-[85vh] rounded-xl shadow-2xl flex flex-col overflow-hidden relative z-10 transition-transform transform scale-100">
                
                {/* Header Tabs */}
                <div className="flex border-b border-gray-200 bg-gray-50 relative">
                    <button 
                        onClick={() => setActiveTab('info')}
                        className={`flex-1 py-4 text-sm font-semibold transition-colors relative ${activeTab === 'info' ? 'bg-white text-gray-900' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
                    >
                        Font Info
                        {activeTab === 'info' && <div className="absolute top-0 left-0 right-0 h-0.5 bg-transparent" />}
                    </button>
                    <button 
                        onClick={() => setActiveTab('source')}
                        className={`flex-1 py-4 text-sm font-semibold transition-colors relative ${activeTab === 'source' ? 'bg-white text-gray-900' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
                    >
                        Font Source
                    </button>
                    <button 
                        onClick={onClose} 
                        className="absolute top-0 right-0 bottom-0 w-12 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors border-l border-gray-200"
                    >
                        ✕
                    </button>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-white">
                    
                    {activeTab === 'info' && (
                        <div className="space-y-10 max-w-3xl mx-auto">
                            
                            {/* General Section */}
                            <section>
                                <h3 className="text-lg font-bold text-gray-900 mb-6 pb-2 border-b border-gray-100">General</h3>
                                <div className="space-y-1">
                                    {GENERAL_SECTION_IDS.map(id => {
                                        const val = getName(id);
                                        if (!val) return null;
                                        
                                        // Check if it's a URL or long description for formatting
                                        const isLong = val.length > 60 || id === 10 || id === 13;
                                        
                                        return (
                                            <div key={id} className={`flex ${isLong ? 'flex-col gap-2 items-start' : 'flex-col sm:flex-row sm:justify-between sm:items-center'} py-3 border-b border-gray-100 hover:bg-gray-50 px-3 rounded-lg transition-colors group`}>
                                                <div className="text-gray-900 text-sm font-medium flex items-center gap-2 shrink-0">
                                                    {NAME_IDS[id]} 
                                                    <span className="text-[11px] text-gray-400 font-normal">(ID {id})</span>
                                                </div>
                                                <span className={`font-mono text-gray-600 text-xs mt-1 select-all bg-gray-50 px-2 py-2 rounded whitespace-pre-wrap w-full ${!isLong ? 'text-right w-auto' : ''}`}>
                                                    {val}
                                                </span>
                                            </div>
                                        );
                                    })}
                                    
                                    {/* Vendor ID - Placed at the bottom of General as requested */}
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-3 border-b border-gray-100 hover:bg-gray-50 px-3 rounded-lg transition-colors">
                                        <span className="text-gray-900 text-sm font-medium">Vendor ID</span>
                                        <span className="font-mono text-gray-900 text-sm mt-1 sm:mt-0 select-all bg-gray-100 px-2 py-1 rounded">{fmt(os2.achVendID)}</span>
                                    </div>
                                </div>
                            </section>

                            {/* Metrics Section */}
                            <section>
                                <h3 className="text-lg font-bold text-gray-900 mb-6 pb-2 border-b border-gray-100">Metrics</h3>
                                <div className="space-y-1">
                                    <MetricRow label="Units per Em" value={font.unitsPerEm} />
                                    <MetricRow label="Cap Height" value={os2.sCapHeight} />
                                    <MetricRow label="x Height" value={os2.sxHeight} />
                                    <MetricRow label="Ascender" value={hhea.ascender} />
                                    <MetricRow label="Descender" value={hhea.descender} />
                                    <MetricRow label="typo Ascender" value={os2.sTypoAscender} />
                                    <MetricRow label="typo Descender" value={os2.sTypoDescender} />
                                    <MetricRow label="typo Line Gap" value={os2.sTypoLineGap} />
                                    <MetricRow label="win Ascender" value={os2.usWinAscent} />
                                    <MetricRow label="win Descent" value={os2.usWinDescent} />
                                    <MetricRow label="Use Typo Metrics" value={useTypoMetrics} isBool />
                                </div>
                            </section>

                            {/* Miscellaneous Section */}
                            <section>
                                <h3 className="text-lg font-bold text-gray-900 mb-6 pb-2 border-b border-gray-100">Miscellaneous</h3>
                                <div className="space-y-1">
                                    <MetricRow label="Number of Glyphs" value={font.numGlyphs} />
                                    <MetricRow label="Weight Class" value={os2.usWeightClass} />
                                    <MetricRow label="Width Class" value={os2.usWidthClass} />
                                    <MetricRow label="Italic Angle" value={post.italicAngle} />
                                    <MetricRow label="Underline Position" value={post.underlinePosition} />
                                    <MetricRow label="Underline Thickness" value={post.underlineThickness} />
                                    <MetricRow label="Strikeout Position" value={os2.yStrikeoutPosition} />
                                    <MetricRow label="Strikeout Size" value={os2.yStrikeoutSize} />
                                    <MetricRow label="Italic (fsSelection)" value={isItalic} isBool />
                                    <MetricRow label="Bold (fsSelection)" value={isBold} isBool />
                                    <MetricRow label="Regular (fsSelection)" value={isRegular} isBool />
                                    <MetricRow label="fsType" value={fsTypeStr} />
                                </div>
                            </section>
                        </div>
                    )}

                    {activeTab === 'source' && (
                        <div className="max-w-3xl mx-auto">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 sticky top-0 bg-white py-2 z-10 border-b">OpenType Tables</h3>
                            <div className="border rounded-lg border-gray-200 overflow-hidden">
                                {Object.entries(font.tables).map(([tag, data]) => (
                                    <div key={tag} className="border-b border-gray-200 last:border-0">
                                        <JsonTree label={tag} data={data} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Helper Component for row matching "Font Gauntlet" style
const MetricRow: React.FC<{ label: string; value: any; isBool?: boolean }> = ({ label, value, isBool }) => (
    <div className="flex justify-between items-center py-3 border-b border-gray-100 hover:bg-gray-50 px-3 rounded-lg transition-colors">
        <span className="text-gray-900 text-sm font-medium">{label}</span>
        <span className="font-mono text-gray-900 text-sm bg-gray-100 px-2 py-1 rounded">
            {isBool ? (String(value)) : (
                value !== undefined && value !== null ? String(value) : '-'
            )}
        </span>
    </div>
);

export default FontInfoModal;