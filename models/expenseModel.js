import { storage, getFirestore } from '../config/storage.js';

const COLLECTION = 'expenses';

const ExpenseModel = {
  async findAll(filters = {}) {
    const firestore = getFirestore();
    let list = [];

    if (firestore) {
      let query = firestore.collection(COLLECTION);
      if (filters.date) query = query.where('purchaseDate', '==', filters.date);
      const snapshot = await query.get();
      list = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } else {
      list = [...(storage.load().expenses || [])];
      if (filters.date) {
        list = list.filter((e) => e.purchaseDate === filters.date);
      }
    }

    if (filters.month) {
      list = list.filter((e) => e.purchaseDate && e.purchaseDate.startsWith(filters.month));
    }
    if (filters.category && filters.category !== 'all') {
      list = list.filter((e) => e.category === filters.category);
    }

    return list.sort((a, b) => new Date(b.purchaseDate) - new Date(a.purchaseDate));
  },

  async findById(id) {
    const firestore = getFirestore();
    if (firestore) {
      const doc = await firestore.collection(COLLECTION).doc(id).get();
      return doc.exists ? { id: doc.id, ...doc.data() } : null;
    }
    const list = storage.load().expenses || [];
    return list.find((e) => e.id === id) || null;
  },

  async save(expenseData) {
    const id = expenseData.id || `exp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    const payload = {
      ...expenseData,
      id,
      updatedAt: now,
    };

    const firestore = getFirestore();
    if (firestore) {
      await firestore.collection(COLLECTION).doc(id).set(payload, { merge: true });
      return payload;
    }

    const data = storage.load();
    if (!data.expenses) data.expenses = [];
    const index = data.expenses.findIndex((e) => e.id === id);
    if (index >= 0) {
      data.expenses[index] = { ...data.expenses[index], ...payload };
    } else {
      data.expenses.push({ ...payload, createdAt: payload.createdAt || now });
    }
    storage.save(data);
    return index >= 0 ? data.expenses[index] : payload;
  },

  async deleteById(id) {
    const firestore = getFirestore();
    if (firestore) {
      await firestore.collection(COLLECTION).doc(id).delete();
      return true;
    }

    const data = storage.load();
    data.expenses = (data.expenses || []).filter((e) => e.id !== id);
    storage.save(data);
    return true;
  },
};

export default ExpenseModel;
