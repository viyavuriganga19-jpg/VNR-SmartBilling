import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Hostel } from "@/types";
import { Building2, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface HostelCardProps {
  hostel: Hostel;
  entryCount: number;
  totalAmount: number;
}

export const HostelCard = ({ hostel, entryCount, totalAmount }: HostelCardProps) => {
  const navigate = useNavigate();

  const getHostelTypeLabel = (type: string) => {
    switch (type) {
      case 'AJARAYYA_PETA':
        return 'Simple Billing';
      case 'VENKATADRIPURAM':
        return 'Advanced Billing';
      case 'STAR_HOTEL':
        return 'Credit Management';
      default:
        return type;
    }
  };

  return (
    <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer group">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{hostel.name}</CardTitle>
              <Badge variant="secondary" className="mt-1">
                {getHostelTypeLabel(hostel.type)}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Total Entries</span>
            <span className="font-semibold">{entryCount}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Monthly Total</span>
            <span className="font-bold text-primary">₹{totalAmount.toFixed(2)}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4">
          <Button
            className="group-hover:bg-primary group-hover:text-primary-foreground"
            variant="outline"
            onClick={() => navigate(`/hostel/${hostel.id}`)}
          >
            View Details
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate(`/hostel/${hostel.id}/history`)}
          >
            History
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
