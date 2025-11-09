import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { storage } from "@/lib/storage";
import { PRELOADED_HOSTELS } from "@/lib/hostels";
import { Entry, VenkataripuramEntry, StarHotelEntry } from "@/types";
import { format, parseISO } from "date-fns";
import { ArrowLeft, FileText, Trash2, Archive } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const AllReceipts = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const hostelId = searchParams.get('hostelId');
  const startDate = searchParams.get('startDate');
  const endDate = searchParams.get('endDate');
  
  const [entries, setEntries] = useState<Entry[]>([]);
  const [hostelName, setHostelName] = useState("");
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);

  useEffect(() => {
    if (!hostelId || !startDate || !endDate) {
      navigate('/');
      return;
    }

    const allEntries = storage.getEntries();
    const filtered = allEntries.filter(e => 
      e.hostelId === hostelId && 
      !e.archived &&
      e.date >= startDate && 
      e.date <= endDate
    ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    setEntries(filtered);

    const hostel = PRELOADED_HOSTELS.find(h => h.id === hostelId);
    setHostelName(hostel?.name || 'Unknown Hostel');
  }, [hostelId, startDate, endDate, navigate]);

  const calculateTotals = () => {
    let totalWithoutLess = 0;
    let totalLessAmount = 0;
    let finalTotal = 0;

    entries.forEach(entry => {
      if (entry.type === 'VENKATADRIPURAM') {
        const vEntry = entry as VenkataripuramEntry;
        totalWithoutLess += vEntry.totalAmount;
        totalLessAmount += vEntry.lessAmount;
        finalTotal += vEntry.finalAmount;
      } else {
        totalWithoutLess += entry.totalAmount;
        finalTotal += entry.totalAmount;
      }
    });

    return { totalWithoutLess, totalLessAmount, finalTotal };
  };

  const handleDelete = (entryId: string) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      storage.deleteEntry(entryId);
      setEntries(entries.filter(e => e.id !== entryId));
      toast.success('Entry deleted successfully');
    }
  };

  const handleArchive = () => {
    const monthKey = format(parseISO(startDate!), 'yyyy-MM');
    entries.forEach(entry => {
      const updatedEntry = {
        ...entry,
        archived: true,
        archivedMonth: monthKey
      };
      storage.saveEntry(updatedEntry);
    });
    toast.success(`${entries.length} entries archived for ${format(parseISO(startDate!), 'MMMM yyyy')}`);
    setShowArchiveDialog(false);
    navigate(`/hostel/${hostelId}/history`);
  };

  const getAmountDisplay = (entry: Entry) => {
    if (entry.type === 'VENKATADRIPURAM') {
      const vEntry = entry as VenkataripuramEntry;
      return {
        before: vEntry.totalAmount,
        after: vEntry.finalAmount,
        less: vEntry.lessAmount
      };
    }
    return {
      before: entry.totalAmount,
      after: entry.totalAmount,
      less: 0
    };
  };

  const totals = calculateTotals();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <header className="bg-card border-b sticky top-0 z-10 backdrop-blur-sm bg-card/95">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => navigate(`/hostel/${hostelId}/calendar`)}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Calendar
            </Button>
            <Button
              variant="destructive"
              onClick={() => setShowArchiveDialog(true)}
              disabled={entries.length === 0}
            >
              <Archive className="mr-2 h-4 w-4" />
              Archive All
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-4xl space-y-6">
        {/* Summary Card */}
        <Card className="shadow-xl border-2 border-primary/10 bg-gradient-to-br from-card to-primary/5">
          <CardHeader>
            <CardTitle className="text-2xl">{hostelName}</CardTitle>
            <p className="text-sm text-muted-foreground">
              {format(parseISO(startDate!), 'dd MMM yyyy')} - {format(parseISO(endDate!), 'dd MMM yyyy')}
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-background/50 backdrop-blur-sm rounded-lg p-4 border">
                <p className="text-sm text-muted-foreground mb-1">Total Entries</p>
                <p className="text-2xl font-bold text-primary">{entries.length}</p>
              </div>
              <div className="bg-background/50 backdrop-blur-sm rounded-lg p-4 border">
                <p className="text-sm text-muted-foreground mb-1">Before Reduction</p>
                <p className="text-2xl font-bold">₹{totals.totalWithoutLess.toFixed(2)}</p>
              </div>
              <div className="bg-background/50 backdrop-blur-sm rounded-lg p-4 border">
                <p className="text-sm text-muted-foreground mb-1">Final Amount</p>
                <p className="text-2xl font-bold text-primary">₹{totals.finalTotal.toFixed(2)}</p>
              </div>
            </div>
            {totals.totalLessAmount > 0 && (
              <div className="bg-destructive/10 backdrop-blur-sm rounded-lg p-4 border border-destructive/20">
                <p className="text-sm text-muted-foreground mb-1">Total Reduction</p>
                <p className="text-xl font-bold text-destructive">- ₹{totals.totalLessAmount.toFixed(2)}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Receipts List */}
        <div className="space-y-4">
          {entries.length === 0 ? (
            <Card className="shadow-lg">
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No entries found for this date range</p>
              </CardContent>
            </Card>
          ) : (
            entries.map((entry) => {
              const amounts = getAmountDisplay(entry);
              return (
                <Card 
                  key={entry.id} 
                  className="shadow-lg hover:shadow-xl transition-all border-l-4 border-l-primary cursor-pointer group"
                  onClick={() => navigate(`/receipt/${entry.id}`)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="bg-primary/10 p-2 rounded-lg">
                            <FileText className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">{format(parseISO(entry.date), 'dd MMM yyyy')}</h3>
                            <p className="text-sm text-muted-foreground">{entry.time}</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Before Reduction</p>
                            <p className="font-semibold">₹{amounts.before.toFixed(2)}</p>
                          </div>
                          {amounts.less > 0 && (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Reduction</p>
                              <p className="font-semibold text-destructive">- ₹{amounts.less.toFixed(2)}</p>
                            </div>
                          )}
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Final Amount</p>
                            <p className="font-bold text-primary text-lg">₹{amounts.after.toFixed(2)}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/receipt/${entry.id}`);
                          }}
                        >
                          <FileText className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(entry.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </main>

      <AlertDialog open={showArchiveDialog} onOpenChange={setShowArchiveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive All Receipts?</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark all {entries.length} receipts as archived and move them to payment history. 
              This action indicates that payment has been completed for this period.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleArchive}>Archive</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AllReceipts;
