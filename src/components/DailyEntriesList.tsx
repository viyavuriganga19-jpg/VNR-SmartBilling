import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Entry, StarHotelEntry, VenkataripuramEntry } from "@/types";
import { format } from "date-fns";
import { Trash2, FileText, Building2 } from "lucide-react";
import { storage } from "@/lib/storage";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface DailyEntriesListProps {
  entries: Entry[];
  selectedDate: Date;
  onUpdate: () => void;
}

export const DailyEntriesList = ({ entries, selectedDate, onUpdate }: DailyEntriesListProps) => {
  const navigate = useNavigate();
  const hostels = storage.getHostels();

  const handleDelete = (entryId: string) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      storage.deleteEntry(entryId);
      toast.success('Entry deleted successfully');
      onUpdate();
    }
  };

  const getHostelName = (hostelId: string) => {
    return hostels.find(h => h.id === hostelId)?.name || 'Unknown Hostel';
  };

  const getStatusBadge = (entry: Entry) => {
    if (entry.type === 'STAR_HOTEL') {
      const starEntry = entry as StarHotelEntry;
      return (
        <Badge variant={starEntry.status === 'PAID' ? 'default' : 'destructive'}>
          {starEntry.status}
        </Badge>
      );
    }
    return null;
  };

  const getAmountDisplay = (entry: Entry) => {
    if (entry.type === 'VENKATADRIPURAM') {
      const vEntry = entry as VenkataripuramEntry;
      return (
        <div className="text-right">
          <div className="font-bold text-primary">₹{vEntry.finalAmount.toFixed(2)}</div>
          <div className="text-xs text-muted-foreground">
            (₹{vEntry.totalAmount} - ₹{vEntry.lessAmount})
          </div>
        </div>
      );
    } else if (entry.type === 'STAR_HOTEL') {
      const sEntry = entry as StarHotelEntry;
      return (
        <div className="text-right">
          <div className="font-bold text-primary">₹{sEntry.finalBalance.toFixed(2)}</div>
          {sEntry.previousDue > 0 && (
            <div className="text-xs text-warning">
              (Incl. due: ₹{sEntry.previousDue})
            </div>
          )}
        </div>
      );
    }
    return <div className="font-bold text-primary">₹{entry.totalAmount.toFixed(2)}</div>;
  };

  if (entries.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-muted-foreground py-8">
            <FileText className="h-12 w-12 mx-auto mb-2 opacity-20" />
            <p>No entries for {format(selectedDate, 'MMMM dd, yyyy')}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Entries for {format(selectedDate, 'MMMM dd, yyyy')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {entries.map((entry) => (
          <Card key={entry.id} className="overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <Building2 className="h-5 w-5 text-primary" />
                  <div className="flex-1">
                    <div className="font-semibold">{getHostelName(entry.hostelId)}</div>
                    <div className="text-sm text-muted-foreground">{entry.time}</div>
                    {getStatusBadge(entry)}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {getAmountDisplay(entry)}
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/receipt/${entry.id}`)}
                    >
                      <FileText className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(entry.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
};
