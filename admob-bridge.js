import { AdMob, BannerAdSize, BannerAdPosition } from "@capacitor-community/admob";

const IDS = {
  banner: "ca-app-pub-3940256099942544/6300978111",
  interstitial: "ca-app-pub-3940256099942544/1033173712",
  rewarded: "ca-app-pub-3940256099942544/5224354917"
};
let initialized = false;
let bannerShown = false;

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
  await start();
  await AdMob.prepareRewardVideoAd({ adId: IDS.rewarded, isTesting: true });
  const reward = await AdMob.showRewardVideoAd();
  if (!reward) throw new Error("O anúncio foi fechado sem confirmar a recompensa.");
  return reward;
}
window.AcrioAdMob = { isNative, start, showInterstitial, showRewarded };
