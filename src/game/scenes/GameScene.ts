import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, ROAD_CONFIG, GAMEPLAY_CONFIG } from '../../config/gameConfig';
import { DEFAULT_ROUTE, CheckpointConfig } from '../../config/routes';
import { getVehicleById } from '../../config/vehicles';
import { storageService } from '../../services/storageService';
import { audioService } from '../../services/audioService';
import { PlayerVehicle } from '../objects/PlayerVehicle';
import { TrafficVehicle } from '../objects/TrafficVehicle';
import { Coin } from '../objects/Coin';
import { FuelPickup } from '../objects/FuelPickup';
import { TrafficSystem } from '../systems/TrafficSystem';
import { ProgressSystem } from '../systems/ProgressSystem';
import { TouchControls } from '../systems/TouchControls';

export class GameScene extends Phaser.Scene {
  private player!: PlayerVehicle;
  private trafficSystem!: TrafficSystem;
  private progressSystem!: ProgressSystem;
  private touchControls!: TouchControls;

  private roadTiles: Phaser.GameObjects.TileSprite[] = [];
  private leftCurbTiles: Phaser.GameObjects.TileSprite[] = [];
  private rightCurbTiles: Phaser.GameObjects.TileSprite[] = [];

  // Keyboard controls
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyEsc!: Phaser.Input.Keyboard.Key;

  // Fog emitter for Kadugannawa Pass
  private fogParticles?: Phaser.GameObjects.Particles.ParticleEmitter;
  private isFogActive = false;

  // HUD Elements
  private hudContainer!: Phaser.GameObjects.Container;
  private scoreText!: Phaser.GameObjects.Text;
  private distanceText!: Phaser.GameObjects.Text;
  private speedText!: Phaser.GameObjects.Text;
  private coinsText!: Phaser.GameObjects.Text;
  private heartsText!: Phaser.GameObjects.Text;
  private fuelBarGraphics!: Phaser.GameObjects.Graphics;
  private fuelText!: Phaser.GameObjects.Text;
  private lowFuelBanner!: Phaser.GameObjects.Container;
  private progressPin!: Phaser.GameObjects.Text;
  private progressBarFill!: Phaser.GameObjects.Graphics;

  // Checkpoint Banner
  private checkpointBannerContainer!: Phaser.GameObjects.Container;
  private checkpointBannerText!: Phaser.GameObjects.Text;

  // Pause Menu
  private isGamePaused = false;
  private pauseContainer!: Phaser.GameObjects.Container;

  private currentRoadScrollSpeed = GAMEPLAY_CONFIG.baseScrollSpeed;

  constructor() {
    super({ key: 'GameScene' });
  }

  public create(): void {
    this.cameras.main.fadeIn(250, 13, 27, 42);
    this.isGamePaused = false;
    this.isFogActive = false;

    const data = storageService.getData();
    const activeVehicle = getVehicleById(data.selectedVehicleId);

    // Initialize systems
    this.progressSystem = new ProgressSystem(DEFAULT_ROUTE, activeVehicle);
    this.trafficSystem = new TrafficSystem(this);

    // Hook progress system events
    this.setupProgressEvents();

    // Create World & Road
    this.createRoadEnvironment();

    // Create Player Vehicle
    this.player = new PlayerVehicle(this, 240, GAME_HEIGHT - 170, activeVehicle);

    // Create Fog System
    this.createFogSystem();

    // Setup Collisions
    this.setupCollisions();

    // Create Controls
    this.setupControls();

    // Create HUD
    this.createHUD();

    // Create Pause Overlay
    this.createPauseMenu();

    // Create Checkpoint Banner Overlay
    this.createCheckpointBanner();

    // Start Audio
    audioService.startEngineSound();
  }

  private createRoadEnvironment(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    // Green Verge / Mountain background on sides
    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x064e3b).setDepth(0);

    // Deep Highway Road Asphalt
    const road = this.add.tileSprite(cx, cy, ROAD_CONFIG.width, GAME_HEIGHT, 'road_asphalt');
    road.setDepth(2);
    this.roadTiles.push(road);

