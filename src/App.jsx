import { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import {
  MapPin, Calendar, Wallet, Sparkles, Hotel,
  Utensils, Compass, Bus, CheckSquare, Square, ExternalLink,
  Printer, RotateCcw, Clock, Loader2, AlertCircle,
  Bookmark, Check, Trash2, Plus, Backpack
} from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
const STORAGE_KEY = 'tripcraft_saved_trips';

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
  const [savedTrips, setSavedTrips] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [activeTab, setActiveTab] = useState('days');
  const [newItem, setNewItem] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedTrips));
    } catch (err) {
      console.error('Failed to save trips:', err);
    }
  }, [savedTrips]);

  const isCurrentTripSaved = itinerary
    ? savedTrips.some((t) => t.id === itinerary.id)
    : false;

  const handleSaveTrip = () => {
    if (!itinerary || isCurrentTripSaved) return;
    setSavedTrips((prev) => [itinerary, ...prev]);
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
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const rawText = response.text.replace(/```json|```/g, '').trim();
      const data = JSON.parse(rawText);
      const formattedPacking = (data.packingList || []).map((item, idx) => ({
        id: `${Date.now()}-${idx}`,
        text: typeof item === 'string' ? item : item.text,
        checked: false,
      }));

      setItinerary({
        ...data,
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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Minimal Orange Top Header */}
      <header className="bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm print:hidden">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div
            onClick={() => setItinerary(null)}
            className="flex items-center gap-2 font-bold text-xl tracking-tight cursor-pointer"
          >
            <Compass className="w-6 h-6" />
            <span>TripCraft</span>
          </div>
          {itinerary && (
            <div className="flex items-center gap-2">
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
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    Save Trip
                  </>
                )}
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Save PDF
              </button>
              <button
                onClick={() => setItinerary(null)}
                className="flex items-center gap-1.5 bg-white text-orange-600 hover:bg-orange-50 px-3 py-1.5 rounded-lg text-sm font-semibold transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                New Trip
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {!itinerary ? (
          /* TRIP INPUT FORM */
          <div className="max-w-2xl mx-auto space-y-8">
            <div>
              <div className="text-center mb-8">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                  Plan your entire trip in seconds
                </h1>
                <p className="text-slate-500 mt-2">
                  Enter your destination, days, and budget to get real hotels, places to visit, food, and a full cost breakdown.
                </p>
              </div>

              {error && (
                <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-5"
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
                      placeholder="e.g., Manali, Goa, Jaipur, Tokyo..."
                      value={form.destination}
                      onChange={(e) => setForm({ ...form, destination: e.target.value })}
                      className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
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
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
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
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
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

            {/* SAVED TRIPS SECTION */}
            {savedTrips.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Bookmark className="w-5 h-5 text-orange-500" />
                  Saved Trips ({savedTrips.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedTrips.map((trip) => (
                    <div
                      key={trip.id}
                      onClick={() => {
                        setItinerary(trip);
                        setActiveTab('days');
                      }}
                      className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:border-orange-400 transition cursor-pointer flex items-start justify-between gap-3"
                    >
                      <div>
                        <h3 className="font-bold text-slate-900">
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
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ITINERARY DASHBOARD */
          <div className="space-y-6">
            {/* Trip Overview Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-block text-xs font-semibold uppercase tracking-wider text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full mb-2">
                    {itinerary.vibe} • {itinerary.groupType}
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {itinerary.days} Days in {itinerary.destination}
                  </h1>
                  <p className="text-slate-600 mt-1">{itinerary.summary}</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-right">
                  <div className="text-xs text-slate-500 font-medium">Total Budget</div>
                  <div className="text-2xl font-extrabold text-slate-900">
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
                        ? 'bg-orange-500 text-white shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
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
                  <div key={day.day} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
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
                        <div key={idx} className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pl-4 border-l-2 border-orange-300">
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
                  <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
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
                  <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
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
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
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

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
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
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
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
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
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