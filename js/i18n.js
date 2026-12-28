'use strict';
// ---- Lightweight JSON Localization (EN, AR, ES, PT-BR, FR, TR) ----
const LANGS = ['en', 'ar', 'es', 'pt', 'fr', 'tr'];
const LANG_LABEL = { en: 'EN', ar: 'عربي', es: 'ES', pt: 'PT', fr: 'FR', tr: 'TR' };
const I18N = {
  en: {
    tapToStart: 'Tap to start', tagline: 'Tap · Snack · Grow', clubTagline: 'MediqClub Edition · Tap · Snack · Grow',
    controlsHint: 'Swipe in runs · tap everything else', haveCode: 'Have a code? Tap here',
    tapMe: 'Tap me!', tapTree: 'Tap the tree!', tapBooth: 'Tap the booth!',
    snackRun: 'Snack Run', snackRunGo: 'SNACK RUN!', bridgeCallout: 'Tap pool × Run combo = HUGE harvest!',
    paused: 'Paused', resume: 'Resume', controls: 'Controls', soundOn: 'Sound: On', soundOff: 'Sound: Off',
    endRun: 'End Run (Keep Harvest)', harvest: 'Harvest!', collect: 'Collect', runAgain: 'Run Again!', shareRun: 'Share',
    copied: 'Copied!', missions: 'Missions', dailyRun: 'Daily', endlessRun: 'Endless', styleShop: 'Style', map: 'Map', saveBackup: 'Save',
    tabUp: 'Upgrades', tabClinic: 'Clinic', tabGarden: 'Garden', tabHelp: 'Helpers',
    awayTitle: 'While you were away', awayHint: "Helpers gather up to 8h while you're away",
    rotateH: 'Please rotate your phone', rotateP: "Sera's Orchard plays best in portrait mode.",
    desktopSteer: 'WASD / Arrows to steer', swipeSteer: 'Swipe anywhere to steer', arrowsSteer: 'Tap the arrows', sidesSteer: 'Tap left or right to turn',
    toBest: '{n} to Best!', newBest: 'NEW BEST!', a2hsTitle: 'Play Offline Anytime!',
    a2hsSub: 'Add Sera to your Home Screen for instant boot + a FREE Golden Run!',
    a2hsBtn: 'Add to Home Screen', a2hsLater: 'Maybe later',
    welcomeBack: 'Welcome back', roadmapTitle: '3-World Roadmap',
  },
  ar: {
    tapToStart: 'اضغط للبدء', tagline: 'اضغط · العب · انمُ', clubTagline: 'نسخة MediqClub · اضغط · العب · انمُ',
    controlsHint: 'اسحب للتوجيه · واضغط على الشجرة', haveCode: 'لديك رمز؟ اضغط هنا',
    tapMe: 'اضغط هنا!', tapTree: 'اضغط الشجرة!', tapBooth: 'اضغط الكشك!',
    snackRun: 'جولة الأفعى', snackRunGo: 'ابدأ الجولة!', bridgeCallout: 'مخزون الضغط × كومبو الجولة = حصاد ضخم!',
    paused: 'إيقاف مؤقت', resume: 'متابعة', controls: 'التحكم', soundOn: 'الصوت: تشغيل', soundOff: 'الصوت: كتم',
    endRun: 'إنهاء الجولة (حفظ الحصاد)', harvest: 'الحصاد!', collect: 'جمع', runAgain: 'العب مجدداً!', shareRun: 'مشاركة',
    copied: 'تم النسخ!', missions: 'المهام', dailyRun: 'اليومي', endlessRun: 'لانهائي', styleShop: 'الأزياء', map: 'الخريطة', saveBackup: 'حفظ',
    tabUp: 'تطويرات', tabClinic: 'العيادة', tabGarden: 'الحديقة', tabHelp: 'المساعدون',
    awayTitle: 'أثناء غيابك', awayHint: 'المساعدون يجمعون حتى 8 ساعات أثناء غيابك',
    rotateH: 'يرجى تدوير الهاتف', rotateP: 'تعمل اللعبة بشكل أفضل في الوضع العمودي.',
    desktopSteer: 'استخدم WASD أو الأسهم للتوجيه', swipeSteer: 'اسحب في أي مكان للتوجيه', arrowsSteer: 'اضغط على الأسهم', sidesSteer: 'اضغط يسار أو يمين للانعطاف',
    toBest: 'باقي {n} للرقم القياسي!', newBest: 'رقم قياسي جديد!', a2hsTitle: 'العب بدون إنترنت!',
    a2hsSub: 'أضف اللعبة للشاشة الرئيسية واحصل على جولة ذهبية مجانية!',
    a2hsBtn: 'إضافة للشاشة الرئيسية', a2hsLater: 'لاحقاً',
    welcomeBack: 'مرحباً بعودتك', roadmapTitle: 'خريطة العوالم الثلاثة',
  },
  es: {
    tapToStart: 'Toca para jugar', tagline: 'Toca · Come · Crece', clubTagline: 'Edición MediqClub · Toca · Come · Crece',
    controlsHint: 'Desliza al correr · toca lo demás', haveCode: '¿Tienes código? Toca aquí',
    tapMe: '¡Tócame!', tapTree: '¡Toca el árbol!', tapBooth: '¡Toca el puesto!',
    snackRun: 'Carrera Snack', snackRunGo: '¡A CORRER!', bridgeCallout: '¡Pozo × Combo = GRAN cosecha!',
    paused: 'Pausa', resume: 'Seguir', controls: 'Controles', soundOn: 'Sonido: Sí', soundOff: 'Sonido: No',
    endRun: 'Terminar (Guardar)', harvest: '¡Cosecha!', collect: 'Recoger', runAgain: '¡Otra vez!', shareRun: 'Compartir',
    copied: '¡Copiado!', missions: 'Misiones', dailyRun: 'Diario', endlessRun: 'Infinito', styleShop: 'Estilo', map: 'Mapa', saveBackup: 'Guardar',
    tabUp: 'Mejoras', tabClinic: 'Clínica', tabGarden: 'Jardín', tabHelp: 'Ayuda',
    awayTitle: 'Mientras no estabas', awayHint: 'Los ayudantes recogen hasta 8h sin conexión',
    rotateH: 'Gira tu teléfono', rotateP: "Sera's Orchard se juega mejor en vertical.",
    desktopSteer: 'WASD / Flechas para girar', swipeSteer: 'Desliza para girar', arrowsSteer: 'Toca las flechas', sidesSteer: 'Toca izquierda o derecha',
    toBest: '¡{n} para récord!', newBest: '¡NUEVO RÉCORD!', a2hsTitle: '¡Juega sin conexión!',
    a2hsSub: 'Añade a tu inicio + ¡1 Carrera Dorada GRATIS!',
    a2hsBtn: 'Añadir al inicio', a2hsLater: 'Más tarde',
    welcomeBack: '¡Bienvenido de nuevo', roadmapTitle: 'Mapa de 3 Mundos',
  },
  pt: {
    tapToStart: 'Toque para jogar', tagline: 'Toque · Coma · Cresça', clubTagline: 'Edição MediqClub · Toque · Coma · Cresça',
    controlsHint: 'Deslize na corrida · toque no resto', haveCode: 'Tem um código? Toque aqui',
    tapMe: 'Toque aqui!', tapTree: 'Toque na árvore!', tapBooth: 'Toque na barraca!',
    snackRun: 'Corrida Snack', snackRunGo: 'CORRER!', bridgeCallout: 'Poço × Combo = COLHEITA ENORME!',
    paused: 'Pausado', resume: 'Continuar', controls: 'Controles', soundOn: 'Som: Ligado', soundOff: 'Som: Mudo',
    endRun: 'Encerrar (Manter)', harvest: 'Colheita!', collect: 'Coletar', runAgain: 'De novo!', shareRun: 'Partilhar',
    copied: 'Copiado!', missions: 'Missões', dailyRun: 'Diário', endlessRun: 'Infinito', styleShop: 'Estilo', map: 'Mapa', saveBackup: 'Salvar',
    tabUp: 'Melhorias', tabClinic: 'Clínica', tabGarden: 'Jardim', tabHelp: 'Ajudantes',
    awayTitle: 'Enquanto você esteve fora', awayHint: 'Ajudantes colhem até 8h enquanto você dorme',
    rotateH: 'Gire seu celular', rotateP: "Sera's Orchard funciona melhor na vertical.",
    desktopSteer: 'WASD / Setas para virar', swipeSteer: 'Deslize para virar', arrowsSteer: 'Toque nas setas', sidesSteer: 'Toque esquerda ou direita',
    toBest: 'Faltam {n} pro recorde!', newBest: 'NOVO RECORDE!', a2hsTitle: 'Jogue Offline!',
    a2hsSub: 'Adicione à Tela Inicial + 1 Corrida Dourada GRÁTIS!',
    a2hsBtn: 'Adicionar à Tela', a2hsLater: 'Depois',
    welcomeBack: 'Bem-vindo de volta', roadmapTitle: 'Mapa de 3 Mundos',
  },
  fr: {
    tapToStart: 'Touchez pour jouer', tagline: 'Tapez · Grignotez · Grandissez', clubTagline: 'Édition MediqClub · Tapez · Jouez',
    controlsHint: 'Glissez en course · tapez le reste', haveCode: 'Un code ? Touchez ici',
    tapMe: 'Tapez-moi !', tapTree: "Tapez l'arbre !", tapBooth: 'Tapez le stand !',
    snackRun: 'Course Snack', snackRunGo: 'EN COURSE !', bridgeCallout: 'Réserve × Combo = MÉGA récolte !',
    paused: 'Pause', resume: 'Reprendre', controls: 'Contrôles', soundOn: 'Son : Oui', soundOff: 'Son : Non',
    endRun: 'Finir (Garder récolte)', harvest: 'Récolte !', collect: 'Collecter', runAgain: 'Rejouer !', shareRun: 'Partager',
    copied: 'Copié !', missions: 'Missions', dailyRun: 'Défi', endlessRun: 'Infini', styleShop: 'Style', map: 'Carte', saveBackup: 'Sauv.',
    tabUp: 'Amélior.', tabClinic: 'Clinique', tabGarden: 'Jardin', tabHelp: 'Aides',
    awayTitle: 'Pendant votre absence', awayHint: 'Vos aides récoltent jusqu’à 8h hors ligne',
    rotateH: 'Tournez votre téléphone', rotateP: "Sera's Orchard se joue en mode portrait.",
    desktopSteer: 'WASD / Flèches pour diriger', swipeSteer: 'Glissez pour diriger', arrowsSteer: 'Touchez les flèches', sidesSteer: 'Touchez gauche ou droite',
    toBest: '{n} du record !', newBest: 'NOUVEAU RECORD !', a2hsTitle: 'Jouez hors ligne !',
    a2hsSub: "Ajoutez à l'écran d'accueil + 1 Course Dorée OFFERTE !",
    a2hsBtn: "Ajouter à l'accueil", a2hsLater: 'Plus tard',
    welcomeBack: 'Bon retour', roadmapTitle: 'Carte des 3 Mondes',
  },
  tr: {
    tapToStart: 'Başlamak için dokun', tagline: 'Dokun · Ye · Büyü', clubTagline: 'MediqClub · Dokun · Ye · Büyü',
    controlsHint: 'Koşuda kaydır · diğerlerine dokun', haveCode: 'Kodun mu var? Dokun',
    tapMe: 'Bana dokun!', tapTree: 'Ağaca dokun!', tapBooth: 'Standı dokun!',
    snackRun: 'Atıştırma Koşusu', snackRunGo: 'KOŞU BAŞLASIN!', bridgeCallout: 'Havuz × Kombo = DEV hasat!',
    paused: 'Duraklatıldı', resume: 'Devam Et', controls: 'Kontroller', soundOn: 'Ses: Açık', soundOff: 'Ses: Kapalı',
    endRun: 'Koşuyu Bitir (Hasadı Al)', harvest: 'Hasat!', collect: 'Topla', runAgain: 'Tekrar Koş!', shareRun: 'Paylaş',
    copied: 'Kopyalandı!', missions: 'Görevler', dailyRun: 'Günlük', endlessRun: 'Sonsuz', styleShop: 'Stil', map: 'Harita', saveBackup: 'Yedek',
    tabUp: 'Geliştir', tabClinic: 'Klinik', tabGarden: 'Bahçe', tabHelp: 'Yardımcı',
    awayTitle: 'Sen yokken', awayHint: 'Yardımcılar yokken 8 saate kadar toplar',
    rotateH: 'Telefonunu dik tut', rotateP: "Sera's Orchard dikey modda en iyi oynanır.",
    desktopSteer: 'WASD / Oklarla yönlendir', swipeSteer: 'Yönlendirmek için kaydır', arrowsSteer: 'Oklara dokun', sidesSteer: 'Sola veya sağa dokun',
    toBest: 'Rekora {n} kaldı!', newBest: 'YENİ REKOR!', a2hsTitle: 'Çevrimdışı Oyna!',
    a2hsSub: 'Ana Ekrana ekle + ÜCRETSİZ Altın Koşu kazan!',
    a2hsBtn: 'Ana Ekrana Ekle', a2hsLater: 'Sonra',
    welcomeBack: 'Tekrar hoş geldin', roadmapTitle: '3 Dünya Haritası',
  },
};
function detectLang() {
  try {
    const raw = (navigator && navigator.language ? navigator.language : 'en').toLowerCase().slice(0, 2);
    return LANGS.includes(raw) ? raw : 'en';
  } catch (e) { return 'en'; }
}
const curLang = () => (S && S.lang && I18N[S.lang] ? S.lang : 'en');
function t(key, vars) {
  const dict = I18N[curLang()] || I18N.en;
  let str = dict[key] !== undefined ? dict[key] : (I18N.en[key] !== undefined ? I18N.en[key] : key);
  if (vars) for (const k in vars) str = str.replace('{' + k + '}', vars[k]);
  return str;
}
function applyLangDom() {
  try {
    const lang = curLang(), dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (document.documentElement) document.documentElement.lang = lang;
    const rh = document.getElementById('rot-h'), rp = document.getElementById('rot-p');
    if (rh) rh.textContent = t('rotateH');
    if (rp) rp.textContent = t('rotateP');
    const sc = document.getElementById('sp-ctrl-h'), sm = document.getElementById('sp-map-h'), st = document.getElementById('side-tips');
    if (sc) { sc.textContent = t('controls'); sc.dir = dir; }
    if (sm) { sm.textContent = t('roadmapTitle'); sm.dir = dir; }
    if (st) { st.textContent = t('awayHint'); st.dir = dir; }
  } catch (e) {}
}
function cycleLang() {
  const idx = LANGS.indexOf(curLang());
  S.lang = LANGS[(idx + 1) % LANGS.length];
  TXT.clear(); FIT.clear();
  applyLangDom();
  patchSave({ lang: S.lang });
  sfx.tap();
}
