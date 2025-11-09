import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface CalendarViewProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  entriesData: { [key: string]: number }; // date -> entry count
}

export const CalendarView = ({ selectedDate, onSelectDate, entriesData }: CalendarViewProps) => {
  return (
    <Card className="shadow-lg">
      <CardHeader className="bg-primary/5">
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-primary" />
          <span>Calendar View</span>
          <Badge variant="secondary" className="ml-auto">
            Click dates to view receipts
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex justify-center pt-6">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(date) => date && onSelectDate(date)}
          className="rounded-md border-2 border-primary/20 pointer-events-auto"
          modifiers={{
            hasEntries: (date) => {
              const dateStr = format(date, 'yyyy-MM-dd');
              return (entriesData[dateStr] || 0) > 0;
            }
          }}
          modifiersStyles={{
            hasEntries: {
              fontWeight: 'bold',
              background: 'hsl(var(--primary) / 0.1)',
              color: 'hsl(var(--primary))',
              borderRadius: '0.375rem'
            }
          }}
        />
      </CardContent>
    </Card>
  );
};
