import { UserProfile, MedicalRecord, UserRole, Reminder } from '../types';
import Dexie, { type Table } from 'dexie';

// Dexie database for large items (Records)
class MedVaultDB extends Dexie {
  records!: Table<MedicalRecord>;
  reminders!: Table<Reminder>;

  constructor() {
    super('MedVaultDB');
    this.version(2).stores({
      records: '++id, patientId, type, createdAt',
      reminders: '++id, patientId'
    });
  }
}

export const idb = new MedVaultDB();

const STORAGE_KEYS = {
  USERS: 'medvault_users',
  CURRENT_USER: 'medvault_current_user',
};

export const db = {
  // User Management (Small data, fine for LocalStorage)
  getUsers: (): UserProfile[] => {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [];
  },

  saveUser: (user: UserProfile) => {
    const users = db.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index > -1) {
      users[index] = user;
    } else {
      users.push(user);
    }
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  getUserById: (id: string): UserProfile | undefined => {
    return db.getUsers().find(u => u.id === id);
  },

  // Auth Simulation
  signup: (email: string, role: UserRole): UserProfile => {
    const id = Math.random().toString(36).substring(2, 9);
    const newUser: UserProfile = {
      id,
      email,
      role,
      name: '',
      sharingOn: true,
    };
    db.saveUser(newUser);
    return newUser;
  },

  login: (email: string, role: UserRole): UserProfile | null => {
    const user = db.getUsers().find(u => u.email === email && u.role === role);
    return user || null;
  },

  setCurrentUser: (user: UserProfile | null) => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  getCurrentUser: (): UserProfile | null => {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (!data) return null;
    const user = JSON.parse(data) as UserProfile;
    return db.getUserById(user.id) || null;
  },

  // Records (IndexedDB for high storage quota)
  getRecords: async (patientId: string): Promise<MedicalRecord[]> => {
    return await idb.records
      .where('patientId')
      .equals(patientId)
      .reverse()
      .sortBy('createdAt');
  },

  addRecord: async (record: Omit<MedicalRecord, 'id' | 'createdAt'>) => {
    try {
      await idb.records.add({
        ...record,
        id: Math.random().toString(36).substring(2, 11),
        createdAt: Date.now(),
      } as MedicalRecord);
    } catch (error) {
      console.error("Failed to add record:", error);
      throw error;
    }
  },

  // Reminders
  getReminders: async (patientId: string): Promise<Reminder[]> => {
    return await idb.reminders
      .where('patientId')
      .equals(patientId)
      .toArray();
  },

  addReminder: async (reminder: Omit<Reminder, 'id'>) => {
    try {
      await idb.reminders.add({
        ...reminder,
        id: Math.random().toString(36).substring(2, 9),
      } as Reminder);
    } catch (error) {
      console.error("Failed to add reminder:", error);
      throw error;
    }
  },

  updateReminder: async (reminder: Reminder) => {
    await idb.reminders.put(reminder);
  },

  deleteReminder: async (id: string) => {
    await idb.reminders.delete(id);
  },
};
