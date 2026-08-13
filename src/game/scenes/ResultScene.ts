import Phaser from 'phaser';
import confetti from 'canvas-confetti';
import { GAME_WIDTH, GAME_HEIGHT } from '../../config/gameConfig';
import { VehicleConfig } from '../../config/vehicles';
import { COMPANY_CONFIG, getWhatsAppBookingUrl } from '../../config/company';
import { storageService } from '../../services/storageService';
import { audioService } from '../../services/audioService';
import { shareGameScore } from '../../services/shareService';
import { pwaService } from '../../services/pwaService';

export interface ResultSceneData {
  success: boolean;
  reason?: 'destination_reached' | 'crashes' | 'out_of_fuel';
  distanceKm: number;
  score: number;
  coinsCollected: number;
  vehicle: VehicleConfig;
}

export class ResultScene extends Phaser.Scene {
  private resultData!: ResultSceneData;

  constructor() {
    super({ key: 'ResultScene' });
  }

  public init(data: ResultSceneData): void {
    this.resultData = data || {
      success: true,
      distanceKm: 120,
      score: 12500,
      coinsCollected: 85,
      vehicle: { name: 'Toyota Aqua' } as VehicleConfig
    };
  }

  public create(): void {
    this.cameras.main.fadeIn(300, 13, 27, 42);

    if (this.resultData.success) {
      audioService.playVictoryFanfare();
      this.launchConfetti();
    } else {
      audioService.playGameOverSound();
    }

    this.createBackground();
    this.createTitleHeader();
    this.createStatsCard();
    this.createMarketingCTA();
    this.createActionButtons();
  }

