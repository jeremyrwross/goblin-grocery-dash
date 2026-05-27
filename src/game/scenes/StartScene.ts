import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { getHighScore } from '../storage';

export class StartScene extends Phaser.Scene {
  constructor() {
    super('StartScene');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#10140f');
    audioManager.startIntroMusic();

    const graphics = this.add.graphics();
    graphics.fillStyle(0x192318, 1);
    graphics.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    graphics.fillStyle(0x293b22, 1);
    graphics.fillRoundedRect(34, 92, GAME_WIDTH - 68, 570, 20);

    for (let i = 0; i < 12; i += 1) {
      graphics.fillStyle(i % 2 === 0 ? 0xd8ff85 : 0xffd84d, 0.11);
      graphics.fillRect(52, 130 + i * 38, GAME_WIDTH - 104, 8);
    }

    const title = this.add.text(GAME_WIDTH / 2, 142, 'Goblin\nGrocery Dash', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '48px',
      fontStyle: '900',
      color: '#f7ffd5',
      stroke: '#10140f',
      strokeThickness: 8,
      align: 'center',
      lineSpacing: -8,
    });
    title.setOrigin(0.5);

    const goblin = this.add.image(GAME_WIDTH / 2, 314, 'goblin-title');
    goblin.setDisplaySize(128, 146);

    this.tweens.add({
      targets: goblin,
      scaleY: 0.95,
      duration: 450,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const subtitle = this.add.text(GAME_WIDTH / 2, 432, 'Steal snacks. Dodge consequences.', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '20px',
      fontStyle: '900',
      color: '#fff7ad',
      align: 'center',
    });
    subtitle.setOrigin(0.5);

    const best = this.add.text(GAME_WIDTH / 2, 472, `BEST SCORE ${getHighScore()}`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
      fontStyle: '900',
      color: '#d8ff85',
    });
    best.setOrigin(0.5);

    const button = this.add
      .text(GAME_WIDTH / 2, 570, 'START RUN', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '25px',
        fontStyle: '900',
        color: '#10140f',
        backgroundColor: '#d8ff85',
        padding: { x: 28, y: 16 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    button.on('pointerdown', () => {
      audioManager.playStart();
      this.scene.start('GameScene');
    });

    const sound = this.add
      .text(GAME_WIDTH / 2, 642, audioManager.isMuted() ? 'SOUND OFF' : 'SOUND ON', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '15px',
        fontStyle: '900',
        color: '#d8ff85',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    sound.on('pointerdown', () => {
      audioManager.unlock();
      const muted = audioManager.toggleMuted();
      sound.setText(muted ? 'SOUND OFF' : 'SOUND ON');
    });

    const hint = this.add.text(GAME_WIDTH / 2, 714, 'Tap a lane or swipe to move', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
      fontStyle: '700',
      color: '#b7c7a4',
    });
    hint.setOrigin(0.5);
  }
}
