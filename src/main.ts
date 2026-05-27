import Phaser from 'phaser';
import './styles/global.css';
import { gameConfig } from './game/config';

const existingGame = window.__GOBLIN_GROCERY_DASH__;

if (existingGame) {
  existingGame.destroy(true);
}

window.__GOBLIN_GROCERY_DASH__ = new Phaser.Game(gameConfig);

declare global {
  interface Window {
    __GOBLIN_GROCERY_DASH__?: Phaser.Game;
  }
}
