export interface FontAxis {
    tag: string;
    name: string;
    defaultValue: number;
    minValue: number;
    maxValue: number;
}

export interface FontFeature {
    tag: string;
    name: string;
}

export interface FeatureCategory {
    id: string;
    title: string;
    features: FontFeature[];
}

export type ViewMode = 'editor' | 'waterfall' | 'presentation' | 'glyphs';

export interface TextSettings {
    fontSize: number;
    lineHeight: number;
    letterSpacing: number;
    align: 'right' | 'center' | 'left' | 'justify';
    direction: 'rtl' | 'ltr';
}

export interface ColorSettings {
    fg: string; // Hex
    bg: string; // Hex
}

export interface UploadedFontData {
    name: string; // Human readable name for UI
    cssFontFamily: string; // Unique ID for CSS font-family to fix rendering issues
    numGlyphs: number;
    axes: FontAxis[];
    opentypeFont: any; // opentype.Font instance
    featureNames: Record<string, string>; // Custom names from FeatureParams
}