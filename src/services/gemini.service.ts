
import { Injectable } from '@angular/core';
import { GoogleGenAI } from "@google/genai";

declare const process: any;

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private ai: GoogleGenAI;
  private readonly apiKey: string;

  constructor() {
    if (typeof process === 'undefined' || !process.env['API_KEY']) {
      throw new Error("API_KEY environment variable not set.");
    }
    this.apiKey = process.env['API_KEY'];
    this.ai = new GoogleGenAI({ apiKey: this.apiKey });
  }

  async generateVideo(prompt: string, aspectRatio: '16:9' | '9:16'): Promise<string> {
    try {
      let operation = await this.ai.models.generateVideos({
        model: 'veo-2.0-generate-001',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          aspectRatio: aspectRatio,
        }
      });

      while (!operation.done) {
        // Wait for 10 seconds before polling again
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await this.ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;

      if (!downloadLink) {
        throw new Error("Video generation failed: No download link was returned from the API.");
      }

      // The API key must be appended to the download link for access.
      return `${downloadLink}&key=${this.apiKey}`;

    } catch (error: unknown) {
      console.error('Error generating video:', error);
      if (error instanceof Error) {
        throw new Error(`Failed to generate video: ${error.message}`);
      }
      throw new Error('An unknown error occurred during video generation.');
    }
  }
}
