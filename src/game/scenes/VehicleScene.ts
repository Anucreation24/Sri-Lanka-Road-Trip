import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../../config/gameConfig';
import { VEHICLES, VehicleConfig } from '../../config/vehicles';
import { storageService } from '../../services/storageService';
import { audioService } from '../../services/audioService';

export class VehicleScene extends Phaser.Scene {
  private currentIndex = 0;
  private currentVehicle!: VehicleConfig;

  private carSprite!: Phaser.GameObjects.Image;
  private vehicleNameText!: Phaser.GameObjects.Text;
  private categoryText!: Phaser.GameObjects.Text;
  private descText!: Phaser.GameObjects.Text;
  private badgeText!: Phaser.GameObjects.Text;

  private speedBar!: Phaser.GameObjects.Graphics;
  private speedValText!: Phaser.GameObjects.Text;
  private handlingBar!: Phaser.GameObjects.Graphics;
  private handlingValText!: Phaser.GameObjects.Text;
  private fuelBar!: Phaser.GameObjects.Graphics;
  private fuelValText!: Phaser.GameObjects.Text;

  private actionBtnContainer!: Phaser.GameObjects.Container;
  private actionBtnLabel!: Phaser.GameObjects.Text;
  private actionBtnBg!: Phaser.GameObjects.Graphics;

