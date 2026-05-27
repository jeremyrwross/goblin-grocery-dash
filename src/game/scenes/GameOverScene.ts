import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { GAME_OVER_MESSAGES } from '../data/messages';
import type { GameOverPayload } from './GameScene';

export class GameOverScene extends Phaser.Scene {
  private payload: GameOverPayload = { score: 0, highScore: 0 };

  constructor() {
    super('GameOverScene');
  }

  init(data: GameOverPayload): void {
    this.payload = data;
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#121711');
    audioManager.stopMusic();

    const graphics = this.add.graphics();
    graphics.fillStyle(0x121711, 1);
    graphics.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    graphics.fillStyle(0x26321f, 1);
    graphics.fillRoundedRect(30, 118, GAME_WIDTH - 60, 520, 20);
    graphics.lineStyle(4, 0xd8ff85, 0.32);
    graphics.strokeRoundedRect(30, 118, GAME_WIDTH - 60, 520, 20);

    const title = this.add.text(GAME_WIDTH / 2, 176, 'BUSTED', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '52px',
      fontStyle: '900',
      color: '#ffed67',
      stroke: '#10140f',
      strokeThickness: 8,
    });
    title.setOrigin(0.5);

    const message = Phaser.Utils.Array.GetRandom(GAME_OVER_MESSAGES);
    const messageText = this.add.text(GAME_WIDTH / 2, 262, message, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      fontStyle: '900',
      color: '#f7ffd5',
      align: 'center',
      wordWrap: { width: 285 },
      lineSpacing: 5,
    });
    messageText.setOrigin(0.5);

    const score = this.add.text(GAME_WIDTH / 2, 374, `SCORE ${this.payload.score}`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '34px',
      fontStyle: '900',
      color: '#d8ff85',
      stroke: '#10140f',
      strokeThickness: 5,
    });
    score.setOrigin(0.5);

    const best = this.add.text(GAME_WIDTH / 2, 425, `BEST ${this.payload.highScore}`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '18px',
      fontStyle: '900',
      color: '#b7c7a4',
    });
    best.setOrigin(0.5);

    const restart = this.add
      .text(GAME_WIDTH / 2, 532, 'RUN AGAIN', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '25px',
        fontStyle: '900',
        color: '#10140f',
        backgroundColor: '#d8ff85',
        padding: { x: 28, y: 16 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    restart.on('pointerdown', () => {
      audioManager.playStart();
      this.scene.start('GameScene');
    });

    const menu = this.add
      .text(GAME_WIDTH / 2, 602, 'TITLE SCREEN', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '16px',
        fontStyle: '900',
        color: '#d8ff85',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    menu.on('pointerdown', () => this.scene.start('StartScene'));
  }
}
