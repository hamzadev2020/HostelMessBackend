import { storage, getFirestore } from '../config/storage.js';

const COLLECTION = 'members';

const MemberModel = {
  async findAll() {
    const firestore = getFirestore();
    if (firestore) {
      const snapshot = await firestore.collection(COLLECTION).get();
      if (snapshot.empty) {
        return [];
      }
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    }
    return storage.load().members || [];
  },

  async findById(id) {
    const firestore = getFirestore();
    if (firestore) {
      const doc = await firestore.collection(COLLECTION).doc(id).get();
      return doc.exists ? { id: doc.id, ...doc.data() } : null;
    }
    const data = storage.load();
    return (data.members || []).find((m) => m.id === id) || null;
  },

  async save(memberData) {
    const id = memberData.id || `mem_${Date.now()}`;
    const payload = {
      ...memberData,
      id,
      updatedAt: new Date().toISOString(),
    };

    const firestore = getFirestore();
    if (firestore) {
      await firestore.collection(COLLECTION).doc(id).set(payload, { merge: true });
      return payload;
    }

    const data = storage.load();
    if (!data.members) data.members = [];
    const index = data.members.findIndex((m) => m.id === id);
    if (index >= 0) {
      data.members[index] = { ...data.members[index], ...payload };
    } else {
      data.members.push({ ...payload, createdAt: payload.createdAt || new Date().toISOString() });
    }
    storage.save(data);
    return index >= 0 ? data.members[index] : payload;
  },

  async deleteById(id) {
    const firestore = getFirestore();
    if (firestore) {
      await firestore.collection(COLLECTION).doc(id).delete();
      const attSnap = await firestore.collection('attendance').where('memberId', '==', id).get();
      for (const doc of attSnap.docs) await doc.ref.delete();
      const paySnap = await firestore.collection('payments').where('memberId', '==', id).get();
      for (const doc of paySnap.docs) await doc.ref.delete();
      return true;
    }

    const data = storage.load();
    data.members = (data.members || []).filter((m) => m.id !== id);
    data.attendance = (data.attendance || []).filter((a) => a.memberId !== id);
    data.payments = (data.payments || []).filter((p) => p.memberId !== id);
    storage.save(data);
    return true;
  },
};

export default MemberModel;
