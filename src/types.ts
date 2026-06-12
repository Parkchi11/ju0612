export interface Reservation {
  id: string; // Document ID
  userId: string;
  name: string;
  phone: string;
  email: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (e.g. "12:00")
  guests: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface RestaurantSetting {
  capacityPerSlot: number; // default capacity per time slot
  businessHours: string[]; // e.g. ["11:30", "12:00", "12:30", "13:00", "13:30", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00"]
  adminEmails: string[];
}

export type DashboardTab = 'dashboard' | 'reservations' | 'settings';
export type AppView = 'home' | 'book' | 'my-reservations' | 'admin' | 'auth';
