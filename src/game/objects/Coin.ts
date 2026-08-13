import Phaser from 'phaser';

export class Coin extends Phaser.Physics.Arcade.Sprite {
  public value = 10;
  private spinTimer = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'pickup_coin');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCircle(14, 2, 2);
    body.setImmovable(true);

    this.setDepth(11);
  }

  public init(x: number, y: number, value = 10): void {
    this.setPosition(x, y);
    this.value = value;
    this.setActive(true);
    this.setVisible(true);
    this.setScale(1);
    this.alpha = 1;
    this.spinTimer = Phaser.Math.Between(0, 100);
  }

  public updateMotion(roadScrollSpeed: number, delta: number): void {
    this.y += (roadScrollSpeed * delta) / 1000;
    this.spinTimer += delta * 0.005;
    // Gentle bobbing / shine scale
    this.scaleX = 0.8 + 0.2 * Math.sin(this.spinTimer * 5);

    if (this.y > 900) {
      this.setActive(false);
      this.setVisible(false);
    }
  }

  public collectAnimation(): void {
    this.scene.tweens.add({
      targets: this,
      y: this.y - 40,
      scaleX: 1.4,
      scaleY: 1.4,
      alpha: 0,
      duration: 250,
      onComplete: () => {
        this.setActive(false);
        this.setVisible(false);
      }
    });
  }
}
