import type { Category, Product } from "./types";

/** Fictional store catalog. Brands and products are invented for the demo. */
export const CATEGORIES: { id: Category; label: string; icon: string }[] = [
  { id: "audio", label: "Audio", icon: "🎧" },
  { id: "wearables", label: "Wearables", icon: "⌚" },
  { id: "computing", label: "Computing", icon: "💻" },
  { id: "home", label: "Smart home", icon: "🏠" },
  { id: "outdoor", label: "Outdoor", icon: "🏕️" },
  { id: "fitness", label: "Fitness", icon: "🏋️" },
];

const p = (
  id: string,
  name: string,
  brand: string,
  category: Category,
  price: number,
  rating: number,
  reviews: number,
  stock: number,
  tags: string[],
  description: string,
  specs: Record<string, string>,
): Product => ({ id, name, brand, category, price, rating, reviews, stock, tags, description, specs });

export const PRODUCTS: Product[] = [
  // Audio
  p("au-01", "Pulse Air Buds", "Sonora", "audio", 59, 4.3, 812, 40, ["wireless", "earbuds", "sweat resistant", "running", "budget"], "Lightweight wireless earbuds with a secure fit for workouts and 7 hours of battery.", { Battery: "7 h (+21 h case)", Weight: "4.5 g per bud", Water: "IPX5" }),
  p("au-02", "Pulse Pro ANC Buds", "Sonora", "audio", 149, 4.6, 1430, 25, ["wireless", "earbuds", "noise cancelling", "commute", "travel"], "Active noise cancelling earbuds with transparency mode and wireless charging.", { Battery: "8 h (+24 h case)", ANC: "Hybrid", Water: "IPX4" }),
  p("au-03", "Atlas Over-Ear 700", "Halden", "audio", 229, 4.7, 2104, 12, ["wireless", "headphones", "noise cancelling", "travel", "long battery"], "Over-ear headphones with class-leading noise cancelling and 40-hour battery for long flights.", { Battery: "40 h", ANC: "Adaptive", Weight: "250 g" }),
  p("au-04", "Atlas Studio Wired", "Halden", "audio", 99, 4.5, 640, 30, ["wired", "headphones", "studio", "music production"], "Neutral studio headphones for mixing and podcasts, with a detachable cable.", { Driver: "45 mm", Impedance: "38 ohm", Cable: "3 m detachable" }),
  p("au-05", "Boomlet Mini Speaker", "Kestrel", "audio", 45, 4.2, 980, 60, ["wireless", "speaker", "waterproof", "outdoor", "budget"], "Palm-sized waterproof Bluetooth speaker that floats and clips to a backpack.", { Battery: "12 h", Water: "IP67", Weight: "210 g" }),
  p("au-06", "Boomlet Max Speaker", "Kestrel", "audio", 129, 4.4, 455, 18, ["wireless", "speaker", "waterproof", "party", "long battery"], "Big-sound waterproof speaker with 24-hour battery and party pairing.", { Battery: "24 h", Water: "IP67", Weight: "1.1 kg" }),
  // Wearables
  p("we-01", "Stride Band 3", "Vantor", "wearables", 49, 4.1, 1320, 70, ["fitness tracker", "sleep tracking", "heart rate", "budget", "long battery"], "Slim fitness band with heart rate, sleep tracking and 14-day battery.", { Battery: "14 days", Water: "5 ATM", Display: "1.1 in AMOLED" }),
  p("we-02", "Stride Watch GPS", "Vantor", "wearables", 179, 4.5, 870, 22, ["smartwatch", "gps", "running", "heart rate", "waterproof"], "Running watch with built-in GPS, training load and swim tracking.", { Battery: "10 days / 20 h GPS", Water: "5 ATM", GPS: "Dual-band" }),
  p("we-03", "Orbit Smartwatch 2", "Lumio", "wearables", 249, 4.4, 1105, 15, ["smartwatch", "notifications", "contactless pay", "heart rate"], "Everyday smartwatch with calls, notifications, contactless pay and a bright display.", { Battery: "2 days", Water: "IP68", Display: "1.4 in AMOLED" }),
  p("we-04", "Summit Adventure Watch", "Lumio", "wearables", 399, 4.8, 390, 8, ["smartwatch", "gps", "hiking", "maps", "long battery", "waterproof"], "Rugged outdoor watch with offline maps, altimeter and 3-week battery.", { Battery: "21 days", Water: "10 ATM", Maps: "Offline topo" }),
  // Computing
  p("co-01", "Featherbook 13", "Corvid", "computing", 899, 4.5, 610, 10, ["laptop", "lightweight", "students", "long battery"], "1.1 kg laptop for students and travel with an all-day battery.", { CPU: "8-core", RAM: "16 GB", Weight: "1.1 kg", Battery: "15 h" }),
  p("co-02", "Forge 16 Creator", "Corvid", "computing", 1599, 4.6, 284, 6, ["laptop", "video editing", "gpu", "creators"], "16-inch creator laptop with a dedicated GPU and colour-accurate display.", { CPU: "12-core", GPU: "8 GB", RAM: "32 GB", Display: "16 in 120 Hz" }),
  p("co-03", "TypeFlow Mechanical Keyboard", "Keyline", "computing", 89, 4.6, 1502, 45, ["keyboard", "mechanical", "wireless", "office", "programming"], "Low-profile wireless mechanical keyboard that pairs with three devices.", { Switches: "Hot-swap brown", Battery: "3 months", Layout: "75%" }),
  p("co-04", "GlideMouse Ergo", "Keyline", "computing", 49, 4.4, 2210, 80, ["mouse", "ergonomic", "wireless", "office", "budget"], "Vertical ergonomic mouse that reduces wrist strain on long workdays.", { DPI: "4000", Battery: "70 days", Connection: "Bluetooth + USB" }),
  p("co-05", "ClearView 27 4K Monitor", "Prism", "computing", 329, 4.5, 740, 14, ["monitor", "4k", "usb-c", "office", "creators"], "27-inch 4K monitor with USB-C charging that powers your laptop with one cable.", { Panel: "IPS 4K", USB_C: "65 W", Refresh: "60 Hz" }),
  p("co-06", "Pocket SSD 1TB", "Prism", "computing", 79, 4.7, 3010, 55, ["storage", "ssd", "portable", "backup", "budget"], "Credit-card-sized 1 TB SSD for fast backups and video files.", { Capacity: "1 TB", Speed: "1050 MB/s", Weight: "40 g" }),
  // Home
  p("ho-01", "Glow Smart Bulb (2-pack)", "Hearth", "home", 25, 4.3, 4120, 120, ["smart bulb", "lighting", "voice assistant", "budget"], "Colour smart bulbs that work with voice assistants and schedules, no hub needed.", { Brightness: "800 lm", Colours: "16 million", Hub: "Not required" }),
  p("ho-02", "Doorwise Video Doorbell", "Hearth", "home", 119, 4.2, 960, 20, ["security", "camera", "doorbell", "wifi"], "1080p video doorbell with motion alerts and two-way talk.", { Video: "1080p HDR", Power: "Battery or wired", Storage: "Local + cloud" }),
  p("ho-03", "Sentry Indoor Cam", "Hearth", "home", 39, 4.1, 1870, 75, ["security", "camera", "pets", "budget", "wifi"], "Indoor camera with pet and person detection and night vision.", { Video: "2K", Night_vision: "Yes", Storage: "microSD" }),
  p("ho-04", "PureAir Mini Purifier", "Breeze", "home", 89, 4.4, 1290, 33, ["air purifier", "allergies", "bedroom", "quiet"], "Quiet HEPA purifier for bedrooms up to 20 m², ideal for allergies.", { Filter: "True HEPA", Room: "20 m²", Noise: "24 dB" }),
  p("ho-05", "RoboSweep S5", "Breeze", "home", 299, 4.3, 705, 9, ["robot vacuum", "cleaning", "pets", "app control"], "Robot vacuum with lidar mapping, no-go zones and strong suction for pet hair.", { Navigation: "Lidar", Runtime: "150 min", Bin: "450 ml" }),
  // Outdoor
  p("ou-01", "TrailLite 2 Tent", "Ridgeway", "outdoor", 189, 4.6, 412, 11, ["tent", "camping", "lightweight", "hiking", "waterproof"], "Two-person backpacking tent at 1.4 kg that pitches in five minutes.", { Weight: "1.4 kg", Sleeps: "2", Waterproof: "3000 mm" }),
  p("ou-02", "Ember Camp Stove", "Ridgeway", "outdoor", 39, 4.5, 830, 40, ["stove", "camping", "lightweight", "budget"], "Pocket gas stove that boils a litre of water in under four minutes.", { Weight: "85 g", Boil_time: "3.5 min / L", Fuel: "Screw-on canister" }),
  p("ou-03", "Nimbus Rain Jacket", "Ridgeway", "outdoor", 129, 4.4, 655, 28, ["jacket", "waterproof", "hiking", "lightweight", "packable"], "Breathable 3-layer rain shell that packs into its own pocket.", { Waterproof: "20,000 mm", Weight: "310 g", Fit: "Regular" }),
  p("ou-04", "Beacon Headlamp 600", "Lumen Co", "outdoor", 35, 4.6, 1940, 90, ["headlamp", "camping", "running", "rechargeable", "budget"], "600-lumen rechargeable headlamp with red light mode for camp and night runs.", { Brightness: "600 lm", Battery: "USB-C, 40 h low", Water: "IPX4" }),
  p("ou-05", "HydroPack 15L", "Ridgeway", "outdoor", 79, 4.5, 520, 24, ["backpack", "hydration", "hiking", "running", "lightweight"], "15-litre hydration pack with 2 L reservoir for day hikes and trail runs.", { Volume: "15 L", Reservoir: "2 L", Weight: "520 g" }),
  // Fitness
  p("fi-01", "FlexCore Adjustable Dumbbells", "IronPeak", "fitness", 249, 4.7, 1180, 7, ["weights", "home gym", "strength", "space saving"], "Pair of dumbbells that adjust from 2 to 24 kg with a twist, replacing 15 sets.", { Range: "2–24 kg", Increments: "15", Footprint: "40 × 20 cm" }),
  p("fi-02", "GripMat Pro Yoga Mat", "Lotus Form", "fitness", 59, 4.6, 2350, 65, ["yoga", "mat", "non-slip", "home gym"], "6 mm non-slip yoga mat with alignment lines and a carry strap.", { Thickness: "6 mm", Material: "Natural rubber", Size: "183 × 68 cm" }),
  p("fi-03", "Rebound Jump Rope", "IronPeak", "fitness", 19, 4.4, 3120, 150, ["cardio", "jump rope", "home gym", "budget"], "Speed rope with ball bearings and adjustable cable for HIIT sessions.", { Cable: "Adjustable 3 m", Handles: "Aluminium", Bearings: "Ball bearing" }),
  p("fi-04", "Cadence Smart Bike Trainer", "Velo", "fitness", 549, 4.5, 260, 5, ["cycling", "indoor training", "smart", "cardio"], "Direct-drive smart trainer that simulates hills in cycling apps.", { Max_power: "2000 W", Accuracy: "±1%", Connectivity: "Bluetooth + ANT+" }),
  p("fi-05", "Recover Massage Gun", "Velo", "fitness", 99, 4.3, 1440, 35, ["recovery", "massage", "running", "quiet"], "Quiet percussion massager with five heads for post-workout recovery.", { Speeds: "5", Battery: "6 h", Noise: "45 dB" }),
];

export const productById = new Map(PRODUCTS.map((x) => [x.id, x]));
