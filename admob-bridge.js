import { AdMob, BannerAdSize, BannerAdPosition } from "@capacitor-community/admob";

const IDS = {
  banner: "ca-app-pub-3940256099942544/6300978111",
  interstitial: "ca-app-pub-3940256099942544/1033173712",
  rewarded: "ca-app-pub-3940256099942544/5224354917"
};
let initialized = false;
let bannerShown = false;
let rewardedPromise = null;

function isNative() {
  return !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform());
}
async function start() {
  if (!isNative()) return false;
  if (!initialized) {
    await AdMob.initialize();
    initialized = true;
  }
  if (!bannerShown) {
    await AdMob.showBanner({
      adId: IDS.banner,
      adSize: BannerAdSize.BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: true
    });
    bannerShown = true;
  }
  return true;
}
async function showInterstitial() {
  if (!isNative()) return false;
  await start();
  await AdMob.prepareInterstitial({ adId: IDS.interstitial, isTesting: true });
  await AdMob.showInterstitial();
  return true;
}
async function showRewarded() {
  if (!isNative()) throw new Error("AdMob disponível somente no aplicativo Android.");
  // Chamadas simultâneas compartilham o mesmo anúncio recompensado.
  if (rewardedPromise) return rewardedPromise;
  rewardedPromise = (async () => {
    await start();
    await AdMob.prepareRewardVideoAd({ adId: IDS.rewarded, isTesting: true });
    // A recompensa pode ser confirmada antes de o vídeo sair da tela.
    // Retomar o aplicativo somente após o evento real de anúncio dispensado.
    let resolveDismissed;
    const dismissed = new Promise(resolve => { resolveDismissed = resolve; });
    const dismissListener = await AdMob.addListener("onRewardedVideoAdDismissed", () => {
      resolveDismissed();
    });
    try {
      const reward = await AdMob.showRewardVideoAd();
      if (!reward) throw new Error("O anúncio foi fechado sem confirmar a recompensa.");
      await dismissed;
      return reward;
    } finally {
      await dismissListener.remove();
    }
  })();
  try {
    return await rewardedPromise;
  } finally {
    rewardedPromise = null;
  }
}
window.AcrioAdMob = { isNative, start, showInterstitial, showRewarded };
