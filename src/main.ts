import Phaser from 'phaser';
import { createPhaserConfig } from './config/gameConfig';
import { BootScene } from './game/scenes/BootScene';
import { PreloadScene } from './game/scenes/PreloadScene';
import { MenuScene } from './game/scenes/MenuScene';
import { VehicleScene } from './game/scenes/VehicleScene';
import { GameScene } from './game/scenes/GameScene';
import { ResultScene } from './game/scenes/ResultScene';
import { storageService } from './services/storageService';
import { audioService } from './services/audioService';
import { pwaService } from './services/pwaService';

// Initialize Phaser instance
const scenes = [BootScene, PreloadScene, MenuScene, VehicleScene, GameScene, ResultScene];
const phaserConfig = createPhaserConfig('game-container', scenes);
const game = new Phaser.Game(phaserConfig);

// Setup UI Modals and Event Listeners
function setupDOMInteractions(): void {
  // 1. PWA Install Prompt Listener
  const pwaBanner = document.getElementById('pwa-install-banner');
  const pwaBtn = document.getElementById('pwa-install-btn');

  if (pwaBanner && pwaBtn) {
    pwaService.onInstallAvailabilityChange((canInstall) => {
      if (canInstall) {
        pwaBanner.style.display = 'block';
      } else {
        pwaBanner.style.display = 'none';
      }
    });

    pwaBtn.addEventListener('click', async () => {
      audioService.playButtonClick();
      const accepted = await pwaService.promptInstall();
      if (accepted) {
        pwaBanner.style.display = 'none';
      }
    });
  }

  // 2. Tutorial Modal Handlers
  const tutorialModal = document.getElementById('tutorial-modal');
  const closeTutorialBtn = document.getElementById('close-tutorial-btn');
  const startTripBtn = document.getElementById('start-trip-btn');

  const closeTutorial = async () => {
    audioService.playButtonClick();
    if (tutorialModal) tutorialModal.classList.remove('active');
    await storageService.save({ tutorialSeen: true });
  };

  if (closeTutorialBtn) closeTutorialBtn.addEventListener('click', closeTutorial);
  if (startTripBtn) {
    startTripBtn.addEventListener('click', async () => {
      await closeTutorial();
      const currentScene = game.scene.getScenes(true)[0];
      if (currentScene && currentScene.scene.key === 'MenuScene') {
        currentScene.scene.start('GameScene');
      }
    });
  }

  // 3. Settings Modal Handlers
  const settingsModal = document.getElementById('settings-modal');
  const closeSettingsBtn = document.getElementById('close-settings-btn');
  const saveSettingsBtn = document.getElementById('save-settings-btn');
  const settingSfx = document.getElementById('setting-sfx') as HTMLInputElement | null;
  const settingVibration = document.getElementById('setting-vibration') as HTMLInputElement | null;
  const settingGraphics = document.getElementById('setting-graphics') as HTMLSelectElement | null;

  const syncSettingsForm = () => {
    const data = storageService.getData();
    if (settingSfx) settingSfx.checked = data.settings.sfx;
    if (settingVibration) settingVibration.checked = data.settings.vibration;
    if (settingGraphics) settingGraphics.value = data.settings.graphics;
  };

  const closeSettings = async () => {
    audioService.playButtonClick();
    if (settingsModal) settingsModal.classList.remove('active');
    if (settingSfx && settingVibration && settingGraphics) {
      await storageService.updateSettings({
        sfx: settingSfx.checked,
        vibration: settingVibration.checked,
        graphics: settingGraphics.value as 'auto' | 'low' | 'high'
      });
    }
  };

  if (closeSettingsBtn) closeSettingsBtn.addEventListener('click', closeSettings);
  if (saveSettingsBtn) saveSettingsBtn.addEventListener('click', closeSettings);

  // 4. Reset Progress Confirmation Modal Handlers
  const resetBtn = document.getElementById('reset-progress-btn');
  const resetModal = document.getElementById('reset-confirm-modal');
  const resetCancelBtn = document.getElementById('confirm-reset-cancel-btn');
  const resetOkBtn = document.getElementById('confirm-reset-ok-btn');

  if (resetBtn && resetModal) {
    resetBtn.addEventListener('click', () => {
      audioService.playButtonClick();
      if (settingsModal) settingsModal.classList.remove('active');
      resetModal.classList.add('active');
    });
  }

  if (resetCancelBtn && resetModal) {
    resetCancelBtn.addEventListener('click', () => {
      audioService.playButtonClick();
      resetModal.classList.remove('active');
    });
  }

  if (resetOkBtn && resetModal) {
    resetOkBtn.addEventListener('click', async () => {
      audioService.playButtonClick();
      await storageService.resetAllData();
      resetModal.classList.remove('active');
      window.location.reload();
    });
  }

  // Initial Sync
  storageService.init().then(() => syncSettingsForm());
}

if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', setupDOMInteractions);
}
