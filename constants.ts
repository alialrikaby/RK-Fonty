
import { FeatureCategory } from "./types";

export const DEFAULT_TEXTS = {
    title: "الخط العربي: هندسة الروح",
    paragraph: "تُعد قابلية القراءة والمقروئية من أهم ركائز تصميم الخطوط الطباعية الناجحة. في الحروف العربية، يلعب التباين بين الأجزاء السميكة والرفيعة، وضبط المسافات بين الحروف، دوراً حاسماً في تكوين نسيج نصي متناسق.",
    pangram: "نَصٌّ حَكِيمٌ لَهُ سِرٌّ قَاطِعٌ وَذُو شَأْنٍ عَظِيمٍ مَكْتُوبٌ عَلَى ثَوْبٍ أَخْضَرَ وَمُطَرَّزٌ بِالذَّهَبِ",
    poetry: "وَمَا نَيْلُ الْمَطَالِبِ بِالتَّمَنِّي ... وَلَكِنْ تُؤْخَذُ الدُّنْيَا غِلَابَا\nوَمَا اسْتَعْصَى عَلَى قَوْمٍ مَنَالٌ ... إِذَا الْإِقْدَامُ كَانَ لَهُمْ رِكَابَا"
};

export const FEATURE_CATEGORIES: FeatureCategory[] = [
    {
        id: 'ligatures',
        title: 'Ligatures',
        features: [
            { tag: 'liga', name: 'Standard Ligatures' },
            { tag: 'dlig', name: 'Discretionary Ligatures' },
            { tag: 'hlig', name: 'Historical Ligatures' },
            { tag: 'calt', name: 'Contextual Alternates' },
            { tag: 'rlig', name: 'Required Ligatures' }
        ]
    },
    {
        id: 'alternates',
        title: 'Letter Forms',
        features: [
            { tag: 'swsh', name: 'Swash' },
            { tag: 'salt', name: 'Stylistic Alternates' },
            { tag: 'locl', name: 'Localized Forms' },
            { tag: 'titl', name: 'Titling Alternates' },
            { tag: 'init', name: 'Initial Forms' },
            { tag: 'fina', name: 'Terminal Forms' },
            { tag: 'isol', name: 'Isolated Forms' },
            { tag: 'medi', name: 'Medial Forms' }
        ]
    },
    {
        id: 'numeric',
        title: 'Numbers',
        features: [
            { tag: 'tnum', name: 'Tabular Figures' },
            { tag: 'pnum', name: 'Proportional Figures' },
            { tag: 'lnum', name: 'Lining Figures' },
            { tag: 'onum', name: 'Oldstyle Figures' },
            { tag: 'frac', name: 'Fractions' },
            { tag: 'zero', name: 'Slashed Zero' }
        ]
    },
    {
        id: 'positioning',
        title: 'Positioning',
        features: [
            { tag: 'kern', name: 'Kerning' },
            { tag: 'mark', name: 'Mark Positioning' },
            { tag: 'mkmk', name: 'Mark to Mark' }
        ]
    },
    {
        id: 'stylistic',
        title: 'Stylistic Sets',
        features: Array.from({ length: 20 }, (_, i) => {
            const num = String(i + 1).padStart(2, '0');
            return { tag: `ss${num}`, name: `Stylistic Set ${i + 1}` };
        })
    }
];

export const WATERFALL_SIZES = [96, 72, 60, 48, 36, 24, 18, 14, 12];
