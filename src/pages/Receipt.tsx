import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { storage } from "@/lib/storage";
import { COMPANY_INFO, PRELOADED_HOSTELS } from "@/lib/hostels";
import { Entry, VenkataripuramEntry, StarHotelEntry } from "@/types";
import { format } from "date-fns";
import { ArrowLeft, Download, Share2, Trash2, Edit2, Save, X } from "lucide-react";
import { toast } from "sonner";

const Receipt = () => {
  const { entryId } = useParams<{ entryId: string }>();
  const navigate = useNavigate();
  const [entry, setEntry] = useState<Entry | null>(null);
  const [hostelName, setHostelName] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editedEntry, setEditedEntry] = useState<Entry | null>(null);

  useEffect(() => {
    if (!entryId) {
      navigate('/');
      return;
    }
    
    const allEntries = storage.getEntries();
    const foundEntry = allEntries.find(e => e.id === entryId);
    
    if (!foundEntry) {
      toast.error('Entry not found');
      navigate('/');
      return;
    }
    
    setEntry(foundEntry);
    setEditedEntry(foundEntry);
    
    const hostel = PRELOADED_HOSTELS.find(h => h.id === foundEntry.hostelId);
    setHostelName(hostel?.name || 'Unknown Hostel');
  }, [entryId, navigate]);

  if (!entry) return null;

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this entry?')) {
      storage.deleteEntry(entry.id);
      toast.success('Entry deleted successfully');
      navigate(`/hostel/${entry.hostelId}/calendar`);
    }
  };

  const handleSave = () => {
    if (!editedEntry) return;
    
    if (editedEntry.type === 'VENKATADRIPURAM') {
      const vEntry = editedEntry as VenkataripuramEntry;
      vEntry.lessAmount = vEntry.lessKgs * 3;
      vEntry.finalAmount = vEntry.totalAmount - vEntry.lessAmount;
    }
    
    storage.saveEntry(editedEntry);
    setEntry(editedEntry);
    setIsEditing(false);
    toast.success('Receipt updated successfully');
  };

  const handleCancel = () => {
    setEditedEntry(entry);
    setIsEditing(false);
  };

  const updateField = (field: string, value: any) => {
    if (!editedEntry) return;
    setEditedEntry({
      ...editedEntry,
      [field]: value
    });
  };

  const handleShare = () => {
    const text = generateReceiptText();
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
  };

  const generateReceiptText = () => {
    let text = `*${COMPANY_INFO.brandHeading}*\n`;
    text += `📞 ${COMPANY_INFO.contact}\n`;
    text += `📍 ${COMPANY_INFO.address}\n`;
    text += `\n${'='.repeat(30)}\n\n`;
    text += `*Hostel:* ${hostelName}\n`;
    text += `*Date:* ${format(new Date(entry.date), 'dd MMM yyyy')}\n`;
    text += `*Time:* ${entry.time}\n`;
    text += `\n${'='.repeat(30)}\n\n`;
    
    if (entry.type === 'VENKATADRIPURAM') {
      const vEntry = entry as VenkataripuramEntry;
      text += `Total Amount (Without Less): ₹${vEntry.totalAmount.toFixed(2)}\n`;
      text += `Less Quantity: ${vEntry.lessKgs} kg\n`;
      text += `Less Amount (@₹3/kg): -₹${vEntry.lessAmount.toFixed(2)}\n`;
      text += `${'─'.repeat(30)}\n`;
      text += `Total (With Less): ₹${vEntry.finalAmount.toFixed(2)}\n`;
      text += `\n*Final Payable Amount: ₹${vEntry.finalAmount.toFixed(2)}*\n`;
    } else if (entry.type === 'STAR_HOTEL') {
      const sEntry = entry as StarHotelEntry;
      text += `Today's Amount: ₹${sEntry.totalAmount.toFixed(2)}\n`;
      if (sEntry.previousDue > 0) {
        text += `Previous Due: ₹${sEntry.previousDue.toFixed(2)}\n`;
      }
      text += `Status: ${sEntry.status}\n`;
      text += `\n*Final Balance: ₹${sEntry.finalBalance.toFixed(2)}*\n`;
    } else {
      text += `*Total Amount: ₹${entry.totalAmount.toFixed(2)}*\n`;
    }
    
    text += `\n${'='.repeat(30)}\n`;
    text += `\nThank you for your business!`;
    
    return text;
  };

  const renderReceiptDetails = () => {
    const displayEntry = isEditing ? editedEntry : entry;
    if (!displayEntry) return null;

    if (displayEntry.type === 'VENKATADRIPURAM') {
      const vEntry = displayEntry as VenkataripuramEntry;
      return (
        <>
          <div className="flex justify-between py-3 border-b items-center">
            <span className="text-muted-foreground">Total Amount (Before Reduction)</span>
            {isEditing ? (
              <Input
                type="number"
                value={vEntry.totalAmount}
                onChange={(e) => updateField('totalAmount', parseFloat(e.target.value))}
                className="w-32 text-right"
              />
            ) : (
              <span className="font-semibold text-lg">₹{vEntry.totalAmount.toFixed(2)}</span>
            )}
          </div>
          <div className="flex justify-between py-3 border-b items-center">
            <span className="text-muted-foreground">Less Quantity</span>
            {isEditing ? (
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={vEntry.lessKgs}
                  onChange={(e) => updateField('lessKgs', parseFloat(e.target.value))}
                  className="w-24 text-right"
                />
                <span className="text-sm text-muted-foreground">kg</span>
              </div>
            ) : (
              <span className="font-semibold text-destructive text-lg">{vEntry.lessKgs} kg</span>
            )}
          </div>
          <div className="flex justify-between py-3 border-b">
            <span className="text-muted-foreground">Less Amount (@₹3/kg)</span>
            <span className="font-semibold text-destructive text-lg">- ₹{vEntry.lessAmount.toFixed(2)}</span>
          </div>
          <div className="h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent my-4"></div>
          <div className="flex justify-between py-3 bg-primary/5 rounded-lg px-4">
            <span className="text-muted-foreground">Total (After Reduction)</span>
            <span className="font-semibold text-lg">₹{vEntry.finalAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-4 border-t-2 border-primary/20 mt-4">
            <span className="text-xl font-bold">Final Payable Amount</span>
            <span className="text-2xl font-bold text-primary">₹{vEntry.finalAmount.toFixed(2)}</span>
          </div>
        </>
      );
    } else if (displayEntry.type === 'STAR_HOTEL') {
      const sEntry = displayEntry as StarHotelEntry;
      return (
        <>
          <div className="flex justify-between py-3 border-b items-center">
            <span className="text-muted-foreground">Today's Amount</span>
            {isEditing ? (
              <Input
                type="number"
                value={sEntry.totalAmount}
                onChange={(e) => updateField('totalAmount', parseFloat(e.target.value))}
                className="w-32 text-right"
              />
            ) : (
              <span className="font-semibold text-lg">₹{sEntry.totalAmount.toFixed(2)}</span>
            )}
          </div>
          {sEntry.previousDue > 0 && (
            <div className="flex justify-between py-3 border-b items-center">
              <span className="text-muted-foreground">Previous Due</span>
              {isEditing ? (
                <Input
                  type="number"
                  value={sEntry.previousDue}
                  onChange={(e) => updateField('previousDue', parseFloat(e.target.value))}
                  className="w-32 text-right"
                />
              ) : (
                <span className="font-semibold text-warning text-lg">₹{sEntry.previousDue.toFixed(2)}</span>
              )}
            </div>
          )}
          <div className="flex justify-between py-3 border-b">
            <span className="text-muted-foreground">Status</span>
            <span className={`font-semibold text-lg ${sEntry.status === 'PAID' ? 'text-success' : 'text-warning'}`}>
              {sEntry.status}
            </span>
          </div>
          <div className="flex justify-between py-4 border-t-2 border-primary/20 mt-3">
            <span className="text-xl font-bold">Final Balance</span>
            <span className="text-2xl font-bold text-primary">₹{sEntry.finalBalance.toFixed(2)}</span>
          </div>
        </>
      );
    } else {
      return (
        <div className="flex justify-between py-4 border-t-2 border-primary/20 items-center">
          <span className="text-xl font-bold">Total Amount</span>
          {isEditing ? (
            <Input
              type="number"
              value={displayEntry.totalAmount}
              onChange={(e) => updateField('totalAmount', parseFloat(e.target.value))}
              className="w-32 text-right"
            />
          ) : (
            <span className="text-2xl font-bold text-primary">₹{displayEntry.totalAmount.toFixed(2)}</span>
          )}
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <header className="bg-card/95 backdrop-blur-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => navigate(`/hostel/${entry.hostelId}/calendar`)}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Calendar
            </Button>
            {!isEditing && (
              <Button variant="outline" onClick={() => setIsEditing(true)}>
                <Edit2 className="mr-2 h-4 w-4" />
                Edit
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <Card className="overflow-hidden shadow-xl border-2 border-primary/10">
          <CardContent className="p-8">
            {/* Header */}
            <div className="text-center mb-8 pb-6 border-b-2 border-primary/10">
              <div className="bg-primary/5 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <span className="text-3xl">🧾</span>
              </div>
              <h1 className="text-3xl font-bold text-primary mb-3">{COMPANY_INFO.brandHeading}</h1>
              <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                📞 {COMPANY_INFO.contact}
              </p>
              <p className="text-sm text-muted-foreground flex items-center justify-center gap-2 mt-1">
                📍 {COMPANY_INFO.address}
              </p>
            </div>

            {/* Receipt Info */}
            <div className="mb-8 space-y-3 bg-muted/30 rounded-lg p-5">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-medium">Receipt Holder</span>
                <span className="font-semibold text-lg">{hostelName}</span>
              </div>
              <div className="h-px bg-border"></div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-medium">Date</span>
                <span className="font-semibold">{format(new Date(entry.date), 'dd MMM yyyy')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-medium">Time</span>
                <span className="font-semibold">{entry.time}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-medium">Receipt ID</span>
                <span className="font-mono text-sm">{entry.id.slice(0, 8).toUpperCase()}</span>
              </div>
            </div>

            {/* Details */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold mb-4 text-primary">Amount Details</h2>
              {renderReceiptDetails()}
            </div>

            {/* Footer */}
            <div className="text-center pt-6 border-t-2 border-primary/10">
              <p className="text-sm text-muted-foreground mb-2">Thank you for your business!</p>
              <p className="text-xs text-muted-foreground">This is a computer-generated receipt</p>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6">
          {isEditing ? (
            <>
              <Button className="flex-1" onClick={handleSave}>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </Button>
              <Button variant="outline" className="flex-1" onClick={handleCancel}>
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" className="flex-1" onClick={handleShare}>
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
              <Button variant="outline" className="flex-1">
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Receipt;
