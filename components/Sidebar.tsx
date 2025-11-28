import React, { useRef } from 'react';
import { 
    FolderOpen, AlignLeft, AlignCenter, AlignRight, AlignJustify, 
    Maximize, RotateCcw, Info, Target,
    Heading, Type, Feather, Pilcrow
} from 'lucide-react';
import { FEATURE_CATEGORIES } from '../constants';
import { UploadedFontData, TextSettings, ColorSettings, ViewMode } from '../types';
import SliderControl from './Controls/SliderControl';
import ColorPicker from './Controls/ColorPicker';

interface SidebarProps {
    fontData: UploadedFontData | null;
    onUpload: (file: File) => void;
    
    textSettings: TextSettings;
    onUpdateTextSettings: (s: Partial<TextSettings>) => void;
    
    activeAxes: Record<string, number>;
    onUpdateAxis: (tag: string, val: number) => void;
    onResetAxes: () => void; 
    axisResetTrigger?: number; 
    
    activeFeatures: Set<string>;
    onToggleFeature: (tag: string) => void;
    onResetFeatures: () => void;

    colors: ColorSettings;
    onUpdateColors: (c: ColorSettings) => void;

    viewMode: ViewMode;
    onSetViewMode: (v: ViewMode) => void;
    
    onSetPredefinedText: (t: string) => void;
    
    onAutoFit: () => void;
    onOpenFontInfo: () => void;
    
    style?: React.CSSProperties;
    className?: string;
}

