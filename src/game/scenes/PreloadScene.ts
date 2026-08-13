import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../../config/gameConfig';
import { storageService } from '../../services/storageService';

export class PreloadScene extends Phaser.Scene {
  private progressBar!: Phaser.GameObjects.Graphics;
  private progressBox!: Phaser.GameObjects.Graphics;
  private loadingText!: Phaser.GameObjects.Text;
  private percentText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'PreloadScene' });
  }

  public preload(): void {
    this.createLoadingUI();

    // Load any optional external assets if present
    // Fallbacks are already securely generated in BootScene!

    this.load.on('progress', (value: number) => {
      this.updateProgress(value);
    });

    this.load.on('complete', () => {
      this.finishPreload();
    });
  }

  private createLoadingUI(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    // Background gradient card
    const bg = this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x0a192f);
    bg.setDepth(0);

    // Decorative Sri Lanka Flag colors banner line
    const flagYellow = this.add.rectangle(cx, 0, GAME_WIDTH, 4, 0xf1c40f);
    const flagGreen = this.add.rectangle(cx, 4, GAME_WIDTH, 4, 0x00b894);
    const flagMaroon = this.add.rectangle(cx, 8, GAME_WIDTH, 4, 0x8b0000);
    flagYellow.setDepth(2);
    flagGreen.setDepth(2);
    flagMaroon.setDepth(2);

    // Brand Title
    this.add.text(cx, cy - 140, 'THENNAKOON TOURS', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '24px',
      color: '#f1c40f',
      fontStyle: '900',
      letterSpacing: 3
    }).setOrigin(0.5);

    this.add.text(cx, cy - 105, 'SRI LANKA ROAD TRIP', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '18px',
      color: '#00b894',
      fontStyle: '700',
      letterSpacing: 2
    }).setOrigin(0.5);

    this.add.text(cx, cy - 80, 'Drive • Explore • Discover', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '12px',
      color: '#94a3b8',
      fontStyle: '500'
    }).setOrigin(0.5);

    // Palm / Car Illustration Placeholder in Center
    const previewCar = this.add.image(cx, cy - 10, 'vehicle_aqua');
    previewCar.setScale(1.3);

    this.tweens.add({
      targets: previewCar,
      y: cy - 18,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Progress Bar Box
    this.progressBox = this.add.graphics();
    this.progressBox.fillStyle(0x1e293b, 0.8);
    this.progressBox.fillRoundedRect(cx - 140, cy + 80, 280, 20, 10);
    this.progressBox.lineStyle(1.5, 0xf1c40f, 0.5);
    this.progressBox.strokeRoundedRect(cx - 140, cy + 80, 280, 20, 10);

    this.progressBar = this.add.graphics();

    this.loadingText = this.add.text(cx, cy + 120, 'Loading Sri Lanka...', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '13px',
      color: '#cbd5e1'
    }).setOrigin(0.5);

    this.percentText = this.add.text(cx, cy + 90, '0%', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '11px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);
  }

  private updateProgress(val: number): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.progressBar.clear();
    this.progressBar.fillStyle(0x00b894, 1);
    this.progressBar.fillRoundedRect(cx - 138, cy + 82, 276 * val, 16, 8);

    const pct = Math.floor(val * 100);
    this.percentText.setText(`${pct}%`);

    if (pct < 40) {
      this.loadingText.setText('Mapping Colombo to Kandy Highway...');
    } else if (pct < 80) {
      this.loadingText.setText('Tuning Thennakoon Tours Fleet...');
    } else {
      this.loadingText.setText('Ready to explore!');
    }
  }

  private async finishPreload(): Promise<void> {
    // Initialize storage data from IndexedDB/localStorage
    await storageService.init();

    // Fade into MenuScene
    this.cameras.main.fadeOut(300, 13, 27, 42);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('MenuScene');
    });
  }
}
