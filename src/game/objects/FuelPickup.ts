import Phaser from 'phaser';

export class FuelPickup extends Phaser.Physics.Arcade.Sprite {
  public restorePercent = 30;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'pickup_fuel');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(26, 32);
    body.setImmovable(true);

    this.setDepth(11);
  }

  public init(x: number, y: number, restorePercent = 30): void {
    this.setPosition(x, y);
    this.restorePercent = restorePercent;
    this.setActive(true);
    this.setVisible(true);
    this.setScale(1);
    this.alpha = 1;
  }

  public updateMotion(roadScrollSpeed: number, delta: number): void {
    this.y += (roadScrollSpeed * delta) / 1000;

    if (this.y > 900) {
      this.setActive(false);
      this.setVisible(false);
    }
  }

  public collectAnimation(): void {
    this.scene.tweens.add({
      targets: this,
      y: this.y - 50,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 300,
      onComplete: () => {
        this.setActive(false);
        this.setVisible(false);
      }
    });
  }
}
