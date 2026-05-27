import Phaser from 'phaser';
import { COLLECTIBLES, HAZARDS } from '../data/items';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    this.load.image('background-grocery-lanes', '/assets/backgrounds/grocery-lanes.png');
    this.load.image('goblin', '/assets/sprites/goblin.png');
    this.load.image('goblin-title', '/assets/sprites/goblin-title.png');

    for (const item of [...COLLECTIBLES, ...HAZARDS]) {
      this.load.image(item.assetKey, `/assets/sprites/items/${item.id}.png`);
    }
  }

  create(): void {
    this.scene.start('StartScene');
  }
}
