import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../../config/gameConfig';
import { storageService } from '../../services/storageService';
import { audioService } from '../../services/audioService';
import { getVehicleById } from '../../config/vehicles';
import { COMPANY_CONFIG } from '../../config/company';

export class MenuScene extends Phaser.Scene {
  private bgRoadTiles: Phaser.GameObjects.TileSprite[] = [];
  private vehiclePreview!: Phaser.GameObjects.Image;

  constructor() {
    super({ key: 'MenuScene' });
  }

  public create(): void {
    this.cameras.main.fadeIn(300, 13, 27, 42);

    this.createCinematicBackground();
    this.createBrandingHeader();
    this.createStatsCard();
    this.createVehicleShowcaseMini();
    this.createMenuButtons();
    this.createFooter();

    // Check first launch tutorial
    const data = storageService.getData();
    if (!data.tutorialSeen) {
      this.time.delayedCall(400, () => {
        const modal = document.getElementById('tutorial-modal');
        if (modal) modal.classList.add('active');
      });
    }
  }

  private createCinematicBackground(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    // Deep scenic sky
    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x07111e).setDepth(0);

    // Distant mountain silhouette (Kadugannawa hills)
    const mountain1 = this.add.graphics();
    mountain1.fillStyle(0x132a48, 0.6);
    mountain1.beginPath();
    mountain1.moveTo(0, 380);
    mountain1.lineTo(120, 220);
    mountain1.lineTo(260, 350);
    mountain1.lineTo(390, 200);
    mountain1.lineTo(GAME_WIDTH, 360);
    mountain1.lineTo(GAME_WIDTH, GAME_HEIGHT);
    mountain1.lineTo(0, GAME_HEIGHT);
    mountain1.closePath();
    mountain1.fill();
    mountain1.setDepth(1);

    // Scrolling road lane
    const road = this.add.tileSprite(cx, cy, 260, GAME_HEIGHT, 'road_asphalt');
    road.setDepth(2);
    this.bgRoadTiles.push(road);

