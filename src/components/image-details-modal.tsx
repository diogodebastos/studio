'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import Image from 'next/image';
import type { GenerateAiImageOutput } from '@/ai/flows/generate-ai-image';
import { Button } from './ui/button';
import { ClipboardCopy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from './ui/scroll-area';

interface ImageDetailsModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  image: GenerateAiImageOutput | null;
}

export function ImageDetailsModal({ isOpen, onOpenChange, image }: ImageDetailsModalProps) {
  const { toast } = useToast();
  if (!image) return null;

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(image.promptUsed);
    toast({ title: 'Prompt copied to clipboard!' });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-[95vw] h-[80vh] bg-card border-border p-0 grid grid-cols-1 md:grid-cols-2 gap-0">
        <div className="relative w-full h-full">
            <Image src={image.imageUrl} alt={image.promptUsed} fill style={{ objectFit: 'cover' }} className="rounded-t-lg md:rounded-l-lg md:rounded-t-none" />
        </div>
        <div className="p-6 flex flex-col h-full">
            <DialogHeader>
                <DialogTitle className="text-primary text-2xl mb-4 font-headline">The Prompt</DialogTitle>
            </DialogHeader>
            <ScrollArea className="flex-grow pr-4">
                <p className="text-foreground/90 whitespace-pre-wrap">{image.promptUsed}</p>
            </ScrollArea>
            <Button onClick={handleCopyPrompt} variant="outline" className="mt-4 w-full bg-primary/20 border-primary text-primary hover:bg-primary/30">
                <ClipboardCopy className="mr-2 h-4 w-4" />
                Copy Prompt
            </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
