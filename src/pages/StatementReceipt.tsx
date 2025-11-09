import { useSearchParams, useNavigate } from "react-router-dom";
import { parseISO, isWithinInterval, format, eachDayOfInterval } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { storage } from "@/lib/storage";
import { PRELOADED_HOSTELS, COMPANY_INFO } from "@/lib/hostels";
import { Entry, VenkataripuramEntry } from "@/types";
import { ArrowLeft, Receipt as ReceiptIcon, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

export default function StatementReceipt() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const hostelId = searchParams.get("hostelId") || "";
  const startDate = searchParams.get("startDate") || "";
  const endDate = searchParams.get("endDate") || "";

  const hostel = PRELOADED_HOSTELS.find(h => h.id === hostelId);
  const allEntries = storage.getEntries();

  if (!hostel || !startDate || !endDate) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Invalid statement parameters</p>
          <Button onClick={() => navigate('/')}>Go to Dashboard</Button>
        </div>
      </div>
    );
  }

  const start = parseISO(startDate);
  const end = parseISO(endDate);

  // Get all dates in range
  const allDates = eachDayOfInterval({ start, end });

  // Get entries within date range
  const filteredEntries = allEntries.filter(e => {
    if (e.hostelId !== hostelId || e.archived) return false;
    const entryDate = parseISO(e.date);
    return isWithinInterval(entryDate, { start, end });
  });

  // Create a map of dates with entries
  const entriesByDate = new Map<string, Entry>();
  filteredEntries.forEach(entry => {
    entriesByDate.set(entry.date, entry);
  });

  // Calculate totals
  let totalWithoutLess = 0;
  let totalLessAmount = 0;
  let totalWithLess = 0;
  let sentDays = 0;

  filteredEntries.forEach(entry => {
    sentDays++;
    if (entry.type === 'VENKATADRIPURAM') {
      const vEntry = entry as VenkataripuramEntry;
      totalWithoutLess += vEntry.totalAmount;
      totalLessAmount += vEntry.lessAmount;
      totalWithLess += vEntry.finalAmount;
    } else {
      totalWithoutLess += entry.totalAmount;
      totalWithLess += entry.totalAmount;
    }
  });

  const handleShare = () => {
    let text = `${COMPANY_INFO.brandHeading}\n`;
    text += `${COMPANY_INFO.contact}\n`;
    text += `${COMPANY_INFO.address}\n\n`;
    text += `STATEMENT RECEIPT\n`;
    text += `${'='.repeat(50)}\n\n`;
    text += `Hostel: ${hostel.name}\n`;
    text += `Period: ${format(start, 'dd MMM yyyy')} to ${format(end, 'dd MMM yyyy')}\n`;
    text += `Total Days: ${allDates.length} | Sent: ${sentDays} | Not Sent: ${allDates.length - sentDays}\n\n`;
    text += `${'='.repeat(50)}\n\n`;
    
    allDates.forEach((date) => {
      const dateStr = format(date, 'yyyy-MM-dd');
      const entry = entriesByDate.get(dateStr);
      
      if (entry) {
        text += `✓ ${format(date, 'dd MMM yyyy')} - `;
        if (entry.type === 'VENKATADRIPURAM') {
          const vEntry = entry as VenkataripuramEntry;
          text += `₹${vEntry.totalAmount.toFixed(2)} (Less: ₹${vEntry.lessAmount.toFixed(2)}) = ₹${vEntry.finalAmount.toFixed(2)}\n`;
        } else {
          text += `₹${entry.totalAmount.toFixed(2)}\n`;
        }
      } else {
        text += `✗ ${format(date, 'dd MMM yyyy')} - NOT SENT\n`;
      }
    });
    
    text += `\n${'='.repeat(50)}\n\n`;
    text += `SUMMARY\n`;
    text += `Total (without less): ₹${totalWithoutLess.toFixed(2)}\n`;
    text += `Total less amount: ₹${totalLessAmount.toFixed(2)}\n`;
    text += `Final Total: ₹${totalWithLess.toFixed(2)}\n\n`;
    text += `Days Sent: ${sentDays}/${allDates.length}\n`;

    if (navigator.share) {
      navigator.share({
        title: 'Statement Receipt',
        text: text,
      }).catch(() => {
        navigator.clipboard.writeText(text);
        toast.success('Statement copied to clipboard!');
      });
    } else {
      navigator.clipboard.writeText(text);
      toast.success('Statement copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <Card className="shadow-2xl border-2 border-primary/20">
          <CardHeader className="bg-primary/5 text-center">
            <div className="flex items-center justify-center mb-2">
              <ReceiptIcon className="h-8 w-8 text-primary mr-2" />
              <CardTitle className="text-2xl">Statement Receipt</CardTitle>
            </div>
            <div className="text-sm space-y-1">
              <p className="font-bold text-lg">{COMPANY_INFO.brandHeading}</p>
              <p className="text-muted-foreground">{COMPANY_INFO.contact}</p>
              <p className="text-muted-foreground">{COMPANY_INFO.address}</p>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-6">
              {/* Hostel & Period Info */}
              <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="font-semibold">Hostel:</span>
                  <span className="text-right">{hostel.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Period:</span>
                  <span className="text-right">{format(start, 'dd MMM yyyy')} to {format(end, 'dd MMM yyyy')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Total Days:</span>
                  <span className="text-right">{allDates.length} days</span>
                </div>
              </div>

              <Separator />

              {/* Daily Entries */}
              <div className="space-y-2">
                <h3 className="font-bold text-lg mb-3">Daily Details</h3>
                <div className="max-h-96 overflow-y-auto space-y-2 pr-2">
                  {allDates.map((date) => {
                    const dateStr = format(date, 'yyyy-MM-dd');
                    const entry = entriesByDate.get(dateStr);
                    
                    return (
                      <div
                        key={dateStr}
                        className={`p-3 rounded-lg border ${
                          entry 
                            ? 'bg-background border-primary/20' 
                            : 'bg-destructive/5 border-destructive/20'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex items-start gap-2">
                            <span className={`font-semibold ${entry ? 'text-primary' : 'text-destructive'}`}>
                              {entry ? '✓' : '✗'}
                            </span>
                            <div>
                              <p className="font-medium">{format(date, 'dd MMM yyyy (EEE)')}</p>
                              {entry && entry.type === 'VENKATADRIPURAM' && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  Less: ₹{(entry as VenkataripuramEntry).lessAmount.toFixed(2)}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            {entry ? (
                              <div>
                                <p className="font-bold">
                                  ₹{entry.type === 'VENKATADRIPURAM' 
                                    ? (entry as VenkataripuramEntry).finalAmount.toFixed(2)
                                    : entry.totalAmount.toFixed(2)
                                  }
                                </p>
                                {entry.type === 'VENKATADRIPURAM' && (
                                  <p className="text-xs text-muted-foreground line-through">
                                    ₹{entry.totalAmount.toFixed(2)}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p className="text-destructive font-semibold">NOT SENT</p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Separator />

              {/* Summary */}
              <div className="space-y-3">
                <h3 className="font-bold text-lg">Summary</h3>
                
                <div className="grid grid-cols-2 gap-3 p-3 bg-background rounded-lg border">
                  <div className="text-sm text-muted-foreground">Days in Period:</div>
                  <div className="text-sm font-semibold text-right">{allDates.length}</div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3 bg-primary/5 rounded-lg border border-primary/20">
                  <div className="text-sm text-muted-foreground">Days Sent:</div>
                  <div className="text-sm font-semibold text-right text-primary">{sentDays}</div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3 bg-destructive/5 rounded-lg border border-destructive/20">
                  <div className="text-sm text-muted-foreground">Days Not Sent:</div>
                  <div className="text-sm font-semibold text-right text-destructive">{allDates.length - sentDays}</div>
                </div>

                <Separator className="my-4" />

                <div className="grid grid-cols-2 gap-3 p-3 bg-background rounded-lg border">
                  <div className="text-sm text-muted-foreground">Total (without less):</div>
                  <div className="text-sm font-semibold text-right">₹{totalWithoutLess.toFixed(2)}</div>
                </div>

                {totalLessAmount > 0 && (
                  <div className="grid grid-cols-2 gap-3 p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                    <div className="text-sm text-destructive">Total Less Amount:</div>
                    <div className="text-sm font-semibold text-right text-destructive">- ₹{totalLessAmount.toFixed(2)}</div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 p-4 bg-primary/10 rounded-lg border-2 border-primary">
                  <div className="text-base font-bold text-primary">Final Total:</div>
                  <div className="text-base font-bold text-right text-primary">₹{totalWithLess.toFixed(2)}</div>
                </div>
              </div>

              {/* Actions */}
              <Button 
                onClick={handleShare}
                className="w-full"
                size="lg"
              >
                <Share2 className="mr-2 h-4 w-4" />
                Share Statement
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
