import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { storage } from "@/lib/storage";
import { PRELOADED_HOSTELS } from "@/lib/hostels";
import { calculateLessAmount, calculateFinalAmount, getPreviousUnpaidBalance } from "@/lib/calculations";
import { format } from "date-fns";
import { ArrowLeft, Save, CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import { Entry, AjarayyaPetaEntry, VenkataripuramEntry, StarHotelEntry } from "@/types";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { ImageUploadAnalysis } from "@/components/ImageUploadAnalysis";
import { Separator } from "@/components/ui/separator";

const HostelDetailsNew = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [hostel, setHostel] = useState(PRELOADED_HOSTELS.find(h => h.id === id));
  
  // Form states
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [totalAmount, setTotalAmount] = useState("");
  const [totalKgs, setTotalKgs] = useState("");
  const [lessKgs, setLessKgs] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<"PAID" | "UNPAID">("PAID");

  useEffect(() => {
    if (!id) {
      navigate('/');
      return;
    }
    const foundHostel = PRELOADED_HOSTELS.find(h => h.id === id);
    if (!foundHostel) {
      navigate('/');
      return;
    }
    setHostel(foundHostel);
  }, [id, navigate]);

  if (!hostel) return null;

  const handleAnalysisComplete = (data: any) => {
    console.log('Analysis data received:', data);
    
    if (data.totalAmount) {
      setTotalAmount(data.totalAmount.toString());
    }
    
    // Auto-set the date if extracted from bill
    if (data.billDate) {
      try {
        const extractedDate = new Date(data.billDate);
        if (!isNaN(extractedDate.getTime())) {
          setSelectedDate(extractedDate);
        }
      } catch (e) {
        console.error('Error parsing bill date:', e);
      }
    }
    
    // For VENKATADRIPURAM, show total quantity info but don't auto-fill lessKgs
    if (hostel.type === 'VENKATADRIPURAM' && data.totalQuantity !== undefined) {
      toast.success(`Bill analyzed! Total Amount: ₹${data.totalAmount}. Total Quantity: ${data.totalQuantity} kgs. Please enter Less KGs manually.`);
    } else {
      toast.success('Bill analyzed! Amount filled automatically.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const now = new Date();
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const timeStr = format(now, 'HH:mm:ss');
    const entryId = `${hostel.id}-${Date.now()}`;

    let newEntry: Entry;

    if (hostel.type === 'AJARAYYA_PETA') {
      newEntry = {
        id: entryId,
        hostelId: hostel.id,
        date: dateStr,
        time: timeStr,
        totalAmount: parseFloat(totalAmount),
        type: 'AJARAYYA_PETA'
      } as AjarayyaPetaEntry;
    } else if (hostel.type === 'VENKATADRIPURAM') {
      const lessAmount = calculateLessAmount(parseFloat(lessKgs));
      const finalAmount = calculateFinalAmount(parseFloat(totalAmount), lessAmount);
      
      newEntry = {
        id: entryId,
        hostelId: hostel.id,
        date: dateStr,
        time: timeStr,
        totalAmount: parseFloat(totalAmount),
        totalKgs: 0, // Not used anymore
        lessKgs: parseFloat(lessKgs),
        lessAmount: lessAmount,
        finalAmount: finalAmount,
        type: 'VENKATADRIPURAM'
      } as VenkataripuramEntry;
    } else {
      // STAR_HOTEL
      const allEntries = storage.getEntries();
      const previousDue = paymentStatus === 'UNPAID' 
        ? getPreviousUnpaidBalance(hostel.id, dateStr, allEntries)
        : 0;
      const finalBalance = parseFloat(totalAmount) + previousDue;
      
      newEntry = {
        id: entryId,
        hostelId: hostel.id,
        date: dateStr,
        time: timeStr,
        totalAmount: parseFloat(totalAmount),
        status: paymentStatus,
        previousDue: previousDue,
        finalBalance: finalBalance,
        type: 'STAR_HOTEL'
      } as StarHotelEntry;
    }

    storage.saveEntry(newEntry);
    toast.success('Entry saved successfully!');
    
    // Reset form
    setTotalAmount("");
    setTotalKgs("");
    setLessKgs("");
    setPaymentStatus("PAID");
    
    // Navigate to receipt
    navigate(`/receipt/${entryId}`);
  };

  const renderForm = () => {
    switch (hostel.type) {
      case 'AJARAYYA_PETA':
        return (
          <div className="space-y-4">
            <ImageUploadAnalysis 
              hostelType={hostel.type}
              onAnalysisComplete={handleAnalysisComplete}
            />
            
            <Separator className="my-6" />
            
            <div>
              <Label>Entry Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(selectedDate, "PPP")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <Label htmlFor="totalAmount">Total Amount (₹)</Label>
              <Input
                id="totalAmount"
                type="number"
                step="0.01"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                placeholder="Enter total amount"
                required
                className="text-xl font-semibold"
              />
            </div>
          </div>
        );
      
      case 'VENKATADRIPURAM':
        const lessAmount = lessKgs ? calculateLessAmount(parseFloat(lessKgs)) : 0;
        const finalAmount = totalAmount && lessKgs 
          ? calculateFinalAmount(parseFloat(totalAmount), lessAmount)
          : 0;
        
        return (
          <div className="space-y-4">
            <ImageUploadAnalysis 
              hostelType={hostel.type}
              onAnalysisComplete={handleAnalysisComplete}
            />
            
            <Separator className="my-6" />
            
            <div>
              <Label>Entry Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(selectedDate, "PPP")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="totalAmount">Total Amount (₹)</Label>
                <Input
                  id="totalAmount"
                  type="number"
                  step="0.01"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  placeholder="Amount"
                  required
                  className="text-xl font-semibold"
                />
              </div>
              <div>
                <Label htmlFor="lessKgs">Less KGs</Label>
                <Input
                  id="lessKgs"
                  type="number"
                  step="0.01"
                  value={lessKgs}
                  onChange={(e) => setLessKgs(e.target.value)}
                  placeholder="Reduction"
                  required
                  className="text-xl font-semibold"
                />
              </div>
            </div>
            {totalAmount && lessKgs && (
              <div className="p-5 rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border-2 border-primary/30 shadow-lg space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-muted-foreground">Total Amount:</span>
                  <span className="text-lg font-bold">₹{parseFloat(totalAmount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-destructive">Less Amount (@₹3/kg):</span>
                  <span className="text-lg font-bold text-destructive">- ₹{lessAmount.toFixed(2)}</span>
                </div>
                <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent my-2"></div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-lg font-bold text-primary">Final Payable:</span>
                  <span className="text-2xl font-bold text-primary">₹{finalAmount.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
        );
      
      case 'STAR_HOTEL':
        const allEntries = storage.getEntries();
        const previousDue = paymentStatus === 'UNPAID' && totalAmount
          ? getPreviousUnpaidBalance(hostel.id, format(selectedDate, 'yyyy-MM-dd'), allEntries)
          : 0;
        const starFinalBalance = totalAmount ? parseFloat(totalAmount) + previousDue : 0;
        
        return (
          <div className="space-y-4">
            <ImageUploadAnalysis 
              hostelType={hostel.type}
              onAnalysisComplete={handleAnalysisComplete}
            />
            
            <Separator className="my-6" />
            
            <div>
              <Label>Entry Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(selectedDate, "PPP")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <Label htmlFor="totalAmount">Total Amount (₹)</Label>
              <Input
                id="totalAmount"
                type="number"
                step="0.01"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                placeholder="Enter total amount"
                required
                className="text-xl font-semibold"
              />
            </div>
            <div>
              <Label>Payment Status</Label>
              <RadioGroup
                value={paymentStatus}
                onValueChange={(value) => setPaymentStatus(value as "PAID" | "UNPAID")}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="PAID" id="paid" />
                  <Label htmlFor="paid" className="font-normal cursor-pointer">Paid</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="UNPAID" id="unpaid" />
                  <Label htmlFor="unpaid" className="font-normal cursor-pointer">Unpaid</Label>
                </div>
              </RadioGroup>
            </div>
            {paymentStatus === 'UNPAID' && previousDue > 0 && (
              <div className="p-4 rounded-lg bg-warning/10 border border-warning/20">
                <div className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span>Today's Amount:</span>
                    <span className="font-semibold">₹{parseFloat(totalAmount || "0").toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-warning">
                    <span>Previous Due:</span>
                    <span className="font-semibold">₹{previousDue.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-primary font-bold pt-2 border-t">
                    <span>Final Balance:</span>
                    <span>₹{starFinalBalance.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="mb-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="mb-2"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
          <h1 className="text-2xl font-bold text-primary">{hostel.name}</h1>
          <p className="text-sm text-muted-foreground">{hostel.address}</p>
        </div>

        <Card className="shadow-2xl border-2 border-primary/10">
          <CardHeader className="bg-primary/5">
            <CardTitle className="flex items-center gap-2">
              <Save className="h-5 w-5" />
              New Entry
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {renderForm()}
              <Button type="submit" className="w-full text-lg h-12 shadow-lg hover:shadow-xl transition-shadow">
                <Save className="mr-2 h-5 w-5" />
                Save Entry & Generate Receipt
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default HostelDetailsNew;
