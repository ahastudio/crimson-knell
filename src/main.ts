import { createBrowserPlatform } from './infrastructure/browser/browserPlatform';
import { createDeveloperHooks, type DeveloperHooks } from './ui/developerHooks';
import { startGame } from './ui/startGame';

declare global {
  interface Window {
    crimsonKnell?: DeveloperHooks | undefined;
  }
}

const isDevelopment = import.meta.env.DEV;
const app = startGame(createBrowserPlatform({ window, random: Math.random, isDevelopment }));
window.crimsonKnell = isDevelopment ? createDeveloperHooks(app) : undefined;
