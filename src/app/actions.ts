'use server';

import { generateAiImage, GenerateAiImageOutput } from '@/ai/flows/generate-ai-image';

export async function generateImages(count: number): Promise<GenerateAiImageOutput[]> {
  const imagePromises: Promise<GenerateAiImageOutput>[] = [];
  for (let i = 0; i < count; i++) {
    // We don't provide a prompt, so a random one will be used by the flow for each call.
    imagePromises.push(generateAiImage({}));
  }

  try {
    const results = await Promise.all(imagePromises);
    return results;
  } catch (error) {
    console.error('Error generating images:', error);
    return [];
  }
}
