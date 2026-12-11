export function getCelebrantName() {
  if (typeof window === 'undefined') return 'Aurelia';
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('name')?.trim();
  if (!raw) return 'Aurelia';
  return raw.slice(0, 32);
}

export const CELEBRATION_META = {
  edition: 'EDITION NO. XXVIII',
  dateLabel: '11 · XII · MMXXVI',
  location: 'Paris · Kyoto · Home',
  monogram: 'A',
};

export const HERO_FRAMES = [
  {
    id: 'frame-01',
    label: 'Archive · 01',
    title: 'Golden Hour in Amalfi',
    year: '2024',
    motif: 'sunburst',
    palette: {
      bg: '#F4E8D4',
      accent: '#B87E34',
      secondary: '#C97A63',
    },
    positionClass: 'top-[13%] left-[3%] xl:left-[6%] hidden lg:block',
    depth: 26,
    rotation: -4.5,
  },
  {
    id: 'frame-02',
    label: 'Archive · 02',
    title: 'Midnight Vinyl & Chamomile',
    year: '2025',
    motif: 'crescent',
    palette: {
      bg: '#F2E7DC',
      accent: '#B4793B',
      secondary: '#7B8B7C',
    },
    positionClass: 'bottom-[13%] right-[3%] xl:right-[6%] hidden lg:block',
    depth: 34,
    rotation: 4,
  },
];

export const GALLERY_MEMORIES = [
  {
    id: 'mem-01',
    index: '01',
    date: 'Spring · 2021',
    location: '48.8566° N, 2.3522° E',
    title: 'Rain-Slicked Boulevards & First Espresso',
    caption:
      'You turned a missed train in Le Marais into an unforgettable afternoon of gallery hopping, warm croissants, and effortless laughter.',
    palette: {
      bg: '#F4E9D8',
      accent: '#B67D35',
      secondary: '#C67B62',
    },
    motif: 'arch',
  },
  {
    id: 'mem-02',
    index: '02',
    date: 'Summer · 2022',
    location: '40.6333° N, 14.6029° E',
    title: 'Salt Air & Lemon Groves',
    caption:
      'Tracing cliffside roads above the Tyrrhenian Sea with windows down, chasing horizons until twilight painted the water copper.',
    palette: {
      bg: '#ECEFE8',
      accent: '#A87D36',
      secondary: '#5B7C73',
    },
    motif: 'horizon',
  },
  {
    id: 'mem-03',
    index: '03',
    date: 'Autumn · 2023',
    location: '35.0116° N, 135.7681° E',
    title: 'Lanterns Along Philosopher’s Path',
    caption:
      'Quiet stillness beneath crimson maples. Even in a bustling city, you always know how to discover pockets of calm and poetry.',
    palette: {
      bg: '#F5E7E1',
      accent: '#B67647',
      secondary: '#B25849',
    },
    motif: 'botanical',
  },
  {
    id: 'mem-04',
    index: '04',
    date: 'Winter · 2024',
    location: '46.5197° N, 9.8561° E',
    title: 'Fireside Conversations at Dusk',
    caption:
      'Snow drifting past tall timber windows while you sketched out bold new chapters—turning big dreams into tangible reality.',
    palette: {
      bg: '#EAECEF',
      accent: '#A97C3A',
      secondary: '#6B778D',
    },
    motif: 'starlight',
  },
  {
    id: 'mem-05',
    index: '05',
    date: 'Spring · 2025',
    location: '38.7223° N, 9.1393° W',
    title: 'Terracotta Rooftops & Jazz',
    caption:
      'Toasting under string lights overlooking the river, reminding everyone at the table why every gathering shines brighter with you.',
    palette: {
      bg: '#F6EADF',
      accent: '#B67B34',
      secondary: '#BD6B52',
    },
    motif: 'vinyl',
  },
  {
    id: 'mem-06',
    index: '06',
    date: 'Present · 2026',
    location: 'Here & Now',
    title: 'The Most Radiant Chapter Yet',
    caption:
      'Here is to another orbit of fearless creativity, deep joy, unhurried mornings, and every beautiful surprise waiting ahead.',
    palette: {
      bg: '#F8EFE0',
      accent: '#B48032',
      secondary: '#C97A63',
    },
    motif: 'crown',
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
