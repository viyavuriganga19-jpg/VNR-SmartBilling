import { Entry, TotalsSummary, StarHotelEntry, VenkataripuramEntry } from "@/types";
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, parseISO } from "date-fns";

// Helper function to get the correct amount based on entry type
export const getEntryAmount = (entry: Entry): number => {
  if (entry.type === 'VENKATADRIPURAM') {
    return (entry as VenkataripuramEntry).finalAmount;
  }
  return entry.totalAmount;
};

export const calculateLessAmount = (lessKgs: number): number => {
  return lessKgs * 3;
};

export const calculateFinalAmount = (totalAmount: number, lessAmount: number): number => {
  return totalAmount - lessAmount;
};

export const calculateStarHotelBalance = (
  currentAmount: number,
  previousDue: number
): number => {
  return currentAmount + previousDue;
};

export const getPreviousUnpaidBalance = (
  hostelId: string,
  currentDate: string,
  entries: Entry[]
): number => {
  const hostelEntries = entries
    .filter(e => e.hostelId === hostelId && e.type === 'STAR_HOTEL')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  let balance = 0;
  for (const entry of hostelEntries) {
    const starEntry = entry as StarHotelEntry;
    if (starEntry.date >= currentDate) break;
    
    if (starEntry.status === 'UNPAID') {
      balance += starEntry.totalAmount;
    } else {
      balance = 0; // Reset on payment
    }
  }
  
  return balance;
};

export const calculateTotals = (
  entries: Entry[],
  selectedDate: Date
): TotalsSummary => {
  const dateStr = selectedDate.toISOString().split('T')[0];
  
  // Daily total
  const daily = entries
    .filter(e => e.date === dateStr && !e.archived)
    .reduce((sum, e) => sum + getEntryAmount(e), 0);
  
  // Weekly total
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekly = entries
    .filter(e => {
      const entryDate = parseISO(e.date);
      return !e.archived && isWithinInterval(entryDate, { start: weekStart, end: weekEnd });
    })
    .reduce((sum, e) => sum + getEntryAmount(e), 0);
  
  // Monthly total
  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const monthly = entries
    .filter(e => {
      const entryDate = parseISO(e.date);
      return !e.archived && isWithinInterval(entryDate, { start: monthStart, end: monthEnd });
    })
    .reduce((sum, e) => sum + getEntryAmount(e), 0);
  
  return { daily, weekly, monthly };
};

export const calculateCustomRangeTotals = (
  entries: Entry[],
  startDate: Date,
  endDate: Date
): number => {
  return entries
    .filter(e => {
      const entryDate = parseISO(e.date);
      return !e.archived && isWithinInterval(entryDate, { start: startDate, end: endDate });
    })
    .reduce((sum, e) => sum + getEntryAmount(e), 0);
};
