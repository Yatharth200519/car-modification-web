import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');

// Default Indian Cars Catalog with accurate dimensions, specs, and modifications
const INITIAL_CARS = [
  {
    id: 'thar-4x4',
    name: 'Mahindra Thar 4x4',
    tagline: 'The Iconic Indian Off-Roader',
    bodyType: 'SUV',
    dimensions: {
      lengthMm: 3985,
      widthMm: 1820,
      heightMm: 1855,
      wheelbaseMm: 2450,
      groundClearanceMm: 226
    },
    engine: {
      type: '2.0L mStallion Turbo-Petrol / 2.2L mHawk CRDe Diesel',
      powerBhp: 150,
      torqueNm: 320,
      transmission: '6-Speed 4WD Manual / Torque Converter Automatic'
    },
    stockPriceInr: 1499000,
    factoryColors: [
      { name: 'Napoli Black', hex: '#111112', metallic: true, dualTonePossible: true },
      { name: 'Everest White', hex: '#F4F5F7', metallic: false, dualTonePossible: true },
      { name: 'Red Rage', hex: '#BA1B1D', metallic: true, dualTonePossible: true },
      { name: 'Desert Fury', hex: '#C2A374', metallic: false, dualTonePossible: true },
      { name: 'Galaxy Grey', hex: '#4A4E53', metallic: true, dualTonePossible: true },
      { name: 'Aquamarine', hex: '#2A5D67', metallic: true, dualTonePossible: true }
    ],
    supportedModCategories: ['paint', 'wheels', 'suspension', 'lights', 'interior', 'exhaust', 'accessories']
  },
  {
    id: 'tata-nexon',
    name: 'Tata Nexon / Harrier Tech',
    tagline: 'High-Tech Muscular SUV with 5-Star Safety',
    bodyType: 'Compact SUV',
    dimensions: {
      lengthMm: 3995,
      widthMm: 1804,
      heightMm: 1620,
      wheelbaseMm: 2498,
      groundClearanceMm: 208
    },
    engine: {
      type: '1.2L Revotron Turbo-Petrol / 1.5L Revotorq Diesel',
      powerBhp: 120,
      torqueNm: 260,
      transmission: '6-Speed DCA Dual-Clutch / Manual'
    },
    stockPriceInr: 1149000,
    factoryColors: [
      { name: 'Daytona Grey', hex: '#3B4045', metallic: true, dualTonePossible: true },
      { name: 'Creative Ocean Blue', hex: '#1E4A6F', metallic: true, dualTonePossible: true },
      { name: 'Calgary White', hex: '#F9FAFC', metallic: false, dualTonePossible: true },
      { name: 'Flame Red', hex: '#C72428', metallic: true, dualTonePossible: true },
      { name: 'Fearless Purple', hex: '#37204F', metallic: true, dualTonePossible: true },
      { name: 'Atlas Black (Dark Edition)', hex: '#0B0C0E', metallic: true, dualTonePossible: false }
    ],
    supportedModCategories: ['paint', 'wheels', 'suspension', 'lights', 'interior', 'exhaust', 'accessories']
  },
  {
    id: 'swift-sport',
    name: 'Maruti Suzuki Swift RS',
    tagline: 'India’s Favorite Pocket Rocket Hatchback',
    bodyType: 'Hatchback',
    dimensions: {
      lengthMm: 3860,
      widthMm: 1735,
      heightMm: 1520,
      wheelbaseMm: 2450,
      groundClearanceMm: 163
    },
    engine: {
      type: '1.2L DualJet Dual-VVT / BoosterJet Turbo',
      powerBhp: 105,
      torqueNm: 155,
      transmission: '5-Speed Manual with Quickshifter'
    },
    stockPriceInr: 789000,
    factoryColors: [
      { name: 'Sizzling Red', hex: '#BD1521', metallic: true, dualTonePossible: true },
      { name: 'Luster Blue', hex: '#1B3F73', metallic: true, dualTonePossible: true },
      { name: 'Pearl Arctic White', hex: '#F5F5F7', metallic: false, dualTonePossible: true },
      { name: 'Midnight Black', hex: '#0F1115', metallic: true, dualTonePossible: false },
      { name: 'Magma Grey', hex: '#4B4D50', metallic: true, dualTonePossible: true },
      { name: 'Splendid Silver', hex: '#A8ADB4', metallic: true, dualTonePossible: true }
    ],
    supportedModCategories: ['paint', 'wheels', 'suspension', 'lights', 'interior', 'exhaust', 'accessories']
  },
  {
    id: 'verna-turbo',
    name: 'Hyundai Verna Turbo Fastback',
    tagline: 'Futuristic Fastback Executive Sedan',
    bodyType: 'Sedan',
    dimensions: {
      lengthMm: 4535,
      widthMm: 1765,
      heightMm: 1475,
      wheelbaseMm: 2670,
      groundClearanceMm: 170
    },
    engine: {
      type: '1.5L Turbo GDi Petrol',
      powerBhp: 160,
      torqueNm: 253,
      transmission: '7-Speed DCT with Paddle Shifters'
    },
    stockPriceInr: 1619000,
    factoryColors: [
      { name: 'Abyss Black Pearl', hex: '#0A0A0C', metallic: true, dualTonePossible: false },
      { name: 'Atlas White', hex: '#FAFAFA', metallic: false, dualTonePossible: true },
      { name: 'Titan Grey', hex: '#3E4249', metallic: true, dualTonePossible: true },
      { name: 'Tellurian Brown Matte', hex: '#4A3D36', metallic: false, dualTonePossible: true },
      { name: 'Fiery Red', hex: '#B21E27', metallic: true, dualTonePossible: true },
      { name: 'Starry Night Blue', hex: '#132338', metallic: true, dualTonePossible: true }
    ],
    supportedModCategories: ['paint', 'wheels', 'suspension', 'lights', 'interior', 'exhaust', 'accessories']
  }
];

