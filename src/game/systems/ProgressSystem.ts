import { RouteConfig, CheckpointConfig } from '../../config/routes';
import { VehicleConfig } from '../../config/vehicles';
import { GAMEPLAY_CONFIG } from '../../config/gameConfig';

export interface ProgressState {
  distanceKm: number;
  progressPercent: number;
  currentSpeedKmh: number;
  fuelPercent: number;
  lives: number;
  coinsCollected: number;
  score: number;
  passedCheckpointIds: string[];
  currentCheckpoint: CheckpointConfig | null;
  nextCheckpoint: CheckpointConfig | null;
  isTripCompleted: boolean;
  isLowFuel: boolean;
  isGameOver: boolean;
}

export class ProgressSystem {
  public route: RouteConfig;
  public vehicle: VehicleConfig;

  public distanceKm = 0;
  public fuelPercent = 100;
  public lives = GAMEPLAY_CONFIG.defaultLives;
  public coinsCollected = 0;
  public score = 0;
  public tripElapsedTime = 0; // seconds

  private passedCheckpointIds = new Set<string>();
  public onCheckpointReached?: (checkpoint: CheckpointConfig) => void;
  public onLowFuelWarning?: () => void;
  public onTripCompleted?: () => void;
  public onGameOver?: (reason: 'crashes' | 'out_of_fuel') => void;

  private lowFuelWarned = false;

  constructor(route: RouteConfig, vehicle: VehicleConfig) {
    this.route = route;
    this.vehicle = vehicle;
    this.passedCheckpointIds.add('colombo'); // Start location
  }

  public reset(route: RouteConfig, vehicle: VehicleConfig): void {
    this.route = route;
    this.vehicle = vehicle;
    this.distanceKm = 0;
    this.fuelPercent = 100;
    this.lives = GAMEPLAY_CONFIG.defaultLives;
    this.coinsCollected = 0;
    this.score = 0;
    this.tripElapsedTime = 0;
    this.passedCheckpointIds.clear();
    this.passedCheckpointIds.add('colombo');
    this.lowFuelWarned = false;
  }

  public update(deltaSeconds: number, currentRoadSpeed: number, isBraking: boolean): void {
    this.tripElapsedTime += deltaSeconds;

    // Speed ratio relative to base scroll speed
    const speedRatio = currentRoadSpeed / GAMEPLAY_CONFIG.baseScrollSpeed;

    // Advance virtual distance
    // 120km over ~180 seconds standard driving pace
    const kmPerSecond = (this.route.virtualDistanceKm / GAMEPLAY_CONFIG.tripTotalRealSeconds) * speedRatio;
    const previousDistance = this.distanceKm;
    this.distanceKm = Math.min(this.route.virtualDistanceKm, this.distanceKm + kmPerSecond * deltaSeconds);

    // Update Score: distance points + continuous survival bonus
    const speedMultiplier = isBraking ? 0.6 : 1.0 + (this.vehicle.stats.speed / 100) * 0.4;
    this.score += Math.round(deltaSeconds * 45 * speedMultiplier);

    // Drain Fuel
    // Higher fuel efficiency stat means lower drain rate
    const fuelEfficiencyFactor = 1.3 - (this.vehicle.stats.fuelEfficiency / 100) * 0.6; // 0.73 (Aqua) to 1.0 (Range Rover)
    const drainRate = GAMEPLAY_CONFIG.baseFuelDrainPerSecond * fuelEfficiencyFactor * (isBraking ? 0.7 : 1.0);
    this.fuelPercent = Math.max(0, this.fuelPercent - drainRate * deltaSeconds);

    // Low Fuel Warning Check (< 20%)
    if (this.fuelPercent <= 20 && !this.lowFuelWarned) {
      this.lowFuelWarned = true;
      this.onLowFuelWarning?.();
    } else if (this.fuelPercent > 25) {
      this.lowFuelWarned = false;
    }

    // Out of Fuel Game Over
    if (this.fuelPercent <= 0) {
      this.onGameOver?.('out_of_fuel');
      return;
    }

    // Checkpoints Check
    for (const cp of this.route.checkpoints) {
      if (cp.distanceKm > 0 && this.distanceKm >= cp.distanceKm && !this.passedCheckpointIds.has(cp.id)) {
        this.passedCheckpointIds.add(cp.id);
        this.onCheckpointReached?.(cp);
      }
    }

    // Trip Completion Check (120 KM)
    if (this.distanceKm >= this.route.virtualDistanceKm && previousDistance < this.route.virtualDistanceKm) {
      this.onTripCompleted?.();
    }
  }

  public addCoin(amount = 10): void {
    this.coinsCollected += 1;
    this.score += amount * 5; // Bonus score for collecting coins
  }

  public refillFuel(percent = 30): void {
    this.fuelPercent = Math.min(100, this.fuelPercent + percent);
    if (this.fuelPercent > 20) {
      this.lowFuelWarned = false;
    }
    this.score += 50;
  }

  public deductLife(): boolean {
    this.lives = Math.max(0, this.lives - 1);
    if (this.lives <= 0) {
      this.onGameOver?.('crashes');
      return true;
    }
    return false;
  }

  public getState(currentRoadSpeed: number): ProgressState {
    const progressPercent = Math.min(100, (this.distanceKm / this.route.virtualDistanceKm) * 100);
    const speedRatio = currentRoadSpeed / GAMEPLAY_CONFIG.baseScrollSpeed;
    const baseKmh = 70 + (this.vehicle.stats.speed - 50) * 0.8;
    const currentSpeedKmh = Math.round(baseKmh * speedRatio);

    // Find next upcoming checkpoint
    let nextCheckpoint: CheckpointConfig | null = null;
    let currentCheckpoint: CheckpointConfig | null = null;

    for (const cp of this.route.checkpoints) {
      if (this.distanceKm >= cp.distanceKm) {
        currentCheckpoint = cp;
      } else if (!nextCheckpoint) {
        nextCheckpoint = cp;
      }
    }

    return {
      distanceKm: Math.round(this.distanceKm * 10) / 10,
      progressPercent,
      currentSpeedKmh,
      fuelPercent: Math.round(this.fuelPercent),
      lives: this.lives,
      coinsCollected: this.coinsCollected,
      score: this.score,
      passedCheckpointIds: Array.from(this.passedCheckpointIds),
      currentCheckpoint,
      nextCheckpoint,
      isTripCompleted: this.distanceKm >= this.route.virtualDistanceKm,
      isLowFuel: this.fuelPercent <= 20,
      isGameOver: this.lives <= 0 || this.fuelPercent <= 0
    };
  }
}
