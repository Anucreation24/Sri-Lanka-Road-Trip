import Phaser from 'phaser';

export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 800;

export const ROAD_CONFIG = {
  width: 320, // Total asphalt width
  lanes: 4, // 4-lane A1 highway
  laneWidth: 70,
  shoulderWidth: 20,
  curbWidth: 10,
  // Coordinates relative to game center (x = 240)
  // Road extends from x = 80 to x = 400
  laneCenters: [120, 190, 290, 360], // Left-most, Left-inner, Right-inner, Right-most
  minX: 95,
  maxX: 385
};

export const GAMEPLAY_CONFIG = {
  baseScrollSpeed: 380, // pixels per second
  maxScrollSpeed: 680,
  brakingSpeedMultiplier: 0.55,
  steeringBaseSpeed: 320, // pixels per second lateral movement
  invincibilityDurationMs: 2000,
  defaultLives: 3,
  coinValue: 10,
  fuelPickupRestorationPercent: 30, // +30% fuel
  baseFuelDrainPerSecond: 2.2, // ~45 seconds without fuel pickups
  tripTotalRealSeconds: 180, // 3 minutes standard arcade run for 120km
  trafficSpawnIntervalMs: 1400,
  coinSpawnIntervalMs: 1100,
  fuelSpawnIntervalMs: 8000,
  scenerySpawnIntervalMs: 500,
  billboardSpawnIntervalMs: 6500
};

export function createPhaserConfig(
  parent: HTMLElement | string,
  scenes: (typeof Phaser.Scene)[] | Phaser.Scene[]
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#0d1b2a',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_WIDTH,
      height: GAME_HEIGHT
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false
      }
    },
    render: {
      pixelArt: false,
      antialias: true,
      powerPreference: 'high-performance'
    },
    input: {
      activePointers: 3,
      touch: {
        capture: true
      }
    },
    scene: scenes
  };
}
