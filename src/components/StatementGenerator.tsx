import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format, parseISO, isWithinInterval } from "date-fns";
import { CalendarIcon, FileText, Download, Receipt } from "lucide-react";
import { Entry, VenkataripuramEntry } from "@/types";
import { cn } from "@/lib/utils";
import { COMPANY_INFO } from "@/lib/hostels";
import { toast } from "sonner";

interface StatementGeneratorProps {
  entries: Entry[];
  hostelName: string;
}

export const StatementGenerator = ({ entries, hostelName }: StatementGeneratorProps) => {
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [showStatement, setShowStatement] = useState(false);

  const filteredEntries = startDate && endDate 
    ? entries.filter(e => {
        if (e.archived) return false;
        const entryDate = parseISO(e.date);
        return isWithinInterval(entryDate, { start: startDate, end: endDate });
      })
    : [];

  const calculateTotals = () => {
    let totalWithoutLess = 0;
    let totalLessAmount = 0;
    let totalWithLess = 0;

    filteredEntries.forEach(entry => {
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

    return { totalWithoutLess, totalLessAmount, totalWithLess };
  };

  const handleGenerateStatement = () => {
    if (startDate && endDate) {
      setShowStatement(true);
    }
  };

  const handleDownload = () => {
    const { totalWithoutLess, totalLessAmount, totalWithLess } = calculateTotals();
    
    let text = `${COMPANY_INFO.brandHeading}\n`;
    text += `${COMPANY_INFO.contact}\n`;
    text += `${COMPANY_INFO.address}\n\n`;
    text += `STATEMENT\n`;
    text += `${'='.repeat(50)}\n\n`;
    text += `Hostel: ${hostelName}\n`;
    text += `Period: ${format(startDate!, 'dd MMM yyyy')} to ${format(endDate!, 'dd MMM yyyy')}\n\n`;
    text += `${'='.repeat(50)}\n\n`;
    
    filteredEntries.forEach((entry, index) => {
      text += `${index + 1}. Date: ${format(parseISO(entry.date), 'dd MMM yyyy')}\n`;
      if (entry.type === 'VENKATADRIPURAM') {
        const vEntry = entry as VenkataripuramEntry;
        text += `   Amount: ₹${vEntry.totalAmount.toFixed(2)}\n`;
        text += `   Less: ₹${vEntry.lessAmount.toFixed(2)}\n`;
        text += `   Final: ₹${vEntry.finalAmount.toFixed(2)}\n`;
      } else {
        text += `   Amount: ₹${entry.totalAmount.toFixed(2)}\n`;
      }
      text += `\n`;
    });
    
    text += `${'='.repeat(50)}\n\n`;
    text += `SUMMARY\n`;
    text += `Total (without less): ₹${totalWithoutLess.toFixed(2)}\n`;
    text += `Total less amount: ₹${totalLessAmount.toFixed(2)}\n`;
    text += `Final Total: ₹${totalWithLess.toFixed(2)}\n`;
    
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `statement-${hostelName}-${format(startDate!, 'yyyy-MM-dd')}-to-${format(endDate!, 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Statement downloaded successfully!');
  };

  const handleViewReceipts = () => {
    if (filteredEntries.length === 0) {
      toast.error('No entries found for selected date range');
      return;
    }

    const hostelId = filteredEntries[0].hostelId;
    const start = format(startDate!, 'yyyy-MM-dd');
    const end = format(endDate!, 'yyyy-MM-dd');
    navigate(`/receipts?hostelId=${hostelId}&startDate=${start}&endDate=${end}`);
  };

  const handleViewStatementReceipt = () => {
    const hostelId = entries.length > 0 ? entries[0].hostelId : '';
    const start = format(startDate!, 'yyyy-MM-dd');
    const end = format(endDate!, 'yyyy-MM-dd');
    navigate(`/statement-receipt?hostelId=${hostelId}&startDate=${start}&endDate=${end}`);
  };

  const { totalWithoutLess, totalLessAmount, totalWithLess } = calculateTotals();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Generate Statement
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">From Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !startDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, "PPP") : "Pick start date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={setStartDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">To Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !endDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(endDate, "PPP") : "Pick end date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={setEndDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <Button 
            onClick={handleGenerateStatement}
            disabled={!startDate || !endDate}
            className="w-full"
          >
            Generate Statement
          </Button>

          {showStatement && startDate && endDate && (
            <>
              <div className="space-y-3 mt-6 p-4 border rounded-lg bg-muted/50">
                <h3 className="font-semibold text-lg mb-4">Statement Summary</h3>
                
                <div className="grid grid-cols-2 gap-3 p-3 bg-background rounded-lg">
                  <div className="text-sm text-muted-foreground">Entries:</div>
                  <div className="text-sm font-semibold text-right">{filteredEntries.length}</div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3 bg-background rounded-lg">
                  <div className="text-sm text-muted-foreground">Total (without less):</div>
                  <div className="text-sm font-semibold text-right">₹{totalWithoutLess.toFixed(2)}</div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3 bg-destructive/10 rounded-lg">
                  <div className="text-sm text-destructive">Less Amount:</div>
                  <div className="text-sm font-semibold text-right text-destructive">- ₹{totalLessAmount.toFixed(2)}</div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3 bg-primary/10 rounded-lg border-2 border-primary">
                  <div className="text-base font-bold text-primary">Final Total:</div>
                  <div className="text-base font-bold text-right text-primary">₹{totalWithLess.toFixed(2)}</div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button 
                  onClick={handleViewStatementReceipt}
                  variant="default"
                  className="w-full"
                >
                  <Receipt className="mr-2 h-4 w-4" />
                  View Statement Receipt
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    onClick={handleDownload}
                    variant="outline"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                  <Button 
                    onClick={handleViewReceipts}
                    variant="outline"
                  >
                    <Receipt className="mr-2 h-4 w-4" />
                    All Receipts
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
