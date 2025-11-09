import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, Camera, Loader2, Clipboard } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface ImageUploadAnalysisProps {
  hostelType: string;
  onAnalysisComplete: (data: any) => void;
}

export const ImageUploadAnalysis = ({ hostelType, onAnalysisComplete }: ImageUploadAnalysisProps) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [canPaste, setCanPaste] = useState(false);

  useEffect(() => {
    // Check if clipboard API is available
    setCanPaste(!!navigator.clipboard && !!navigator.clipboard.read);
  }, []);

  const handleImageUpload = async (file: File) => {
    setIsAnalyzing(true);
    
    try {
      // Convert image to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Image = reader.result as string;
        setPreviewImage(base64Image);

        // Call the edge function to analyze the image
        const { data, error } = await supabase.functions.invoke('analyze-bill', {
          body: {
            imageBase64: base64Image,
            hostelType: hostelType
          }
        });

        if (error) {
          console.error('Analysis error:', error);
          toast.error('Failed to analyze image. Please try again.');
          return;
        }

        console.log('Analysis result:', data);
        toast.success('Bill analyzed successfully!');
        onAnalysisComplete(data);
      };
      
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to process image');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image size must be less than 10MB');
        return;
      }
      handleImageUpload(file);
    }
  };

  const handlePasteImage = async () => {
    try {
      const clipboardItems = await navigator.clipboard.read();
      
      for (const item of clipboardItems) {
        const imageType = item.types.find(type => type.startsWith('image/'));
        
        if (imageType) {
          const blob = await item.getType(imageType);
          
          if (blob.size > 10 * 1024 * 1024) {
            toast.error('Image size must be less than 10MB');
            return;
          }
          
          const file = new File([blob], 'pasted-image.png', { type: blob.type });
          handleImageUpload(file);
          return;
        }
      }
      
      toast.error('No image found in clipboard');
    } catch (error) {
      console.error('Error pasting image:', error);
      toast.error('Failed to paste image. Please try copying the image again.');
    }
  };

  return (
    <Card className="border-2 border-dashed border-primary/20 bg-primary/5">
      <CardContent className="pt-6">
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="flex flex-wrap gap-3 justify-center">
            <label htmlFor="file-upload">
              <Button
                type="button"
                variant="outline"
                className="cursor-pointer"
                disabled={isAnalyzing}
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                {isAnalyzing ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="mr-2 h-4 w-4" />
                )}
                Upload Bill
              </Button>
            </label>
            <input
              id="file-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileSelect}
              disabled={isAnalyzing}
            />
            
            <label htmlFor="camera-upload">
              <Button
                type="button"
                variant="outline"
                className="cursor-pointer"
                disabled={isAnalyzing}
                onClick={() => document.getElementById('camera-upload')?.click()}
              >
                <Camera className="mr-2 h-4 w-4" />
                Take Photo
              </Button>
            </label>
            <input
              id="camera-upload"
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileSelect}
              disabled={isAnalyzing}
            />

            {canPaste && (
              <Button
                type="button"
                variant="outline"
                disabled={isAnalyzing}
                onClick={handlePasteImage}
              >
                <Clipboard className="mr-2 h-4 w-4" />
                Paste Image
              </Button>
            )}
          </div>
          
          {previewImage && (
            <div className="w-full max-w-sm">
              <img 
                src={previewImage} 
                alt="Bill preview" 
                className="w-full h-auto rounded-lg border"
              />
            </div>
          )}
          
          <p className="text-xs text-muted-foreground text-center max-w-md">
            Upload, capture, or paste a photo of the bill for automatic analysis
            {hostelType === 'VENKATADRIPURAM' && (
              <><br />Supports Telugu text recognition for vegetable names and quantities</>
            )}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
