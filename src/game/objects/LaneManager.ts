import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, LANE_COUNT } from '../constants';

export class LaneManager {
  private readonly leftInset = 42;
  private readonly rightInset = 42;

  getLaneX(lane: number): number {
    const safeLane = Phaser.Math.Clamp(lane, 0, LANE_COUNT - 1);
    const playableWidth = GAME_WIDTH - this.leftInset - this.rightInset;
    const laneWidth = playableWidth / LANE_COUNT;

    return this.leftInset + laneWidth * safeLane + laneWidth / 2;
  }

  getLaneFromX(x: number): number {
    const playableWidth = GAME_WIDTH - this.leftInset - this.rightInset;
    const laneWidth = playableWidth / LANE_COUNT;
    const rawLane = Math.floor((x - this.leftInset) / laneWidth);

    return Phaser.Math.Clamp(rawLane, 0, LANE_COUNT - 1);
  }

  draw(scene: Phaser.Scene): void {
    scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'background-grocery-lanes');
  }
}