  private coinsDisplayVal!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'VehicleScene' });
  }

  public create(): void {
    this.cameras.main.fadeIn(250, 13, 27, 42);

    const data = storageService.getData();
    const selectedIdx = VEHICLES.findIndex((v) => v.id === data.selectedVehicleId);
    this.currentIndex = selectedIdx >= 0 ? selectedIdx : 0;
    this.currentVehicle = VEHICLES[this.currentIndex];

    this.createBackground();
    this.createHeader();
    this.createVehicleDisplay();
    this.createStatsCard();
    this.createNavigationControls();
    this.createActionButton();

    this.updateVehicleCard();
  }

  private createBackground(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x07111e).setDepth(0);

    // Grid aesthetic background
    const grid = this.add.grid(cx, cy, GAME_WIDTH, GAME_HEIGHT, 32, 32, 0x0a192f, 1, 0x132a48, 0.35);
    grid.setDepth(1);

    // Decorative Spotlight under car
    const spotlight = this.add.ellipse(cx, 260, 220, 90, 0x00b894, 0.18);
    spotlight.setDepth(2);
  }

  private createHeader(): void {
    const cx = GAME_WIDTH / 2;

    // Back Button
    const backBtn = this.add.container(48, 42);
    backBtn.setDepth(20);
    const backBg = this.add.graphics();
    backBg.fillStyle(0x1e293b, 0.85);
    backBg.fillRoundedRect(-32, -18, 64, 36, 10);
    backBg.lineStyle(1.5, 0xffffff, 0.2);
    backBg.strokeRoundedRect(-32, -18, 64, 36, 10);
    const backIcon = this.add.text(0, 0, '◀ BACK', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '11px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    backBtn.add([backBg, backIcon]);

    const hit = this.add.rectangle(0, 0, 70, 40, 0xffffff, 0.001);
    hit.setInteractive({ useHandCursor: true });
    backBtn.add(hit);
    hit.on('pointerdown', () => {
      audioService.playButtonClick();
      this.cameras.main.fadeOut(250, 13, 27, 42);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('MenuScene');
      });
    });

    // Title
    this.add.text(cx, 42, 'THENNAKOON FLEET', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '17px',
      color: '#f1c40f',
      fontStyle: '800',
      letterSpacing: 1.5
    }).setOrigin(0.5).setDepth(10);

    // Coins Pill Top Right
    const data = storageService.getData();
    const coinPill = this.add.container(GAME_WIDTH - 65, 42);
    coinPill.setDepth(20);
    const coinBg = this.add.graphics();
    coinBg.fillStyle(0x0a192f, 0.9);
    coinBg.fillRoundedRect(-50, -16, 100, 32, 16);
    coinBg.lineStyle(1.5, 0xf1c40f, 0.6);
    coinBg.strokeRoundedRect(-50, -16, 100, 32, 16);

    const coinIcon = this.add.text(-34, 0, '🪙', { fontSize: '13px' }).setOrigin(0.5);
    this.coinsDisplayVal = this.add.text(4, 0, data.totalCoins.toLocaleString(), {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '13px',
      color: '#00b894',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    coinPill.add([coinBg, coinIcon, this.coinsDisplayVal]);
  }

  private createVehicleDisplay(): void {
    const cx = GAME_WIDTH / 2;

    // Vehicle Badge (e.g., 'FREE STARTER', 'VIP EXECUTIVE')
    this.badgeText = this.add.text(cx, 95, '', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '11px',
      color: '#f1c40f',
      fontStyle: '800',
      letterSpacing: 1,
      backgroundColor: '#0a192f',
      padding: { x: 10, y: 4 }
    }).setOrigin(0.5).setDepth(10);

    // Vehicle Title & Category
    this.vehicleNameText = this.add.text(cx, 130, '', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: '900'
    }).setOrigin(0.5).setDepth(10);

    this.categoryText = this.add.text(cx, 158, '', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '13px',
      color: '#00b894',
      fontStyle: '600'
    }).setOrigin(0.5).setDepth(10);

    // Car sprite
    this.carSprite = this.add.image(cx, 255, this.currentVehicle.textureKey);
    this.carSprite.setScale(2.2);
    this.carSprite.setDepth(5);

    // Floating tween
    this.tweens.add({
      targets: this.carSprite,
      y: 248,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Description text
    this.descText = this.add.text(cx, 345, '', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '12px',
      color: '#94a3b8',
      align: 'center',
      wordWrap: { width: 380 }
    }).setOrigin(0.5).setDepth(10);
  }

  private createStatsCard(): void {
    const cx = GAME_WIDTH / 2;
    const startY = 390;

    // Card background
    const bg = this.add.graphics();
    bg.fillStyle(0x0a192f, 0.85);
    bg.fillRoundedRect(cx - 190, startY, 380, 205, 18);
    bg.lineStyle(1.5, 0xffffff, 0.15);
    bg.strokeRoundedRect(cx - 190, startY, 380, 205, 18);
    bg.setDepth(6);

    // Title
    this.add.text(cx, startY + 22, 'PERFORMANCE METRICS', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '12px',
      color: '#f1c40f',
      fontStyle: '800',
      letterSpacing: 1
    }).setOrigin(0.5).setDepth(7);

    // Speed Row
    this.add.text(cx - 160, startY + 58, '⚡ TOP SPEED', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '12px',
      color: '#e2e8f0',
      fontStyle: '700'
    }).setDepth(7);

    this.speedValText = this.add.text(cx + 160, startY + 58, '', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '13px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(1, 0).setDepth(7);

    this.speedBar = this.add.graphics().setDepth(7);

    // Handling Row
    this.add.text(cx - 160, startY + 106, '🕹️ HANDLING', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '12px',
      color: '#e2e8f0',
      fontStyle: '700'
    }).setDepth(7);

    this.handlingValText = this.add.text(cx + 160, startY + 106, '', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '13px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(1, 0).setDepth(7);

    this.handlingBar = this.add.graphics().setDepth(7);

    // Fuel Efficiency Row
    this.add.text(cx - 160, startY + 154, '⛽ FUEL EFFICIENCY', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '12px',
      color: '#e2e8f0',
      fontStyle: '700'
    }).setDepth(7);

    this.fuelValText = this.add.text(cx + 160, startY + 154, '', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '13px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(1, 0).setDepth(7);

    this.fuelBar = this.add.graphics().setDepth(7);
  }

  private createNavigationControls(): void {
    const prevBtn = this.add.text(35, 255, '◀', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '32px',
      color: '#f1c40f',
      fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(25);
    prevBtn.setInteractive({ useHandCursor: true });
    prevBtn.on('pointerdown', () => this.navigateVehicle(-1));

    const nextBtn = this.add.text(GAME_WIDTH - 35, 255, '▶', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '32px',
      color: '#f1c40f',
      fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(25);
    nextBtn.setInteractive({ useHandCursor: true });
    nextBtn.on('pointerdown', () => this.navigateVehicle(1));
  }

  private createActionButton(): void {
    const cx = GAME_WIDTH / 2;
    const y = 635;

    this.actionBtnContainer = this.add.container(cx, y);
    this.actionBtnContainer.setDepth(20);

    this.actionBtnBg = this.add.graphics();
    this.actionBtnLabel = this.add.text(0, 0, '', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '15px',
      fontStyle: '800',
      letterSpacing: 0.5
    }).setOrigin(0.5);

    this.actionBtnContainer.add([this.actionBtnBg, this.actionBtnLabel]);

    const hit = this.add.rectangle(0, 0, 360, 52, 0xffffff, 0.001);
    hit.setInteractive({ useHandCursor: true });
    this.actionBtnContainer.add(hit);

    hit.on('pointerdown', () => {
      this.handleActionButtonClick();
    });
  }

  private navigateVehicle(direction: number): void {
    audioService.playButtonClick();
    this.currentIndex = (this.currentIndex + direction + VEHICLES.length) % VEHICLES.length;
    this.currentVehicle = VEHICLES[this.currentIndex];
    this.updateVehicleCard();
  }

  private updateVehicleCard(): void {
    const v = this.currentVehicle;
    const data = storageService.getData();
    const isUnlocked = data.unlockedVehicleIds.includes(v.id) || v.unlockedByDefault;
    const isSelected = data.selectedVehicleId === v.id;

    this.badgeText.setText(v.badge);
    this.vehicleNameText.setText(v.name);
    this.categoryText.setText(v.category);
    this.descText.setText(v.description);
    this.carSprite.setTexture(v.textureKey);

    // Update Stats Bars
    this.renderStatBar(this.speedBar, 390 + 78, v.stats.speed, 0xf1c40f);
    this.speedValText.setText(`${v.stats.speed}/100`);

    this.renderStatBar(this.handlingBar, 390 + 126, v.stats.handling, 0x00b894);
    this.handlingValText.setText(`${v.stats.handling}/100`);

    this.renderStatBar(this.fuelBar, 390 + 174, v.stats.fuelEfficiency, 0x38bdf8);
    this.fuelValText.setText(`${v.stats.fuelEfficiency}/100`);

    // Update Action Button
    this.actionBtnBg.clear();
    const w = 360;
    const h = 52;

    if (isSelected) {
      this.actionBtnBg.fillStyle(0x00b894, 1);
      this.actionBtnBg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      this.actionBtnLabel.setText('SELECTED FOR ROAD TRIP ✓');
      this.actionBtnLabel.setColor('#ffffff');
    } else if (isUnlocked) {
      this.actionBtnBg.fillStyle(0xf1c40f, 1);
      this.actionBtnBg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      this.actionBtnLabel.setText('SELECT THIS VEHICLE');
      this.actionBtnLabel.setColor('#06101e');
    } else {
      const canAfford = data.totalCoins >= v.price;
      if (canAfford) {
        this.actionBtnBg.fillStyle(0xf1c40f, 1);
        this.actionBtnBg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
        this.actionBtnLabel.setText(`UNLOCK – ${v.price.toLocaleString()} COINS`);
        this.actionBtnLabel.setColor('#06101e');
      } else {
        this.actionBtnBg.fillStyle(0x334155, 0.8);
        this.actionBtnBg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
        this.actionBtnBg.lineStyle(1.5, 0xef4444, 0.5);
        this.actionBtnBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
        this.actionBtnLabel.setText(`LOCKED • NEED ${v.price.toLocaleString()} COINS`);
        this.actionBtnLabel.setColor('#94a3b8');
      }
    }
  }

  private renderStatBar(graphics: Phaser.GameObjects.Graphics, y: number, value: number, color: number): void {
    const cx = GAME_WIDTH / 2;
    const startX = cx - 160;
    const totalWidth = 320;

    graphics.clear();
    // Background bar
    graphics.fillStyle(0x1e293b, 1);
    graphics.fillRoundedRect(startX, y, totalWidth, 8, 4);

    // Value bar
    const filledWidth = (value / 100) * totalWidth;
    graphics.fillStyle(color, 1);
    graphics.fillRoundedRect(startX, y, filledWidth, 8, 4);
  }

  private async handleActionButtonClick(): Promise<void> {
    const v = this.currentVehicle;
    const data = storageService.getData();
    const isUnlocked = data.unlockedVehicleIds.includes(v.id) || v.unlockedByDefault;
    const isSelected = data.selectedVehicleId === v.id;

    if (isSelected) {
      // Already selected, do pleasant feedback
      audioService.playButtonClick();
      return;
    }

    if (isUnlocked) {
      // Select vehicle
      audioService.playButtonClick();
      await storageService.selectVehicle(v.id);
      this.updateVehicleCard();
    } else {
      // Attempt unlock
      const canAfford = data.totalCoins >= v.price;
      if (canAfford) {
        audioService.playFuelPickupSound();
        const success = await storageService.unlockVehicle(v.id, v.price);
        if (success) {
          const freshData = storageService.getData();
          this.coinsDisplayVal.setText(freshData.totalCoins.toLocaleString());
          this.updateVehicleCard();
        }
      } else {
        // Can't afford
        audioService.playCollisionSound();
        const missing = v.price - data.totalCoins;
        this.showToast(`Need ${missing.toLocaleString()} more coins! Play more trips to earn.`);
      }
    }
  }

  private showToast(msg: string): void {
    const toast = document.getElementById('toast-alert');
    const toastText = document.getElementById('toast-text');
    if (toast && toastText) {
      toastText.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 2500);
    }
  }
}
