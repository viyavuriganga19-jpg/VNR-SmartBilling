import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarView } from "@/components/CalendarView";
import { StatementGenerator } from "@/components/StatementGenerator";
import { PRELOADED_HOSTELS } from "@/lib/hostels";
import { storage } from "@/lib/storage";
import { Plus, FileText, History } from "lucide-react";
import { format } from "date-fns";

const HostelCalendarView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [hostel, setHostel] = useState(PRELOADED_HOSTELS.find(h => h.id === id));
  const [entries, setEntries] = useState(storage.getEntries().filter(e => e.hostelId === id && !e.archived));
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  useEffect(() => {
    if (!id) {
      navigate('/');
      return;
    }
    const foundHostel = PRELOADED_HOSTELS.find(h => h.id === id);
    if (!foundHostel) {
      navigate('/');
      return;
    }
    setHostel(foundHostel);
    refreshEntries();
  }, [id, navigate]);

  const refreshEntries = () => {
    setEntries(storage.getEntries().filter(e => e.hostelId === id && !e.archived));
  };

  if (!hostel) return null;

  // Create entries data map for calendar
  const entriesData: { [key: string]: number } = {};
  entries.forEach(entry => {
    entriesData[entry.date] = (entriesData[entry.date] || 0) + 1;
  });

  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const dailyEntries = entries.filter(e => e.date === dateStr);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <main className="container mx-auto px-4 py-6 space-y-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-primary">{hostel.name}</h1>
          <p className="text-sm text-muted-foreground">{hostel.address}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button 
            onClick={() => navigate(`/hostel/${id}`)}
            className="flex-1 sm:flex-none"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Entry
          </Button>
          <Button 
            onClick={() => navigate(`/hostel/${id}/history`)}
            variant="outline"
            className="flex-1 sm:flex-none"
          >
            <History className="mr-2 h-4 w-4" />
            Payment History
          </Button>
        </div>

        <Card className="shadow-xl border-2 border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Calendar View
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CalendarView 
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              entriesData={entriesData}
            />
          </CardContent>
        </Card>

        {dailyEntries.length > 0 && (
          <Card className="shadow-xl border-2 border-primary/10">
            <CardHeader>
              <CardTitle>
                Entries for {format(selectedDate, 'MMMM d, yyyy')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dailyEntries.map((entry) => {
                  const hostelName = PRELOADED_HOSTELS.find(h => h.id === entry.hostelId)?.name || 'Unknown';
                  return (
                    <Card key={entry.id} className="overflow-hidden">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="font-semibold">{hostelName}</div>
                            <div className="text-sm text-muted-foreground">{entry.time}</div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="font-bold text-primary">
                                ₹{entry.type === 'VENKATADRIPURAM' 
                                  ? (entry as any).finalAmount.toFixed(2)
                                  : entry.totalAmount.toFixed(2)}
                              </div>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigate(`/receipt/${entry.id}`)}
                            >
                              <FileText className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        <StatementGenerator entries={entries} hostelName={hostel.name} />
      </main>
    </div>
  );
};

export default HostelCalendarView;
