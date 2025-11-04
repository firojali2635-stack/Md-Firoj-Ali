
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from './services/gemini.service';

type Status = 'idle' | 'loading' | 'success' | 'error';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule],
})
export class AppComponent {
  private readonly geminiService = inject(GeminiService);

  readonly prompt = signal<string>(
    `Dark village at night — thick fog, cold wind blowing through broken trees.
A ruined old house stands alone, light flickers suddenly at the door.
No one is there… the door slowly creaks open.
Inside, darkness — shadows move on the wall, not human, something else.
Camera slowly moves closer… a monster stands there — half human, half ghost, glowing eyes, faint smile.
Suddenly, the light goes out — total black screen.
A whisper echoes in the dark: “Ami to ekhono ekhane achi…” (I’m still here). 👻`
  );
  
  readonly status = signal<Status>('idle');
  readonly videoUrl = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly loadingMessage = signal<string>('Initializing...');
  readonly aspectRatio = signal<'16:9' | '9:16'>('16:9');

  private loadingInterval: any;
  private readonly loadingMessages = [
    'Summoning spirits...',
    'Brewing the horror...',
    'Rendering nightmares...',
    'The shadows are gathering...',
    'Whispers from the void...',
    'Polishing the paranormal...',
    'Almost there, don\'t look back...'
  ];

  async generateVideo() {
    this.status.set('loading');
    this.startLoadingMessages();

    try {
      const url = await this.geminiService.generateVideo(this.prompt(), this.aspectRatio());
      this.videoUrl.set(url);
      this.status.set('success');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred.';
      this.errorMessage.set(message);
      this.status.set('error');
    } finally {
      this.stopLoadingMessages();
    }
  }

  private startLoadingMessages() {
    let index = 0;
    this.loadingMessage.set(this.loadingMessages[index]);
    this.loadingInterval = setInterval(() => {
      index = (index + 1) % this.loadingMessages.length;
      this.loadingMessage.set(this.loadingMessages[index]);
    }, 3500);
  }

  private stopLoadingMessages() {
    if (this.loadingInterval) {
      clearInterval(this.loadingInterval);
    }
  }

  reset() {
    this.status.set('idle');
    this.videoUrl.set(null);
    this.errorMessage.set(null);
  }
  
  toggleAspectRatio() {
    this.aspectRatio.update(current => current === '16:9' ? '9:16' : '16:9');
  }
}
