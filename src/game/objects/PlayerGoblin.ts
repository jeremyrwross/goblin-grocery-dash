import Phaser from 'phaser';
import { PLAYER_MOVE_MS, PLAYER_Y } from '../constants';
import { LaneManager } from './LaneManager';

export class PlayerGoblin extends Phaser.GameObjects.Container {
  currentLane = 1;

  private readonly laneManager: LaneManager;
  private moveTween?: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, laneManager: LaneManager) {
    super(scene, laneManager.getLaneX(1), PLAYER_Y);

    this.laneManager = laneManager;
    this.setSize(58, 66);

    const sprite = scene.add.image(0, 0, 'goblin');
    sprite.setDisplaySize(78, 82);
    this.add(sprite);
    scene.add.existing(this);
  }

  moveLeft(): boolean {
    return this.moveToLane(this.currentLane - 1);
  }

  moveRight(): boolean {
    return this.moveToLane(this.currentLane + 1);
  }

  moveToLane(lane: number): boolean {
    const nextLane = Phaser.Math.Clamp(lane, 0, 2);

    if (nextLane === this.currentLane) {
      return false;
    }

    this.currentLane = nextLane;
    this.moveTween?.stop();

    this.moveTween = this.scene.tweens.add({
      targets: this,
      x: this.laneManager.getLaneX(nextLane),
      duration: PLAYER_MOVE_MS,
      ease: 'Sine.easeOut',
    });

    return true;
  }

  pulse(): void {
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.12,
      scaleY: 0.9,
      yoyo: true,
      duration: 70,
    });
  }

  crash(): void {
    this.scene.tweens.add({
      targets: this,
      angle: 14,
      scaleX: 1.16,
      scaleY: 0.84,
      duration: 120,
      yoyo: true,
    });
  }
}
