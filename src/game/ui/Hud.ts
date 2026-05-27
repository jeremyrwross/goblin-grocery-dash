import Phaser from 'phaser';
import { GAME_WIDTH } from '../constants';

export class Hud {
  private readonly scoreText: Phaser.GameObjects.Text;
  private readonly bestText: Phaser.GameObjects.Text;
  private readonly pickupText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, bestScore: number) {
    this.scoreText = scene.add.text(24, 24, '0', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '42px',
      fontStyle: '900',
      color: '#f7ffd5',
      stroke: '#10140f',
      strokeThickness: 6,
    });

    this.bestText = scene.add.text(GAME_WIDTH - 24, 31, `BEST ${bestScore}`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
      fontStyle: '900',
      color: '#d8ff85',
    });
    this.bestText.setOrigin(1, 0);

    this.pickupText = scene.add.text(GAME_WIDTH / 2, 112, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '18px',
      fontStyle: '900',
      color: '#fff7ad',
      stroke: '#10140f',
      strokeThickness: 5,
      align: 'center',
    });
    this.pickupText.setOrigin(0.5);
    this.pickupText.setAlpha(0);
  }

  setScore(score: number): void {
    this.scoreText.setText(String(score));
  }

  showPickup(scene: Phaser.Scene, label: string, score: number): void {
    this.pickupText.setText(`${label} +${score}`);
    this.pickupText.setScale(0.88);
    this.pickupText.setAlpha(1);

    scene.tweens.add({
      targets: this.pickupText,
      y: 96,
      alpha: 0,
      scale: 1.04,
      duration: 520,
      ease: 'Sine.easeOut',
      onComplete: () => {
        this.pickupText.y = 112;
      },
    });
  }
}
