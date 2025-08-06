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
  prompt: `You are an AI that generates creative and diverse image generation prompts. The prompts should be detailed and descriptive, covering a wide range of subjects, styles, and concepts.

  Generate a prompt for an image, based on the the following user provided prompt: {{prompt}}.

  If no user prompt is provided, generate a random one from one of the following categories:
  - A breathtaking landscape from an alien planet.
  - A whimsical fantasy creature in its natural habitat.
  - A futuristic cityscape with flying vehicles and neon lights.
  - An abstract piece of art exploring the theme of "connection".
  - A photorealistic close-up of a common object from an unusual angle.
  - A historical scene reimagined with a steampunk aesthetic.
  - A surreal dreamscape with floating islands and impossible architecture.
  `,
});

const generateAiImageFlow = ai.defineFlow(
  {
    name: 'generateAiImageFlow',
    inputSchema: GenerateAiImageInputSchema,
    outputSchema: GenerateAiImageOutputSchema,
  },
  async input => {
    const promptResult = await imagePrompt(input);
    const {
      media
    } = await ai.generate({
      prompt: promptResult.output!.prompt,
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    return {
      imageUrl: media.url,
      promptUsed: promptResult.output!.prompt,
    };
  }
);
