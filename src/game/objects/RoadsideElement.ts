import Phaser from 'phaser';

export type RoadsideType =
  | 'scenery_palm'
  | 'scenery_tree_bush'
  | 'scenery_rock'
  | 'billboard_thennakoon_1'
  | 'billboard_thennakoon_2'
  | 'billboard_sigiriya'
  | 'sign_elephant'
  | 'sign_train'
  | 'sign_speed';

export class RoadsideElement extends Phaser.GameObjects.Sprite {
  public roadsideType: RoadsideType = 'scenery_palm';
  public side: 'left' | 'right' = 'left';

  constructor(scene: Phaser.Scene, x: number, y: number, type: RoadsideType) {
    super(scene, x, y, type);
    this.roadsideType = type;
    scene.add.existing(this);
    this.setDepth(5);
  }

  public init(x: number, y: number, type: RoadsideType, side: 'left' | 'right', scale = 1): void {
    this.roadsideType = type;
    this.side = side;
    this.setTexture(type);
    this.setPosition(x, y);
    this.setScale(scale);
    this.setActive(true);
    this.setVisible(true);

    if (side === 'right' && (type === 'scenery_palm' || type === 'scenery_tree_bush')) {
      this.setFlipX(true);
    } else {
      this.setFlipX(false);
    }
  }

  public updateMotion(roadScrollSpeed: number, delta: number): void {
    this.y += (roadScrollSpeed * delta) / 1000;

    if (this.y > 950) {
      this.setActive(false);
      this.setVisible(false);
    }
  }
}