  private launchConfetti(): void {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f1c40f', '#00b894', '#e74c3c', '#ffffff']
      });
    } catch {
      // Safe fallback
    }
  }

  private createBackground(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x07111e).setDepth(0);

    // Decorative Sri Lanka Flag ribbons on edges
    this.add.rectangle(cx, 0, GAME_WIDTH, 6, 0xf1c40f).setDepth(1);
    this.add.rectangle(cx, 6, GAME_WIDTH, 4, 0x00b894).setDepth(1);
  }

  private createTitleHeader(): void {
    const cx = GAME_WIDTH / 2;
    const isSuccess = this.resultData.success;

    const emoji = isSuccess ? '🎉' : '⚠️';
    const mainTitle = isSuccess ? 'TRIP COMPLETED!' : 'TRIP ENDED';
    const subTitle = isSuccess
      ? 'Welcome to the Royal City of Kandy!'
      : this.resultData.reason === 'out_of_fuel'
      ? 'Ran out of fuel on the highway!'
      : 'Crashed into too many road obstacles!';

    this.add.text(cx, 45, `${emoji}  ${mainTitle}`, {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '24px',
      color: isSuccess ? '#f1c40f' : '#ff7675',
      fontStyle: '900',
      letterSpacing: 1
    }).setOrigin(0.5).setDepth(10);

    this.add.text(cx, 75, subTitle, {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '12px',
      color: isSuccess ? '#00b894' : '#cbd5e1',
      fontStyle: '600'
    }).setOrigin(0.5).setDepth(10);
  }

  private createStatsCard(): void {
    const cx = GAME_WIDTH / 2;
    const d = this.resultData;
    const saveData = storageService.getData();

    // Card background
    const bg = this.add.graphics();
    bg.fillStyle(0x0a192f, 0.9);
    bg.fillRoundedRect(cx - 190, 105, 380, 200, 16);
    bg.lineStyle(1.5, 0xf1c40f, 0.4);
    bg.strokeRoundedRect(cx - 190, 105, 380, 200, 16);
    bg.setDepth(5);

    // Distance row
    this.createStatRow(cx, 130, '📍 DISTANCE COMPLETED', `${d.distanceKm.toFixed(1)} / 120 KM`, '#ffffff');

    // Coins collected row
    this.createStatRow(cx, 165, '🪙 COINS COLLECTED', `+${d.coinsCollected * 10} (${d.coinsCollected} picks)`, '#00b894');

    // Score row
    this.createStatRow(cx, 200, '⚡ DRIVING SCORE', d.score.toLocaleString(), '#f1c40f');

    // Best Score row
    this.createStatRow(cx, 235, '🏆 ALL-TIME BEST', saveData.highScore.toLocaleString(), '#38bdf8');

    // Vehicle Used
    this.createStatRow(cx, 270, '🚙 FLEET VEHICLE', d.vehicle?.name || 'Toyota Aqua', '#ffffff');
  }

  private createStatRow(cx: number, y: number, label: string, value: string, color: string): void {
    this.add.text(cx - 160, y, label, {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '11px',
      color: '#94a3b8',
      fontStyle: '700'
    }).setDepth(6);

    this.add.text(cx + 160, y, value, {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '13px',
      color: color,
      fontStyle: '800'
    }).setOrigin(1, 0).setDepth(6);

    // Subtle line
    this.add.rectangle(cx, y + 20, 320, 1, 0xffffff, 0.08).setDepth(6);
  }

  private createMarketingCTA(): void {
    const cx = GAME_WIDTH / 2;
    const startY = 325;

    // CTA Box
    const bg = this.add.graphics();
    bg.fillStyle(0x132a48, 0.9);
    bg.fillRoundedRect(cx - 190, startY, 380, 155, 16);
    bg.lineStyle(1.5, 0x00b894, 0.6);
    bg.strokeRoundedRect(cx - 190, startY, 380, 155, 16);
    bg.setDepth(5);

    // Heading
    this.add.text(cx, startY + 22, 'Loved this virtual journey? 🇱🇰', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '14px',
      color: '#f1c40f',
      fontStyle: '800'
    }).setOrigin(0.5).setDepth(6);

    this.add.text(cx, startY + 45, 'Experience Sri Lanka for real with Thennakoon Tours.', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '12px',
      color: '#e2e8f0',
      align: 'center'
    }).setOrigin(0.5).setDepth(6);

    // PLAN THIS TRIP (WhatsApp CTA)
    this.createButton(cx - 95, startY + 105, 170, 44, '💬  PLAN THIS TRIP', 0x25d366, '#ffffff', () => {
      audioService.playButtonClick();
      if (!pwaService.isOnline()) {
        this.showToast('Internet connection required to contact Thennakoon Tours.');
        return;
      }
      const url = getWhatsAppBookingUrl('Colombo to Kandy');
      window.open(url, '_blank');
    });

    // VISIT WEBSITE
    this.createButton(cx + 95, startY + 105, 170, 44, '🌐  VISIT WEBSITE', 0x00b894, '#ffffff', () => {
      audioService.playButtonClick();
      if (!pwaService.isOnline()) {
        this.showToast('Internet connection required to contact Thennakoon Tours.');
        return;
      }
      window.open(COMPANY_CONFIG.website, '_blank');
    });
  }

  private createActionButtons(): void {
    const cx = GAME_WIDTH / 2;

    // 1. SHARE SCORE BUTTON
    this.createButton(cx, 515, 360, 48, '📤  SHARE YOUR SCORE', 0xf1c40f, '#06101e', async () => {
      audioService.playButtonClick();
      const res = await shareGameScore(
        this.resultData.score,
        Math.round(this.resultData.distanceKm),
        this.resultData.vehicle?.name || 'Thennakoon Vehicle'
      );
      this.showToast(res.message);
    });

    // 2. PLAY AGAIN & HOME
    this.createButton(cx - 95, 575, 170, 46, '🔄  PLAY AGAIN', 0x1e293b, '#ffffff', () => {
      audioService.playButtonClick();
      this.cameras.main.fadeOut(250, 13, 27, 42);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameScene');
      });
    });

    this.createButton(cx + 95, 575, 170, 46, '🏠  HOME MENU', 0x1e293b, '#ffffff', () => {
      audioService.playButtonClick();
      this.cameras.main.fadeOut(250, 13, 27, 42);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('MenuScene');
      });
    });

    // 3. NEXT TRIPS COMING SOON TEASER
    this.add.text(cx, 650, '🌴 Coming Soon: Kandy ➔ Nuwara Eliya • Ella • Yala • Galle', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '10px',
      color: '#64748b',
      fontStyle: '600'
    }).setOrigin(0.5).setDepth(10);
  }

  private createButton(
    x: number,
    y: number,
    w: number,
    h: number,
    text: string,
    bgColor: number,
    textColor: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    container.setDepth(20);

    const bg = this.add.graphics();
    bg.fillStyle(bgColor, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    if (bgColor === 0x1e293b) {
      bg.lineStyle(1.5, 0xffffff, 0.2);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    }

    const label = this.add.text(0, 0, text, {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: h > 46 ? '15px' : '12px',
      color: textColor,
      fontStyle: '800'
    }).setOrigin(0.5);

    container.add([bg, label]);

    const hit = this.add.rectangle(0, 0, w, h, 0xffffff, 0.001);
    hit.setInteractive({ useHandCursor: true });
    container.add(hit);

    hit.on('pointerdown', () => {
      container.setScale(0.96);
    });

    hit.on('pointerup', () => {
      container.setScale(1);
      onClick();
    });

    hit.on('pointerout', () => {
      container.setScale(1);
    });

    return container;
  }

  private showToast(msg: string): void {
    const toast = document.getElementById('toast-alert');
    const toastText = document.getElementById('toast-text');
    if (toast && toastText) {
      toastText.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 2800);
    }
  }
}
