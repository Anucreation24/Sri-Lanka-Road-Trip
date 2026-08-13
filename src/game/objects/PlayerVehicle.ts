import Phaser from 'phaser';
import { VehicleConfig } from '../../config/vehicles';
import { GAMEPLAY_CONFIG, ROAD_CONFIG, GAME_HEIGHT } from '../../config/gameConfig';

export class PlayerVehicle extends Phaser.Physics.Arcade.Sprite {
  public vehicleConfig: VehicleConfig;
  public isInvulnerable = false;
  public isBraking = false;
  private invulnerabilityTimer: Phaser.Time.TimerEvent | null = null;
  private flashTween: Phaser.Tweens.Tween | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number, config: VehicleConfig) {
    super(scene, x, y, config.textureKey);

    this.vehicleConfig = config;
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Setup physics body
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(false);
    body.setSize(config.width * 0.85, config.length * 0.85);
    body.setOffset(config.width * 0.075, config.length * 0.075);
    body.setImmovable(true);

    this.setDepth(15);
  }

  public updateVehicleConfig(newConfig: VehicleConfig): void {
    this.vehicleConfig = newConfig;
    this.setTexture(newConfig.textureKey);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(newConfig.width * 0.85, newConfig.length * 0.85);
    body.setOffset(newConfig.width * 0.075, newConfig.length * 0.075);
  }

  public steer(direction: 'left' | 'right' | 'none'): void {
    const handlingMultiplier = 0.5 + (this.vehicleConfig.stats.handling / 100) * 0.7; // 0.85 to 1.2
    const speed = GAMEPLAY_CONFIG.steeringBaseSpeed * handlingMultiplier;

    const body = this.body as Phaser.Physics.Arcade.Body;

    if (direction === 'left') {
      body.setVelocityX(-speed);
      this.setAngle(Phaser.Math.Linear(this.angle, -6, 0.2));
    } else if (direction === 'right') {
      body.setVelocityX(speed);
      this.setAngle(Phaser.Math.Linear(this.angle, 6, 0.2));
    } else {
      body.setVelocityX(Phaser.Math.Linear(body.velocity.x, 0, 0.2));
      this.setAngle(Phaser.Math.Linear(this.angle, 0, 0.2));
    }

    // Clamp inside road boundaries
    const halfWidth = this.vehicleConfig.width / 2;
    if (this.x - halfWidth < ROAD_CONFIG.minX) {
      this.x = ROAD_CONFIG.minX + halfWidth;
      body.setVelocityX(0);
    } else if (this.x + halfWidth > ROAD_CONFIG.maxX) {
      this.x = ROAD_CONFIG.maxX - halfWidth;
      body.setVelocityX(0);
    }
  }

  public setBraking(braking: boolean): void {
    this.isBraking = braking;
  }

  public triggerHit(durationMs = GAMEPLAY_CONFIG.invincibilityDurationMs): void {
    if (this.isInvulnerable) return;

    this.isInvulnerable = true;

    // Flash animation
    this.flashTween = this.scene.tweens.add({
      targets: this,
      alpha: 0.3,
      duration: 100,
      yoyo: true,
      repeat: Math.floor(durationMs / 200),
      onComplete: () => {
        this.alpha = 1;
      }
    });

    if (this.invulnerabilityTimer) {
      this.invulnerabilityTimer.remove();
    }

    this.invulnerabilityTimer = this.scene.time.delayedCall(durationMs, () => {
      this.isInvulnerable = false;
      this.alpha = 1;
      if (this.flashTween) {
        this.flashTween.stop();
        this.flashTween = null;
      }
    });
  }

  public resetPosition(): void {
    this.setPosition(240, GAME_HEIGHT - 160);
    this.setAngle(0);
    if (this.body) {
      (this.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    }
  }
}
