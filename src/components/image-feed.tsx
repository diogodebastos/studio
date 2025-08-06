'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { ImageCard } from './image-card';
import { generateImages } from '@/app/actions';
import type { GenerateAiImageOutput } from '@/ai/flows/generate-ai-image';
import { Loader } from 'lucide-react';

const BATCH_SIZE = 4;

export default function ImageFeed() {
  const [images, setImages] = useState<GenerateAiImageOutput[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef<IntersectionObserver>();

  const loadMoreImages = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    const newImages = await generateImages(BATCH_SIZE);
    // Filter out potential duplicates that might come from the generator
    setImages((prevImages) => {
      const existingUrls = new Set(prevImages.map(img => img.imageUrl));
      const filteredNewImages = newImages.filter(img => !existingUrls.has(img.imageUrl));
      return [...prevImages, ...filteredNewImages];
    });
    if (newImages.length === 0) {
      setHasMore(false);
    }
    setLoading(false);
  }, [loading, hasMore]);

  useEffect(() => {
    // initial load
    loadMoreImages();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const prefetchTriggerRef = useCallback(
    (node: HTMLDivElement) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          loadMoreImages();
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore, loadMoreImages]
  );

  return (
    <div className="relative h-screen w-screen overflow-y-auto snap-y snap-mandatory">
      {images.map((image, index) => {
        // We want to trigger the prefetch when the second to last image is visible
        const isPrefetchTrigger = images.length > 1 && index === images.length - 2;
        return (
          <div ref={isPrefetchTrigger ? prefetchTriggerRef : null} key={image.imageUrl + index}>
            <ImageCard image={image} isPriority={index < 2} />
          </div>
        );
      })}
      {loading && (
        <div className="h-screen w-screen snap-start flex items-center justify-center">
            <Loader className="h-16 w-16 animate-spin text-primary" />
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
