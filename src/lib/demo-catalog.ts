// Demo catalog for previewing the design before the real stock is entered.
// Photos are real, freely licensed pictures of each model from Wikimedia
// Commons (see demo-photos.ts; credited on the product page). Products without
// one are drawn from their `look` and colours. Prices and specs are approximate
// sample values, NOT the shop's real prices — remove with
// `npm run db:demo:remove` (and delete public/demo/) before sharing.
import type { Condition, Spec } from '@/lib/db/schema';
import type { PhoneLookFull } from '@/lib/phone';
import { DEMO_PHOTOS, type DemoPhoto } from '@/lib/demo-photos';

export const DEMO_SLUG_PREFIX = 'demo-';

/** [storage, colour, colour hex, stock, price in rupees or null = base price] */
type V = [string, string, string, number, number | null];

export interface DemoProduct {
  slug: string;
  name: string;
  nameNe?: string;
  brand: string;
  category: string; // slug from `npm run db:seed`
  condition: Condition;
  grade?: string;
  batteryHealth?: number;
  warranty?: string;
  inBox?: string;
  price: number; // rupees (base option)
  compareAtPrice?: number;
  description: string;
  specs: [string, string][];
  look: PhoneLookFull;
  variants: V[];
  daysAgo: number;
  /** More category slugs it also shows in. */
  also?: string[];
  featured?: boolean;
}

const NEW_BOX = 'Phone, USB-C cable, SIM tool, bill & warranty card';

