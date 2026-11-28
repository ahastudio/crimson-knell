import { createBrowserPlatform } from './infrastructure/browser/browserPlatform';
import { createDeveloperHooks, type DeveloperHooks } from './ui/developerHooks';
import { startGame } from './ui/startGame';

declare global {
  interface Window {
    crimsonKnell?: DeveloperHooks | undefined;
  }
}

const app = startGame(createBrowserPlatform(window, Math.random));
window.crimsonKnell = import.meta.env.DEV ? createDeveloperHooks(app) : undefined;