    // Decorative side palms
    for (let y = 50; y < GAME_HEIGHT; y += 140) {
      const p1 = this.add.image(50, y, 'scenery_palm').setScale(0.95);
      const p2 = this.add.image(GAME_WIDTH - 50, y + 70, 'scenery_palm').setScale(0.95).setFlipX(true);
      p1.setDepth(3);
      p2.setDepth(3);
    }
  }

  private createBrandingHeader(): void {
    const cx = GAME_WIDTH / 2;

    // Sri Lanka decorative ribbon
    this.add.rectangle(cx, 0, GAME_WIDTH, 6, 0xf1c40f).setDepth(10);
    this.add.rectangle(cx, 6, GAME_WIDTH, 4, 0x00b894).setDepth(10);

    // Company Tag
    this.add.text(cx, 42, COMPANY_CONFIG.companyName.toUpperCase(), {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '14px',
      color: '#f1c40f',
      fontStyle: '800',
      letterSpacing: 2
    }).setOrigin(0.5).setDepth(10);

    // Main Game Title
    const title = this.add.text(cx, 75, 'SRI LANKA ROAD TRIP', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '25px',
      color: '#ffffff',
      fontStyle: '900',
      stroke: '#06101e',
      strokeThickness: 5,
      letterSpacing: 1
    }).setOrigin(0.5).setDepth(10);

    // Subtitle
    this.add.text(cx, 105, COMPANY_CONFIG.tagline, {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '12px',
      color: '#00b894',
      fontStyle: '600'
    }).setOrigin(0.5).setDepth(10);

    // Subtle breathing animation on title
    this.tweens.add({
      targets: title,
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  private createStatsCard(): void {
    const cx = GAME_WIDTH / 2;
    const data = storageService.getData();

    // Stats bar background
    const bg = this.add.graphics();
    bg.fillStyle(0x0a192f, 0.85);
    bg.fillRoundedRect(cx - 190, 128, 380, 52, 14);
    bg.lineStyle(1.5, 0xf1c40f, 0.4);
    bg.strokeRoundedRect(cx - 190, 128, 380, 52, 14);
    bg.setDepth(10);

    // High Score Box
    this.add.text(cx - 100, 142, '🏆 BEST SCORE', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '11px',
      color: '#94a3b8',
      fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(11);

    this.add.text(cx - 100, 162, data.highScore.toLocaleString(), {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '18px',
      color: '#f1c40f',
      fontStyle: '800'
    }).setOrigin(0.5).setDepth(11);

    // Divider Line
    this.add.rectangle(cx, 154, 1.5, 36, 0xffffff, 0.15).setDepth(11);

    // Coins Box
    this.add.text(cx + 100, 142, '🪙 TOTAL COINS', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '11px',
      color: '#94a3b8',
      fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(11);

    this.add.text(cx + 100, 162, data.totalCoins.toLocaleString(), {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '18px',
      color: '#00b894',
      fontStyle: '800'
    }).setOrigin(0.5).setDepth(11);
  }

  private createVehicleShowcaseMini(): void {
    const cx = GAME_WIDTH / 2;
    const cy = 295;
    const data = storageService.getData();
    const currentVehicle = getVehicleById(data.selectedVehicleId);

    // Showroom Box
    const box = this.add.graphics();
    box.fillStyle(0x0a192f, 0.7);
    box.fillRoundedRect(cx - 190, 195, 380, 190, 16);
    box.lineStyle(1.5, 0xffffff, 0.15);
    box.strokeRoundedRect(cx - 190, 195, 380, 190, 16);
    box.setDepth(5);

    // Vehicle preview sprite
    this.vehiclePreview = this.add.image(cx, cy, currentVehicle.textureKey);
    this.vehiclePreview.setScale(1.4);
    this.vehiclePreview.setDepth(6);

    // Vehicle Name & Badge
    this.add.text(cx, 355, `${currentVehicle.name} • ${currentVehicle.category}`, {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '13px',
      color: '#ffffff',
      fontStyle: '700'
    }).setOrigin(0.5).setDepth(7);

    // Route Badge
    this.add.text(cx, 215, 'ROUTE 1: COLOMBO ➔ KANDY (120 KM)', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '11px',
      color: '#f1c40f',
      fontStyle: '800',
      letterSpacing: 0.5
    }).setOrigin(0.5).setDepth(7);
  }

  private createMenuButtons(): void {
    const cx = GAME_WIDTH / 2;

    // 1. PLAY BUTTON (Primary Gold Action)
    this.createCustomButton(cx, 440, 360, 56, '▶  START ROAD TRIP', 0xf1c40f, 0x06101e, () => {
      audioService.playButtonClick();
      this.cameras.main.fadeOut(300, 13, 27, 42);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameScene');
      });
    });

    // 2. VEHICLES SHOWROOM BUTTON
    this.createCustomButton(cx, 512, 360, 50, '🚗  THENNAKOON FLEET', 0x00b894, 0xffffff, () => {
      audioService.playButtonClick();
      this.cameras.main.fadeOut(250, 13, 27, 42);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('VehicleScene');
      });
    });

    // 3. ROW: HOW TO PLAY & SETTINGS
    this.createCustomButton(cx - 95, 578, 170, 46, '📖  HOW TO PLAY', 0x1e293b, 0xffffff, () => {
      audioService.playButtonClick();
      const modal = document.getElementById('tutorial-modal');
      if (modal) modal.classList.add('active');
    });

    this.createCustomButton(cx + 95, 578, 170, 46, '⚙️  SETTINGS', 0x1e293b, 0xffffff, () => {
      audioService.playButtonClick();
      const modal = document.getElementById('settings-modal');
      if (modal) modal.classList.add('active');
    });
  }

  private createCustomButton(
    x: number,
    y: number,
    w: number,
    h: number,
    text: string,
    bgColor: number,
    textColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    container.setDepth(20);

    const bg = this.add.graphics();
    bg.fillStyle(bgColor, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);

    if (bgColor === 0x1e293b) {
      bg.lineStyle(1.5, 0xffffff, 0.2);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    }

    const label = this.add.text(0, 0, text, {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: h > 50 ? '16px' : '13px',
      color: textColor === 0xffffff ? '#ffffff' : '#06101e',
      fontStyle: '800',
      letterSpacing: 0.5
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

  private createFooter(): void {
    const cx = GAME_WIDTH / 2;

    this.add.text(cx, GAME_HEIGHT - 35, 'Official Game of Thennakoon Tours (Pvt) Ltd', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '11px',
      color: '#64748b',
      fontStyle: '500'
    }).setOrigin(0.5).setDepth(10);

    this.add.text(cx, GAME_HEIGHT - 18, 'Colombo • Kandy • Sigiriya • Ella • Yala • Galle', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '9px',
      color: '#475569'
    }).setOrigin(0.5).setDepth(10);
  }

  public update(): void {
    // Scroll background highway gently
    this.bgRoadTiles.forEach((tile) => {
      tile.tilePositionY -= 3;
    });
  }
}
