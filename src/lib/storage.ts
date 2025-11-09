import { Entry, Hostel } from "@/types";

const ENTRIES_KEY = 'vnr_smartmate_entries';
const HOSTELS_KEY = 'vnr_smartmate_hostels';

export const storage = {
  // Entries
  getEntries: (): Entry[] => {
    const data = localStorage.getItem(ENTRIES_KEY);
    return data ? JSON.parse(data) : [];
  },
  
  saveEntry: (entry: Entry): void => {
    const entries = storage.getEntries();
    const existingIndex = entries.findIndex(e => e.id === entry.id);
    
    if (existingIndex >= 0) {
      entries[existingIndex] = entry;
    } else {
      entries.push(entry);
    }
    
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  },
  
  deleteEntry: (entryId: string): void => {
    const entries = storage.getEntries();
    const filtered = entries.filter(e => e.id !== entryId);
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(filtered));
  },
  
  getEntriesByHostel: (hostelId: string): Entry[] => {
    return storage.getEntries().filter(e => e.hostelId === hostelId);
  },
  
  getEntriesByDate: (date: string): Entry[] => {
    return storage.getEntries().filter(e => e.date === date);
  },
  
  // Hostels
  getHostels: (): Hostel[] => {
    const data = localStorage.getItem(HOSTELS_KEY);
    return data ? JSON.parse(data) : [];
  },
  
  saveHostel: (hostel: Hostel): void => {
    const hostels = storage.getHostels();
    const existingIndex = hostels.findIndex(h => h.id === hostel.id);
    
    if (existingIndex >= 0) {
      hostels[existingIndex] = hostel;
    } else {
      hostels.push(hostel);
    }
    
    localStorage.setItem(HOSTELS_KEY, JSON.stringify(hostels));
  },
  
  initializeHostels: (defaultHostels: Hostel[]): void => {
    const existing = storage.getHostels();
    if (existing.length === 0) {
      localStorage.setItem(HOSTELS_KEY, JSON.stringify(defaultHostels));
    }
  }
};
