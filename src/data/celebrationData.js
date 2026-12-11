export function getCelebrantName() {
  if (typeof window === 'undefined') return 'Aneesa(Hanu)';
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('name')?.trim();
  if (!raw) return 'Aneesa(Hanu)';
  return raw.slice(0, 32);
}

export const CELEBRATION_META = {
  edition: 'EDITION NO. XXVIII',
  dateLabel: '11 · XII · MMXXVI',
  location: 'Paris · Kyoto · Home',
  monogram: 'A',
};

// Kept strictly in the opening Hero section only
export const HERO_ONLY_IMAGE = 'images/hero.jpg';
export const HERO_FEATURE_VIDEO = 'images/Snapchat-1301773449.mp4';

// Curated personal photos used across all gallery, tile, and chapter plates
export const GALLERY_MEDIA_IMAGES = [
  'images/Snapchat-1064975265.jpg',
  'images/Snapchat-1380058536.jpg',
  'images/Snapchat-1686292841.jpg',
  'images/Snapchat-1769308526.jpg',
  'images/Snapchat-180979012.jpg',
  'images/Snapchat-2023246707.jpg',
  'images/Snapchat-421980818.jpg',
  'images/Snapchat-51315598.jpg',
  'images/Snapchat-642182693.jpg',
  'images/Snapchat-833272269.jpg',
];

export const GALLERY_MEMORIES = [
  {
    id: 'mem-01',
    index: '01',
    date: 'Chapter · I',
    location: 'Golden Hour',
    title: 'Unfiltered Sunshine & Warm Smiles',
    caption:
      'Every candid frame holds a spark of the effortless warmth and joy you carry into every room.',
    image: GALLERY_MEDIA_IMAGES[0],
    palette: { bg: '#F4E9D8', accent: '#B67D35', secondary: '#C67B62' },
  },
  {
    id: 'mem-02',
    index: '02',
    date: 'Chapter · II',
    location: 'Sunlit Afternoon',
    title: 'Moments Worth Keeping Forever',
    caption:
      'From spontaneous detours to quiet afternoons, you always turn ordinary days into favorite memories.',
    image: GALLERY_MEDIA_IMAGES[1],
    palette: { bg: '#ECEFE8', accent: '#A87D36', secondary: '#5B7C73' },
  },
  {
    id: 'mem-03',
    index: '03',
    date: 'Chapter · III',
    location: 'Evening Glow',
    title: 'Poise, Grace & Laughter',
    caption:
      'Capturing the calm confidence and genuine kindness that make everyone around you feel at home.',
    image: GALLERY_MEDIA_IMAGES[2],
    palette: { bg: '#F5E7E1', accent: '#B67647', secondary: '#B25849' },
  },
  {
    id: 'mem-04',
    index: '04',
    date: 'Chapter · IV',
    location: 'Fireside Dusk',
    title: 'Bright Days & Bold Dreams',
    caption:
      'Every season brings a richer story, deeper clarity, and moments we will look back on with gratitude.',
    image: GALLERY_MEDIA_IMAGES[3],
    palette: { bg: '#EAECEF', accent: '#A97C3A', secondary: '#6B778D' },
  },
  {
    id: 'mem-05',
    index: '05',
    date: 'Chapter · V',
    location: 'Celebration Night',
    title: 'Toasts Under Warm Lights',
    caption:
      'Every gathering shines brighter with your laughter at the center of the table.',
    image: GALLERY_MEDIA_IMAGES[4],
    palette: { bg: '#F6EADF', accent: '#B67B34', secondary: '#BD6B52' },
  },
  {
    id: 'mem-06',
    index: '06',
    date: 'Chapter · VI',
    location: 'Here & Now',
    title: 'The Most Radiant Year Yet',
    caption:
      'Here is to another orbit of fearless creativity, unhurried mornings, and every beautiful surprise ahead.',
    image: GALLERY_MEDIA_IMAGES[5],
    palette: { bg: '#F8EFE0', accent: '#B48032', secondary: '#C97A63' },
  },
  {
    id: 'mem-07',
    index: '07',
    date: 'Chapter · VII',
    location: 'Golden Archive',
    title: 'Little Sparks of Everyday Magic',
    caption:
      'Collected frames from sunlit weekends, late conversations, and unforgettable shared adventures.',
    image: GALLERY_MEDIA_IMAGES[6],
    palette: { bg: '#F4E9D8', accent: '#B67D35', secondary: '#C97A63' },
  },
  {
    id: 'mem-08',
    index: '08',
    date: 'Chapter · VIII',
    location: 'Timeless Keepsake',
    title: 'Always Shining Brightly',
    caption:
      'Celebrating every detail of who you are today and everything wonderful still unfolding.',
    image: GALLERY_MEDIA_IMAGES[7],
    palette: { bg: '#F5E7E1', accent: '#A97C3A', secondary: '#B25849' },
  },
];

export const WISHES_AND_REASONS = [
  {
    id: 'wish-1',
    category: 'wishes',
    tag: 'From Elena',
    title: 'May Your Curiosity Stay Boundless',
    body: 'Thank you for turning ordinary Tuesdays into miniature celebrations and always remembering the tiny details that make people feel truly seen.',
    span: 'md:col-span-2',
    metric: '01 · Heartfelt Wish',
  },
  {
    id: 'wish-2',
    category: 'reasons',
    tag: 'Why We Celebrate You',
    title: 'Unshakeable Warmth',
    body: 'You walk into a room and immediately lower everyone’s shoulders—generous with praise, present in conversation, and luminous in spirit.',
    span: 'md:col-span-1',
    metric: '02 · Reason',
  },
  {
    id: 'wish-3',
    category: 'reasons',
    tag: 'Why We Celebrate You',
    title: 'Impeccable Taste & Vision',
    body: 'From handwritten notes to midnight playlists, everything you touch carries intention, craft, and quiet elegance.',
    span: 'md:col-span-1',
    metric: '03 · Reason',
  },
  {
    id: 'wish-4',
    category: 'wishes',
    tag: 'From Marcus & Claire',
    title: 'To Bold Flights & Slow Sundays',
    body: 'Wishing you a year filled with creative breakthroughs, passport stamps, and mornings where the coffee never gets cold.',
    span: 'md:col-span-2',
    metric: '04 · Heartfelt Wish',
  },
  {
    id: 'wish-5',
    category: 'wishes',
    tag: 'From Julian',
    title: 'Keep Shining Unapologetically',
    body: 'Watching you step into your own voice this past year has been inspiring. Never dim that spark—the world needs your exact brilliance.',
    span: 'md:col-span-1',
    metric: '05 · Heartfelt Wish',
  },
  {
    id: 'wish-6',
    category: 'reasons',
    tag: 'Why We Celebrate You',
    title: 'Infectious Joy',
    body: 'Your laugh is an instant reset button for every bad day. May this new year return that joy to you tenfold.',
    span: 'md:col-span-2',
    metric: '06 · Reason',
  },
];
