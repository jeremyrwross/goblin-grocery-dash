import Phaser from 'phaser';
import {
  MIN_SPAWN_INTERVAL,
  SPAWN_INTERVAL_REDUCTION_PER_SECOND,
  START_SPAWN_INTERVAL,
} from '../constants';
import { COLLECTIBLES, HAZARDS, type ItemDefinition } from '../data/items';
import { FallingItem } from './FallingItem';
import { LaneManager } from './LaneManager';

export class Spawner {
  private elapsedSinceSpawn = 0;
  private lastLane = -1;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly laneManager: LaneManager,
  ) {}

  update(deltaMs: number, runSeconds: number, onSpawn: (item: FallingItem) => void): void {
    this.elapsedSinceSpawn += deltaMs;

    const interval = Math.max(
      MIN_SPAWN_INTERVAL,
      START_SPAWN_INTERVAL - runSeconds * SPAWN_INTERVAL_REDUCTION_PER_SECOND,
    );

    if (this.elapsedSinceSpawn < interval) {
      return;
    }

    this.elapsedSinceSpawn = 0;
    onSpawn(this.spawn(runSeconds));
  }

  private spawn(runSeconds: number): FallingItem {
    const lane = this.pickLane();
    const definition = this.pickDefinition(runSeconds);

    return new FallingItem(this.scene, this.laneManager.getLaneX(lane), -40, lane, definition);
  }

  private pickLane(): number {
    const lane = Phaser.Math.Between(0, 2);

    if (lane === this.lastLane && Math.random() < 0.45) {
      this.lastLane = (lane + Phaser.Math.Between(1, 2)) % 3;
      return this.lastLane;
    }

    this.lastLane = lane;
    return lane;
  }

  private pickDefinition(runSeconds: number): ItemDefinition {
    const hazardChance = Phaser.Math.Clamp(0.24 + runSeconds * 0.003, 0.24, 0.42);
    const source = Math.random() < hazardChance ? HAZARDS : COLLECTIBLES;

    return Phaser.Utils.Array.GetRandom(source);
  }
}