class JsonDatabase {
  constructor() {
    this.cache = new Map();
    this.locks = new Map();
  }

  async init() {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await this.ensureFile('users.json', []);
      await this.ensureFile('builds.json', []);
      await this.ensureFile('cars.json', INITIAL_CARS);
    } catch (err) {
      console.error('[DB Init Error]', err);
    }
  }

  async ensureFile(filename, initialData) {
    const filePath = path.join(DATA_DIR, filename);
    try {
      await fs.access(filePath);
      const content = await fs.readFile(filePath, 'utf-8');
      this.cache.set(filename, JSON.parse(content));
    } catch {
      await this.writeFileAtomic(filename, initialData);
      this.cache.set(filename, initialData);
    }
  }

  async read(collection) {
    const filename = `${collection}.json`;
    if (this.cache.has(filename)) {
      return JSON.parse(JSON.stringify(this.cache.get(filename)));
    }
    const filePath = path.join(DATA_DIR, filename);
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const data = JSON.parse(content);
      this.cache.set(filename, data);
      return JSON.parse(JSON.stringify(data));
    } catch {
      return [];
    }
  }

  async write(collection, data) {
    const filename = `${collection}.json`;
    this.cache.set(filename, data);
    await this.writeFileAtomic(filename, data);
    return data;
  }

  async writeFileAtomic(filename, data) {
    const filePath = path.join(DATA_DIR, filename);
    const tmpPath = `${filePath}.${Date.now()}.${Math.random().toString(36).substring(2, 7)}.tmp`;
    const payload = JSON.stringify(data, null, 2);
    await fs.writeFile(tmpPath, payload, 'utf-8');
    await fs.rename(tmpPath, filePath);
  }

  // Helper querying methods
  async findOne(collection, predicate) {
    const items = await this.read(collection);
    return items.find(predicate) || null;
  }

  async find(collection, predicate = () => true) {
    const items = await this.read(collection);
    return items.filter(predicate);
  }

  async insert(collection, item) {
    const items = await this.read(collection);
    items.push(item);
    await this.write(collection, items);
    return item;
  }

  async update(collection, predicate, updater) {
    const items = await this.read(collection);
    const index = items.findIndex(predicate);
    if (index === -1) return null;
    items[index] = typeof updater === 'function' ? updater(items[index]) : { ...items[index], ...updater };
    await this.write(collection, items);
    return items[index];
  }

  async delete(collection, predicate) {
    const items = await this.read(collection);
    const filtered = items.filter(item => !predicate(item));
    await this.write(collection, filtered);
    return true;
  }
}

export const db = new JsonDatabase();
await db.init();
