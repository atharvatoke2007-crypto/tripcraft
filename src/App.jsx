import { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import {
  MapPin, Calendar, Wallet, Sparkles, Hotel,
  Utensils, Compass, Bus, CheckSquare, Square, ExternalLink,
  Printer, RotateCcw, Clock, Loader2, AlertCircle,
  Bookmark, Check, Trash2, Plus, Backpack, Palette, Upload, X, Globe
} from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
const STORAGE_KEY = 'tripcraft_saved_trips';
const BG_STORAGE_KEY = 'tripcraft_background';

const FAMOUS_PLACES = [
  { id: 'paris', name: 'Paris', subtitle: 'Eiffel Tower, France', wiki: 'Eiffel Tower', gradient: 'from-rose-500 to-orange-500' },
  { id: 'santorini', name: 'Santorini', subtitle: 'Aegean Sea, Greece', wiki: 'Santorini', gradient: 'from-sky-500 to-blue-600' },
  { id: 'agra', name: 'Agra', subtitle: 'Taj Mahal, India', wiki: 'Taj Mahal', gradient: 'from-amber-500 to-orange-600' },
  { id: 'kyoto', name: 'Tokyo & Fuji', subtitle: 'Mount Fuji, Japan', wiki: 'Mount Fuji', gradient: 'from-indigo-500 to-purple-600' },
  { id: 'swiss', name: 'Swiss Alps', subtitle: 'Matterhorn, Switzerland', wiki: 'Matterhorn', gradient: 'from-cyan-500 to-teal-600' },
  { id: 'bali', name: 'Bali', subtitle: 'Tanah Lot, Indonesia', wiki: 'Tanah Lot', gradient: 'from-emerald-500 to-teal-600' },
  { id: 'goa', name: 'Goa', subtitle: 'Beaches, India', wiki: 'Goa', gradient: 'from-orange-500 to-amber-500' },
  { id: 'rome', name: 'Rome', subtitle: 'Colosseum, Italy', wiki: 'Colosseum', gradient: 'from-amber-600 to-red-600' },
];

const BG_PRESETS = [
  {
    id: 'orange',
    name: 'Minimal Orange',
    swatch: 'bg-gradient-to-br from-orange-200 via-orange-50 to-slate-50',
    wrapperClass: 'bg-slate-50',
    accent: 'orange',
  },
  {
    id: 'slate',
    name: 'Clean Slate',
    swatch: 'bg-gradient-to-br from-slate-200 to-slate-50',
    wrapperClass: 'bg-slate-100',
    accent: 'none',
  },
  {
    id: 'ocean',
    name: 'Ocean Mist',
    swatch: 'bg-gradient-to-br from-sky-200 via-cyan-50 to-slate-50',
    wrapperClass: 'bg-sky-50/70',
    accent: 'ocean',
  },
  {
    id: 'sage',
    name: 'Sage Calm',
    swatch: 'bg-gradient-to-br from-emerald-200 via-emerald-50 to-slate-50',
    wrapperClass: 'bg-emerald-50/60',
    accent: 'sage',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    swatch: 'bg-gradient-to-br from-slate-800 to-slate-950',
    wrapperClass: 'bg-slate-900',
    accent: 'midnight',
  },
];

function WorldLandmarksBackdrop({ isDark }) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 pointer-events-none select-none overflow-hidden z-0 print:hidden"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMax slice"
        className={`w-full h-[260px] sm:h-[360px] md:h-[430px] transition-colors duration-300 ${
          isDark ? 'text-orange-200/20' : 'text-orange-950/15'
        }`}
        fill="currentColor"
      >
        <defs>
          <mask id="landmarks-cutout">
            <rect width="1440" height="420" fill="white" />
            {/* Taj Mahal Arches */}
            <path d="M 152 385 L 152 315 Q 175 280 198 315 L 198 385 Z" fill="black" />
            <path d="M 122 365 L 122 332 Q 132 318 142 332 L 142 365 Z" fill="black" />
            <path d="M 208 365 L 208 332 Q 218 318 228 332 L 228 365 Z" fill="black" />
            <path d="M 124 312 L 124 292 Q 132 282 140 292 L 140 312 Z" fill="black" />
            <path d="M 210 312 L 210 292 Q 218 282 226 292 L 226 312 Z" fill="black" />

            {/* Eiffel Tower Cutouts */}
            <path d="M 342 420 A 28 36 0 0 1 398 420 Z" fill="black" />
            <polygon points="357,338 383,338 378,285 362,285" fill="black" />
            <polygon points="365,268 375,268 372,185 368,185" fill="black" />

            {/* Big Ben Clock Face */}
            <circle cx="995" cy="212" r="14" fill="black" />

            {/* Colosseum Arches */}
            {[1068, 1090, 1112, 1134, 1156, 1178, 1200].map((x) => (
              <g key={x}>
                <path d={`M ${x} 405 L ${x} 378 A 6 6 0 0 1 ${x + 12} 378 L ${x + 12} 405 Z`} fill="black" />
                <path d={`M ${x} 362 L ${x} 338 A 6 6 0 0 1 ${x + 12} 338 L ${x + 12} 362 Z`} fill="black" />
                {x <= 1140 && (
                  <path d={`M ${x} 322 L ${x} 302 A 6 6 0 0 1 ${x + 12} 302 L ${x + 12} 322 Z`} fill="black" />
                )}
              </g>
            ))}
          </mask>
        </defs>

        <g mask="url(#landmarks-cutout)">
          {/* === TAJ MAHAL (Left - Prominent) === */}
          <rect x="35" y="385" width="280" height="35" />
          {/* Outer Left Minaret */}
          <polygon points="48,385 52,218 62,218 66,385" />
          <rect x="46" y="325" width="22" height="5" rx="2" />
          <rect x="48" y="272" width="18" height="5" rx="2" />
          <rect x="50" y="218" width="14" height="5" rx="2" />
          <path d="M 50 218 Q 57 200 64 218 Z" />
          <rect x="56" y="196" width="2" height="12" />
          {/* Outer Right Minaret */}
          <polygon points="284,385 288,218 298,218 302,385" />
          <rect x="282" y="325" width="22" height="5" rx="2" />
          <rect x="284" y="272" width="18" height="5" rx="2" />
          <rect x="286" y="218" width="14" height="5" rx="2" />
          <path d="M 286 218 Q 293 200 300 218 Z" />
          <rect x="292" y="196" width="2" height="12" />
          {/* Inner Minarets */}
          <polygon points="88,385 91,252 98,252 101,385" />
          <path d="M 90 252 Q 94.5 239 99 252 Z" />
          <polygon points="249,385 252,252 259,252 262,385" />
          <path d="M 251 252 Q 255.5 239 260 252 Z" />
          {/* Main Mausoleum Structure */}
          <rect x="108" y="272" width="134" height="113" />
          <rect x="142" y="254" width="66" height="131" />
          {/* Side Chhatri Domes */}
          <path d="M 118 272 C 116 254, 122 244, 130 238 C 138 244, 144 254, 142 272 Z" />
          <rect x="129" y="229" width="2" height="10" />
          <path d="M 208 272 C 206 254, 212 244, 220 238 C 228 244, 234 254, 232 272 Z" />
          <rect x="219" y="229" width="2" height="10" />
          {/* Iconic Central Onion Dome */}
          <path d="M 140 256 C 132 216, 146 184, 175 162 C 204 184, 218 216, 210 256 Z" />
          <polygon points="173,164 175,132 177,164" />
          <circle cx="175" cy="149" r="3" />

          {/* === EIFFEL TOWER (Left-Center) === */}
          <path d="M 322 420 Q 358 315 366 125 L 370 96 L 374 125 Q 382 315 418 420 Z" />
          <rect x="336" y="340" width="68" height="8" rx="2" />
          <rect x="350" y="270" width="40" height="7" rx="2" />
          <rect x="361" y="135" width="18" height="6" rx="2" />

          {/* === PYRAMIDS OF GIZA (Mid-Left) === */}
          <polygon points="428,420 502,316 576,420" />
          <polygon points="528,420 578,348 628,420" />

          {/* === BIG BEN (Mid-Right) === */}
          <rect x="974" y="232" width="42" height="188" />
          <rect x="969" y="188" width="52" height="46" rx="2" />
          <polygon points="972,188 995,112 1018,188" />
          <rect x="994" y="96" width="2" height="18" />

          {/* === COLOSSEUM (Right) === */}
          <path d="M 1054 420 L 1054 288 Q 1105 282 1154 294 L 1166 322 L 1222 326 L 1222 420 Z" />

          {/* === BURJ KHALIFA (Far Right) === */}
          <rect x="1256" y="345" width="64" height="75" />
          <rect x="1264" y="285" width="48" height="65" />
          <rect x="1271" y="225" width="34" height="65" />
          <rect x="1277" y="168" width="22" height="62" />
          <rect x="1282" y="120" width="12" height="52" />
          <polygon points="1285,120 1288,52 1291,120" />

          {/* === JAPANESE PAGODA (Right Edge) === */}
          <rect x="1356" y="365" width="52" height="55" />
          <path d="M 1340 368 Q 1382 356 1424 368 L 1412 355 L 1352 355 Z" />
          <rect x="1362" y="325" width="40" height="32" />
          <path d="M 1348 328 Q 1382 318 1416 328 L 1406 316 L 1358 316 Z" />
          <rect x="1368" y="290" width="28" height="28" />
          <path d="M 1355 293 Q 1382 282 1409 293 L 1398 280 L 1366 280 Z" />
          <polygon points="1380,280 1382,252 1384,280" />

          {/* Ground Horizon Strip */}
          <rect x="0" y="408" width="1440" height="12" />
        </g>
      </svg>
    </div>
  );
}

