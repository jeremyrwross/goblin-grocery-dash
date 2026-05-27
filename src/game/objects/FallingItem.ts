import Phaser from 'phaser';
import type { ItemDefinition } from '../data/items';

export class FallingItem extends Phaser.GameObjects.Container {
  readonly definition: ItemDefinition;
  readonly lane: number;
  handled = false;

  private readonly radius = 27;

  constructor(scene: Phaser.Scene, x: number, y: number, lane: number, definition: ItemDefinition) {
    super(scene, x, y);

    this.definition = definition;
    this.lane = lane;
    this.setSize(this.radius * 2, this.radius * 2);

    const sprite = scene.add.image(0, 0, definition.assetKey);
    sprite.setDisplaySize(76, 76);

    this.add(sprite);
    scene.add.existing(this);
  }

  update(deltaSeconds: number, speed: number): void {
    this.y += speed * deltaSeconds;
    this.angle += (this.definition.kind === 'hazard' ? -80 : 95) * deltaSeconds;
  }

  overlapsPlayer(playerX: number, playerY: number, playerLane: number): boolean {
    if (this.handled || this.lane !== playerLane) {
      return false;
    }

    return Math.abs(this.y - playerY) < 42 && Math.abs(this.x - playerX) < 38;
  }
}
