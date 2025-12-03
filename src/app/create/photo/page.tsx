
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { 
    X,
    UploadCloud,
    Check,
    Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Image from 'next/image';

export default function CreatePhotoPage() {
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const [isDragOver, setIsDragOver] = React.useState(false);

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const file = files[0];

    if (!file.type.startsWith('image/')) {
        toast({ variant: 'destructive', title: 'Invalid file type', description: 'Please upload an image file.' });
        return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
        setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };
  
  const handleNext = () => {
    if (!imageFile) {
        toast({
            variant: "destructive",
            title: "No image selected",
            description: "Please upload an image before proceeding."
        });
        return;
    }
    
    const url = URL.createObjectURL(imageFile);
    router.push(`/create/post?mediaUrl=${encodeURIComponent(url)}&mediaType=image`);
  }

  const handleDragEvents = (e: React.DragEvent<HTMLDivElement>, isOver: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(isOver);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    handleDragEvents(e, false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect(files);
    }
  };

  return (
    <div className="h-screen w-screen bg-black text-white flex flex-col">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*"
        onChange={(e) => handleFileSelect(e.target.files)}
      />

      <header className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4">
        <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
          <X />
        </Button>
        <h1 className="font-semibold">Upload Photo</h1>
        <Button disabled={!imageFile} onClick={handleNext}>Next</Button>
      </header>
      
      <main className="flex-1 flex items-center justify-center p-4">
        {imagePreview ? (
            <div className="relative w-full h-full max-w-lg max-h-[80vh]">
                <Image 
                    src={imagePreview}
                    alt="Image preview"
                    fill
                    className="object-contain"
                />
            </div>
        ) : (
             <div 
                className={cn(
                    "w-full h-2/3 max-w-2xl flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-600 transition-colors",
                    isDragOver ? "border-primary bg-gray-900" : ""
                )}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => handleDragEvents(e, true)}
                onDragLeave={(e) => handleDragEvents(e, false)}
                onDrop={handleDrop}
            >
                <UploadCloud className="h-16 w-16 text-gray-500" />
                <p className="mt-4 text-lg font-semibold">Drag & drop your photo here</p>
                <p className="text-gray-400">or</p>
                <Button className="mt-4" variant="outline">Select File</Button>
            </div>
        )}
      </main>
    </div>
  );
}
