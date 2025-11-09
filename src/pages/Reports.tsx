import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { storage } from "@/lib/storage";
import { PRELOADED_HOSTELS } from "@/lib/hostels";
import { calculateTotals, calculateCustomRangeTotals } from "@/lib/calculations";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { ArrowLeft, Calendar, DollarSign, TrendingUp } from "lucide-react";
import { Entry } from "@/types";

const Reports = () => {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selectedMonth] = useState(new Date());

  useEffect(() => {
    const allEntries = storage.getEntries();
    setEntries(allEntries);
  }, []);

  const totals = calculateTotals(entries, selectedMonth);
  
  const hostelReports = PRELOADED_HOSTELS.map(hostel => {
    const monthStart = startOfMonth(selectedMonth);
    const monthEnd = endOfMonth(selectedMonth);
    const hostelEntries = entries.filter(
      e => e.hostelId === hostel.id &&
      !e.archived &&
      new Date(e.date) >= monthStart &&
      new Date(e.date) <= monthEnd
    );
    const monthlyTotal = hostelEntries.reduce((sum, e) => {
      if (e.type === 'VENKATADRIPURAM') {
        return sum + (e as any).finalAmount;
      }
      return sum + e.totalAmount;
    }, 0);
    
    return {
      hostel,
      entryCount: hostelEntries.length,
      monthlyTotal
    };
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b">
        <div className="container mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="mb-2"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-sm text-muted-foreground">
            {format(selectedMonth, 'MMMM yyyy')}
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Overall Totals */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Overall Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  Weekly Total
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">
                  ₹{totals.weekly.toFixed(2)}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-success" />
                  Monthly Total
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-success">
                  ₹{totals.monthly.toFixed(2)}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-warning" />
                  Total Entries
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-warning">
                  {entries.length}
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Hostel-wise Reports */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Hostel-wise Breakdown</h2>
          <div className="space-y-4">
            {hostelReports.map(({ hostel, entryCount, monthlyTotal }) => (
              <Card key={hostel.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{hostel.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Monthly Entries</div>
                      <div className="text-2xl font-bold">{entryCount}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Monthly Total</div>
                      <div className="text-2xl font-bold text-primary">
                        ₹{monthlyTotal.toFixed(2)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Reports;
