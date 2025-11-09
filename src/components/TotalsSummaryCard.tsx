import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TotalsSummary } from "@/types";
import { TrendingUp, Calendar, DollarSign } from "lucide-react";

interface TotalsSummaryCardProps {
  totals: TotalsSummary;
}

export const TotalsSummaryCard = ({ totals }: TotalsSummaryCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Totals Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Daily Total</span>
            </div>
            <div className="text-2xl font-bold text-primary">
              ₹{totals.daily.toFixed(2)}
            </div>
          </div>
          
          <div className="p-4 rounded-lg bg-success/5 border border-success/10">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-success" />
              <span className="text-sm font-medium">Weekly Total</span>
            </div>
            <div className="text-2xl font-bold text-success">
              ₹{totals.weekly.toFixed(2)}
            </div>
          </div>
          
          <div className="p-4 rounded-lg bg-warning/5 border border-warning/10">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-4 w-4 text-warning" />
              <span className="text-sm font-medium">Monthly Total</span>
            </div>
            <div className="text-2xl font-bold text-warning">
              ₹{totals.monthly.toFixed(2)}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