    // Curbs on left and right edge
    const curbLeft = this.add.tileSprite(ROAD_CONFIG.minX - 5, cy, 12, GAME_HEIGHT, 'road_curb');
    const curbRight = this.add.tileSprite(ROAD_CONFIG.maxX + 5, cy, 12, GAME_HEIGHT, 'road_curb');
    curbLeft.setDepth(3);
    curbRight.setDepth(3);
    this.leftCurbTiles.push(curbLeft);
    this.rightCurbTiles.push(curbRight);
  }

  private createFogSystem(): void {
    // Kadugannawa Pass particle fog
    const particles = this.add.particles(0, 0, 'particle_fog', {
      x: { min: 0, max: GAME_WIDTH },
      y: -20,
      lifespan: 3500,
      speedY: { min: 80, max: 180 },
      speedX: { min: -20, max: 20 },
      scale: { start: 0.8, end: 2.2 },
      alpha: { start: 0.4, end: 0 },
      frequency: 180,
      emitting: false
    });
    particles.setDepth(30);
    this.fogParticles = particles;
  }

  private setupCollisions(): void {
    // Player vs Traffic
    this.physics.add.overlap(this.player, this.trafficSystem.trafficGroup, (_playerObj, trafficObj) => {
      if (this.player.isInvulnerable) return;

      const tv = trafficObj as TrafficVehicle;
      if (!tv.active) return;

      audioService.playCollisionSound();
      this.cameras.main.shake(200, 0.015);

      // Hit animation & temporary invulnerability
      this.player.triggerHit();

      // Deduct life
      this.progressSystem.deductLife();
    });

    // Player vs Coins
    this.physics.add.overlap(this.player, this.trafficSystem.coinsGroup, (_playerObj, coinObj) => {
      const coin = coinObj as Coin;
      if (!coin.active) return;

      audioService.playCoinSound();
      this.progressSystem.addCoin(coin.value);
      coin.collectAnimation();
    });

    // Player vs Fuel
    this.physics.add.overlap(this.player, this.trafficSystem.fuelGroup, (_playerObj, fuelObj) => {
      const fuel = fuelObj as FuelPickup;
      if (!fuel.active) return;

      audioService.playFuelPickupSound();
      this.progressSystem.refillFuel(fuel.restorePercent);
      fuel.collectAnimation();

      // Flash green feedback
      this.tweens.add({
        targets: this.player,
        tint: 0x00b894,
        duration: 120,
        yoyo: true,
        repeat: 1,
        onComplete: () => {
          this.player.clearTint();
        }
      });
    });
  }

  private setupControls(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyEsc = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

      this.keySpace.on('down', () => this.togglePause());
      this.keyEsc.on('down', () => this.togglePause());
    }

    // Touch controls
    this.touchControls = new TouchControls(this);
  }

  private createHUD(): void {
    this.hudContainer = this.add.container(0, 0);
    this.hudContainer.setDepth(50);
    this.hudContainer.setScrollFactor(0);

    const cx = GAME_WIDTH / 2;

    // Top HUD Bar Glass
    const topBar = this.add.graphics();
    topBar.fillStyle(0x0a192f, 0.9);
    topBar.fillRoundedRect(10, 8, GAME_WIDTH - 20, 72, 14);
    topBar.lineStyle(1.5, 0xffffff, 0.15);
    topBar.strokeRoundedRect(10, 8, GAME_WIDTH - 20, 72, 14);
    this.hudContainer.add(topBar);

    // Score & Distance
    this.scoreText = this.add.text(24, 18, 'SCORE: 0', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '13px',
      color: '#f1c40f',
      fontStyle: '800'
    });

    this.distanceText = this.add.text(24, 38, '0.0 / 120 KM', {
      fontFamily: 'Plus Jakarta Sans, Arial, sans-serif',
      fontSize: '12px',
      color: '#e2e8f0',
      fontStyle: '700'
    });

    this.speedText = this.add.text(24, 56, '75 KM/H', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '11px',
      color: '#00b894',
      fontStyle: 'bold'
    });

    // Coins & Lives Center-Right
    this.coinsText = this.add.text(cx + 20, 18, '🪙 0', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '13px',
      color: '#f1c40f',
      fontStyle: '800'
    });

    this.heartsText = this.add.text(cx + 20, 38, '❤️ ❤️ ❤️', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '12px'
    });

    // Fuel Bar
    const fuelBg = this.add.graphics();
    fuelBg.fillStyle(0x1e293b, 1);
    fuelBg.fillRoundedRect(cx + 20, 58, 80, 10, 5);
    this.hudContainer.add(fuelBg);

    this.fuelBarGraphics = this.add.graphics();
    this.hudContainer.add(this.fuelBarGraphics);

    this.fuelText = this.add.text(cx + 105, 56, '100%', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '10px',
      color: '#ffffff',
      fontStyle: 'bold'
    });

    // Pause Button in Top Right
    const pauseBtn = this.add.container(GAME_WIDTH - 38, 44);
    const pauseBg = this.add.graphics();
    pauseBg.fillStyle(0x1e293b, 0.9);
    pauseBg.fillRoundedRect(-18, -18, 36, 36, 10);
    pauseBg.lineStyle(1.5, 0xffffff, 0.2);
    pauseBg.strokeRoundedRect(-18, -18, 36, 36, 10);
    const pauseIcon = this.add.text(0, 0, '⏸️', { fontSize: '14px' }).setOrigin(0.5);
    pauseBtn.add([pauseBg, pauseIcon]);

    const hit = this.add.rectangle(0, 0, 42, 42, 0xffffff, 0.001);
    hit.setInteractive({ useHandCursor: true });
    pauseBtn.add(hit);
    hit.on('pointerdown', () => this.togglePause());

    this.hudContainer.add([
      this.scoreText,
      this.distanceText,
      this.speedText,
      this.coinsText,
      this.heartsText,
      this.fuelText,
      pauseBtn
    ]);

    // Route Mini Progress Bar at bottom of Top Bar
    this.createMiniRouteBar();

    // Low Fuel Warning Banner (Hidden by default)
    this.createLowFuelBanner();
  }

  private createMiniRouteBar(): void {
    const startX = 24;
    const totalW = GAME_WIDTH - 48;
    const y = 88;

    // Track line
    const track = this.add.graphics();
    track.fillStyle(0x0a192f, 0.7);
    track.fillRoundedRect(startX, y, totalW, 6, 3);
    track.lineStyle(1, 0xffffff, 0.1);
    track.strokeRoundedRect(startX, y, totalW, 6, 3);
    this.hudContainer.add(track);

    this.progressBarFill = this.add.graphics();
    this.hudContainer.add(this.progressBarFill);

    // Car pin marker
    this.progressPin = this.add.text(startX, y - 6, '🚙', { fontSize: '11px' }).setOrigin(0.5);
    this.hudContainer.add(this.progressPin);
  }

  private createLowFuelBanner(): void {
    const cx = GAME_WIDTH / 2;
    this.lowFuelBanner = this.add.container(cx, 130);
    this.lowFuelBanner.setDepth(60);
    this.lowFuelBanner.setVisible(false);

    const bg = this.add.graphics();
    bg.fillStyle(0xdc2626, 0.9);
    bg.fillRoundedRect(-90, -16, 180, 32, 16);
    bg.lineStyle(2, 0xfef08a, 1);
    bg.strokeRoundedRect(-90, -16, 180, 32, 16);

    const label = this.add.text(0, 0, '⚠️ LOW FUEL! REFUEL', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '11px',
      color: '#ffffff',
      fontStyle: '900',
      letterSpacing: 0.5
    }).setOrigin(0.5);

    this.lowFuelBanner.add([bg, label]);

    // Blinking tween
    this.tweens.add({
      targets: this.lowFuelBanner,
      alpha: 0.3,
      duration: 350,
      yoyo: true,
      repeat: -1
    });
  }

  private createCheckpointBanner(): void {
    const cx = GAME_WIDTH / 2;
    this.checkpointBannerContainer = this.add.container(cx, 160);
    this.checkpointBannerContainer.setDepth(70);
    this.checkpointBannerContainer.setAlpha(0);

    const bg = this.add.graphics();
    bg.fillStyle(0x0a192f, 0.95);
    bg.fillRoundedRect(-160, -22, 320, 44, 14);
    bg.lineStyle(2, 0xf1c40f, 0.8);
    bg.strokeRoundedRect(-160, -22, 320, 44, 14);

    this.checkpointBannerText = this.add.text(0, 0, '', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '13px',
      color: '#f1c40f',
      fontStyle: '800',
      letterSpacing: 0.5
    }).setOrigin(0.5);

    this.checkpointBannerContainer.add([bg, this.checkpointBannerText]);
  }

  private createPauseMenu(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.pauseContainer = this.add.container(0, 0);
    this.pauseContainer.setDepth(150);
    this.pauseContainer.setVisible(false);

    // Dim backdrop
    const dim = this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x06101e, 0.85);
    dim.setInteractive(); // Blocks touch clicks behind
    this.pauseContainer.add(dim);

    // Pause Card
    const card = this.add.graphics();
    card.fillStyle(0x0d1b2a, 0.98);
    card.fillRoundedRect(cx - 160, cy - 170, 320, 340, 20);
    card.lineStyle(2, 0xf1c40f, 0.5);
    card.strokeRoundedRect(cx - 160, cy - 170, 320, 340, 20);
    this.pauseContainer.add(card);

    const title = this.add.text(cx, cy - 130, 'PAUSED', {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '24px',
      color: '#f1c40f',
      fontStyle: '900',
      letterSpacing: 2
    }).setOrigin(0.5);
    this.pauseContainer.add(title);

    // RESUME BUTTON
    this.createPauseBtn(cx, cy - 60, 260, 46, '▶  RESUME TRIP', 0x00b894, '#ffffff', () => this.togglePause());

    // RESTART BUTTON
    this.createPauseBtn(cx, cy, 260, 46, '🔄  RESTART TRIP', 0x1e293b, '#ffffff', () => {
      audioService.playButtonClick();
      this.scene.restart();
    });

    // SETTINGS BUTTON
    this.createPauseBtn(cx, cy + 60, 260, 46, '⚙️  SETTINGS', 0x1e293b, '#ffffff', () => {
      audioService.playButtonClick();
      const modal = document.getElementById('settings-modal');
      if (modal) modal.classList.add('active');
    });

    // EXIT TO HOME BUTTON
    this.createPauseBtn(cx, cy + 120, 260, 46, '🏠  EXIT TO HOME', 0xdc2626, '#ffffff', () => {
      audioService.playButtonClick();
      audioService.stopEngineSound();
      this.cameras.main.fadeOut(250, 13, 27, 42);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('MenuScene');
      });
    });
  }

  private createPauseBtn(
    x: number,
    y: number,
    w: number,
    h: number,
    text: string,
    bgColor: number,
    textColor: string,
    onClick: () => void
  ): void {
    const btn = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(bgColor, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    if (bgColor === 0x1e293b) {
      bg.lineStyle(1.5, 0xffffff, 0.2);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    }
    const label = this.add.text(0, 0, text, {
      fontFamily: 'Outfit, Arial, sans-serif',
      fontSize: '14px',
      color: textColor,
      fontStyle: '800'
    }).setOrigin(0.5);
    btn.add([bg, label]);

    const hit = this.add.rectangle(0, 0, w, h, 0xffffff, 0.001);
    hit.setInteractive({ useHandCursor: true });
    btn.add(hit);
    hit.on('pointerdown', () => {
      btn.setScale(0.96);
    });
    hit.on('pointerup', () => {
      btn.setScale(1);
      onClick();
    });
    hit.on('pointerout', () => {
      btn.setScale(1);
    });

    this.pauseContainer.add(btn);
  }

  private togglePause(): void {
    audioService.playButtonClick();
    this.isGamePaused = !this.isGamePaused;

    if (this.isGamePaused) {
      this.physics.pause();
      this.pauseContainer.setVisible(true);
      audioService.stopEngineSound();
    } else {
      this.physics.resume();
      this.pauseContainer.setVisible(false);
      audioService.startEngineSound();
    }
  }

  private setupProgressEvents(): void {
    this.progressSystem.onCheckpointReached = (cp: CheckpointConfig) => {
      audioService.playCheckpointSound();
      this.displayCheckpointBanner(cp.welcomeMessage);

      // Trigger Kadugannawa mountain fog if designated
      if (cp.hasFog && this.fogParticles && !this.isFogActive) {
        this.isFogActive = true;
        this.fogParticles.start();
      } else if (!cp.hasFog && this.fogParticles && this.isFogActive) {
        this.isFogActive = false;
        this.fogParticles.stop();
      }
    };

    this.progressSystem.onLowFuelWarning = () => {
      audioService.triggerHaptic(300);
      this.lowFuelBanner.setVisible(true);
    };

    this.progressSystem.onTripCompleted = () => {
      this.handleTripFinished(true, 'destination_reached');
    };

    this.progressSystem.onGameOver = (reason) => {
      this.handleTripFinished(false, reason);
    };
  }

  private displayCheckpointBanner(msg: string): void {
    this.checkpointBannerText.setText(msg);
    this.tweens.killTweensOf(this.checkpointBannerContainer);

    this.tweens.add({
      targets: this.checkpointBannerContainer,
      alpha: 1,
      y: 160,
      duration: 300,
      hold: 2200,
      yoyo: true,
      onComplete: () => {
        this.checkpointBannerContainer.setAlpha(0);
      }
    });
  }

  private async handleTripFinished(success: boolean, reason: string): Promise<void> {
    audioService.stopEngineSound();
    this.physics.pause();

    const state = this.progressSystem.getState(this.currentRoadScrollSpeed);

    // Record save progress
    await storageService.recordTripFinished(state.score, state.distanceKm, state.coinsCollected);

    this.cameras.main.fadeOut(350, 13, 27, 42);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('ResultScene', {
        success,
        reason,
        distanceKm: state.distanceKm,
        score: state.score,
        coinsCollected: state.coinsCollected,
        vehicle: this.player.vehicleConfig
      });
    });
  }

  public update(time: number, delta: number): void {
    if (this.isGamePaused) return;

    const deltaSeconds = delta / 1000;

    // 1. READ INPUTS
    let steerDir: 'left' | 'right' | 'none' = 'none';
    let isBraking = false;

    if (this.cursors.left?.isDown || this.keyA?.isDown || this.touchControls.isLeftPressed) {
      steerDir = 'left';
    } else if (this.cursors.right?.isDown || this.keyD?.isDown || this.touchControls.isRightPressed) {
      steerDir = 'right';
    }

    if (this.cursors.down?.isDown || this.keyS?.isDown || this.touchControls.isBrakePressed) {
      isBraking = true;
    }

    // 2. STEER & BRAKE PLAYER
    this.player.steer(steerDir);
    this.player.setBraking(isBraking);

    // 3. ROAD SCROLL SPEED CALCULATION
    const baseSpeed = GAMEPLAY_CONFIG.baseScrollSpeed * (0.85 + (this.player.vehicleConfig.stats.speed / 100) * 0.35);
    const targetScrollSpeed = isBraking ? baseSpeed * GAMEPLAY_CONFIG.brakingSpeedMultiplier : baseSpeed;
    this.currentRoadScrollSpeed = Phaser.Math.Linear(this.currentRoadScrollSpeed, targetScrollSpeed, 0.15);

    // Update audio engine pitch with speed
    audioService.updateEnginePitch(this.currentRoadScrollSpeed / GAMEPLAY_CONFIG.maxScrollSpeed);

    // Scroll road and curbs
    const scrollDelta = (this.currentRoadScrollSpeed * delta) / 1000;
    this.roadTiles.forEach((tile) => {
      tile.tilePositionY -= scrollDelta;
    });
    this.leftCurbTiles.forEach((tile) => {
      tile.tilePositionY -= scrollDelta;
    });
    this.rightCurbTiles.forEach((tile) => {
      tile.tilePositionY -= scrollDelta;
    });

    // 4. UPDATE PROGRESS SYSTEM
    this.progressSystem.update(deltaSeconds, this.currentRoadScrollSpeed, isBraking);

    // 5. UPDATE TRAFFIC & PICKUPS
    this.trafficSystem.update(time, delta, this.currentRoadScrollSpeed, this.progressSystem.tripElapsedTime);

    // 6. UPDATE HUD
    this.updateHUDDisplay();
  }

  private updateHUDDisplay(): void {
    const state = this.progressSystem.getState(this.currentRoadScrollSpeed);

    this.scoreText.setText(`SCORE: ${state.score.toLocaleString()}`);
    this.distanceText.setText(`${state.distanceKm.toFixed(1)} / 120 KM`);
    this.speedText.setText(`${state.currentSpeedKmh} KM/H`);
    this.coinsText.setText(`🪙 ${state.coinsCollected}`);

    // Hearts
    let heartsStr = '';
    for (let i = 0; i < state.lives; i++) {
      heartsStr += '❤️ ';
    }
    this.heartsText.setText(heartsStr.trim() || '🖤 🖤 🖤');

    // Fuel Bar
    this.fuelBarGraphics.clear();
    const fuelColor = state.fuelPercent <= 20 ? 0xdc2626 : state.fuelPercent <= 40 ? 0xf59e0b : 0x00b894;
    this.fuelBarGraphics.fillStyle(fuelColor, 1);
    this.fuelBarGraphics.fillRoundedRect(GAME_WIDTH / 2 + 20, 58, 80 * (state.fuelPercent / 100), 10, 5);
    this.fuelText.setText(`${state.fuelPercent}%`);

    // Hide / show low fuel alert
    if (state.fuelPercent > 20 && this.lowFuelBanner.visible) {
      this.lowFuelBanner.setVisible(false);
    }

    // Mini Route Progress Bar
    const startX = 24;
    const totalW = GAME_WIDTH - 48;
    const fillW = (state.progressPercent / 100) * totalW;

    this.progressBarFill.clear();
    this.progressBarFill.fillStyle(0xf1c40f, 1);
    this.progressBarFill.fillRoundedRect(startX, 88, fillW, 6, 3);

    this.progressPin.setX(startX + fillW);
  }
}
