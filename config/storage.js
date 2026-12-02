import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getFirestore } from './firebase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'mess_db.json');

export const DEFAULT_MENU = {
  breakfastRate: 200,
  lunchRate: 200,
  activeDinnerDish: 'Corma',
  dinnerSchedule: [
    { dayIndex: 1, dayName: 'Monday', dish: 'Corma', price: 110 },
    { dayIndex: 2, dayName: 'Tuesday', dish: 'Sabzi', price: 100 },
    { dayIndex: 3, dayName: 'Wednesday', dish: 'Lobia', price: 100 },
    { dayIndex: 4, dayName: 'Thursday', dish: 'Biryani', price: 150 },
    { dayIndex: 5, dayName: 'Friday', dish: 'Aloo Ghost', price: 150 },
    { dayIndex: 6, dayName: 'Saturday', dish: 'Daal Mash', price: 100 },
    { dayIndex: 0, dayName: 'Sunday', dish: 'Afghani', price: 150 },
  ],
  dinnerDishes: [
    { id: 'dish_1', name: 'Corma', price: 110, dayName: 'Monday' },
    { id: 'dish_2', name: 'Sabzi', price: 100, dayName: 'Tuesday' },
    { id: 'dish_3', name: 'Lobia', price: 100, dayName: 'Wednesday' },
    { id: 'dish_4', name: 'Biryani', price: 150, dayName: 'Thursday' },
    { id: 'dish_5', name: 'Aloo Ghost', price: 150, dayName: 'Friday' },
    { id: 'dish_6', name: 'Daal Mash', price: 100, dayName: 'Saturday' },
    { id: 'dish_7', name: 'Afghani', price: 150, dayName: 'Sunday' },
  ],
};

export const DEFAULT_SETTINGS = {
  messName: 'Rehman Mess',
  ownerName: 'Abdul Rehman',
  contactPhone: '+91 98765 43210',
  defaultDailyRate: 200,
  currencySymbol: 'Rs. ',
};

// Clean empty initial structure (no dummy data)
export function buildSeedData() {
  return {
    settings: { ...DEFAULT_SETTINGS },
    menu: JSON.parse(JSON.stringify(DEFAULT_MENU)),
    members: [],
    attendance: [],
    expenses: [],
    payments: [],
  };
}

class LocalStorageAdapter {
  constructor() {
    this.memoryData = buildSeedData();
    this.ensureInitialized();
  }

  ensureInitialized() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (!fs.existsSync(DB_FILE)) {
        this.save(this.memoryData);
      } else {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.memoryData = JSON.parse(raw);
      }
    } catch (err) {
      this.save(this.memoryData);
    }
  }

  load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.memoryData = JSON.parse(raw);
      }
    } catch (err) {
      // Keep in-memory state if filesystem read fails
    }
    return this.memoryData;
  }

  save(data) {
    this.memoryData = data;
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tempFile = `${DB_FILE}.tmp`;
      fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
      fs.renameSync(tempFile, DB_FILE);
    } catch (err) {
      // In read-only serverless environments, memoryData holds state
    }
  }

  async resetAll() {
    const cleanData = buildSeedData();
    this.save(cleanData);

    const firestore = getFirestore();
    if (firestore) {
      const collections = ['members', 'attendance', 'expenses', 'payments'];
      for (const col of collections) {
        const snap = await firestore.collection(col).get();
        for (const doc of snap.docs) {
          await doc.ref.delete();
        }
      }
      await firestore.collection('system').doc('menu').set(cleanData.menu);
      await firestore.collection('system').doc('settings').set(cleanData.settings);
    }
    return cleanData;
  }
}

export const storage = new LocalStorageAdapter();
export { getFirestore };
