import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { storage } from "@/lib/storage";
import { PRELOADED_HOSTELS } from "@/lib/hostels";
import { Entry } from "@/types";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { ArrowLeft, FileText, AlertCircle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { StatementGenerator } from "@/components/StatementGenerator";

const HostelHistory = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [archivedEntries, setArchivedEntries] = useState<Entry[]>([]);

  const hostel = PRELOADED_HOSTELS.find(h => h.id === id);

  useEffect(() => {
    loadEntries();
  }, [id]);

  const loadEntries = () => {
    const allEntries = storage.getEntries();
    const hostelEntries = allEntries.filter(e => e.hostelId === id);
    setEntries(hostelEntries.filter(e => !e.archived));
    setArchivedEntries(hostelEntries.filter(e => e.archived));
  };

  const handleArchiveMonth = () => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);
    const currentMonthKey = format(now, 'yyyy-MM');

    const updatedEntries = entries.map(entry => {
      const entryDate = new Date(entry.date);
      if (entryDate >= monthStart && entryDate <= monthEnd) {
        return {
          ...entry,
          archived: true,
          archivedMonth: currentMonthKey
        };
      }
      return entry;
    });

    updatedEntries.forEach(entry => storage.saveEntry(entry));
    toast.success("Current month marked as paid and archived!");
    loadEntries();
  };

  const getCurrentMonthTotal = () => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    return entries
      .filter(e => {
        const entryDate = new Date(e.date);
        return entryDate >= monthStart && entryDate <= monthEnd;
      })
      .reduce((sum, e) => {
        if (e.type === 'VENKATADRIPURAM') {
          return sum + (e as any).finalAmount;
        }
        return sum + e.totalAmount;
      }, 0);
  };

  const getArchivedMonthlyTotals = () => {
    const monthlyTotals: { [key: string]: number } = {};

    archivedEntries.forEach(entry => {
      const month = entry.archivedMonth || format(new Date(entry.date), 'yyyy-MM');
      if (!monthlyTotals[month]) {
        monthlyTotals[month] = 0;
      }
      if (entry.type === 'VENKATADRIPURAM') {
        monthlyTotals[month] += (entry as any).finalAmount;
      } else {
        monthlyTotals[month] += entry.totalAmount;
      }
    });

    return Object.entries(monthlyTotals)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([month, total]) => ({ month, total }));
  };

  if (!hostel) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">Hostel not found</p>
            <Button onClick={() => navigate('/')} className="mt-4">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentMonthTotal = getCurrentMonthTotal();
  const archivedMonthlyTotals = getArchivedMonthlyTotals();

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
          <h1 className="text-2xl font-bold">{hostel.name} - Payment History</h1>
          <p className="text-sm text-muted-foreground">View and manage payment records</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Statement Generator */}
        <StatementGenerator 
          entries={entries}
          hostelName={hostel.name}
        />
        
        {/* Current Month Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Current Month - {format(new Date(), 'MMMM yyyy')}</span>
              <Badge variant={currentMonthTotal > 0 ? "destructive" : "secondary"}>
                {currentMonthTotal > 0 ? "Unpaid" : "All Clear"}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Total Amount Due</div>
                <div className="text-3xl font-bold text-primary">₹{currentMonthTotal.toFixed(2)}</div>
              </div>
              {currentMonthTotal > 0 && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="default">
                      <FileText className="mr-2 h-4 w-4" />
                      Mark as Paid
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Archive Current Month?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will mark all entries for {format(new Date(), 'MMMM yyyy')} as paid and 
                        archive them. The total will be stored in payment history and a new month will start.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleArchiveMonth}>
                        Confirm Payment
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Payment History */}
        <section>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Archived Payments
          </h2>
          {archivedMonthlyTotals.length === 0 ? (
            <Card className="border-2 border-dashed">
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground py-8">
                  <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="font-medium">No payment history yet</p>
                  <p className="text-sm mt-2">Completed monthly payments will appear here</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {archivedMonthlyTotals.map(({ month, total }) => (
                <Card key={month} className="border-2 border-success/20 bg-gradient-to-br from-success/5 to-background hover:shadow-lg transition-shadow">
                  <CardContent className="py-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl bg-success/10 border-2 border-success/30">
                          <FileText className="h-6 w-6 text-success" />
                        </div>
                        <div>
                          <div className="text-lg font-bold text-foreground">
                            {format(new Date(month + '-01'), 'MMMM yyyy')}
                          </div>
                          <Badge variant="outline" className="mt-1.5 border-success/50 text-success">
                            ✓ Payment Completed
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground mb-1">Amount Paid</div>
                        <div className="text-3xl font-bold text-success">
                          ₹{total.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default HostelHistory;
