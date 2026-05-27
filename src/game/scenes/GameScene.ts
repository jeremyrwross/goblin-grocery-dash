import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  MAX_ITEM_SPEED,
  PLAYER_Y,
  SPEED_GAIN_PER_SECOND,
  START_ITEM_SPEED,
} from '../constants';
import { getHighScore, saveHighScore } from '../storage';
import { FallingItem } from '../objects/FallingItem';
import { LaneManager } from '../objects/LaneManager';
import { PlayerGoblin } from '../objects/PlayerGoblin';
import { Spawner } from '../objects/Spawner';
import { Hud } from '../ui/Hud';

export interface GameOverPayload {
  score: number;
  highScore: number;
}

export class GameScene extends Phaser.Scene {
  private laneManager!: LaneManager;
  private player!: PlayerGoblin;
  private spawner!: Spawner;
  private hud!: Hud;
  private items: FallingItem[] = [];
  private score = 0;
  private runSeconds = 0;
  private gameEnded = false;
  private swipeStartX = 0;
  private swipeStartY = 0;
  private swipeStartTime = 0;

  constructor() {
    super('GameScene');
  }

  create(): void {
    this.score = 0;
    this.runSeconds = 0;
    this.items = [];
    this.gameEnded = false;

    this.cameras.main.setBackgroundColor('#10140f');
    audioManager.startGameplayMusic();

    this.laneManager = new LaneManager();
    this.laneManager.draw(this);
    this.player = new PlayerGoblin(this, this.laneManager);
    this.spawner = new Spawner(this, this.laneManager);
    this.hud = new Hud(this, getHighScore());

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 34, 'Swipe / tap lanes / arrow keys', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '13px',
      fontStyle: '700',
      color: '#93a680',
    }).setOrigin(0.5);

    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointerup', this.handlePointerUp, this);
    this.input.keyboard?.on('keydown-LEFT', () => this.movePlayer(() => this.player.moveLeft()));
    this.input.keyboard?.on('keydown-RIGHT', () => this.movePlayer(() => this.player.moveRight()));
  }

  update(_time: number, deltaMs: number): void {
    if (this.gameEnded) {
      return;
    }

    const deltaSeconds = deltaMs / 1000;
    this.runSeconds += deltaSeconds;

    const speed = Math.min(MAX_ITEM_SPEED, START_ITEM_SPEED + this.runSeconds * SPEED_GAIN_PER_SECOND);

    this.spawner.update(deltaMs, this.runSeconds, (item) => this.items.push(item));

    for (const item of this.items) {
      item.update(deltaSeconds, speed);

      if (item.overlapsPlayer(this.player.x, PLAYER_Y, this.player.currentLane)) {
        this.handleItemHit(item);
      }
    }

    this.items = this.items.filter((item) => {
      if (item.y > GAME_HEIGHT + 70 || item.handled) {
        item.destroy();
        return false;
      }

      return true;
    });
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    this.swipeStartX = pointer.x;
    this.swipeStartY = pointer.y;
    this.swipeStartTime = this.time.now;
  }

  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    if (this.gameEnded) {
      return;
    }

    const dx = pointer.x - this.swipeStartX;
    const dy = pointer.y - this.swipeStartY;
    const elapsed = this.time.now - this.swipeStartTime;
    const isSwipe = Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.25 && elapsed < 420;

    if (isSwipe) {
      if (dx > 0) {
        this.movePlayer(() => this.player.moveRight());
      } else {
        this.movePlayer(() => this.player.moveLeft());
      }
      return;
    }

    this.movePlayer(() => this.player.moveToLane(this.laneManager.getLaneFromX(pointer.x)));
  }

  private movePlayer(move: () => boolean): void {
    if (move()) {
      audioManager.playMove();
    }
  }

  private handleItemHit(item: FallingItem): void {
    item.handled = true;

    if (item.definition.kind === 'collectible') {
      this.score += item.definition.score;
      this.hud.setScore(this.score);
      this.hud.showPickup(this, item.definition.name, item.definition.score);
      this.player.pulse();
      this.spawnFloatingScore(item.x, item.y, item.definition.score);
      audioManager.playCollect();
      return;
    }

    this.endGame();
  }

  private spawnFloatingScore(x: number, y: number, score: number): void {
    const text = this.add.text(x, y - 22, `+${score}`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '20px',
      fontStyle: '900',
      color: '#f7ffd5',
      stroke: '#10140f',
      strokeThickness: 5,
    });
    text.setOrigin(0.5);

    this.tweens.add({
      targets: text,
      y: y - 72,
      alpha: 0,
      duration: 520,
      ease: 'Sine.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  private endGame(): void {
    if (this.gameEnded) {
      return;
    }

    this.gameEnded = true;
    audioManager.playCrash();
    audioManager.stopMusic();
    this.player.crash();
    this.cameras.main.shake(180, 0.012);

    const highScore = saveHighScore(this.score);

    this.time.delayedCall(380, () => {
      this.scene.start('GameOverScene', { score: this.score, highScore } satisfies GameOverPayload);
    });
  }
}
