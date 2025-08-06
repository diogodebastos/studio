'use client';

import { useState, useEffect, useCallback } from 'react';
import { ImageCard } from './image-card';
import { generateImages } from '@/app/actions';
import type { GenerateAiImageOutput } from '@/ai/flows/generate-ai-image';
import { Loader } from 'lucide-react';

const BATCH_SIZE = 3;

export default function ImageFeed() {
  const [images, setImages] = useState<GenerateAiImageOutput[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const loadMoreImages = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    try {
      const newImages = await generateImages(BATCH_SIZE);
      if (newImages.length > 0) {
        setImages((prevImages) => {
          const existingUrls = new Set(prevImages.map(img => img.imageUrl));
          const filteredNewImages = newImages.filter(img => !existingUrls.has(img.imageUrl));
          return [...prevImages, ...filteredNewImages];
        });
      }
      // We keep hasMore as true to make it infinite
    } catch (error) {
      console.error("Error loading images:", error);
      // We can decide to stop on error or keep trying. For true infinite, we can let it retry.
      // For now, let's keep it simple and just log the error. The user can scroll again to trigger a retry.
    } finally {
      setLoading(false);
    }
  }, [loading]);

  useEffect(() => {
    // Initial load
    if (images.length === 0) {
      loadMoreImages();
    }
  }, [images.length, loadMoreImages]);

  // This effect will trigger a new fetch whenever the user scrolls to near the end.
  useEffect(() => {
    const handleScroll = () => {
      const lastImageElement = document.querySelector('.snap-y > div:last-child');
      if (lastImageElement) {
        const rect = lastImageElement.getBoundingClientRect();
        // Start loading more when the last image is visible
        if (rect.top <= window.innerHeight) {
          loadMoreImages();
        }
      }
    };
    
    const scrollContainer = document.querySelector('.snap-y');
    scrollContainer?.addEventListener('scroll', handleScroll);
    return () => scrollContainer?.removeEventListener('scroll', handleScroll);
  }, [loadMoreImages]);


  return (
    <div className="relative h-screen w-screen overflow-y-auto snap-y snap-mandatory">
      {images.map((image, index) => {
        return (
          <div key={image.imageUrl + index}>
            <ImageCard image={image} isPriority={index < 2} />
          </div>
        );
      })}
      {loading && (
        <div className="h-screen w-screen snap-start flex flex-col items-center justify-center gap-4">
            <Loader className="h-16 w-16 animate-spin text-primary" />
            <p className="text-primary text-lg font-semibold">generating your feed...</p>
        </div>
      )}
    </div>
  );
}
