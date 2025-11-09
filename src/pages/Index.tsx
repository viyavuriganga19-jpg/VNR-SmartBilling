import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CalendarView } from "@/components/CalendarView";
import { DailyEntriesList } from "@/components/DailyEntriesList";
import { TotalsSummaryCard } from "@/components/TotalsSummaryCard";
import { DateRangeTotals } from "@/components/DateRangeTotals";
import { HostelCard } from "@/components/HostelCard";
import { storage } from "@/lib/storage";
import { PRELOADED_HOSTELS } from "@/lib/hostels";
import { calculateTotals } from "@/lib/calculations";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { Plus, BarChart3 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Entry } from "@/types";

const Index = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [entries, setEntries] = useState<Entry[]>([]);
  const [updateTrigger, setUpdateTrigger] = useState(0);

  useEffect(() => {
    storage.initializeHostels(PRELOADED_HOSTELS);
    loadEntries();
  }, [updateTrigger]);

  const loadEntries = () => {
    const allEntries = storage.getEntries();
    setEntries(allEntries);
  };

  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
  const dailyEntries = entries.filter(e => e.date === selectedDateStr);
  const totals = calculateTotals(entries, selectedDate);

  // Calculate entries per date for calendar highlighting
  const entriesPerDate = entries.reduce((acc, entry) => {
    acc[entry.date] = (acc[entry.date] || 0) + 1;
    return acc;
  }, {} as { [key: string]: number });

  // Calculate monthly stats per hostel
  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const monthlyEntriesByHostel = PRELOADED_HOSTELS.map(hostel => {
    const hostelEntries = entries.filter(
      e => e.hostelId === hostel.id &&
      !e.archived &&
      new Date(e.date) >= monthStart &&
      new Date(e.date) <= monthEnd
    );
    const total = hostelEntries.reduce((sum, e) => {
      if (e.type === 'VENKATADRIPURAM') {
        return sum + (e as any).finalAmount;
      }
      return sum + e.totalAmount;
    }, 0);
    return {
      hostel,
      entryCount: hostelEntries.length,
      totalAmount: total
    };
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Header Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-primary">VNR SmartMate</h1>
              <p className="text-sm text-muted-foreground">Vegetable Supply Management</p>
            </div>
            <Button
              onClick={() => navigate('/reports')}
              variant="outline"
              className="gap-2"
            >
              <BarChart3 className="h-4 w-4" />
              Reports
            </Button>
          </div>
        </div>
        {/* Hostels Grid */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Hostels</h2>
            <Button variant="outline" size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              Add Hostel
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {monthlyEntriesByHostel.map(({ hostel, entryCount, totalAmount }) => (
              <HostelCard
                key={hostel.id}
                hostel={hostel}
                entryCount={entryCount}
                totalAmount={totalAmount}
              />
            ))}
          </div>
        </section>

        {/* Calendar and Daily Entries */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-1">
            <CalendarView
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              entriesData={entriesPerDate}
            />
          </div>
          <div className="lg:col-span-2">
            <DailyEntriesList
              entries={dailyEntries}
              selectedDate={selectedDate}
              onUpdate={() => setUpdateTrigger(prev => prev + 1)}
            />
          </div>
        </div>

        {/* Totals Summary */}
        <TotalsSummaryCard totals={totals} />

        {/* Custom Date Range */}
        <div className="mt-6">
          <DateRangeTotals entries={entries} />
        </div>
      </main>
    </div>
  );
};

export default Index;