const D: Omit<DemoProduct, 'slug'>[] = [
  // ── iPhone ──
  {
    name: 'iPhone 16 Pro Max',
    brand: 'Apple',
    category: 'iphone',
    condition: 'new',
    warranty: '1 year Apple warranty',
    inBox: NEW_BOX,
    price: 215000,
    description:
      "Apple's biggest iPhone, with a 6.9-inch Super Retina XDR display that refreshes at up to 120 Hz and stays on with the Always-On mode. The A18 Pro chip runs Apple Intelligence and the latest games without effort, inside a light, strong titanium frame.\n\nThe 48 MP Fusion camera, 48 MP ultra-wide and 12 MP 5× telephoto shoot 4K 120 fps Dolby Vision video. A new Camera Control button opens the camera and adjusts zoom and exposure with a slide of the thumb. Battery life is the longest ever on an iPhone: up to 33 hours of video.",
    specs: [
      ["Display", "6.9\" Super Retina XDR OLED, ProMotion 120 Hz, Always-On"],
      ["Chip", "A18 Pro (6-core CPU, 6-core GPU)"],
      ["Storage", "256GB / 512GB"],
      ["Rear camera", "48 MP Fusion · 48 MP ultra-wide · 12 MP 5× telephoto"],
      ["Front camera", "12 MP TrueDepth, Face ID"],
      ["Video", "4K 120 fps Dolby Vision"],
      ["Battery", "Up to 33 hours video · MagSafe / Qi2 wireless"],
      ["Build", "Grade 5 titanium · IP68"],
      ["Port", "USB-C (USB 3)"],
      ["Network", "5G · nano-SIM + eSIM"],
    ],
    look: { kind: 'phone', camera: 'triple', screen: 'island', ratio: 0.48 },
    variants: [
      ['256GB', 'Desert Titanium', '#bfa48a', 2, null],
      ['512GB', 'Desert Titanium', '#bfa48a', 1, 255000],
      ['256GB', 'Natural Titanium', '#a9a59d', 2, null],
      ['256GB', 'Black Titanium', '#3c3c3e', 1, null],
      ['512GB', 'White Titanium', '#e6e3dc', 0, 255000],
    ],
    featured: true,
    daysAgo: 3,
  },
  {
    name: 'iPhone 15',
    brand: 'Apple',
    category: 'iphone',
    condition: 'new',
    warranty: '1 year Apple warranty',
    inBox: NEW_BOX,
    price: 118000,
    compareAtPrice: 129000,
    description:
      "The iPhone 15 brings the Dynamic Island and a 48 MP main camera to the standard iPhone. Photos come out at 24 MP by default for extra detail, and the 2× option gives an optical-quality zoom for portraits.\n\nThe A16 Bionic chip keeps it fast for years. The back is colour-infused glass with a soft matte finish, and it charges with the same USB-C cable as most Android phones and laptops.",
    specs: [
      ["Display", "6.1\" Super Retina XDR OLED, Dynamic Island"],
      ["Chip", "A16 Bionic"],
      ["Storage", "128GB"],
      ["Rear camera", "48 MP main (2× optical-quality) · 12 MP ultra-wide"],
      ["Front camera", "12 MP TrueDepth, Face ID"],
      ["Battery", "Up to 20 hours video · MagSafe wireless"],
      ["Build", "Aluminium · colour-infused glass · IP68"],
      ["Port", "USB-C"],
      ["Network", "5G · nano-SIM + eSIM"],
    ],
    look: { kind: 'phone', camera: 'dual', screen: 'island', ratio: 0.49 },
    variants: [
      ['128GB', 'Black', '#3b3d42', 2, null],
      ['128GB', 'Blue', '#cfdbe4', 2, null],
      ['128GB', 'Pink', '#f0d4d7', 1, null],
      ['128GB', 'Green', '#d5e0cf', 1, null],
    ],
    daysAgo: 9,
  },
  // ── Samsung ──
  {
    name: 'Samsung Galaxy S24 Ultra',
    brand: 'Samsung',
    category: 'samsung',
    condition: 'new',
    warranty: '1 year Samsung Nepal warranty',
    inBox: NEW_BOX,
    price: 189999,
    description:
      "Samsung's top phone for 2024. It has a titanium frame, a flat 6.8-inch QHD+ screen protected by anti-reflective Gorilla Armor, and the S Pen built in for notes and sketches.\n\nThe 200 MP main camera and the 5× and 3× telephoto lenses make it one of the best zoom phones available. Galaxy AI adds Live Translate for calls, Circle to Search and photo editing tools, and Samsung promises seven years of Android and security updates.",
    specs: [
      ["Display", "6.8\" QHD+ Dynamic AMOLED 2X, 1–120 Hz"],
      ["Processor", "Snapdragon 8 Gen 3 for Galaxy"],
      ["RAM / Storage", "12GB / 256GB · 12GB / 512GB"],
      ["Rear camera", "200 MP main (OIS) · 50 MP 5× · 10 MP 3× · 12 MP ultra-wide"],
      ["Front camera", "12 MP"],
      ["Battery", "5000 mAh · 45W wired · 15W wireless"],
      ["Build", "Titanium frame · Gorilla Armor · IP68"],
      ["Extras", "Built-in S Pen · Galaxy AI"],
      ["Updates", "7 years of OS and security updates"],
    ],
    look: { kind: 'phone', camera: 'pill', screen: 'punch', ratio: 0.48 },
    variants: [
      ['12/256GB', 'Titanium Gray', '#8c8a86', 2, null],
      ['12/512GB', 'Titanium Gray', '#8c8a86', 1, 209999],
      ['12/256GB', 'Titanium Black', '#2e2e30', 2, null],
      ['12/256GB', 'Titanium Violet', '#5d5569', 1, null],
    ],
    featured: true,
    daysAgo: 5,
  },
  {
    name: 'Samsung Galaxy A55 5G',
    brand: 'Samsung',
    category: 'samsung',
    condition: 'new',
    warranty: '1 year Samsung Nepal warranty',
    inBox: NEW_BOX,
    price: 52999,
    description:
      "A mid-range Galaxy that feels premium: an aluminium frame, Gorilla Glass Victus+ on both sides and IP67 water and dust resistance.\n\nThe 6.6-inch Super AMOLED screen is bright and smooth at 120 Hz. The 50 MP camera has optical stabilisation for sharp night photos, and the Exynos 1480 chip handles everyday apps and games well. Samsung supports it with four Android upgrades and five years of security updates.",
    specs: [
      ["Display", "6.6\" FHD+ Super AMOLED, 120 Hz"],
      ["Processor", "Samsung Exynos 1480"],
      ["RAM / Storage", "8GB / 128GB · 8GB / 256GB"],
      ["Rear camera", "50 MP main (OIS) · 12 MP ultra-wide · 5 MP macro"],
      ["Front camera", "32 MP"],
      ["Battery", "5000 mAh · 25W charging"],
      ["Build", "Aluminium frame · Gorilla Glass Victus+ · IP67"],
      ["Updates", "4 OS upgrades · 5 years security"],
    ],
    look: { kind: 'phone', camera: 'pill', screen: 'punch', ratio: 0.47 },
    variants: [
      ['8/128GB', 'Awesome Navy', '#2c3550', 3, null],
      ['8/256GB', 'Awesome Navy', '#2c3550', 2, 57999],
      ['8/128GB', 'Awesome Iceblue', '#c8d7e6', 2, null],
      ['8/256GB', 'Awesome Lilac', '#d6cbe5', 2, 57999],
    ],
    daysAgo: 12,
  },
  {
    name: 'Samsung Galaxy A15 5G',
    brand: 'Samsung',
    category: 'budget',
    condition: 'new',
    warranty: '1 year Samsung Nepal warranty',
    inBox: NEW_BOX,
    price: 24999,
    description:
      "An affordable 5G Galaxy with a 6.5-inch Super AMOLED screen at 90 Hz, so videos look bright and colourful and scrolling feels smooth.\n\nThe 50 MP main camera takes clear daylight photos, and the 5000 mAh battery comfortably lasts a full day, with 25W fast charging. Samsung promises four Android upgrades and five years of security updates, rare at this price.",
    specs: [
      ["Display", "6.5\" FHD+ Super AMOLED, 90 Hz"],
      ["Processor", "MediaTek Dimensity 6100+"],
      ["RAM / Storage", "6GB / 128GB · 8GB / 256GB"],
      ["Rear camera", "50 MP main · 5 MP ultra-wide · 2 MP macro"],
      ["Front camera", "13 MP"],
      ["Battery", "5000 mAh · 25W charging"],
      ["Network", "5G · Dual SIM · microSD up to 1TB"],
      ["Updates", "4 OS upgrades · 5 years security"],
    ],
    look: { kind: 'phone', camera: 'pill', screen: 'notch', ratio: 0.46 },
    variants: [
      ['6/128GB', 'Blue Black', '#2a2f3a', 4, null],
      ['8/256GB', 'Blue Black', '#2a2f3a', 2, 29999],
      ['6/128GB', 'Light Blue', '#cddbe9', 3, null],
      ['6/128GB', 'Yellow', '#eee2a3', 2, null],
    ],
    also: ["samsung"],
    daysAgo: 20,
  },
  // ── Xiaomi & Redmi ──
  {
    name: 'Redmi Note 14 Pro+ 5G',
    brand: 'Redmi',
    category: 'xiaomi-redmi',
    condition: 'new',
    warranty: '1 year official warranty',
    inBox: 'Phone, 120W charger, cable, case, SIM tool, bill',
    price: 59999,
    description:
      "The top Redmi Note. Its 50 MP main camera with a large sensor and OIS is joined by a 50 MP 2.5× telephoto for natural-looking portraits.\n\nThe curved 1.5K AMOLED screen is bright enough for midday sun, and the phone is rated IP68 with Gorilla Glass Victus 2 on the front. 120W HyperCharge fills the battery in about 20 minutes.",
    specs: [
      ["Display", "6.67\" 1.5K curved AMOLED, 120 Hz, up to 3000 nits"],
      ["Processor", "Snapdragon 7s Gen 3"],
      ["RAM / Storage", "8GB / 256GB · 12GB / 512GB"],
      ["Rear camera", "50 MP main (OIS) · 50 MP 2.5× telephoto · 8 MP ultra-wide"],
      ["Front camera", "20 MP"],
      ["Battery", "5110 mAh · 120W HyperCharge"],
      ["Build", "IP68 · Gorilla Glass Victus 2"],
      ["Network", "5G · Dual SIM"],
    ],
    look: { kind: 'phone', camera: 'ring', screen: 'punch', ratio: 0.46 },
    variants: [
      ['8/256GB', 'Midnight Black', '#202124', 3, null],
      ['12/512GB', 'Midnight Black', '#202124', 1, 69999],
      ['8/256GB', 'Frost Blue', '#a9c2d6', 2, null],
      ['8/256GB', 'Lavender Purple', '#b6a5d5', 1, null],
    ],
    daysAgo: 7,
  },
  {
    name: 'POCO M5',
    brand: 'POCO',
    category: 'xiaomi-redmi',
    condition: 'new',
    warranty: '1 year official warranty',
    inBox: 'Phone, 22.5W charger, cable, case, SIM tool, bill',
    price: 19999,
    description:
      "A budget phone that is quick for its price. The MediaTek Helio G99 chip runs PUBG Mobile and Free Fire smoothly, and the 6.58-inch screen refreshes at 90 Hz.\n\nThe 5000 mAh battery lasts up to two days of normal use. It keeps the useful basics: a 3.5 mm headphone jack, a side fingerprint sensor and a microSD slot.",
    specs: [
      ["Display", "6.58\" FHD+ LCD, 90 Hz"],
      ["Processor", "MediaTek Helio G99"],
      ["RAM / Storage", "4GB / 128GB · 6GB / 128GB"],
      ["Rear camera", "50 MP main · 2 MP macro · 2 MP depth"],
      ["Front camera", "5 MP"],
      ["Battery", "5000 mAh · 18W charging"],
      ["Extras", "3.5 mm jack · side fingerprint · microSD"],
      ["Network", "4G · Dual SIM"],
    ],
    look: { kind: 'phone', camera: 'dual', screen: 'notch', ratio: 0.46 },
    variants: [
      ['4/128GB', 'Black', '#1f1f22', 3, null],
      ['6/128GB', 'Black', '#1f1f22', 2, 21999],
      ['4/128GB', 'Yellow', '#f0c64a', 2, null],
      ['4/128GB', 'Green', '#7f9f7c', 1, null],
    ],
    also: ["budget"],
    daysAgo: 16,
  },
  {
    name: 'Redmi 12C',
    brand: 'Redmi',
    category: 'budget',
    condition: 'new',
    warranty: '1 year official warranty',
    inBox: 'Phone, charger, cable, case, SIM tool, bill',
    price: 13999,
    description:
      "A simple, dependable phone for calls, WhatsApp, YouTube and Facebook. The 6.71-inch screen is large and easy to read, and the 5000 mAh battery easily lasts the day.\n\nThe 50 MP camera takes good daylight photos. It has a rear fingerprint sensor, a headphone jack and room for two SIMs plus a memory card. A good first smartphone or a gift for parents.",
    specs: [
      ["Display", "6.71\" HD+ LCD"],
      ["Processor", "MediaTek Helio G85"],
      ["RAM / Storage", "4GB / 64GB · 4GB / 128GB"],
      ["Rear camera", "50 MP AI dual camera"],
      ["Front camera", "5 MP"],
      ["Battery", "5000 mAh · 10W charging"],
      ["Extras", "Rear fingerprint · 3.5 mm jack · microSD"],
      ["Network", "4G · Dual SIM"],
    ],
    look: { kind: 'phone', camera: 'dual', screen: 'notch', ratio: 0.45 },
    variants: [
      ['4/64GB', 'Graphite Gray', '#2a2b2f', 4, null],
      ['4/128GB', 'Graphite Gray', '#2a2b2f', 2, 14999],
      ['4/64GB', 'Ocean Blue', '#2d4a6a', 3, null],
      ['4/64GB', 'Mint Green', '#a8cdb8', 2, null],
    ],
    also: ["xiaomi-redmi"],
    daysAgo: 25,
  },
  // ── Vivo & Oppo ──
  {
    name: 'vivo V21 5G',
    brand: 'Vivo',
    category: 'vivo-oppo',
    condition: 'new',
    warranty: '1 year official warranty',
    inBox: 'Phone, 33W charger, cable, case, SIM tool, bill',
    price: 39999,
    description:
      "Made for selfies. The front has a 44 MP camera with optical stabilisation and two small spotlights, so selfies and video calls stay sharp and bright even at night.\n\nAt 7.29 mm it is very slim, and the AG matte glass back changes colour in the light. The 64 MP rear camera also has OIS, and 33W FlashCharge fills the battery quickly.",
    specs: [
      ["Display", "6.44\" FHD+ AMOLED, 90 Hz"],
      ["Processor", "MediaTek Dimensity 800U"],
      ["RAM / Storage", "8GB / 128GB"],
      ["Rear camera", "64 MP main (OIS) · 8 MP ultra-wide · 2 MP macro"],
      ["Front camera", "44 MP (OIS) with dual spotlight"],
      ["Battery", "4000 mAh · 33W FlashCharge"],
      ["Build", "7.29 mm · 177 g"],
      ["Network", "5G · Dual SIM"],
    ],
    look: { kind: 'phone', camera: 'triple', screen: 'notch', ratio: 0.46 },
    variants: [
      ['8/128GB', 'Sunset Dazzle', '#d9b8d8', 2, null],
      ['8/128GB', 'Dusk Blue', '#3a4a6e', 2, null],
      ['8/128GB', 'Arctic White', '#efeeea', 1, null],
    ],
    daysAgo: 14,
  },
  {
    name: 'OPPO Reno7',
    brand: 'Oppo',
    category: 'vivo-oppo',
    condition: 'new',
    warranty: '1 year official warranty',
    inBox: 'Phone, 33W charger, cable, case, SIM tool, bill',
    price: 34999,
    description:
      "A light, stylish phone with a 6.43-inch AMOLED screen and an in-display fingerprint sensor.\n\nIts 32 MP Sony IMX709 front camera is built for clear selfies and video calls. On the back, a 64 MP main camera is joined by a microlens that magnifies tiny details up to 30×. 33W SUPERVOOC charging takes the 4500 mAh battery from empty to full in about an hour.",
    specs: [
      ["Display", "6.43\" FHD+ AMOLED, 90 Hz"],
      ["Processor", "Snapdragon 680"],
      ["RAM / Storage", "8GB / 128GB"],
      ["Rear camera", "64 MP main · 2 MP microlens (15–30×) · 2 MP mono"],
      ["Front camera", "32 MP Sony IMX709"],
      ["Battery", "4500 mAh · 33W SUPERVOOC"],
      ["Extras", "In-display fingerprint · microSD"],
      ["Network", "4G · Dual SIM"],
    ],
    look: { kind: 'phone', camera: 'triple', screen: 'punch', ratio: 0.46 },
    variants: [
      ['8/128GB', 'Cosmic Black', '#1e1f24', 2, null],
      ['8/128GB', 'Sunset Orange', '#e39a5c', 2, null],
    ],
    daysAgo: 30,
  },
  {
    name: 'vivo Y21s',
    brand: 'Vivo',
    category: 'budget',
    condition: 'new',
    warranty: '1 year official warranty',
    inBox: 'Phone, 18W charger, cable, case, SIM tool, bill',
    price: 18999,
    description:
      "A dependable budget vivo with a large 5000 mAh battery and 18W fast charging.\n\nThe 50 MP main camera takes clear photos in good light. The 6.51-inch screen suits videos, and the side fingerprint sensor unlocks it in a moment. With 4GB RAM plus 1GB of extended RAM and 128GB of storage, there is plenty of room for photos and apps.",
    specs: [
      ["Display", "6.51\" HD+ LCD"],
      ["Processor", "MediaTek Helio G80"],
      ["RAM / Storage", "4GB (+1GB extended) / 128GB"],
      ["Rear camera", "50 MP main · 2 MP macro · 2 MP bokeh"],
      ["Front camera", "8 MP"],
      ["Battery", "5000 mAh · 18W fast charging"],
      ["Extras", "Side fingerprint · microSD"],
      ["Network", "4G · Dual SIM"],
    ],
    look: { kind: 'phone', camera: 'triple', screen: 'notch', ratio: 0.46 },
    variants: [
      ['4/128GB', 'Pearl White', '#eceaf0', 2, null],
      ['4/128GB', 'Midnight Blue', '#2b3550', 2, null],
    ],
    also: ["vivo-oppo"],
    daysAgo: 40,
  },
  // ── Realme & OnePlus ──
  {
    name: 'realme 14 Pro+ 5G',
    brand: 'Realme',
    category: 'realme-oneplus',
    condition: 'new',
    warranty: '1 year official warranty',
    inBox: 'Phone, 80W charger, cable, case, SIM tool, bill',
    price: 64999,
    description:
      "The Pearl White version changes colour in the cold: below about 16 °C the back turns from white to a soft blue. It is also IP66, IP68 and IP69 rated against water and dust.\n\nThe camera system has a 50 MP Sony main sensor with OIS and a 50 MP 3× periscope telephoto. The 6.83-inch quad-curved screen is 1.5K at 120 Hz, and the 6000 mAh battery charges at 80W.",
    specs: [
      ["Display", "6.83\" 1.5K quad-curved AMOLED, 120 Hz"],
      ["Processor", "Snapdragon 7s Gen 3"],
      ["RAM / Storage", "8GB / 256GB · 12GB / 512GB"],
      ["Rear camera", "50 MP Sony IMX896 (OIS) · 50 MP 3× periscope · 8 MP ultra-wide"],
      ["Front camera", "32 MP"],
      ["Battery", "6000 mAh · 80W charging"],
      ["Build", "IP66 / IP68 / IP69"],
      ["Network", "5G · Dual SIM"],
    ],
    look: { kind: 'phone', camera: 'ring', screen: 'punch', ratio: 0.46 },
    variants: [
      ['8/256GB', 'Pearl White', '#ece8df', 2, null],
      ['12/512GB', 'Pearl White', '#ece8df', 1, 72999],
      ['8/256GB', 'Suede Grey', '#5b5d61', 2, null],
    ],
    daysAgo: 10,
  },
  {
    name: 'OnePlus Nord 5',
    brand: 'OnePlus',
    category: 'realme-oneplus',
    condition: 'new',
    warranty: '1 year official warranty',
    inBox: 'Phone, 80W charger, cable, SIM tool, bill',
    price: 64999,
    description:
      "Flagship-class speed at a mid-range price: the Snapdragon 8s Gen 3 and a 144 Hz 1.5K AMOLED screen make games and scrolling feel instant.\n\nThe 6800 mAh battery lasts well into a second day, and 80W SUPERVOOC charging refills it quickly. Both the rear and front cameras use 50 MP sensors, and the new Plus Key on the side can switch to silent, start the camera or save things to AI Mind Space.",
    specs: [
      ["Display", "6.83\" 1.5K AMOLED, 144 Hz"],
      ["Processor", "Snapdragon 8s Gen 3"],
      ["RAM / Storage", "8GB / 256GB · 12GB / 512GB"],
      ["Rear camera", "50 MP Sony LYT-700 (OIS) · 8 MP ultra-wide"],
      ["Front camera", "50 MP with autofocus"],
      ["Battery", "6800 mAh · 80W SUPERVOOC"],
      ["Extras", "Plus Key · OxygenOS 15"],
      ["Network", "5G · Dual SIM"],
    ],
    look: { kind: 'phone', camera: 'pill', screen: 'punch', ratio: 0.46 },
    variants: [
      ['8/256GB', 'Phantom Grey', '#4a4c52', 2, null],
      ['12/512GB', 'Phantom Grey', '#4a4c52', 1, 74999],
      ['8/256GB', 'Dry Ice', '#dfe6ec', 2, null],
    ],
    featured: true,
    daysAgo: 18,
  },
  // ── Tablets ──
  {
    name: 'Samsung Galaxy Tab A9+',
    brand: 'Samsung',
    category: 'tablets',
    condition: 'new',
    warranty: '1 year Samsung Nepal warranty',
    inBox: 'Tablet, USB-C cable, SIM tool, bill',
    price: 36999,
    description:
      "An 11-inch Galaxy tablet for online classes, movies and video calls with family abroad. Four speakers with Dolby Atmos give it a room-filling sound.\n\nThe 90 Hz screen makes scrolling and reading smooth, and the 7040 mAh battery lasts through a long day of study. Split-screen lets you run two apps side by side.",
    specs: [
      ["Display", "11\" WUXGA LCD, 90 Hz"],
      ["Processor", "Snapdragon 695"],
      ["RAM / Storage", "8GB / 128GB · microSD up to 1TB"],
      ["Camera", "8 MP rear · 5 MP front"],
      ["Sound", "Quad speakers · Dolby Atmos"],
      ["Battery", "7040 mAh · 15W charging"],
      ["Network", "Wi-Fi"],
    ],
    look: { kind: 'tablet', camera: 'single', screen: 'bezel', ratio: 0.65 },
    variants: [
      ['8/128GB', 'Graphite', '#4a4c51', 2, null],
      ['8/128GB', 'Silver', '#d7d9dc', 1, null],
    ],
    daysAgo: 22,
  },
  {
    name: 'iPad (10th generation)',
    brand: 'Apple',
    category: 'tablets',
    condition: 'new',
    warranty: '1 year Apple warranty',
    inBox: 'iPad, USB-C cable, bill',
    price: 62000,
    description:
      "The colourful all-screen iPad. The 10.9-inch Liquid Retina display suits study, drawing and films, and the A14 Bionic chip keeps it quick.\n\nThe front 12 MP camera sits on the long edge, so you are centred in landscape video calls. Touch ID is in the top button, and it charges over USB-C. It works with Apple Pencil (USB-C) and the Magic Keyboard Folio.",
    specs: [
      ["Display", "10.9\" Liquid Retina, True Tone"],
      ["Chip", "A14 Bionic"],
      ["Storage", "64GB · 256GB"],
      ["Camera", "12 MP wide rear · 12 MP ultra-wide front (landscape)"],
      ["Security", "Touch ID in the top button"],
      ["Battery", "Up to 10 hours"],
      ["Port", "USB-C"],
      ["Network", "Wi-Fi"],
    ],
    look: { kind: 'tablet', camera: 'single', screen: 'bezel', ratio: 0.7 },
    variants: [
      ['64GB', 'Blue', '#8fb3d9', 2, null],
      ['256GB', 'Blue', '#8fb3d9', 1, 82000],
      ['64GB', 'Silver', '#dcdde0', 1, null],
      ['64GB', 'Pink', '#f0c6cf', 1, null],
    ],
    daysAgo: 35,
  },
  // ── Accessories ──
  {
    name: 'Samsung 25W USB-C Fast Charger',
    brand: 'Samsung',
    category: 'accessories',
    condition: 'new',
    warranty: '6 months warranty',
    inBox: 'Adapter, USB-C to USB-C cable',
    price: 2200,
    description:
      "Samsung's original 25W charger (EP-TA800), with Super Fast Charging for Galaxy phones and tablets. It supports USB Power Delivery and PPS, so it also fast-charges iPhone 15 and newer and most USB-C phones. Compact, with a two-pin plug that fits Nepali sockets.",
    specs: [
      ["Model", "Samsung EP-TA800"],
      ["Output", "25W USB-C · USB PD 3.0 · PPS"],
      ["Plug", "Two-pin (Type C / Europlug)"],
      ["Cable", "USB-C to USB-C, 1 m"],
    ],
    look: { kind: 'charger', camera: 'single', screen: 'bezel' },
    variants: [['', 'White', '#f3f3f1', 10, null], ['', 'Black', '#202124', 6, null]],
    daysAgo: 45,
  },
  {
    name: 'Redmi Buds 5',
    brand: 'Redmi',
    category: 'accessories',
    condition: 'new',
    warranty: '6 months warranty',
    inBox: 'Earbuds, charging case, ear tips, USB-C cable',
    price: 4499,
    description:
      "Wireless earbuds with active noise cancelling up to 46 dB, which quietens bus and traffic noise. They have three ANC levels, plus a transparency mode for hearing your surroundings.\n\nThe large 12.4 mm drivers give full sound. You get up to 10 hours per charge, or 40 hours with the case, and they connect to two devices at once.",
    specs: [
      ["Noise cancelling", "Up to 46 dB · transparency mode"],
      ["Driver", "12.4 mm titanium dynamic driver"],
      ["Battery", "10 h earbuds · 40 h with case"],
      ["Connection", "Bluetooth 5.3 · dual device"],
      ["Water resistance", "IP54"],
    ],
    look: { kind: 'earbuds', camera: 'single', screen: 'bezel' },
    variants: [['', 'Fusion White', '#f2f1ee', 5, null], ['', 'Fusion Black', '#24252a', 4, null]],
    daysAgo: 6,
  },
  {
    name: 'Xiaomi 50W Power Bank 20000mAh',
    brand: 'Xiaomi',
    category: 'accessories',
    condition: 'new',
    warranty: '6 months warranty',
    inBox: 'Power bank, USB-C cable',
    price: 5499,
    description:
      "A high-capacity power bank that can charge a phone about four times. Its 50W USB-C port is fast enough to charge many laptops and tablets as well.\n\nYou can charge three devices at once from two USB-A ports and one USB-C, and the USB-C port also recharges the power bank.",
    specs: [
      ["Capacity", "20000 mAh"],
      ["Max output", "50W (USB-C PD)"],
      ["Ports", "2 × USB-A out · 1 × USB-C in/out"],
      ["Charges", "About 4 phone charges · many USB-C laptops"],
    ],
    look: { kind: 'powerbank', camera: 'single', screen: 'bezel' },
    variants: [['', 'Black', '#26272b', 6, null]],
    daysAgo: 50,
  },
  // ── Pre-owned ──
  {
    name: 'iPhone 13 Pro',
    brand: 'Apple',
    category: 'iphone',
    condition: 'used',
    grade: 'A',
    batteryHealth: 86,
    warranty: '1 month shop warranty',
    inBox: 'Phone, cable, bill from our shop',
    price: 78000,
    description:
      "A used iPhone 13 Pro from a single owner, kept in a case. Face ID, all three cameras, the speakers, charging and the ProMotion 120 Hz screen have all been tested. There are tiny marks on the stainless-steel frame only.\n\nIt still has a pro camera set: a 3× telephoto, macro photography and Cinematic mode video. The A15 Bionic remains fast and is supported by the latest iOS.",
    specs: [
      ["Display", "6.1\" Super Retina XDR, ProMotion 120 Hz"],
      ["Chip", "A15 Bionic"],
      ["Storage", "128GB"],
      ["Rear camera", "12 MP main · 12 MP ultra-wide (macro) · 12 MP 3× telephoto · LiDAR"],
      ["Front camera", "12 MP TrueDepth, Face ID"],
      ["Build", "Stainless steel · IP68"],
      ["Network", "5G · nano-SIM + eSIM"],
    ],
    look: { kind: 'phone', camera: 'triple', screen: 'notch', ratio: 0.49 },
    variants: [
      ['128GB', 'Alpine Green', '#4e5f50', 1, null],
      ['128GB', 'Graphite', '#4a4b4d', 1, null],
    ],
    daysAgo: 4,
  },
  {
    name: 'iPhone 12',
    brand: 'Apple',
    category: 'iphone',
    condition: 'used',
    grade: 'B',
    batteryHealth: 82,
    warranty: '7 days checking warranty',
    inBox: 'Phone, cable',
    price: 42000,
    description:
      "A used iPhone 12 that works perfectly, with visible scratches on the back glass. Face ID, cameras, speakers and charging have all been tested.\n\nIt has an OLED screen, 5G and the A14 Bionic chip, and supports MagSafe accessories. The Ceramic Shield front is tougher than earlier iPhones. A lot of iPhone for the money.",
    specs: [
      ["Display", "6.1\" Super Retina XDR OLED"],
      ["Chip", "A14 Bionic"],
      ["Storage", "128GB"],
      ["Rear camera", "12 MP main · 12 MP ultra-wide · Night mode"],
      ["Front camera", "12 MP TrueDepth, Face ID"],
      ["Build", "Ceramic Shield · IP68 · MagSafe"],
      ["Network", "5G · nano-SIM + eSIM"],
    ],
    look: { kind: 'phone', camera: 'dual', screen: 'notch', ratio: 0.49 },
    variants: [
      ['128GB', '(PRODUCT)RED', '#c8202f', 1, null],
      ['128GB', 'Blue', '#2b4c6f', 1, null],
    ],
    daysAgo: 8,
  },
  {
    name: 'iPhone 11',
    brand: 'Apple',
    category: 'iphone',
    condition: 'refurbished',
    grade: 'A',
    batteryHealth: 100,
    warranty: '3 months shop warranty',
    inBox: 'Phone, cable, bill from our shop',
    price: 36000,
    description:
      "Refurbished by our technician, who fitted a brand-new battery (100% health), so it lasts like new. It has been cleaned and fully tested, with no marks on the screen.\n\nIt has a dual camera with Night mode and the A13 Bionic chip. iPhone 11 is still a reliable everyday iPhone and a smart way into iOS on a budget.",
    specs: [
      ["Display", "6.1\" Liquid Retina HD LCD"],
      ["Chip", "A13 Bionic"],
      ["Storage", "64GB · 128GB"],
      ["Rear camera", "12 MP main · 12 MP ultra-wide · Night mode"],
      ["Front camera", "12 MP TrueDepth, Face ID"],
      ["Battery", "New battery, 100% health"],
      ["Network", "4G · nano-SIM + eSIM"],
    ],
    look: { kind: 'phone', camera: 'dual', screen: 'notch', ratio: 0.49 },
    variants: [
      ['64GB', '(PRODUCT)RED', '#c8202f', 1, null],
      ['64GB', 'Purple', '#cfc4e4', 1, null],
      ['128GB', 'White', '#f2f1ec', 1, 39500],
    ],
    daysAgo: 11,
  },
  {
    name: 'Samsung Galaxy S21 FE 5G',
    brand: 'Samsung',
    category: 'samsung',
    condition: 'used',
    grade: 'A+',
    warranty: '1 month shop warranty',
    inBox: 'Phone, original box, cable',
    price: 32000,
    description:
      "Used but like new, with its original box. The 120 Hz Dynamic AMOLED screen, the flagship processor and the 3× telephoto camera still feel premium today.\n\nIt is IP68 water-resistant and supports wireless charging and reverse wireless charging for earbuds. Everything has been tested.",
    specs: [
      ["Display", "6.4\" FHD+ Dynamic AMOLED 2X, 120 Hz"],
      ["Processor", "Snapdragon 888"],
      ["RAM / Storage", "8GB / 128GB"],
      ["Rear camera", "12 MP main (OIS) · 8 MP 3× telephoto · 12 MP ultra-wide"],
      ["Front camera", "32 MP"],
      ["Battery", "4500 mAh · 25W wired · wireless charging"],
      ["Build", "IP68"],
      ["Network", "5G · Dual SIM"],
    ],
    look: { kind: 'phone', camera: 'triple', screen: 'punch', ratio: 0.47 },
    variants: [['8/128GB', 'Olive', '#7d8263', 1, null]],
    daysAgo: 6,
  },
  {
    name: 'Redmi Note 12',
    brand: 'Redmi',
    category: 'budget',
    condition: 'used',
    grade: 'A',
    warranty: '7 days checking warranty',
    inBox: 'Phone, charger, cable',
    price: 15500,
    description:
      "A used Redmi Note 12 that its owner always kept in a case and used for eight months. It comes with the original 33W charger.\n\nIt has a 120 Hz AMOLED screen and a Snapdragon 685 chip. The 50 MP triple camera and the 5000 mAh battery make it a strong budget choice. Tested: cameras, speakers, charging, fingerprint and both SIM slots.",
    specs: [
      ["Display", "6.67\" FHD+ AMOLED, 120 Hz"],
      ["Processor", "Snapdragon 685"],
      ["RAM / Storage", "6GB / 128GB"],
      ["Rear camera", "50 MP main · 8 MP ultra-wide · 2 MP macro"],
      ["Front camera", "13 MP"],
      ["Battery", "5000 mAh · 33W charging"],
      ["Network", "4G · Dual SIM"],
    ],
    look: { kind: 'phone', camera: 'quad', screen: 'punch', ratio: 0.46 },
    variants: [['6/128GB', 'Ice Blue', '#a9c6df', 1, null]],
    also: ["xiaomi-redmi"],
    daysAgo: 2,
  },
];

const slug = (name: string) =>
  DEMO_SLUG_PREFIX +
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const DEMO_PRODUCTS: (DemoProduct & { specList: Spec[]; photos: DemoPhoto[] })[] = D.map((p) => ({
  ...p,
  slug: slug(p.name),
  specList: p.specs.map(([label, value]) => ({ label, value })),
  photos: DEMO_PHOTOS[p.name] ?? [],
}));

/** Photo credits for a demo product page (empty for the owner's own products). */
export function demoPhotoCredits(productSlug: string, images: string[]): DemoPhoto[] {
  if (!productSlug.startsWith(DEMO_SLUG_PREFIX)) return [];
  const p = DEMO_PRODUCTS.find((d) => d.slug === productSlug);
  return p ? p.photos.filter((ph) => images.includes(ph.src)) : [];
}
