import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config/gameConfig';

export class TouchControls {
  private scene: Phaser.Scene;
  public isLeftPressed = false;
  public isRightPressed = false;
  public isBrakePressed = false;

  private leftBtnContainer!: Phaser.GameObjects.Container;
  private rightBtnContainer!: Phaser.GameObjects.Container;
  private brakeBtnContainer!: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.createControls();
  }

  private createControls(): void {
    const bottomY = GAME_HEIGHT - 75;

    // LEFT BUTTON
    this.leftBtnContainer = this.createButton(
      75,
      bottomY,
      60,
      '◀',
      'STEER LEFT',
      () => (this.isLeftPressed = true),
      () => (this.isLeftPressed = false)
    );

    // RIGHT BUTTON
    this.rightBtnContainer = this.createButton(
      205,
      bottomY,
      60,
      '▶',
      'STEER RIGHT',
      () => (this.isRightPressed = true),
      () => (this.isRightPressed = false)
    );

    // BRAKE BUTTON
    this.brakeBtnContainer = this.createBrakeButton(
      GAME_WIDTH - 85,
      bottomY,
      70,
      '🛑',
      'BRAKE',
      () => (this.isBrakePressed = true),
      () => (this.isBrakePressed = false)
    );
  }

  private createButton(
    x: number,
    y: number,
    radius: number,
    icon: string,
    label: string,
    onDown: () => void,
    onUp: () => void
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);
    container.setDepth(100);
    container.setScrollFactor(0);

    // Outer glow ring
    const ring = this.scene.add.circle(0, 0, radius, 0x000000, 0.45);
    ring.setStrokeStyle(2.5, 0xf1c40f, 0.7);

    // Inner circle
    const inner = this.scene.add.circle(0, 0, radius - 4, 0x0d1b2a, 0.75);

    // Icon
    const iconText = this.scene.add.text(0, -6, icon, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '28px',
      color: '#f1c40f',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Sub label
    const labelText = this.scene.add.text(0, 18, label, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '9px',
      color: '#94a3b8',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    container.add([ring, inner, iconText, labelText]);

    // Hit area
    const hitArea = this.scene.add.circle(0, 0, radius + 15, 0xffffff, 0.001);
    hitArea.setInteractive({ useHandCursor: true });
    container.add(hitArea);

    hitArea.on('pointerdown', () => {
      onDown();
      inner.setFillStyle(0xf1c40f, 0.9);
      iconText.setColor('#0d1b2a');
      labelText.setColor('#0d1b2a');
      container.setScale(0.92);
    });

    const resetBtn = () => {
      onUp();
      inner.setFillStyle(0x0d1b2a, 0.75);
      iconText.setColor('#f1c40f');
      labelText.setColor('#94a3b8');
      container.setScale(1);
    };

    hitArea.on('pointerup', resetBtn);
    hitArea.on('pointerout', resetBtn);
    hitArea.on('pointercancel', resetBtn);

    return container;
  }

  private createBrakeButton(
    x: number,
    y: number,
    radius: number,
    icon: string,
    label: string,
    onDown: () => void,
    onUp: () => void
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);
    container.setDepth(100);
    container.setScrollFactor(0);

    const ring = this.scene.add.circle(0, 0, radius, 0x000000, 0.45);
    ring.setStrokeStyle(2.5, 0xe74c3c, 0.8);

    const inner = this.scene.add.circle(0, 0, radius - 4, 0x2c1214, 0.8);

    const iconText = this.scene.add.text(0, -6, icon, {
      fontSize: '26px'
    }).setOrigin(0.5);

    const labelText = this.scene.add.text(0, 18, label, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '10px',
      color: '#ff7675',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    container.add([ring, inner, iconText, labelText]);

    const hitArea = this.scene.add.circle(0, 0, radius + 15, 0xffffff, 0.001);
    hitArea.setInteractive({ useHandCursor: true });
    container.add(hitArea);

    hitArea.on('pointerdown', () => {
      onDown();
      inner.setFillStyle(0xe74c3c, 0.95);
      labelText.setColor('#ffffff');
      container.setScale(0.92);
    });

    const resetBrake = () => {
      onUp();
      inner.setFillStyle(0x2c1214, 0.8);
      labelText.setColor('#ff7675');
      container.setScale(1);
    };

    hitArea.on('pointerup', resetBrake);
    hitArea.on('pointerout', resetBrake);
    hitArea.on('pointercancel', resetBrake);

    return container;
  }

  public setVisible(visible: boolean): void {
    this.leftBtnContainer.setVisible(visible);
    this.rightBtnContainer.setVisible(visible);
    this.brakeBtnContainer.setVisible(visible);
  }
}
