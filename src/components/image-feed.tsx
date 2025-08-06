'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { ImageCard } from './image-card';
import { generateImages } from '@/app/actions';
import type { GenerateAiImageOutput } from '@/ai/flows/generate-ai-image';
import { Loader } from 'lucide-react';

const BATCH_SIZE = 3;
const PREFETCH_THRESHOLD = BATCH_SIZE - 1; // Number of images left before we fetch more.

export default function ImageFeed() {
  const [images, setImages] = useState<GenerateAiImageOutput[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const fetching = useRef(false);

  const loadMoreImages = useCallback(async () => {
    if (fetching.current || !hasMore) return;
    fetching.current = true;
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
    } finally {
      setLoading(false);
      fetching.current = false;
    }
  }, [hasMore]);

  useEffect(() => {
    // Initial load
    loadMoreImages();
  }, [loadMoreImages]);

  useEffect(() => {
    // Proactively fetch next batch when we get close to the end.
    const shouldPrefetch = hasMore && !fetching.current && (images.length - currentIndex) <= PREFETCH_THRESHOLD;
    if (shouldPrefetch) {
      loadMoreImages();
    }
  }, [currentIndex, images.length, hasMore, loadMoreImages]);


  useEffect(() => {
    const handleScroll = () => {
        const scrollContainer = document.querySelector('.snap-y');
        if (!scrollContainer) return;

        const newIndex = Math.round(scrollContainer.scrollTop / window.innerHeight);
        if (newIndex !== currentIndex) {
            setCurrentIndex(newIndex);
        }
    };

    const scrollContainer = document.querySelector('.snap-y');
    scrollContainer?.addEventListener('scroll', handleScroll, { passive: true });
    return () => scrollContainer?.removeEventListener('scroll', handleScroll);
  }, [currentIndex]);


  return (
    <>
      {loading && images.length > 0 && (
        <div className="fixed top-5 right-5 z-20">
          <Loader className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      <div className="relative h-screen w-screen overflow-y-auto snap-y snap-mandatory">
        {images.map((image, index) => {
          return (
            <div key={image.imageUrl + index}>
              <ImageCard image={image} isPriority={index < 2} />
            </div>
          );
        })}
        {loading && images.length === 0 && (
          <div className="h-screen w-screen snap-start flex flex-col items-center justify-center gap-4">
              <Loader className="h-16 w-16 animate-spin text-primary" />
              <p className="text-primary text-lg font-semibold">generating your feed...</p>
          </div>
        )}
      </div>
    </>
  );
}
