
"use client";
import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { MapPin, Plane, Camera, Sparkles, Download, Mail, Github, Linkedin, Globe } from "lucide-react";
import { motion } from "framer-motion";
import L from "leaflet";

const MapContainer = dynamic(() => import("react-leaflet").then(m => m.MapContainer), { ssr: false });
const TileLayer    = dynamic(() => import("react-leaflet").then(m => m.TileLayer),    { ssr: false });
const Marker       = dynamic(() => import("react-leaflet").then(m => m.Marker),       { ssr: false });
const Popup        = dynamic(() => import("react-leaflet").then(m => m.Popup),        { ssr: false });

if (typeof window !== "undefined") {
  // Fix Leaflet default marker icons
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
    iconUrl:      "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
    shadowUrl:    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  });
}

function StatChip({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border px-3 py-1 text-sm shadow-sm bg-white/70 backdrop-blur">
      <Icon className="h-4 w-4" /> <span className="font-medium">{label}:</span> <span>{value}</span>
    </div>
  );
}

function Tag({ children }) {
  return <span className="rounded-full border px-2 py-0.5 text-xs text-gray-700 bg-white/70 backdrop-blur">{children}</span>;
}

function DestinationCard({ d, onOpen }) {
  return (
    <button onClick={() => onOpen(d)} className="group text-left">
      <div className="relative overflow-hidden rounded-2xl shadow-md">
        <img src={d.photos?.[0]?.url} alt={d.name} className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0" />
        <div className="absolute bottom-0 left-0 p-3 text-white">
          <div className="flex items-center gap-2 text-xs opacity-90">
            <MapPin className="h-4 w-4" /> {d.country}
          </div>
          <h3 className="text-lg font-semibold leading-tight">{d.name}</h3>
        </div>
        {d.status === "visited" ? (
          <span className="absolute right-2 top-2 rounded-full bg-emerald-500/90 px-2 py-0.5 text-[11px] font-semibold text-white">Visited</span>
        ) : (
          <span className="absolute right-2 top-2 rounded-full bg-sky-500/90 px-2 py-0.5 text-[11px] font-semibold text-white">Wishlist</span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {d.tags?.slice(0, 4).map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </div>
    </button>
  );
}

const RAW_DESTINATIONS = [
  {"id":"munich","name":"Munich, Germany","country":"Germany","status":"visited","year":2024,"tags":["Europe","City","Museums"],"photos":[{"url":"https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop","caption":"Marienplatz at dusk"}],"notes":"Christmas markets, day trip to Neuschwanstein.","coords":{"lat":48.1374,"lng":11.5755}},
  {"id":"prague","name":"Prague, Czechia","country":"Czechia","status":"visited","year":2024,"tags":["Europe","City","History"],"photos":[{"url":"https://images.unsplash.com/photo-1472396961693-142e6e269027?q=80&w=1600&auto=format&fit=crop","caption":"Charles Bridge sunrise"}],"notes":"Old Town, National Museum, Vltava sunset.","coords":{"lat":50.0755,"lng":14.4378}},
  {"id":"berlin","name":"Berlin, Germany","country":"Germany","status":"visited","year":2024,"tags":["Europe","City","History"],"photos":[{"url":"https://images.unsplash.com/photo-1558981285-6f0c94958bb6?q=80&w=1600&auto=format&fit=crop","caption":"Brandenburg Gate"}],"notes":"DDR Museum, Topography of Terror, Jewish Museum.","coords":{"lat":52.52,"lng":13.405}},
  {"id":"patagonia","name":"Patagonia","country":"Chile/Argentina","status":"wishlist","year":null,"tags":["South America","Hiking","Mountains"],"photos":[{"url":"https://images.unsplash.com/photo-1531177071272-9c85cb3c2b2e?q=80&w=1600&auto=format&fit=crop","caption":"Torres del Paine dream list"}],"notes":"Backpacking W trek, wildlife.","coords":{"lat":-50.9423,"lng":-73.4068}},
  {"id":"iceland","name":"Iceland","country":"Iceland","status":"wishlist","year":null,"tags":["Europe","Roadtrip","Nature"],"photos":[{"url":"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop","caption":"Ring Road waterfalls"}],"notes":"Weekend scouting itinerary.","coords":{"lat":64.9631,"lng":-19.0208}},
  {"id":"kyoto","name":"Kyoto, Japan","country":"Japan","status":"wishlist","year":null,"tags":["Asia","Temples","Food"],"photos":[{"url":"https://images.unsplash.com/photo-1528164344705-47542687000d?q=80&w=1600&auto=format&fit=crop","caption":"Fushimi Inari gates"}],"notes":"Autumn foliage, tea houses.","coords":{"lat":35.0116,"lng":135.7681}},
  {"id":"nagaoka_fireworks","name":"长冈花火大会 (Nagaoka Fireworks)","country":"Japan","status":"wishlist","year":null,"tags":["Asia","Festival","Fireworks"],"photos":[{"url":"https://images.unsplash.com/photo-1500375592092-40eb2168fd21?q=80&w=1600&auto=format&fit=crop","caption":"Summer fireworks"}],"notes":"Bucket-list Japanese fireworks festival in Niigata Prefecture.","coords":{"lat":37.446,"lng":138.85}},
  {"id":"central_asia_five","name":"中亚五国 · Central Asia Five","country":"KZ/UZ/KG/TJ/TM","status":"wishlist","year":null,"tags":["Asia","Roadtrip","Silk Road"],"photos":[{"url":"https://images.unsplash.com/photo-1526318472351-c75fcf070305?q=80&w=1600&auto=format&fit=crop","caption":"Silk Road architecture"}],"notes":"Grand loop through Kazakhstan, Uzbekistan, Kyrgyzstan, Tajikistan, Turkmenistan (placeholder coords in Almaty).","coords":{"lat":43.238,"lng":76.945}},
  {"id":"maldives_diving","name":"马尔代夫潜水 · Maldives Diving","country":"Maldives","status":"wishlist","year":null,"tags":["Asia","Diving","Ocean"],"photos":[{"url":"https://images.unsplash.com/photo-1534088568595-a066f410bcda?q=80&w=1600&auto=format&fit=crop","caption":"Atolls from above"}],"notes":"Liveaboard/house-reef diving plan (coords near Malé).","coords":{"lat":4.1755,"lng":73.5093}},
  {"id":"hangzhou_new_year","name":"回家过年 · Hangzhou for New Year","country":"China","status":"wishlist","year":null,"tags":["Asia","Family","Holiday"],"photos":[{"url":"https://images.unsplash.com/photo-1526481280698-8fcc13fdab58?q=80&w=1600&auto=format&fit=crop","caption":"West Lake"}],"notes":"Return home to Hangzhou for Spring Festival.","coords":{"lat":30.2741,"lng":120.1551}},
  {"id":"galapagos_wildlife","name":"Galápagos Wildlife Spotting","country":"Ecuador","status":"wishlist","year":null,"tags":["South America","Wildlife","Islands"],"photos":[{"url":"https://images.unsplash.com/photo-1581888227599-77981193945e?q=80&w=1600&auto=format&fit=crop","caption":"Blue-footed booby"}],"notes":"Santa Cruz & Isabela base for day trips.","coords":{"lat":-0.739,"lng":-90.315}},
  {"id":"tanzania_migration","name":"Tanzania · Great Migration","country":"Tanzania","status":"wishlist","year":null,"tags":["Africa","Safari","Wildlife"],"photos":[{"url":"https://images.unsplash.com/photo-1508672019048-805c876b67e2?q=80&w=1600&auto=format&fit=crop","caption":"Serengeti herds"}],"notes":"Serengeti/Ngorongoro timing for river crossings.","coords":{"lat":-2.333,"lng":34.833}},
  {"id":"morocco","name":"Morocco","country":"Morocco","status":"wishlist","year":null,"tags":["Africa","Markets","Desert"],"photos":[{"url":"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop","caption":"Medina colors"}],"notes":"Marrakech base; Sahara excursion.","coords":{"lat":31.6295,"lng":-7.9811}},
  {"id":"egypt_pyramids","name":"Egypt Pyramids (Giza)","country":"Egypt","status":"wishlist","year":null,"tags":["Africa","History","Ancient"],"photos":[{"url":"https://images.unsplash.com/photo-1544989164-31dc3c645987?q=80&w=1600&auto=format&fit=crop","caption":"Giza plateau"}],"notes":"Cairo museum + Giza pyramids.","coords":{"lat":29.9792,"lng":31.1342}},
  {"id":"rwanda","name":"Rwanda · Gorillas","country":"Rwanda","status":"wishlist","year":null,"tags":["Africa","Wildlife","Trekking"],"photos":[{"url":"https://images.unsplash.com/photo-1526318472351-c75fcf070305?q=80&w=1600&auto=format&fit=crop","caption":"Volcanoes NP"}],"notes":"Gorilla trekking in Volcanoes National Park.","coords":{"lat":-1.469,"lng":29.634}},
  {"id":"turkey_roadtrip","name":"Turkey Road Trip: İstanbul → D400","country":"Türkiye","status":"wishlist","year":null,"tags":["Europe","Roadtrip","Coast"],"photos":[{"url":"https://images.unsplash.com/photo-1505765052322-75804bbdcc4e?q=80&w=1600&auto=format&fit=crop","caption":"Turquoise coast"}],"notes":"Istanbul to the Mediterranean via the scenic D400 (coords near Fethiye).","coords":{"lat":36.621,"lng":29.116}},
  {"id":"dolomites_ski","name":"Dolomites Skiing","country":"Italy","status":"wishlist","year":null,"tags":["Europe","Ski","Mountains"],"photos":[{"url":"https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1600&auto=format&fit=crop","caption":"Val Gardena"}],"notes":"Sella Ronda / Val Gardena area.","coords":{"lat":46.5547,"lng":11.7636}},
  {"id":"mont_blanc_ski","name":"Mont Blanc Skiing (Chamonix)","country":"France","status":"wishlist","year":null,"tags":["Europe","Ski","Alps"],"photos":[{"url":"https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop","caption":"Chamonix valley"}],"notes":"Chamonix-Mont-Blanc base.","coords":{"lat":45.9237,"lng":6.8694}}
];

export default function Page() {
  const [rows, setRows] = React.useState(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = window.localStorage.getItem("ac_destinations");
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return RAW_DESTINATIONS;
  });
  const saveRows = (next) => {
    setRows(next);
    if (typeof window !== "undefined") {
      try { window.localStorage.setItem("ac_destinations", JSON.stringify(next)); } catch {}
    }
  };
  const toggleStatus = (id) => {
    const next = rows.map((d) => d.id === id ? { ...d, status: d.status === "visited" ? "wishlist" : "visited" } : d);
    saveRows(next);
  };

  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null);

  const totals = useMemo(() => {
    const visited = rows.filter((d) => d.status === "visited").length;
    const wishlist = rows.filter((d) => d.status === "wishlist").length;
    const all = DESTINATIONS.length;
    const pct = all ? Math.round((visited / all) * 100) : 0;
    return { visited, wishlist, all, pct };
  }, []);

  const filtered = useMemo(() => {
    let list = rows;
    if (tab !== "all") list = list.filter((d) => d.status === tab);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((d) => [d.name, d.country, ...(d.tags || [])].join(" ").toLowerCase().includes(q));
    }
    return list;
  }, [tab, query]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-white text-gray-900">
      {/* Header / Hero */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_10%,rgba(99,102,241,0.20),transparent_45%),radial-gradient(circle_at_80%_0%,rgba(16,185,129,0.15),transparent_40%)]" />
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-3">
            <div className="md:col-span-2">
              <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-4xl font-bold tracking-tight md:text-5xl">
                Alanna Cheng
              </motion.h1>
              <p className="mt-3 max-w-xl text-lg text-gray-700">Hello, I'm a graduate student at MIT Biology!</p>
              <p className="mt-2 max-w-xl text-gray-700">
                Born in Hangzhou China, educated in Melbourne, Australia, Berkeley alumni and now at MIT!
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a href="#travel" className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2 text-white shadow hover:bg-indigo-700">
                  <Plane className="h-4 w-4" /> Explore my travels
                </a>
                <a href="#cv" className="inline-flex items-center gap-2 rounded-2xl border px-4 py-2 shadow-sm hover:bg-white">
                  <Download className="h-4 w-4" /> CV / Publications
                </a>
                <a href="#map" className="inline-flex items-center gap-2 rounded-2xl border px-4 py-2 shadow-sm hover:bg-white">
                  <Globe className="h-4 w-4" /> World Map
                </a>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <StatChip icon={Sparkles} label="Destinations" value={totals.all} />
                <StatChip icon={Camera} label="Visited" value={`${totals.visited} (${totals.pct}%)`} />
                <StatChip icon={Plane} label="Wishlist" value={totals.wishlist} />
              </div>
            </div>
            <div className="justify-self-center">
              <div className="relative">
                <img
                  className="h-40 w-40 rounded-3xl object-cover shadow-2xl ring-4 ring-white md:h-56 md:w-56"
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1200&auto=format&fit=crop"
                  alt="Alanna portrait placeholder"
                />
                <span className="absolute -right-2 -top-2 rounded-2xl bg-emerald-500 px-2 py-1 text-xs font-semibold text-white shadow">Boston, MA</span>
              </div>
              <div className="mt-4 flex items-center justify-center gap-4 text-gray-600">
                <a className="hover:text-indigo-700" href="mailto:alanna1cheng@gmail.com" aria-label="Email"><Mail className="h-5 w-5" /></a>
                <a className="hover:text-indigo-700" href="#" aria-label="GitHub"><Github className="h-5 w-5" /></a>
                <a className="hover:text-indigo-700" href="https://www.linkedin.com/in/alanna-cheng/" aria-label="LinkedIn"><Linkedin className="h-5 w-5" /></a>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Map Section */}
      <section id="map" className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-2xl font-semibold">World Map</h2>
        <p className="text-gray-600 mb-3">Click pins to preview a destination. You can zoom and pan.</p>
        <div className="h-[420px] w-full overflow-hidden rounded-3xl border shadow-sm">
          <MapContainer center={[20, 0]} zoom={2} scrollWheelZoom={true} className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {DESTINATIONS.map((d) => (
              <Marker key={d.id} position={[d.coords.lat, d.coords.lng]} eventHandlers={{ click: () => setOpen(d) }}>
                <Popup>
                  <div className="text-sm">
                    <div className="font-semibold">{d.name}</div>
                    <div className="text-gray-600">{d.status === 'visited' ? 'Visited' : 'Wishlist'} {d.year ? `· ${d.year}` : ''}</div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </section>

      {/* Travel Section */}
      <section id="travel" className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold">Travel Journal</h2>
            <p className="text-gray-600">A living map of places I've been and places I'm dreaming about.</p>
          </div>
          <div className="flex gap-2">
            {(["all","visited","wishlist"]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-2xl border px-3 py-1 text-sm capitalize shadow-sm ${tab === t ? "bg-indigo-600 text-white border-indigo-600" : "bg-white hover:bg-gray-50"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="mb-6">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by city, country, or tag…"
            className="w-full rounded-2xl border px-4 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:max-w-md"
          />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d) => (
        <div key={d.id} className="relative">
          <DestinationCard d={d} onOpen={setOpen} />
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => toggleStatus(d.id)}
              className="rounded-2xl border px-3 py-1 text-xs shadow-sm hover:bg-gray-50"
              aria-label="Toggle visited/wishlist"
            >
              {d.status === "visited" ? "Mark wishlist" : "Mark visited"}
            </button>
          </div>
        </div>
      ))}
        </div>
        <div className="mt-8">
          <div className="mb-2 flex items-center justify-between text-sm text-gray-600">
            <span>Visited progress</span>
            <span>{totals.pct}%</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
            <div className="h-full bg-indigo-600" style={{ width: `${totals.pct}%` }} />
          </div>
        </div>
      </section>

      {/* CV / About Section */}
      <section id="cv" className="mx-auto max-w-6xl px-6 pb-20">
        <div className="rounded-3xl border bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-semibold">About & CV</h2>
          <p className="mt-2 max-w-3xl text-gray-700">
            I’m a PhD student studying how cells adapt to extreme physiological states. My work spans CRISPR screens, long-read
            sequencing, and epigenomics. Outside the lab, I write trip notes and collect photos that make me want to book the next flight.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a className="rounded-2xl bg-gray-900 px-4 py-2 text-white shadow hover:bg-black" href="#">Download CV (PDF)</a>
            <a className="rounded-2xl border px-4 py-2 hover:bg-gray-50" href="#">Publications</a>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={() => setOpen(null)}>
          <div className="w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <img src={open.photos?.[0]?.url} alt={open.name} className="max-h-[75vh] w-full rounded-2xl object-cover shadow-2xl" />
            <div className="mt-2 rounded-2xl bg-white/95 p-4 shadow">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold">{open.name}</h3>
                  <p className="text-sm text-gray-600">{open.notes}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {open.tags?.map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t bg-white/70 py-8 text-sm">
        <div className="mx-auto max-w-6xl px-6 text-gray-600">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p>© {new Date().getFullYear()} Alanna Cheng</p>
            <div className="flex items-center gap-4">
              <a href="#" className="hover:text-gray-900">Resume</a>
              <a href="mailto:alanna1cheng@gmail.com" className="hover:text-gray-900">Contact</a>
              <a href="#" className="hover:text-gray-900">Privacy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
