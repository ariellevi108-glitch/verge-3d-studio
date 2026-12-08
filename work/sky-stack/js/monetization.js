/**
 * Portal & Monetization Adapter
 * Ready for CrazyGames SDK v3, Poki SDK, or standalone web deployment.
 * When submitting to CrazyGames or Poki, include their <script> in index.html
 * and this adapter will automatically hook gameplay events & rewarded revives.
 */
export const Monetization = {
  isCrazyGames() {
    return Boolean(window.CrazyGames && window.CrazyGames.SDK);
  },

  isPoki() {
    return Boolean(window.PokiSDK);
  },

  gameplayStart() {
    try {
      if (this.isCrazyGames()) window.CrazyGames.SDK.game.gameplayStart();
      if (this.isPoki()) window.PokiSDK.gameplayStart();
    } catch {
      // Safe no-op in standalone mode
    }
  },

  gameplayStop() {
    try {
      if (this.isCrazyGames()) window.CrazyGames.SDK.game.gameplayStop();
      if (this.isPoki()) window.PokiSDK.gameplayStop();
    } catch {
      // Safe no-op in standalone mode
    }
  },

  happyTime() {
    try {
      if (this.isCrazyGames()) window.CrazyGames.SDK.game.happytime();
    } catch {
      // Safe no-op
    }
  },

  /**
   * Triggers a rewarded ad (or instant second-chance in standalone demo mode)
   * and resolves to true if the player earned the revive.
   */
  requestRewardedRevive() {
    return new Promise((resolve) => {
      if (this.isCrazyGames()) {
        window.CrazyGames.SDK.ad.requestAd("rewarded", {
          adFinished: () => resolve(true),
          adError: () => resolve(false),
          adStarted: () => {},
        });
        return;
      }
      if (this.isPoki()) {
        window.PokiSDK.rewardedBreak().then((success) => resolve(Boolean(success)));
        return;
      }
      // Standalone web mode: grant 1 free second chance per run (great for retention)
      resolve(true);
    });
  },
};
