'use server';

/**
 * @fileOverview AI image generation flow for generating a diverse stream of images.
 *
 * - generateAiImage - A function that generates an AI image.
 * - GenerateAiImageInput - The input type for the generateAiImage function.
 * - GenerateAiImageOutput - The return type for the generateAiImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAiImageInputSchema = z.object({
  prompt: z.string().optional().describe('The prompt to use to generate the image. If not provided, a random prompt will be used.'),
});
export type GenerateAiImageInput = z.infer<typeof GenerateAiImageInputSchema>;

const GenerateAiImageOutputSchema = z.object({
  imageUrl: z.string().describe('The URL of the generated image as a data URI.'),
  promptUsed: z.string().describe('The prompt that was used to generate the image.'),
});
export type GenerateAiImageOutput = z.infer<typeof GenerateAiImageOutputSchema>;

export async function generateAiImage(input: GenerateAiImageInput): Promise<GenerateAiImageOutput> {
  return generateAiImageFlow(input);
}

const imagePrompt = ai.definePrompt({
  name: 'imagePrompt',
  input: {
    schema: GenerateAiImageInputSchema,
  },
  output: {
    schema: z.object({
      prompt: z.string().describe('A detailed image generation prompt.'),
    }),
  },
  prompt: `Generate a single, unique, and creative image generation prompt. The prompt should be detailed and imaginative, covering a wide range of subjects, styles, and concepts. Avoid repeating themes. Think outside the box and generate something truly unexpected. Here are some categories to inspire you, but do not be limited by them: futuristic cityscapes, enchanted forests, abstract emotional concepts, photorealistic portraits of imaginary people, epic space battles, microscopic worlds, whimsical food creations, surreal architecture.`,
});

const generateAiImageFlow = ai.defineFlow(
  {
    name: 'generateAiImageFlow',
    inputSchema: GenerateAiImageInputSchema,
    outputSchema: GenerateAiImageOutputSchema,
  },
  async input => {
    let promptToUse = input.prompt;

    if (!promptToUse) {
      const promptResult = await imagePrompt(input);
      promptToUse = promptResult.output!.prompt;
    }
    
    const {
      media
    } = await ai.generate({
      prompt: promptToUse,
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    return {
      imageUrl: media.url,
      promptUsed: promptToUse,
    };
  }
);
