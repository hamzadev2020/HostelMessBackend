import { storage, getFirestore } from '../config/storage.js';

const COLLECTION = 'payments';

const PaymentModel = {
  async findAll(memberId) {
    const firestore = getFirestore();
    let list = [];

    if (firestore) {
      let query = firestore.collection(COLLECTION);
      if (memberId) query = query.where('memberId', '==', memberId);
      const snapshot = await query.get();
      list = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } else {
      list = [...(storage.load().payments || [])];
      if (memberId) {
        list = list.filter((p) => p.memberId === memberId);
      }
    }

    return list.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));
  },

  async create(paymentData) {
    const id = paymentData.id || `pay_${Date.now()}`;
    const item = {
      ...paymentData,
      id,
      createdAt: paymentData.createdAt || new Date().toISOString(),
    };

    const firestore = getFirestore();
    if (firestore) {
      await firestore.collection(COLLECTION).doc(id).set(item, { merge: true });
      return item;
    }

    const data = storage.load();
    if (!data.payments) data.payments = [];
    data.payments.push(item);
    storage.save(data);
    return item;
  },

  async deleteById(id) {
    const firestore = getFirestore();
    if (firestore) {
      await firestore.collection(COLLECTION).doc(id).delete();
      return true;
    }

    const data = storage.load();
    data.payments = (data.payments || []).filter((p) => p.id !== id);
    storage.save(data);
    return true;
  },
};

export default PaymentModel;
