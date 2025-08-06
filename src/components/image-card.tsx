'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Heart, Share2, Loader } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useFavorites } from '@/hooks/use-favorites';
import type { GenerateAiImageOutput } from '@/ai/flows/generate-ai-image';
import { ImageDetailsModal } from './image-details-modal';
import { cn } from '@/lib/utils';

interface ImageCardProps {
  image: GenerateAiImageOutput;
  isPriority: boolean;
}

export function ImageCard({ image, isPriority }: ImageCardProps) {
  const { toast } = useToast();
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const [isDetailsModalOpen, setDetailsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const favorite = isFavorite(image.imageUrl);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (favorite) {
      removeFavorite(image.imageUrl);
      toast({ title: 'Removed from favorites' });
    } else {
      addFavorite(image);
      toast({ title: 'Saved to favorites!' });
    }
  };

  const handleShareClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'AI Scroll Image',
          text: `Check out this AI image! Prompt: ${image.promptUsed}`,
          url: image.imageUrl,
        });
      } catch (error) {
        console.error('Share failed:', error);
        toast({ title: 'Could not share image.', variant: 'destructive' });
      }
    } else {
      navigator.clipboard.writeText(image.imageUrl);
      toast({ title: 'Image URL copied to clipboard!' });
    }
  };

  return (
    <>
      <div
        className="relative h-screen w-screen snap-start flex items-center justify-center overflow-hidden cursor-pointer group"
        onClick={() => setDetailsModalOpen(true)}
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background z-10">
            <Loader className="h-16 w-16 animate-spin text-primary" />
          </div>
        )}
        <Image
          src={image.imageUrl}
          alt={image.promptUsed.substring(0, 100)}
          fill
          style={{ objectFit: 'cover' }}
          className={cn(
            "object-cover transition-opacity duration-500",
            isLoading ? "opacity-0" : "opacity-100"
          )}
          onLoad={() => setIsLoading(false)}
          priority={isPriority}
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />
        
        <div className="absolute bottom-24 right-5 flex flex-col items-center gap-6 z-10">
          <button onClick={handleFavoriteClick} className="flex flex-col items-center gap-1 text-white hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full p-2">
            <Heart className={cn('h-10 w-10 transition-all transform', favorite ? 'fill-primary text-primary scale-110' : 'text-white')} />
          </button>
          <button onClick={handleShareClick} className="flex flex-col items-center gap-1 text-white hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full p-2">
            <Share2 className="h-10 w-10" />
          </button>
        </div>
        
        <div className="absolute bottom-5 left-5 right-20 text-white z-10">
            <p className="font-bold text-lg drop-shadow-md">AI Scroll</p>
            <p className="text-sm line-clamp-2 drop-shadow-sm">{image.promptUsed}</p>
        </div>
      </div>
      <ImageDetailsModal
        isOpen={isDetailsModalOpen}
        onOpenChange={setDetailsModalOpen}
        image={image}
      />
    </>
  );
}
