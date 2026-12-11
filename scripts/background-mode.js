// BACKGROUND MODE (apenas para o app empacotado com Capacitor/apk)
//
// Na web (navegador comum) window.Capacitor não existe, então este
// arquivo inteiro vira um "no-op" e nada muda no funcionamento web.
//
// No apk (Capacitor), ele liga o plugin @capacitor-community/background-mode
// assim que o culto começa, o que:
//   - mostra uma notificação persistente avisando que o pad está tocando
//   - impede o Android de suspender/matar a WebView (e o áudio) quando
//     o app vai pra segundo plano ou a tela apaga
//
// Instalação necessária no projeto Capacitor (fora deste repositório web):
//   npm i @capacitor-community/background-mode
//   npx cap sync
//
// (ver instruções completas na resposta do chat)

(function () {
  function isNativeApp() {
    return (
      typeof window.Capacitor !== "undefined" &&
      typeof window.Capacitor.isNativePlatform === "function" &&
      window.Capacitor.isNativePlatform()
    );
  }

  function getBackgroundModePlugin() {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BackgroundMode;
  }

  function enableBackgroundMode() {
    if (!isNativeApp()) return;

    const BackgroundMode = getBackgroundModePlugin();
    if (!BackgroundMode) {
      console.warn(
        "[background-mode] Plugin @capacitor-community/background-mode não encontrado. " +
          "Rode: npm i @capacitor-community/background-mode && npx cap sync"
      );
      return;
    }

    BackgroundMode.enable();

    if (BackgroundMode.setSettings) {
      BackgroundMode.setSettings({
        title: "Worship Pad",
        text: "Tocando em segundo plano",
        hidden: false,
        silent: false,
      });
    }

    if (BackgroundMode.disableWebViewOptimizations) {
      // Evita que o Android jogue a WebView (e o áudio) pra "modo economia"
      BackgroundMode.disableWebViewOptimizations();
    }
  }

  function disableBackgroundMode() {
    if (!isNativeApp()) return;
    const BackgroundMode = getBackgroundModePlugin();
    if (BackgroundMode) {
      BackgroundMode.disable();
    }
  }

  // Liga o background mode assim que o botão "Lets Worship" é apertado,
  // sem precisar mexer no start.js original.
  document.addEventListener("DOMContentLoaded", () => {
    const originalStart = window.start;
    if (typeof originalStart === "function") {
      window.start = function () {
        originalStart();
        enableBackgroundMode();
      };
    }
  });

  // Expostas caso queira ligar/desligar manualmente (ex: em outro botão)
  window.enableBackgroundMode = enableBackgroundMode;
  window.disableBackgroundMode = disableBackgroundMode;
})();
