interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

class PwaService {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private installCallbacks: ((canInstall: boolean) => void)[] = [];
  private isAppInstalled = false;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        this.deferredPrompt = e as BeforeInstallPromptEvent;
        this.notifyCallbacks(true);
      });

      window.addEventListener('appinstalled', () => {
        this.isAppInstalled = true;
        this.deferredPrompt = null;
        this.notifyCallbacks(false);
        console.log('[PwaService] TT Road Trip was successfully installed as PWA.');
      });

      // Check if already in standalone mode
      if (
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true
      ) {
        this.isAppInstalled = true;
      }
    }
  }

  public onInstallAvailabilityChange(callback: (canInstall: boolean) => void): () => void {
    this.installCallbacks.push(callback);
    callback(this.canInstall());
    return () => {
      this.installCallbacks = this.installCallbacks.filter((cb) => cb !== callback);
    };
  }

  private notifyCallbacks(canInstall: boolean): void {
    this.installCallbacks.forEach((cb) => cb(canInstall));
  }

  public canInstall(): boolean {
    return !!this.deferredPrompt && !this.isAppInstalled;
  }

  public isInstalled(): boolean {
    return this.isAppInstalled;
  }

  public isOnline(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  public async promptInstall(): Promise<boolean> {
    if (!this.deferredPrompt) {
      return false;
    }

    try {
      await this.deferredPrompt.prompt();
      const choiceResult = await this.deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        this.deferredPrompt = null;
        this.notifyCallbacks(false);
        return true;
      }
    } catch (e) {
      console.warn('[PwaService] Install prompt error:', e);
    }
    return false;
  }
}

export const pwaService = new PwaService();
