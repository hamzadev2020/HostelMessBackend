import { storage, getFirestore, DEFAULT_MENU } from '../config/storage.js';

const MenuModel = {
  DEFAULT_MENU,

  async get() {
    const firestore = getFirestore();
    if (firestore) {
      const doc = await firestore.collection('system').doc('menu').get();
      if (!doc.exists) {
        await firestore.collection('system').doc('menu').set(DEFAULT_MENU);
        return DEFAULT_MENU;
      }
      return { ...DEFAULT_MENU, ...doc.data() };
    }

    const data = storage.load();
    return data.menu ? { ...DEFAULT_MENU, ...data.menu } : DEFAULT_MENU;
  },

  async save(menuPayload) {
    const current = await this.get();
    const merged = { ...current, ...menuPayload };

    const firestore = getFirestore();
    if (firestore) {
      await firestore.collection('system').doc('menu').set(merged, { merge: true });
      return merged;
    }

    const data = storage.load();
    data.menu = merged;
    storage.save(data);
    return merged;
  },
};

export default MenuModel;
