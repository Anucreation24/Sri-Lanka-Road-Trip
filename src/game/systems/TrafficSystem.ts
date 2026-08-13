import Phaser from 'phaser';
import { TrafficVehicle, TrafficType } from '../objects/TrafficVehicle';
import { Coin } from '../objects/Coin';
import { FuelPickup } from '../objects/FuelPickup';
import { RoadsideElement, RoadsideType } from '../objects/RoadsideElement';
import { ROAD_CONFIG, GAMEPLAY_CONFIG } from '../../config/gameConfig';

export class TrafficSystem {
  private scene: Phaser.Scene;

  public trafficGroup!: Phaser.Physics.Arcade.Group;
  public coinsGroup!: Phaser.Physics.Arcade.Group;
  public fuelGroup!: Phaser.Physics.Arcade.Group;
  public roadsideGroup!: Phaser.GameObjects.Group;

  private lastTrafficSpawnTime = 0;
  private lastCoinSpawnTime = 0;
  private lastFuelSpawnTime = 0;
  private lastRoadsideSpawnTime = 0;
  private lastBillboardSpawnTime = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.initPools();
  }

  private initPools(): void {
    this.trafficGroup = this.scene.physics.add.group({
      classType: TrafficVehicle,
      maxSize: 15,
      runChildUpdate: false
    });

    this.coinsGroup = this.scene.physics.add.group({
      classType: Coin,
      maxSize: 30,
      runChildUpdate: false
    });

    this.fuelGroup = this.scene.physics.add.group({
      classType: FuelPickup,
      maxSize: 6,
      runChildUpdate: false
    });

    this.roadsideGroup = this.scene.add.group({
      classType: RoadsideElement,
      maxSize: 25,
      runChildUpdate: false
    });
  }

  public reset(): void {
    this.trafficGroup.clear(true, true);
    this.coinsGroup.clear(true, true);
    this.fuelGroup.clear(true, true);
    this.roadsideGroup.clear(true, true);

    this.lastTrafficSpawnTime = 0;
    this.lastCoinSpawnTime = 0;
    this.lastFuelSpawnTime = 0;
    this.lastRoadsideSpawnTime = 0;
    this.lastBillboardSpawnTime = 0;
  }

  public update(time: number, delta: number, roadScrollSpeed: number, elapsedSeconds: number): void {
    // Difficulty scaling factor based on elapsed time / progress (0 to 1.5)
    const difficultyFactor = Math.min(1.5, elapsedSeconds / 60);

    // 1. UPDATE EXISTING OBJECTS
    this.trafficGroup.getChildren().forEach((child) => {
      const tv = child as TrafficVehicle;
      if (tv.active) {
        tv.updateMotion(roadScrollSpeed, delta);
      }
    });

    this.coinsGroup.getChildren().forEach((child) => {
      const c = child as Coin;
      if (c.active) {
        c.updateMotion(roadScrollSpeed, delta);
      }
    });

    this.fuelGroup.getChildren().forEach((child) => {
      const f = child as FuelPickup;
      if (f.active) {
        f.updateMotion(roadScrollSpeed, delta);
      }
    });

    this.roadsideGroup.getChildren().forEach((child) => {
      const r = child as RoadsideElement;
      if (r.active) {
        r.updateMotion(roadScrollSpeed, delta);
      }
    });

    // 2. SPAWN TRAFFIC
    const trafficInterval = Math.max(900, GAMEPLAY_CONFIG.trafficSpawnIntervalMs - difficultyFactor * 400);
    if (time - this.lastTrafficSpawnTime > trafficInterval) {
      this.spawnTrafficWave(difficultyFactor);
      this.lastTrafficSpawnTime = time;
    }

    // 3. SPAWN COINS
    if (time - this.lastCoinSpawnTime > GAMEPLAY_CONFIG.coinSpawnIntervalMs) {
      this.spawnCoinPattern();
      this.lastCoinSpawnTime = time;
    }

    // 4. SPAWN FUEL
    if (time - this.lastFuelSpawnTime > GAMEPLAY_CONFIG.fuelSpawnIntervalMs) {
      this.spawnFuelPickup();
      this.lastFuelSpawnTime = time;
    }

    // 5. SPAWN ROADSIDE SCENERY
    if (time - this.lastRoadsideSpawnTime > GAMEPLAY_CONFIG.scenerySpawnIntervalMs) {
      this.spawnRoadsideScenery();
      this.lastRoadsideSpawnTime = time;
    }

    // 6. SPAWN BILLBOARDS & SIGNS
    if (time - this.lastBillboardSpawnTime > GAMEPLAY_CONFIG.billboardSpawnIntervalMs) {
      this.spawnBillboardOrSign();
      this.lastBillboardSpawnTime = time;
    }
  }

  private spawnTrafficWave(difficultyFactor: number): void {
    // Pick 1 or 2 lanes to spawn, NEVER block all 4 lanes
    const laneIndices = [0, 1, 2, 3];
    Phaser.Utils.Array.Shuffle(laneIndices);

    // Number of vehicles to spawn: 1 initially, sometimes 2 at higher difficulty
    const numToSpawn = difficultyFactor > 0.6 && Math.random() < 0.4 ? 2 : 1;
    const trafficTypes: TrafficType[] = [
      'tuktuk',
      'tuktuk',
      'bus_ctb',
      'bus_private',
      'car_white',
      'car_red',
      'van_silver',
      'motorbike',
      'obstacle_cone'
    ];

    for (let i = 0; i < numToSpawn; i++) {
      const lane = laneIndices[i];
      const x = ROAD_CONFIG.laneCenters[lane];
      const y = -100 - i * 60;

      const randomType = Phaser.Utils.Array.GetRandom(trafficTypes) as TrafficType;
      let tv = this.trafficGroup.getFirstDead(false) as TrafficVehicle;

      if (!tv) {
        tv = new TrafficVehicle(this.scene, x, y, randomType);
        this.trafficGroup.add(tv);
      } else {
        tv.init(x, y, randomType, lane, Phaser.Math.Between(-20, 20));
      }
    }
  }

  private spawnCoinPattern(): void {
    // Choose a random lane
    const lane = Phaser.Math.Between(0, 3);
    const x = ROAD_CONFIG.laneCenters[lane];
    const patternLength = Phaser.Math.Between(2, 4);

    for (let i = 0; i < patternLength; i++) {
      const y = -60 - i * 50;
      let coin = this.coinsGroup.getFirstDead(false) as Coin;
      if (!coin) {
        coin = new Coin(this.scene, x, y);
        this.coinsGroup.add(coin);
      } else {
        coin.init(x, y, 10);
      }
    }
  }

  private spawnFuelPickup(): void {
    // Spawn in a random lane
    const lane = Phaser.Math.Between(0, 3);
    const x = ROAD_CONFIG.laneCenters[lane];
    const y = -80;

    let fuel = this.fuelGroup.getFirstDead(false) as FuelPickup;
    if (!fuel) {
      fuel = new FuelPickup(this.scene, x, y);
      this.fuelGroup.add(fuel);
    } else {
      fuel.init(x, y, GAMEPLAY_CONFIG.fuelPickupRestorationPercent);
    }
  }

  private spawnRoadsideScenery(): void {
    const side: 'left' | 'right' = Math.random() < 0.5 ? 'left' : 'right';
    const x = side === 'left' ? Phaser.Math.Between(15, 65) : Phaser.Math.Between(415, 465);
    const y = -60;

    const sceneryTypes: RoadsideType[] = ['scenery_palm', 'scenery_tree_bush', 'scenery_rock'];
    const type = Phaser.Utils.Array.GetRandom(sceneryTypes) as RoadsideType;

    let element = this.roadsideGroup.getFirstDead(false) as RoadsideElement;
    if (!element) {
      element = new RoadsideElement(this.scene, x, y, type);
      this.roadsideGroup.add(element);
    } else {
      element.init(x, y, type, side, Phaser.Math.FloatBetween(0.85, 1.15));
    }
  }

  private spawnBillboardOrSign(): void {
    const side: 'left' | 'right' = Math.random() < 0.5 ? 'left' : 'right';
    const x = side === 'left' ? 45 : 435;
    const y = -100;

    const billboardTypes: RoadsideType[] = [
      'billboard_thennakoon_1',
      'billboard_thennakoon_2',
      'billboard_sigiriya',
      'sign_elephant',
      'sign_train',
      'sign_speed'
    ];
    const type = Phaser.Utils.Array.GetRandom(billboardTypes) as RoadsideType;

    let element = this.roadsideGroup.getFirstDead(false) as RoadsideElement;
    if (!element) {
      element = new RoadsideElement(this.scene, x, y, type);
      this.roadsideGroup.add(element);
    } else {
      element.init(x, y, type, side, 1.0);
    }
  }
}