const Sidebar: React.FC<SidebarProps> = (props) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            props.onUpload(e.target.files[0]);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <aside 
            style={props.style}
            className={`
                bg-white border-t lg:border-t-0 lg:border-l border-[#E0E0E0] 
                flex flex-col overflow-hidden shadow-[0_-4px_20px_rgba(0,0,0,0.05)] lg:shadow-none z-20
                w-full lg:w-[340px] lg:h-full lg:flex-shrink-0
                ${props.className || ''}
            `}
        >
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
                
                {/* Header / Logo */}
                <div className="flex items-center justify-between mb-1">
                    <div className="text-base font-bold text-[#1A1A1A] flex items-center gap-2">
                        <span className="text-[#00D26A] text-lg">◉</span> أداة اختبار الخطوط
                    </div>
                </div>

                {/* Upload Pill */}
                <div className="w-full bg-[#F0F2F5] h-12 rounded-xl flex items-center pr-1 pl-1 relative transition-all border border-transparent hover:border-[#E0E0E0] group">
                    <button 
                        onClick={handleUploadClick}
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-base text-white hover:bg-black/5 transition-colors cursor-pointer z-10"
                        title="تغيير الخط"
                    >
                        <div className="w-8 h-8 bg-[#D0D0D0] rounded-full flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                            <FolderOpen size={16} className="text-white" />
                        </div>
                    </button>

                    <div 
                        onClick={props.fontData ? props.onOpenFontInfo : handleUploadClick}
                        className={`flex-1 h-full flex items-center px-2 overflow-hidden select-none ${props.fontData ? 'cursor-pointer hover:bg-[#E4E6EB] rounded-r-lg' : 'cursor-pointer'}`}
                        title={props.fontData ? 'عرض تفاصيل الخط' : 'رفع ملف خط'}
                    >
                        <div className={`font-medium text-[13px] text-[#1A1A1A] flex-1 overflow-hidden text-ellipsis whitespace-nowrap ${props.fontData ? 'text-blue-700' : ''}`}>
                            {props.fontData ? props.fontData.name : 'افتح ملف الخط'}
                        </div>
                        {props.fontData && (
                            <div className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-blue-600 rounded-full hover:bg-white/50 transition-colors">
                                <Info size={16} />
                            </div>
                        )}
                    </div>

                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        accept=".ttf,.otf,.woff,.woff2" 
                        className="hidden" 
                    />
                </div>

                {/* Format Section */}
                <div>
                    <div className="section-header">تنسيق</div>
                    <SliderControl 
                        label="الحجم" 
                        value={props.textSettings.fontSize} 
                        min={10} max={400} step={1} 
                        onChange={(v) => props.onUpdateTextSettings({ fontSize: v })} 
                    />
                    <SliderControl 
                        label="تباعد" 
                        value={props.textSettings.letterSpacing} 
                        min={-0.5} max={1.0} step={0.01} 
                        onChange={(v) => props.onUpdateTextSettings({ letterSpacing: v })} 
                    />
                    <SliderControl 
                        label="ارتفاع" 
                        value={props.textSettings.lineHeight} 
                        min={0.5} max={3.0} step={0.05} 
                        onChange={(v) => props.onUpdateTextSettings({ lineHeight: v })} 
                    />

                    {/* Alignment Toolbar */}
                    <div className="flex gap-2 items-center mb-3">
                        <div className="flex bg-[#F0F2F5] rounded-lg p-1 gap-0.5 flex-[2]">
                            {[
                                { val: 'right', icon: AlignRight },
                                { val: 'center', icon: AlignCenter },
                                { val: 'left', icon: AlignLeft },
                                { val: 'justify', icon: AlignJustify }
                            ].map((item) => (
                                <button
                                    key={item.val}
                                    onClick={() => props.onUpdateTextSettings({ align: item.val as any })}
                                    className={`flex-1 h-8 rounded-md border-none bg-transparent flex items-center justify-center cursor-pointer text-[#666666] transition-all hover:bg-black/5 hover:text-[#1A1A1A] ${props.textSettings.align === item.val ? '!bg-white !text-[#1A1A1A] shadow-sm font-bold' : ''}`}
                                >
                                    <item.icon size={18} />
                                </button>
                            ))}
                        </div>
                        <div className="flex gap-1">
                            <button 
                                onClick={() => props.onUpdateTextSettings({ align: 'center' })}
                                className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#F0F2F5] border-none flex items-center justify-center cursor-pointer text-[#1A1A1A] transition-all hover:bg-[#E4E6EB]"
                                title="توسط تلقائي"
                            >
                                <Target size={18} />
                            </button>
                            <button 
                                onClick={props.onAutoFit}
                                className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#F0F2F5] border-none flex items-center justify-center cursor-pointer text-[#1A1A1A] transition-all hover:bg-[#E4E6EB]"
                                title="ملاءمة الحجم"
                            >
                                <Maximize size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="flex bg-[#F0F2F5] rounded-lg p-1 gap-0.5">
                        <button
                            onClick={() => props.onUpdateTextSettings({ direction: 'rtl' })}
                            className={`flex-1 h-8 border-none bg-transparent rounded-md cursor-pointer text-[13px] font-semibold text-[#666666] flex items-center justify-center hover:bg-black/5 hover:text-[#1A1A1A] ${props.textSettings.direction === 'rtl' ? '!bg-white shadow-sm !text-[#1A1A1A]' : ''}`}
                        >
                            عربي
                        </button>
                        <button
                            onClick={() => props.onUpdateTextSettings({ direction: 'ltr' })}
                            className={`flex-1 h-8 border-none bg-transparent rounded-md cursor-pointer text-[13px] font-semibold text-[#666666] flex items-center justify-center hover:bg-black/5 hover:text-[#1A1A1A] ${props.textSettings.direction === 'ltr' ? '!bg-white shadow-sm !text-[#1A1A1A]' : ''}`}
                        >
                            لاتيني
                        </button>
                    </div>
                </div>

                {/* Axes Section */}
                <div>
                    <div className="section-header">
                        <span>المحاور المتغيرة</span>
                        <button 
                            onClick={props.onResetAxes}
                            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors text-[#666666] cursor-pointer border-none bg-transparent"
                            title="إعادة تعيين المحاور"
                        >
                            <RotateCcw size={14} />
                        </button>
                    </div>
                    {props.fontData?.axes.length ? (
                        props.fontData.axes.map(axis => (
                            <SliderControl
                                key={axis.tag}
                                label={axis.name}
                                tag={axis.tag}
                                min={axis.minValue}
                                max={axis.maxValue}
                                step={(axis.maxValue - axis.minValue) / 100}
                                value={props.activeAxes[axis.tag] ?? axis.defaultValue}
                                onChange={(val) => props.onUpdateAxis(axis.tag, val)}
                                canAnimate
                                resetTrigger={props.axisResetTrigger} // Pass trigger
                            />
                        ))
                    ) : (
                        <div className="text-center text-[#ccc] text-[11px] p-2.5">خط ثابت (أو لم يتم التحميل)</div>
                    )}
                </div>

                {/* Preview Text & View Mode */}
                <div>
                    <div className="section-header">نص المعاينة</div>
                    <div className="grid grid-cols-2 gap-2 mb-2.5">
                        {[
                            { id: 'title', label: 'عنوان', icon: Heading },
                            { id: 'paragraph', label: 'فقرة', icon: Pilcrow },
                            { id: 'pangram', label: 'أبجدية', icon: Type },
                            { id: 'poetry', label: 'شعر', icon: Feather }
                        ].map(item => (
                            <button 
                                key={item.id}
                                onClick={() => props.onSetPredefinedText(item.id)}
                                className="bg-[#F0F2F5] border-none h-9 rounded-lg font-[inherit] text-[13px] font-medium text-[#1A1A1A] cursor-pointer transition-all hover:bg-[#E4E6EB] flex items-center justify-center gap-2"
                            >
                                <item.icon size={14} className="text-[#666666]" />
                                {item.label}
                            </button>
                        ))}
                    </div>

                    {/* View Mode Switcher */}
                    <div className="bg-[#F0F2F5] p-1 rounded-lg flex items-center shadow-inner border border-[#E0E0E0]/50 overflow-x-auto">
                        {[
                            { id: 'editor', label: 'محرر' },
                            { id: 'waterfall', label: 'تدرج الأحجام' }, // Updated label
                            { id: 'presentation', label: 'عرض' },
                            { id: 'glyphs', label: 'محارف' },
                        ].map(mode => (
                            <button
                                key={mode.id}
                                onClick={() => props.onSetViewMode(mode.id as ViewMode)}
                                className={`flex-1 border-none py-1.5 px-3 rounded-md text-[12px] font-semibold cursor-pointer text-[#666666] transition-all hover:text-[#1A1A1A] whitespace-nowrap ${props.viewMode === mode.id ? 'bg-white text-[#1A1A1A] shadow-sm' : 'bg-transparent'}`}
                            >
                                {mode.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Colors */}
                <div>
                    <div className="section-header">الألوان</div>
                    <ColorPicker colors={props.colors} onChange={props.onUpdateColors} />
                </div>

                {/* Features */}
                <div>
                    <div className="section-header">
                        <span>ميزات OpenType</span>
                        <button 
                            onClick={props.onResetFeatures}
                            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors text-[#666666] cursor-pointer border-none bg-transparent"
                            title="إعادة تعيين الميزات"
                        >
                            <RotateCcw size={14} />
                        </button>
                    </div>
                    <div className="flex flex-col gap-2 pb-6">
                        {FEATURE_CATEGORIES.map(category => (
                            <details 
                                key={category.id} 
                                className="group mb-1 bg-[#F0F2F5] rounded-lg overflow-hidden" 
                                open={['ligatures', 'alternates'].includes(category.id)}
                            >
                                <summary className="text-[12px] font-semibold text-[#1A1A1A] cursor-pointer flex items-center justify-between p-2.5 px-3 select-none transition-all hover:bg-[#E4E6EB] list-none [&::-webkit-details-marker]:hidden">
                                    {category.title}
                                    <span className="text-[#666666] text-sm font-normal after:content-['+'] group-open:after:content-['−']"></span>
                                </summary>
                                <div className="flex flex-col gap-0.5 p-1 pt-0">
                                    {category.features.map(feat => {
                                        const isActive = props.activeFeatures.has(feat.tag);
                                        const customName = props.fontData?.featureNames?.[feat.tag];
                                        const displayName = customName || feat.name;
                                        
                                        return (
                                            <div 
                                                key={feat.tag}
                                                onClick={() => props.onToggleFeature(feat.tag)}
                                                className={`flex justify-between items-center p-2 px-3 rounded-md cursor-pointer transition-all text-[13px] hover:bg-black/5 ${isActive ? '!bg-[#1A1A1A] !text-white' : ''}`}
                                            >
                                                <span className="font-mono text-[11px] opacity-60 w-9 flex-shrink-0">{feat.tag}</span>
                                                <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap mx-2 font-medium" title={displayName}>{displayName}</span>
                                                <span className={`w-4 h-4 rounded border-[1.5px] border-[#E0E0E0] flex items-center justify-center text-[10px] bg-transparent flex-shrink-0 transition-all ${isActive ? '!bg-[#00D26A] !border-[#00D26A] !text-black font-black after:content-["✓"]' : ''}`}></span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;