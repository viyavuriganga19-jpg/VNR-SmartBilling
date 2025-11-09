import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format, parseISO, isWithinInterval } from "date-fns";
import { CalendarIcon, TrendingUp } from "lucide-react";
import { calculateCustomRangeTotals } from "@/lib/calculations";
import { Entry } from "@/types";
import { cn } from "@/lib/utils";
import { PRELOADED_HOSTELS } from "@/lib/hostels";

interface DateRangeTotalsProps {
  entries: Entry[];
}

export const DateRangeTotals = ({ entries }: DateRangeTotalsProps) => {
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [showTotal, setShowTotal] = useState(false);

  const handleCalculate = () => {
    if (startDate && endDate) {
      setShowTotal(true);
    }
  };

  const total = startDate && endDate 
    ? calculateCustomRangeTotals(entries, startDate, endDate)
    : 0;

  const hostelTotals = startDate && endDate 
    ? PRELOADED_HOSTELS.map(hostel => {
        const hostelEntries = entries.filter(e => {
          if (e.hostelId !== hostel.id || e.archived) return false;
          const entryDate = parseISO(e.date);
          return isWithinInterval(entryDate, { start: startDate, end: endDate });
        });
        const hostelTotal = hostelEntries.reduce((sum, e) => {
          if (e.type === 'VENKATADRIPURAM') {
            return sum + (e as any).finalAmount;
          }
          return sum + e.totalAmount;
        }, 0);
        return {
          hostel,
          total: hostelTotal,
          count: hostelEntries.length
        };
      })
    : [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Custom Date Range Total
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Start Date</label>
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
              <label className="text-sm font-medium mb-2 block">End Date</label>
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
            onClick={handleCalculate}
            disabled={!startDate || !endDate}
            className="w-full"
          >
            Calculate Total
          </Button>

          {showTotal && startDate && endDate && (
            <>
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
                <div className="text-sm text-muted-foreground mb-1">
                  Overall Total from {format(startDate, "PP")} to {format(endDate, "PP")}
                </div>
                <div className="text-3xl font-bold text-primary">
                  ₹{total.toFixed(2)}
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-sm font-semibold text-muted-foreground">Hostel-wise Breakdown</div>
                {hostelTotals.map(({ hostel, total, count }) => (
                  <div 
                    key={hostel.id}
                    className="p-3 rounded-lg bg-card border flex items-center justify-between"
                  >
                    <div>
                      <div className="font-medium">{hostel.name}</div>
                      <div className="text-xs text-muted-foreground">{count} entries</div>
                    </div>
                    <div className="text-lg font-bold text-primary">
                      ₹{total.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
