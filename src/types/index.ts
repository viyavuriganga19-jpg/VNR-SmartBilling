export type HostelType = 'AJARAYYA_PETA' | 'VENKATADRIPURAM' | 'STAR_HOTEL';

export interface Hostel {
  id: string;
  name: string;
  type: HostelType;
  address?: string;
}

export interface BaseEntry {
  id: string;
  hostelId: string;
  date: string;
  time: string;
  totalAmount: number;
  archived?: boolean;
  archivedMonth?: string;
}

export interface AjarayyaPetaEntry extends BaseEntry {
  type: 'AJARAYYA_PETA';
}

export interface VenkataripuramEntry extends BaseEntry {
  type: 'VENKATADRIPURAM';
  totalKgs: number;
  lessKgs: number;
  lessAmount: number;
  finalAmount: number;
}

export interface StarHotelEntry extends BaseEntry {
  type: 'STAR_HOTEL';
  status: 'PAID' | 'UNPAID';
  previousDue: number;
  finalBalance: number;
}

export type Entry = AjarayyaPetaEntry | VenkataripuramEntry | StarHotelEntry;

export interface TotalsSummary {
  daily: number;
  weekly: number;
  monthly: number;
  custom?: number;
}
