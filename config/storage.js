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

export function buildSeedData() {
  const members = [
    { id: 'mem_101', name: 'Aman Verma', phone: '9876512340', roomNumber: '101', dailyRate: 200, joiningDate: '2026-11-01', status: 'active', notes: 'Vegetarian preference', createdAt: '2026-11-01T08:00:00.000Z' },
    { id: 'mem_102', name: 'Rohan Kulkarni', phone: '9876523451', roomNumber: '102', dailyRate: 200, joiningDate: '2026-11-01', status: 'active', notes: '', createdAt: '2026-11-01T08:00:00.000Z' },
    { id: 'mem_103', name: 'Sameer Ahmed', phone: '9876534562', roomNumber: '103', dailyRate: 200, joiningDate: '2026-11-01', status: 'active', notes: '', createdAt: '2026-11-01T08:00:00.000Z' },
    { id: 'mem_104', name: 'Vikas Patel', phone: '9876545673', roomNumber: '104', dailyRate: 200, joiningDate: '2026-11-02', status: 'active', notes: '', createdAt: '2026-11-02T08:00:00.000Z' },
    { id: 'mem_105', name: 'Deepak Choudhary', phone: '9876556784', roomNumber: '105', dailyRate: 200, joiningDate: '2026-11-03', status: 'active', notes: '', createdAt: '2026-11-03T08:00:00.000Z' },
    { id: 'mem_106', name: 'Karan Singh', phone: '9876567895', roomNumber: '106', dailyRate: 200, joiningDate: '2026-11-04', status: 'active', notes: '', createdAt: '2026-11-04T08:00:00.000Z' },
    { id: 'mem_107', name: 'Nikhil Joshi', phone: '9876578906', roomNumber: '107', dailyRate: 200, joiningDate: '2026-11-05', status: 'active', notes: '', createdAt: '2026-11-05T08:00:00.000Z' },
    { id: 'mem_108', name: 'Pooja Hegde', phone: '9876589017', roomNumber: '201', dailyRate: 200, joiningDate: '2026-11-01', status: 'active', notes: '', createdAt: '2026-11-01T08:00:00.000Z' },
    { id: 'mem_109', name: 'Ananya Deshmukh', phone: '9876590128', roomNumber: '202', dailyRate: 200, joiningDate: '2026-11-01', status: 'active', notes: '', createdAt: '2026-11-01T08:00:00.000Z' },
    { id: 'mem_110', name: 'Siddharth Rao', phone: '9876501239', roomNumber: '203', dailyRate: 200, joiningDate: '2026-11-01', status: 'active', notes: '', createdAt: '2026-11-01T08:00:00.000Z' },
  ];

  const dates = ['2026-11-18', '2026-11-19', '2026-11-20', '2026-11-21', '2026-11-22', '2026-11-23', '2026-11-24'];
  const attendance = [];

  dates.forEach((date) => {
    members.forEach((m) => {
      let isAbsent = false;
      if (m.id === 'mem_103' && ['2026-11-19', '2026-11-20', '2026-11-24'].includes(date)) isAbsent = true;
      else if (m.id === 'mem_106' && ['2026-11-21', '2026-11-22'].includes(date)) isAbsent = true;
      else if (m.id === 'mem_105' && date === '2026-11-24') isAbsent = true;
      else if (m.id === 'mem_108' && date === '2026-11-23') isAbsent = true;

      attendance.push({
        id: `att_${date}_${m.id}`,
        memberId: m.id,
        date,
        status: isAbsent ? 'absent' : 'present',
        meals: {
          breakfast: !isAbsent,
          lunch: !isAbsent,
          dinner: !isAbsent,
          dinnerDish: 'Biryani',
          dinnerPrice: 150,
        },
        refundAmount: isAbsent ? 550 : 0,
        consumedAmount: isAbsent ? 0 : 550,
        fullDayTotal: 550,
        updatedAt: `${date}T10:00:00.000Z`,
      });
    });
  });

  const expenseSeeds = [
    { itemName: 'Potatoes', quantity: 15, unit: 'KG', pricePerUnit: 35, date: '2026-11-20', category: 'Vegetables', desc: 'Sabzi supply' },
    { itemName: 'Onions', quantity: 10, unit: 'KG', pricePerUnit: 40, date: '2026-11-20', category: 'Vegetables', desc: 'Kitchen stock' },
    { itemName: 'Cooking Oil (Fortune)', quantity: 5, unit: 'Liter', pricePerUnit: 145, date: '2026-11-20', category: 'Spices & Oil', desc: '5L can' },
    { itemName: 'Rice (Basmati)', quantity: 25, unit: 'KG', pricePerUnit: 70, date: '2026-11-21', category: 'Grains & Pulses', desc: 'Weekly rice sack' },
    { itemName: 'Fresh Cow Milk', quantity: 12, unit: 'Liter', pricePerUnit: 60, date: '2026-11-22', category: 'Dairy', desc: 'Daily milk' },
    { itemName: 'Toor Dal', quantity: 8, unit: 'KG', pricePerUnit: 150, date: '2026-11-22', category: 'Grains & Pulses', desc: 'Dal tadka' },
    { itemName: 'Chicken Curry Cut', quantity: 6, unit: 'KG', pricePerUnit: 240, date: '2026-11-23', category: 'Meat & Poultry', desc: 'Special dinner' },
  ];

  const expenses = expenseSeeds.map((item, idx) => ({
    id: `exp_${idx + 1}`,
    itemName: item.itemName,
    quantity: item.quantity,
    unit: item.unit,
    pricePerUnit: item.pricePerUnit,
    totalPrice: item.quantity * item.pricePerUnit,
    purchaseDate: item.date,
    category: item.category,
    description: item.desc,
    createdAt: `${item.date}T09:30:00.000Z`,
  }));

  const payments = [
    { id: 'pay_1', memberId: 'mem_101', amount: 6000, paymentDate: '2026-11-01', paymentMethod: 'UPI', receiptNo: 'REC-1011', notes: 'Advance monthly payment', createdAt: '2026-11-01T09:00:00.000Z' },
    { id: 'pay_2', memberId: 'mem_102', amount: 6000, paymentDate: '2026-11-01', paymentMethod: 'Cash', receiptNo: 'REC-1012', notes: 'Monthly fee', createdAt: '2026-11-01T10:00:00.000Z' },
    { id: 'pay_3', memberId: 'mem_103', amount: 5000, paymentDate: '2026-11-02', paymentMethod: 'UPI', receiptNo: 'REC-1013', notes: 'Part payment', createdAt: '2026-11-02T11:00:00.000Z' },
  ];

  return {
    settings: { ...DEFAULT_SETTINGS },
    menu: JSON.parse(JSON.stringify(DEFAULT_MENU)),
    members,
    attendance,
    expenses,
    payments,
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
    const seed = buildSeedData();
    this.save(seed);

    const firestore = getFirestore();
    if (firestore) {
      for (const m of seed.members) {
        await firestore.collection('members').doc(m.id).set(m);
      }
      await firestore.collection('system').doc('menu').set(seed.menu);
      await firestore.collection('system').doc('settings').set(seed.settings);
    }
    return seed;
  }
}

export const storage = new LocalStorageAdapter();
export { getFirestore };