async function fetchPlaceImage(query) {
  if (!query) return null;
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      query
    )}&gsrlimit=1&prop=pageimages&pithumbsize=1200&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const pages = data?.query?.pages;
    if (!pages) return null;
    const firstPage = Object.values(pages)[0];
    return firstPage?.thumbnail?.source || null;
  } catch {
    return null;
  }
}

export default function App() {
  const [form, setForm] = useState({
    destination: '',
    days: 3,
    budget: 15000,
    currency: '₹',
    groupType: 'Friends',
    vibe: 'Adventure',
  });
  const [itinerary, setItinerary] = useState(null);
  const [heroImage, setHeroImage] = useState(null);
  const [placeImages, setPlaceImages] = useState({});
  const [savedTrips, setSavedTrips] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [bgConfig, setBgConfig] = useState(() => {
    try {
      const stored = localStorage.getItem(BG_STORAGE_KEY);
      return stored ? JSON.parse(stored) : { type: 'preset', id: 'orange' };
    } catch {
      return { type: 'preset', id: 'orange' };
    }
  });
  const [showBgMenu, setShowBgMenu] = useState(false);
  const [activeTab, setActiveTab] = useState('days');
  const [newItem, setNewItem] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  // Load real photos for the famous world places showcase
  useEffect(() => {
    let active = true;
    FAMOUS_PLACES.forEach(async (place) => {
      const imgUrl = await fetchPlaceImage(place.wiki);
      if (active && imgUrl) {
        setPlaceImages((prev) => ({ ...prev, [place.id]: imgUrl }));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Load hero photo whenever an itinerary is opened
  useEffect(() => {
    if (!itinerary?.destination) {
      setHeroImage(null);
      return;
    }
    if (itinerary.heroImage) {
      setHeroImage(itinerary.heroImage);
      return;
    }
    let active = true;
    fetchPlaceImage(itinerary.destination).then((imgUrl) => {
      if (active) setHeroImage(imgUrl);
    });
    return () => {
      active = false;
    };
  }, [itinerary]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedTrips));
    } catch (err) {
      console.error('Failed to save trips:', err);
    }
  }, [savedTrips]);

  useEffect(() => {
    try {
      localStorage.setItem(BG_STORAGE_KEY, JSON.stringify(bgConfig));
    } catch (err) {
      console.error('Failed to save background:', err);
    }
  }, [bgConfig]);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxWidth = 1600;
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setBgConfig({ type: 'image', dataUrl: compressedDataUrl });
        setShowBgMenu(false);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const activePreset =
    BG_PRESETS.find((p) => p.id === bgConfig.id) || BG_PRESETS[0];
  const isDarkBg =
    (bgConfig.type === 'preset' && bgConfig.id === 'midnight') ||
    bgConfig.type === 'image';

  const isCurrentTripSaved = itinerary
    ? savedTrips.some((t) => t.id === itinerary.id)
    : false;

  const handleSaveTrip = () => {
    if (!itinerary || isCurrentTripSaved) return;
    setSavedTrips((prev) => [{ ...itinerary, heroImage }, ...prev]);
  };

  const handleDeleteTrip = (id, e) => {
    e.stopPropagation();
    setSavedTrips((prev) => prev.filter((t) => t.id !== id));
  };

  const updatePackingList = (updatedList) => {
    setItinerary((prev) => ({ ...prev, packingList: updatedList }));
    setSavedTrips((prev) =>
      prev.map((t) =>
        t.id === itinerary.id ? { ...t, packingList: updatedList } : t
      )
    );
  };

  const handleTogglePackingItem = (itemId) => {
    const current = itinerary?.packingList || [];
    const updated = current.map((item) =>
      item.id === itemId ? { ...item, checked: !item.checked } : item
    );
    updatePackingList(updated);
  };

  const handleAddPackingItem = (e) => {
    e.preventDefault();
    const trimmed = newItem.trim();
    if (!trimmed) return;
    const current = itinerary?.packingList || [];
    const updated = [
      ...current,
      { id: `${Date.now()}-${Math.random()}`, text: trimmed, checked: false },
    ];
    updatePackingList(updated);
    setNewItem('');
  };

  const handleDeletePackingItem = (itemId) => {
    const current = itinerary?.packingList || [];
    const updated = current.filter((item) => item.id !== itemId);
    updatePackingList(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.destination.trim()) return;

    if (!import.meta.env.VITE_GEMINI_API_KEY) {
      setError('Missing API key. Check your .env file and restart the dev server.');
      return;
    }

    setLoading(true);
    setError('');

    const prompt = `Create a realistic, detailed ${form.days}-day travel itinerary for ${form.destination} for a ${form.groupType} trip with a ${form.vibe} vibe and a total budget of ${form.currency}${form.budget}.
Use real, well-known hotels, tourist attractions, and local restaurants in ${form.destination}. Keep all estimated costs realistic and within the total budget.

Return ONLY valid JSON matching this exact structure:
{
  "destination": "${form.destination}",
  "days": ${Number(form.days)},
  "budget": ${Number(form.budget)},
  "currency": "${form.currency}",
  "groupType": "${form.groupType}",
  "vibe": "${form.vibe}",
  "summary": "2-sentence overview of the trip",
  "budgetBreakdown": [
    { "label": "Stay & Hotels", "amount": 0, "percent": 35, "color": "bg-orange-500" },
    { "label": "Food & Cafes", "amount": 0, "percent": 25, "color": "bg-amber-500" },
    { "label": "Local Transport", "amount": 0, "percent": 15, "color": "bg-sky-500" },
    { "label": "Activities & Entry", "amount": 0, "percent": 15, "color": "bg-emerald-500" },
    { "label": "Emergency Buffer", "amount": 0, "percent": 10, "color": "bg-slate-400" }
  ],
  "hotels": [
    {
      "name": "Real Hotel Name",
      "area": "Neighborhood",
      "tier": "Budget Pick | Best Value | Comfort Upgrade",
      "pricePerNight": 0,
      "amenities": ["Amenity 1", "Amenity 2", "Amenity 3"]
    }
  ],
  "dailyPlan": [
    {
      "day": 1,
      "title": "Day theme",
      "estimatedDayCost": 0,
      "slots": [
        {
          "time": "Morning (9:00 AM)",
          "place": "Real Place Name",
          "cost": 0,
          "tip": "Practical insider tip"
        }
      ]
    }
  ],
  "foodSpots": [
    {
      "meal": "Breakfast | Lunch | Dinner | Street Food",
      "name": "Real Restaurant or Cafe Name",
      "dish": "Must-try dish",
      "cost": 0
    }
  ],
  "transport": {
    "gettingThere": "How to reach by train/flight/bus",
    "gettingAround": "Best local commute options and typical costs"
  },
  "tips": ["Tip 1", "Tip 2", "Tip 3", "Tip 4"],
  "packingList": ["Essential item 1", "Essential item 2", "Essential item 3", "Essential item 4", "Essential item 5", "Essential item 6", "Essential item 7", "Essential item 8"]
}`;

    try {
      const [response, fetchedImg] = await Promise.all([
        ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        }),
        fetchPlaceImage(form.destination),
      ]);

      const rawText = response.text.replace(/```json|```/g, '').trim();
      const data = JSON.parse(rawText);
      const formattedPacking = (data.packingList || []).map((item, idx) => ({
        id: `${Date.now()}-${idx}`,
        text: typeof item === 'string' ? item : item.text,
        checked: false,
      }));

      setHeroImage(fetchedImg);
      setItinerary({
        ...data,
        heroImage: fetchedImg,
        packingList: formattedPacking,
        id: Date.now(),
        savedAt: new Date().toLocaleDateString(),
      });
      setActiveTab('days');
    } catch (err) {
      console.error(err);
      setError(`Error: ${err.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  const mapsUrl = (query) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

  const packingList = itinerary?.packingList || [];
  const packedCount = packingList.filter((i) => i.checked).length;
  const packingProgress = packingList.length
    ? Math.round((packedCount / packingList.length) * 100)
    : 0;

  return (
    <div
      className={`min-h-screen relative overflow-x-hidden text-slate-900 transition-colors duration-300 ${
        bgConfig.type === 'preset' ? activePreset.wrapperClass : 'bg-slate-900'
      }`}
      style={
        bgConfig.type === 'image'
          ? {
              backgroundImage: `url(${bgConfig.dataUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundAttachment: 'fixed',
            }
          : undefined
      }
    >
      {/* Subtle Background Accents / Image Overlay */}
      {bgConfig.type === 'image' && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] pointer-events-none print:hidden" />
      )}
      {bgConfig.type === 'preset' && activePreset.accent === 'orange' && (
        <div className="fixed inset-x-0 top-0 h-80 bg-gradient-to-b from-orange-100/75 via-amber-50/35 to-transparent pointer-events-none print:hidden" />
      )}
      {bgConfig.type === 'preset' && activePreset.accent === 'ocean' && (
        <div className="fixed inset-x-0 top-0 h-80 bg-gradient-to-b from-sky-200/60 via-cyan-50/30 to-transparent pointer-events-none print:hidden" />
      )}
      {bgConfig.type === 'preset' && activePreset.accent === 'sage' && (
        <div className="fixed inset-x-0 top-0 h-80 bg-gradient-to-b from-emerald-200/50 via-emerald-50/30 to-transparent pointer-events-none print:hidden" />
      )}
      {bgConfig.type === 'preset' && activePreset.accent === 'midnight' && (
        <div className="fixed inset-x-0 top-0 h-80 bg-gradient-to-b from-orange-500/15 via-slate-900/0 to-transparent pointer-events-none print:hidden" />
      )}

      {/* Default World Landmark Buildings Silhouette Backdrop */}
      {bgConfig.type === 'preset' && (
        <WorldLandmarksBackdrop isDark={isDarkBg} />
      )}

      {/* Minimal Orange Top Header */}
      <header className="relative z-20 bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm print:hidden">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-2">
          <div
            onClick={() => setItinerary(null)}
            className="flex items-center gap-2 font-bold text-xl tracking-tight cursor-pointer"
          >
            <Compass className="w-6 h-6" />
            <span>TripCraft</span>
          </div>

          <div className="flex items-center gap-2 relative">
            {/* Theme / Background Picker Button */}
            <button
              type="button"
              onClick={() => setShowBgMenu((prev) => !prev)}
              className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer"
              title="Customize background"
            >
              <Palette className="w-4 h-4" />
              <span className="hidden sm:inline">Theme</span>
            </button>

            {itinerary && (
              <>
                <button
                  onClick={handleSaveTrip}
                  disabled={isCurrentTripSaved}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                    isCurrentTripSaved
                      ? 'bg-emerald-500 text-white cursor-default'
                      : 'bg-white/15 hover:bg-white/25 text-white'
                  }`}
                >
                  {isCurrentTripSaved ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span className="hidden sm:inline">Saved</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      <span className="hidden sm:inline">Save</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span className="hidden sm:inline">PDF</span>
                </button>
                <button
                  onClick={() => setItinerary(null)}
                  className="flex items-center gap-1.5 bg-white text-orange-600 hover:bg-orange-50 px-3 py-1.5 rounded-lg text-sm font-semibold transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  New
                </button>
              </>
            )}

            {/* Background Picker Dropdown */}
            {showBgMenu && (
              <div className="absolute right-0 top-12 w-80 bg-white text-slate-900 rounded-2xl shadow-xl border border-slate-200 p-4 z-50">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold text-slate-800">Background Style</span>
                  <button
                    type="button"
                    onClick={() => setShowBgMenu(false)}
                    className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Color Presets */}
                <p className="text-xs font-semibold text-slate-500 mb-2">Minimal Colors (with Landmarks)</p>
                <div className="grid grid-cols-5 gap-2 mb-4">
                  {BG_PRESETS.map((preset) => {
                    const isSelected =
                      bgConfig.type === 'preset' && bgConfig.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setBgConfig({ type: 'preset', id: preset.id });
                          setShowBgMenu(false);
                        }}
                        title={preset.name}
                        className={`h-9 rounded-xl border-2 transition cursor-pointer ${preset.swatch} ${
                          isSelected
                            ? 'border-orange-500 ring-2 ring-orange-200'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      />
                    );
                  })}
                </div>

                {/* World Landmark Scenic Backgrounds */}
                <p className="text-xs font-semibold text-slate-500 mb-2">Famous World Views</p>
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {FAMOUS_PLACES.slice(0, 4).map((place) => {
                    const img = placeImages[place.id];
                    return (
                      <button
                        key={place.id}
                        type="button"
                        disabled={!img}
                        onClick={() => {
                          if (!img) return;
                          setBgConfig({ type: 'image', dataUrl: img });
                          setShowBgMenu(false);
                        }}
                        title={`Set ${place.name} background`}
                        className={`relative h-12 rounded-xl overflow-hidden border-2 transition cursor-pointer bg-gradient-to-br ${place.gradient} ${
                          bgConfig.type === 'image' && bgConfig.dataUrl === img
                            ? 'border-orange-500 ring-2 ring-orange-200'
                            : 'border-slate-200 hover:border-orange-300'
                        }`}
                      >
                        {img && (
                          <img
                            src={img}
                            alt={place.name}
                            className="w-full h-full object-cover"
                          />
                        )}
                        <span className="absolute inset-x-0 bottom-0 bg-black/55 text-[10px] font-semibold text-white py-0.5 truncate px-1">
                          {place.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-dashed border-slate-300 hover:border-orange-400 hover:bg-orange-50/50 text-sm font-semibold text-slate-700 transition cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-orange-500" />
                  Upload Custom Photo
                </button>

                {bgConfig.type === 'image' && (
                  <button
                    type="button"
                    onClick={() => {
                      setBgConfig({ type: 'preset', id: 'orange' });
                      setShowBgMenu(false);
                    }}
                    className="w-full mt-2 py-1.5 text-xs font-semibold text-slate-500 hover:text-orange-600 transition cursor-pointer"
                  >
                    Reset to Default
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-4 py-8">
        {!itinerary ? (
          /* HOME SCREEN */
          <div className="space-y-10">
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="text-center">
                <h1
                  className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${
                    isDarkBg ? 'text-white drop-shadow-sm' : 'text-slate-900'
                  }`}
                >
                  Plan your entire trip in seconds
                </h1>
                <p
                  className={`mt-2 ${
                    isDarkBg ? 'text-slate-200' : 'text-slate-600'
                  }`}
                >
                  Enter your destination, days, and budget to get real hotels, places to visit, food, and a full cost breakdown.
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="bg-white/92 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/80 p-6 sm:p-8 space-y-5"
              >
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Where are you going?
                  </label>
                  <div className="relative">
                    <MapPin className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="e.g., Manali, Goa, Paris, Tokyo..."
                      value={form.destination}
                      onChange={(e) => setForm({ ...form, destination: e.target.value })}
                      className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Number of Days
                    </label>
                    <div className="relative">
                      <Calendar className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="number"
                        min="1"
                        max="14"
                        required
                        value={form.days}
                        onChange={(e) => setForm({ ...form, days: e.target.value })}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Total Budget
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={form.currency}
                        onChange={(e) => setForm({ ...form, currency: e.target.value })}
                        className="px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="₹">₹ INR</option>
                        <option value="$">$ USD</option>
                        <option value="€">€ EUR</option>
                      </select>
                      <input
                        type="number"
                        min="500"
                        required
                        value={form.budget}
                        onChange={(e) => setForm({ ...form, budget: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Who's Traveling?
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Solo', 'Couple', 'Friends', 'Family'].map((type) => (
                        <button
                          type="button"
                          key={type}
                          onClick={() => setForm({ ...form, groupType: type })}
                          className={`py-2 rounded-xl text-sm font-medium border transition cursor-pointer ${
                            form.groupType === type
                              ? 'bg-orange-50 border-orange-500 text-orange-700'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Travel Vibe
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Adventure', 'Relaxed', 'Food & Culture', 'Budget'].map((v) => (
                        <button
                          type="button"
                          key={v}
                          onClick={() => setForm({ ...form, vibe: v })}
                          className={`py-2 rounded-xl text-sm font-medium border transition cursor-pointer ${
                            form.vibe === v
                              ? 'bg-orange-50 border-orange-500 text-orange-700'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-3.5 rounded-xl shadow-sm transition cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Crafting your {form.destination || 'trip'} itinerary...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Generate Complete Itinerary
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* FAMOUS PLACES IN THE WORLD GALLERY */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2
                  className={`text-lg font-bold flex items-center gap-2 ${
                    isDarkBg ? 'text-white' : 'text-slate-800'
                  }`}
                >
                  <Globe className="w-5 h-5 text-orange-500" />
                  Explore Famous Places Around the World
                </h2>
                <span
                  className={`text-xs font-medium ${
                    isDarkBg ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  Click a place to plan
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {FAMOUS_PLACES.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => {
                      setForm((prev) => ({ ...prev, destination: place.name }));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`group relative h-40 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 text-left cursor-pointer bg-gradient-to-br ${place.gradient}`}
                  >
                    {placeImages[place.id] && (
                      <img
                        src={placeImages[place.id]}
                        alt={place.name}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
                      <h3 className="font-bold text-base leading-tight">{place.name}</h3>
                      <p className="text-xs text-white/80 mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{place.subtitle}</span>
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* SAVED TRIPS SECTION */}
            {savedTrips.length > 0 && (
              <div className="space-y-3">
                <h2
                  className={`text-lg font-bold flex items-center gap-2 ${
                    isDarkBg ? 'text-white' : 'text-slate-800'
                  }`}
                >
                  <Bookmark className="w-5 h-5 text-orange-500" />
                  Saved Trips ({savedTrips.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {savedTrips.map((trip) => (
                    <div
                      key={trip.id}
                      onClick={() => {
                        setItinerary(trip);
                        setActiveTab('days');
                      }}
                      className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-white/95 shadow-sm hover:shadow-md hover:border-orange-400 transition cursor-pointer"
                    >
                      {trip.heroImage && (
                        <div className="h-24 w-full overflow-hidden bg-slate-200">
                          <img
                            src={trip.heroImage}
                            alt={trip.destination}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <div className="p-4 flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-slate-900 capitalize">
                            {trip.days} Days in {trip.destination}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">
                            {trip.vibe} • {trip.groupType} • {trip.currency}
                            {Number(trip.budget).toLocaleString()}
                          </p>
                        </div>
                        <button
                          onClick={(e) => handleDeleteTrip(trip.id, e)}
                          title="Delete saved trip"
                          className="text-slate-400 hover:text-red-500 p-1 rounded-lg transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ITINERARY DASHBOARD */
          <div className="space-y-6">
            {/* Cinematic Destination Hero Banner */}
            <div className="relative rounded-3xl overflow-hidden shadow-lg border border-white/20 min-h-[240px] flex items-end bg-gradient-to-br from-orange-500 via-amber-600 to-slate-900">
              {heroImage && (
                <img
                  src={heroImage}
                  alt={itinerary.destination}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/50 to-black/20" />
              <div className="relative z-10 w-full p-6 sm:p-8 flex flex-wrap items-end justify-between gap-4 text-white">
                <div className="max-w-2xl">
                  <span className="inline-block text-xs font-semibold uppercase tracking-wider text-orange-200 bg-orange-500/30 backdrop-blur-md border border-orange-300/30 px-3 py-1 rounded-full mb-3">
                    {itinerary.vibe} • {itinerary.groupType}
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight capitalize drop-shadow-sm">
                    {itinerary.days} Days in {itinerary.destination}
                  </h1>
                  <p className="text-slate-200 mt-2 text-sm sm:text-base leading-relaxed">
                    {itinerary.summary}
                  </p>
                </div>
                <div className="bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl px-5 py-3.5 text-right shrink-0">
                  <div className="text-xs text-orange-100 font-medium uppercase tracking-wide">
                    Total Budget
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                    {itinerary.currency}{Number(itinerary.budget).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1 print:hidden">
              {[
                { id: 'days', label: 'Day-by-Day', icon: Calendar },
                { id: 'hotels', label: 'Hotels', icon: Hotel },
                { id: 'food', label: 'Food & Eats', icon: Utensils },
                { id: 'budget', label: 'Budget & Transport', icon: Wallet },
                { id: 'tips', label: 'Tips & Packing', icon: CheckSquare },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-orange-500 text-white shadow-md'
                        : 'bg-white/95 text-slate-700 border border-slate-200 hover:bg-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* TAB 1: DAY-BY-DAY */}
            {activeTab === 'days' && (
              <div className="space-y-4">
                {itinerary.dailyPlan?.map((day) => (
                  <div key={day.day} className="bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                      <h2 className="text-lg font-bold text-slate-900">
                        Day {day.day}: {day.title}
                      </h2>
                      <span className="text-sm font-semibold text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                        Est. {itinerary.currency}{Number(day.estimatedDayCost).toLocaleString()}
                      </span>
                    </div>
                    <div className="space-y-4">
                      {day.slots?.map((slot, idx) => (
                        <div key={idx} className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pl-4 border-l-2 border-orange-400">
                          <div>
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-600">
                              <Clock className="w-3.5 h-3.5" />
                              {slot.time}
                            </div>
                            <h3 className="font-bold text-slate-900 mt-0.5">{slot.place}</h3>
                            <p className="text-sm text-slate-600 mt-0.5">{slot.tip}</p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-sm font-semibold text-slate-700">
                              ~{itinerary.currency}{Number(slot.cost).toLocaleString()}
                            </span>
                            <a
                              href={mapsUrl(`${slot.place} ${itinerary.destination}`)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline"
                            >
                              Maps <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 2: HOTELS */}
            {activeTab === 'hotels' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {itinerary.hotels?.map((hotel, idx) => (
                  <div key={idx} className="bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full">
                        {hotel.tier}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 mt-3">{hotel.name}</h3>
                      <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-4 h-4" /> {hotel.area}
                      </p>
                      <ul className="mt-4 space-y-1.5 text-sm text-slate-600">
                        {hotel.amenities?.map((a, i) => (
                          <li key={i}>• {a}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-lg font-extrabold text-slate-900">
                          {itinerary.currency}{Number(hotel.pricePerNight).toLocaleString()}
                        </span>
                        <span className="text-xs text-slate-500"> / night</span>
                      </div>
                      <a
                        href={mapsUrl(`${hotel.name} ${itinerary.destination}`)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:underline"
                      >
                        Maps <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 3: FOOD */}
            {activeTab === 'food' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {itinerary.foodSpots?.map((spot, idx) => (
                  <div key={idx} className="bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition">
                    <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                      {spot.meal}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-3">{spot.name}</h3>
                    <p className="text-sm text-slate-600 mt-1">Must try: {spot.dish}</p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="font-bold text-slate-900">
                        ~{itinerary.currency}{Number(spot.cost).toLocaleString()}
                      </span>
                      <a
                        href={mapsUrl(`${spot.name} ${itinerary.destination}`)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:underline"
                      >
                        Maps <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: BUDGET & TRANSPORT */}
            {activeTab === 'budget' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <h2 className="text-lg font-bold text-slate-900">Budget Breakdown</h2>
                  {itinerary.budgetBreakdown?.map((item, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between text-sm font-medium mb-1">
                        <span>{item.label}</span>
                        <span className="font-bold">
                          {itinerary.currency}{Number(item.amount).toLocaleString()} ({item.percent}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${item.color || 'bg-orange-500'}`} style={{ width: `${item.percent}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Bus className="w-5 h-5 text-orange-500" /> Getting Around
                  </h2>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">How to Reach</h3>
                    <p className="text-sm text-slate-600 mt-1">{itinerary.transport?.gettingThere}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Local Commute</h3>
                    <p className="text-sm text-slate-600 mt-1">{itinerary.transport?.gettingAround}</p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: TIPS & INTERACTIVE PACKING CHECKLIST */}
            {activeTab === 'tips' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Packing Checklist */}
                <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Backpack className="w-5 h-5 text-orange-500" />
                      Packing Checklist
                    </h2>
                    <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full">
                      {packedCount} / {packingList.length} packed
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-500 transition-all duration-300"
                      style={{ width: `${packingProgress}%` }}
                    />
                  </div>

                  {/* Add Custom Item */}
                  <form onSubmit={handleAddPackingItem} className="flex gap-2 print:hidden">
                    <input
                      type="text"
                      placeholder="Add item (e.g., Power bank)..."
                      value={newItem}
                      onChange={(e) => setNewItem(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <button
                      type="submit"
                      className="flex items-center gap-1 bg-orange-500 hover:bg-orange-600 text-white px-3.5 py-2 rounded-xl text-sm font-semibold transition cursor-pointer shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      Add
                    </button>
                  </form>

                  {/* Checklist Items */}
                  {packingList.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No packing items yet—add your own above!
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {packingList.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl hover:bg-slate-50 border border-slate-100 transition"
                        >
                          <button
                            type="button"
                            onClick={() => handleTogglePackingItem(item.id)}
                            className="flex items-center gap-2.5 text-left flex-1 cursor-pointer"
                          >
                            {item.checked ? (
                              <CheckSquare className="w-5 h-5 text-emerald-500 shrink-0" />
                            ) : (
                              <Square className="w-5 h-5 text-slate-400 shrink-0" />
                            )}
                            <span
                              className={`text-sm ${
                                item.checked
                                  ? 'line-through text-slate-400'
                                  : 'text-slate-700 font-medium'
                              }`}
                            >
                              {item.text}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePackingItem(item.id)}
                            className="text-slate-300 hover:text-red-500 p-1 rounded-lg transition cursor-pointer print:hidden"
                            title="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Smart Travel Tips */}
                <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900 mb-4">Smart Travel Tips</h2>
                  <ul className="space-y-3">
                    {itinerary.tips?.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-slate-700 text-sm">
                        <CheckSquare className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}