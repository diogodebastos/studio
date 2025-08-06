'use client';

import { useState, useEffect, useCallback } from 'react';
import { ImageCard } from './image-card';
import { generateImages } from '@/app/actions';
import type { GenerateAiImageOutput } from '@/ai/flows/generate-ai-image';
import { Loader } from 'lucide-react';

const BATCH_SIZE = 8;

export default function ImageFeed() {
  const [images, setImages] = useState<GenerateAiImageOutput[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const loadMoreImages = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const newImages = await generateImages(BATCH_SIZE);
      if (newImages.length > 0) {
        setImages((prevImages) => {
          const existingUrls = new Set(prevImages.map(img => img.imageUrl));
          const filteredNewImages = newImages.filter(img => !existingUrls.has(img.imageUrl));
          return [...prevImages, ...filteredNewImages];
        });
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error loading images:", error);
      setHasMore(false); // Stop trying if there's an error
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore]);

  useEffect(() => {
    // Initial load
    loadMoreImages();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // This effect will trigger a new fetch whenever the images array is updated
  // and we are not currently loading.
  useEffect(() => {
    if (!loading && hasMore && images.length > 0) {
      loadMoreImages();
    }
  }, [images, loading, hasMore, loadMoreImages]);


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
      {!hasMore && images.length > 0 && (
          <div className="h-screen w-screen snap-start flex items-center justify-center">
            <p className="text-primary text-lg font-semibold">You've reached the end of the scrollverse!</p>
          </div>
      )}
    </div>
  );
}
