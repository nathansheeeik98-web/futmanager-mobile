# FutManager Grandão — PASSO 5.1 (APK com cara de app de loja)

Melhorias do 5.1:
- ✅ Splash/Loading (tela de carregamento)
- ✅ Plugins Capacitor: SplashScreen + StatusBar
- ✅ Ícone + Splash geráveis com `@capacitor/assets`
- ✅ Preload (carrega mais rápido)

## Gerar Android + assets (PC recomendado)
```bash
npm install
npm run cap:add:android
npm run cap:assets
npm run cap:sync
npm run cap:open:android
```

## Gerar APK (no Android Studio)
**Build > Build Bundle(s) / APK(s) > Build APK(s)**

## Onde edita o jogo?
- `www/`

## Icon/Splash
- `assets-src/icon.png`
- `assets-src/splash.png`
