import { storage, getFirestore } from '../config/storage.js';

const COLLECTION = 'attendance';

const AttendanceModel = {
  async findAll(date) {
    const firestore = getFirestore();
    if (firestore) {
      let query = firestore.collection(COLLECTION);
      if (date) query = query.where('date', '==', date);
      const snapshot = await query.get();
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    }

    const records = storage.load().attendance || [];
    if (date) {
      return records.filter((a) => a.date === date);
    }
    return records;
  },

  async findByMemberId(memberId) {
    const firestore = getFirestore();
    if (firestore) {
      const snapshot = await firestore.collection(COLLECTION).where('memberId', '==', memberId).get();
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    }
    const records = storage.load().attendance || [];
    return records.filter((a) => a.memberId === memberId);
  },

  async upsert(record) {
    const id = record.id || `att_${record.date}_${record.memberId}`;
    const payload = {
      ...record,
      id,
      updatedAt: new Date().toISOString(),
    };

    const firestore = getFirestore();
    if (firestore) {
      await firestore.collection(COLLECTION).doc(id).set(payload, { merge: true });
      return payload;
    }

    const data = storage.load();
    if (!data.attendance) data.attendance = [];
    const index = data.attendance.findIndex(
      (a) => a.memberId === record.memberId && a.date === record.date
    );
    if (index >= 0) {
      data.attendance[index] = { ...data.attendance[index], ...payload };
    } else {
      data.attendance.push(payload);
    }
    storage.save(data);
    return index >= 0 ? data.attendance[index] : payload;
  },

  async bulkUpsert(records) {
    const firestore = getFirestore();
    if (firestore) {
      const saved = [];
      for (const rec of records) {
        saved.push(await this.upsert(rec));
      }
      return saved;
    }

    const data = storage.load();
    if (!data.attendance) data.attendance = [];
    const now = new Date().toISOString();
    const saved = [];

    records.forEach((rec) => {
      const id = rec.id || `att_${rec.date}_${rec.memberId}`;
      const payload = { ...rec, id, updatedAt: now };
      const index = data.attendance.findIndex(
        (a) => a.memberId === rec.memberId && a.date === rec.date
      );
      if (index >= 0) {
        data.attendance[index] = { ...data.attendance[index], ...payload };
        saved.push(data.attendance[index]);
      } else {
        data.attendance.push(payload);
        saved.push(payload);
      }
    });

    storage.save(data);
    return saved;
  },
};

export default AttendanceModel;
