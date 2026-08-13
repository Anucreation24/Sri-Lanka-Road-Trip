import Phaser from 'phaser';

export type TrafficType = 'tuktuk' | 'bus_ctb' | 'bus_private' | 'car_white' | 'car_red' | 'van_silver' | 'motorbike' | 'obstacle_cone' | 'obstacle_barrier';

export interface TrafficTypeConfig {
  type: TrafficType;
  textureKey: string;
  width: number;
  length: number;
  baseRelativeSpeed: number; // Pixels/sec relative to road scroll (negative means moving downwards toward player)
  laneWeight: number;
}

export const TRAFFIC_CONFIGS: Record<TrafficType, TrafficTypeConfig> = {
  tuktuk: {
    type: 'tuktuk',
    textureKey: 'traffic_tuktuk',
    width: 32,
    length: 56,
    baseRelativeSpeed: -80, // Slower traffic
    laneWeight: 3
  },
  bus_ctb: {
    type: 'bus_ctb',
    textureKey: 'traffic_bus_ctb',
    width: 48,
    length: 110,
    baseRelativeSpeed: -100, // Large slow highway bus
    laneWeight: 2
  },
  bus_private: {
    type: 'bus_private',
    textureKey: 'traffic_bus_private',
    width: 48,
    length: 110,
    baseRelativeSpeed: -70, // Fast aggressive private bus
    laneWeight: 2
  },
  car_white: {
    type: 'car_white',
    textureKey: 'traffic_car_white',
    width: 38,
    length: 70,
    baseRelativeSpeed: -40, // Moderate traffic
    laneWeight: 3
  },
  car_red: {
    type: 'car_red',
    textureKey: 'traffic_car_red',
    width: 38,
    length: 70,
    baseRelativeSpeed: -30,
    laneWeight: 3
  },
  van_silver: {
    type: 'van_silver',
    textureKey: 'traffic_van_silver',
    width: 42,
    length: 82,
    baseRelativeSpeed: -60,
    laneWeight: 2
  },
  motorbike: {
    type: 'motorbike',
    textureKey: 'traffic_motorbike',
    width: 22,
    length: 46,
    baseRelativeSpeed: 0, // Moves with similar speed to flow
    laneWeight: 2
  },
  obstacle_cone: {
    type: 'obstacle_cone',
    textureKey: 'obstacle_cone',
    width: 28,
    length: 28,
    baseRelativeSpeed: -200, // Stationary relative to road
    laneWeight: 1
  },
  obstacle_barrier: {
    type: 'obstacle_barrier',
    textureKey: 'obstacle_barrier',
    width: 55,
    length: 30,
    baseRelativeSpeed: -200,
    laneWeight: 1
  }
};

export class TrafficVehicle extends Phaser.Physics.Arcade.Sprite {
  public trafficType: TrafficType;
  public trafficConfig: TrafficTypeConfig;
  public laneIndex = 0;
  public speedOffset = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, type: TrafficType) {
    const config = TRAFFIC_CONFIGS[type] || TRAFFIC_CONFIGS.car_white;
    super(scene, x, y, config.textureKey);

    this.trafficType = type;
    this.trafficConfig = config;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(config.width * 0.85, config.length * 0.85);
    body.setOffset(config.width * 0.075, config.length * 0.075);
    body.setImmovable(true);

    this.setDepth(12);
  }

  public init(x: number, y: number, type: TrafficType, laneIndex: number, speedOffset = 0): void {
    this.trafficType = type;
    this.trafficConfig = TRAFFIC_CONFIGS[type] || TRAFFIC_CONFIGS.car_white;
    this.laneIndex = laneIndex;
    this.speedOffset = speedOffset;

    this.setTexture(this.trafficConfig.textureKey);
    this.setPosition(x, y);
    this.setActive(true);
    this.setVisible(true);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(this.trafficConfig.width * 0.85, this.trafficConfig.length * 0.85);
    body.setOffset(this.trafficConfig.width * 0.075, this.trafficConfig.length * 0.075);
    body.setVelocity(0, 0);
  }

  public updateMotion(roadScrollSpeed: number, delta: number): void {
    // Relative speed down the screen
    // Road speed pushes everything down; individual vehicle speed offsets this
    const effectiveDownSpeed = roadScrollSpeed + this.trafficConfig.baseRelativeSpeed + this.speedOffset;
    this.y += (effectiveDownSpeed * delta) / 1000;

    // Despawn once well past bottom or top
    if (this.y > 950 || this.y < -300) {
      this.setActive(false);
      this.setVisible(false);
    }
  }
}
