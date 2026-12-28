'use strict';
// Translations. One line per sentence: English | Arabic | Spanish | Portuguese (Brazil) | French | Turkish.
// The English text is the key used by L() in the code. "=" keeps the English. {n} marks are filled in by the game.
const LANG_ROWS = `
+15 seeds|+15 بذرة|+15 semillas|+15 sementes|+15 graines|+15 tohum
+{n} a second|+{n} في الثانية|+{n} por segundo|+{n} por segundo|+{n} par seconde|saniyede +{n}
+{n} per tap|+{n} لكل ضغطة|+{n} por toque|+{n} por toque|+{n} par tape|dokunuşa +{n}
+{n} vitamins|+{n} فيتامين|+{n} vitaminas|+{n} vitaminas|+{n} vitamines|+{n} vitamin
+{n}% vitamins|+{n}% فيتامينات|+{n}% vitaminas|+{n}% vitaminas|+{n}% vitamines|+%{n} vitamin
1 twist|تغيير واحد|1 giro|1 surpresa|1 surprise|1 sürpriz
{n} twists|{n} تغييرات|{n} giros|{n} surpresas|{n} surprises|{n} sürpriz
A big one!|واحدة كبيرة!|¡Una grande!|Uma grande!|Une grosse !|Kocaman bir tane!
Done! Keep eating|أحسنت! واصل الأكل|¡Hecho! Sigue comiendo|Feito! Continue comendo|Bravo ! Continue|Oldu! Yemeye devam
One more tap|ضغطة واحدة بعد|Un toque más|Mais um toque|Encore une tape|Bir dokunuş daha
{n} more taps|{n} ضغطات بعد|Faltan {n} toques|Faltam {n} toques|Encore {n} tapes|{n} dokunuş daha
Who is this?|من هذا؟|¿Quién es?|Quem é?|Qui est-ce ?|Bu da kim?
A bigger goal, and more vitamins at the end|هدف أكبر وفيتامينات أكثر في النهاية|Una meta mayor y más vitaminas al final|Uma meta maior e mais vitaminas no fim|Un plus grand but et plus de vitamines à la fin|Daha büyük hedef, sonunda daha çok vitamin
A butterfly sat on my rose. We are friends now. Her name is also Rosie.|حطّت فراشة على وردتي. صرنا صديقتين. اسمها روزي أيضًا.|Una mariposa se posó en mi rosa. Ya somos amigas. También se llama Rosie.|Uma borboleta pousou na minha rosa. Agora somos amigas. Ela também se chama Rosie.|Un papillon s'est posé sur ma rose. On est amies. Elle s'appelle Rosie aussi.|Gülüme bir kelebek kondu. Artık arkadaşız. Onun adı da Rosie.
A calm little walk|نزهة صغيرة هادئة|Un paseo tranquilo|Um passeio tranquilo|Une petite balade|Sakin bir gezinti
A dashed ring means a cell is on its way.|الحلقة المتقطعة تعني أن خلية قادمة.|Un aro punteado avisa que viene una célula.|Um anel tracejado avisa que vem uma célula.|Un cercle pointillé annonce une cellule.|Kesik halka, bir hücrenin geldiğini gösterir.
A golden run is waiting|جولة ذهبية بانتظارك|Te espera una carrera dorada|Uma corrida dourada espera|Une course dorée t'attend|Altın koşu seni bekliyor
A good place to stop|مكان مناسب للتوقف|Buen momento para parar|Boa hora de parar|Un bon moment pour s'arrêter|Durmak için iyi bir yer
A new best!|رقم قياسي جديد!|¡Nuevo récord!|Novo recorde!|Nouveau record !|Yeni rekor!
A new friend!|صديق جديد!|¡Un nuevo amigo!|Nova amizade!|Une nouvelle rencontre !|Yeni bir dost!
A rogue cell! Steer around it|خلية شاردة! تجنّبها|¡Una célula rebelde! Esquívala|Uma célula rebelde! Desvie|Une cellule rebelle ! Évite-la|Asi bir hücre! Etrafından dolan
A surge every 4 treats. Vitamins x1.5|موجة كل 4 حلويات. الفيتامينات x1.5|Una oleada cada 4 dulces. Vitaminas x1.5|Uma onda a cada 4 doces. Vitaminas x1.5|Une vague tous les 4 gâteaux. Vitamines x1.5|Her 4 tatlıda bir dalga. Vitamin x1.5
A warm breeze shook a few apples loose.|هزّت نسمة دافئة بعض التفاح فسقط.|Una brisa cálida soltó unas manzanas.|Uma brisa morna soltou umas maçãs.|Une brise tiède a fait tomber des pommes.|Ilık bir esinti birkaç elma düşürdü.
Add it|أضفها|Añadir|Adicionar|Ajouter|Ekle
Add the game to your home screen. It opens faster and works offline, and your next run is golden.|أضف اللعبة إلى شاشتك الرئيسية. تفتح أسرع وتعمل دون إنترنت، وجولتك القادمة ذهبية.|Añade el juego a tu pantalla de inicio. Abre más rápido, funciona sin conexión y tu próxima carrera será dorada.|Adicione o jogo à tela inicial. Abre mais rápido, funciona offline e sua próxima corrida será dourada.|Ajoute le jeu à ton écran d'accueil. Il s'ouvre plus vite, marche hors ligne, et ta prochaine course sera dorée.|Oyunu ana ekranına ekle. Daha hızlı açılır, çevrimdışı çalışır ve sıradaki koşun altın olur.
After check-up 1|بعد الفحص 1|Tras el chequeo 1|Após o check-up 1|Après le bilan 1|1. kontrolden sonra
After check-up {n}|بعد الفحص {n}|Tras el chequeo {n}|Após o check-up {n}|Après le bilan {n}|{n}. kontrolden sonra
Again!|مرة أخرى!|¡Otra vez!|De novo!|Encore !|Tekrar!
All better!|تحسّن الجميع!|¡Todo mejor!|Tudo melhor!|Ça va mieux !|Hepsi iyileşti!
Amal|أمل|=|=|=|=
Apple Cart|عربة التفاح|Carrito de manzanas|Carrinho de maçãs|Charrette à pommes|Elma arabası
apple|تفاحة|manzana|maçã|pomme|elma
apples|تفاح|manzanas|maçãs|pommes|elma
Arrows|أسهم|Flechas|Setas|Flèches|Oklar
Aunt Rita|الخالة ريتا|Tía Rita|Tia Rita|Tante Rita|Rita Teyze
Awareness Garden|حديقة التوعية|Jardín de la conciencia|Jardim da conscientização|Jardin de la prévention|Farkındalık Bahçesi
Awareness Walk|مسيرة التوعية|Caminata solidaria|Caminhada solidária|Marche solidaire|Farkındalık yürüyüşü
Back|رجوع|Volver|Voltar|Retour|Geri
Back on track!|عدنا إلى الطريق!|¡De vuelta!|De volta!|C'est reparti !|Yola devam!
Berry Sunset|غروب التوت|Atardecer de bayas|Pôr do sol de amoras|Coucher de baies|Böğürtlen günbatımı
Best: {n}|الأفضل: {n}|Récord: {n}|Recorde: {n}|Record : {n}|Rekor: {n}
Big Heart|قلب كبير|Gran corazón|Grande coração|Grand cœur|Kocaman kalp
Big snack arrives at {n}|الوجبة الكبيرة عند {n}|El bocado grande llega en {n}|O lanche grande chega em {n}|Le gros encas arrive à {n}|Büyük atıştırmalık: {n}
Bigger Bites|قضمات أكبر|Mordiscos grandes|Mordidas maiores|Grosses bouchées|Daha büyük lokma
Bigger Bites {n}: taps x{x}!|قضمات أكبر {n}: الضغطات x{x}!|Mordiscos {n}: ¡toques x{x}!|Mordidas {n}: toques x{x}!|Bouchées {n} : tapes x{x} !|Lokma {n}: dokunuş x{x}!
Bloom!|أزهرت!|¡A florecer!|Floresceu!|Éclosion !|Çiçek açtı!
Blooming Orchard|بستان مزهر|Huerto en flor|Pomar florido|Verger en fleurs|Çiçekli bahçe
Blue heart|قلب أزرق|Corazón azul|Coração azul|Cœur bleu|Mavi kalp
Bumping into a grown cell ends the run.|الاصطدام بخلية مكتملة ينهي الجولة.|Chocar con una célula adulta termina la carrera.|Bater numa célula crescida encerra a corrida.|Heurter une cellule adulte termine la course.|Büyümüş hücreye çarpmak koşuyu bitirir.
Butterflies|فراشات|Mariposas|Borboletas|Papillons|Kelebekler
Buy 1|شراء 1|Comprar 1|Comprar 1|Acheter 1|1 al
Buy 10|شراء 10|Comprar 10|Comprar 10|Acheter 10|10 al
Buy max|شراء الأقصى|Comprar máx.|Comprar máx.|Acheter max|En çok al
Buy 1 upgrade or helper|اشترِ ترقية أو مساعدًا|Compra 1 mejora o ayudante|Compre 1 melhoria ou ajudante|Achète 1 amélioration ou aide|1 geliştirme ya da yardımcı al
Buy 3 upgrades or helpers|اشترِ 3 ترقيات أو مساعدين|Compra 3 mejoras o ayudantes|Compre 3 melhorias ou ajudantes|Achète 3 améliorations ou aides|3 geliştirme ya da yardımcı al
busy|مشغولون|ocupados|ocupados|occupés|meşgul
Call all|نداء الكل|Llamar a todos|Chamar todos|Tous !|Hepsini çağır
Can you beat Sera?|هل تتغلب على سيرا؟|¿Puedes superar a Sera?|Consegue superar a Sera?|Peux-tu battre Sera ?|Sera'yı geçebilir misin?
Carry on with this run?|هل تتابع هذه الجولة؟|¿Seguir esta carrera?|Continuar esta corrida?|Continuer cette course ?|Bu koşuya devam mı?
Carus|كاروس|=|=|=|=
Carus's Clinic|عيادة كاروس|Clínica de Carus|Clínica do Carus|Clinique de Carus|Carus'un Kliniği
Carus's check-up|فحص كاروس|El chequeo de Carus|O check-up do Carus|Le bilan de Carus|Carus'un kontrolü
Carus left fresh apples by the gate for you.|ترك لك كاروس تفاحًا طازجًا عند البوابة.|Carus te dejó manzanas frescas en la puerta.|Carus deixou maçãs frescas no portão para você.|Carus t'a laissé des pommes fraîches au portail.|Carus kapıya senin için taze elma bıraktı.
Carus to the rescue!|كاروس إلى الإنقاذ!|¡Carus al rescate!|Carus ao resgate!|Carus à la rescousse !|Carus yetişti!
Catch a golden apple, heart or ribbon|أمسك تفاحة ذهبية أو قلبًا أو شريطًا|Atrapa una manzana dorada, un corazón o un lazo|Pegue uma maçã dourada, coração ou fita|Attrape une pomme dorée, un cœur ou un ruban|Altın elma, kalp ya da kurdele yakala
Caught early!|اكتُشفت مبكرًا!|¡Detectada a tiempo!|Detectada cedo!|Repérée à temps !|Erken yakalandı!
Cells spread fast. Vitamins x1.5|الخلايا تنتشر بسرعة. الفيتامينات x1.5|Las células se extienden rápido. Vitaminas x1.5|As células se espalham rápido. Vitaminas x1.5|Les cellules se propagent vite. Vitamines x1.5|Hücreler hızla yayılır. Vitamin x1.5
Chain!|سلسلة!|¡Cadena!|Corrente!|Chaîne !|Zincir!
Characters by {name}|رسم الشخصيات: {name}|Personajes de {name}|Personagens de {name}|Personnages de {name}|Karakterler: {name}
Check-up Plus|فحص بلس|Chequeo Plus|Check-up Plus|Bilan Plus|Kontrol Artı
Check-up time! +{n} vitamins|حان وقت الفحص! +{n} فيتامين|¡Hora del chequeo! +{n} vitaminas|Hora do check-up! +{n} vitaminas|C'est l'heure du bilan ! +{n} vitamines|Kontrol zamanı! +{n} vitamin
Check-up!|إلى الفحص!|¡Chequeo!|Check-up!|Au bilan !|Kontrole!
Cheesy tail|ذيل الجبن|Cola de queso|Cauda de queijo|Queue gruyère|Peynirli kuyruk
Chomp 16 bites in runs|اقضم 16 قضمة في الجولات|Da 16 mordiscos en carreras|Dê 16 mordidas nas corridas|Croque 16 bouchées en course|Koşularda 16 lokma al
Claim|استلام|Reclamar|Pegar|Prendre|Al
Classic Flowers|زهور كلاسيكية|Flores clásicas|Flores clássicas|Fleurs classiques|Klasik çiçekler
Classic Meadow|أخضر المرج|Prado clásico|Campo clássico|Prairie classique|Klasik çayır
Clear 2 rogue cells|أزل خليتين شاردتين|Elimina 2 células rebeldes|Elimine 2 células rebeldes|Élimine 2 cellules rebelles|2 asi hücreyi temizle
Clinic|العيادة|Clínica|Clínica|Clinique|Klinik
Clinic Mint|نعناع العيادة|Menta clínica|Menta da clínica|Menthe clinique|Klinik nanesi
Cocoa Swirl|دوامة الكاكاو|Remolino de cacao|Redemoinho de cacau|Tourbillon cacao|Kakao girdabı
Collect|جمع|Recoger|Coletar|Récolter|Topla
Collect a few seeds first|اجمع بعض البذور أولًا|Primero junta unas semillas|Junte algumas sementes primeiro|Récolte d'abord quelques graines|Önce biraz tohum topla
Colors|الألوان|Colores|Cores|Couleurs|Renkler
Combo|كومبو|Combo|Combo|Combo|Kombo
Combo x{x}|كومبو x{x}|Combo x{x}|Combo x{x}|Combo x{x}|Kombo x{x}
Complete|مكتمل|Completo|Completo|Complet|Tamam
Continue|متابعة|Continuar|Continuar|Continuer|Devam et
Cool Shades|نظارة رائعة|Gafas de sol|Óculos estilosos|Lunettes cool|Havalı gözlük
Copied. Keep it somewhere safe.|تم النسخ. احتفظ به في مكان آمن.|Copiado. Guárdalo en un lugar seguro.|Copiado. Guarde em lugar seguro.|Copié. Garde-le en lieu sûr.|Kopyalandı. Güvenli bir yerde sakla.
Copy a code to keep your orchard safe or move it to another phone.|انسخ رمزًا لحفظ بستانك أو لنقله إلى هاتف آخر.|Copia un código para proteger tu huerto o llevarlo a otro teléfono.|Copie um código para proteger seu pomar ou levá-lo a outro celular.|Copie un code pour protéger ton verger ou le passer sur un autre téléphone.|Bahçeni korumak ya da başka telefona taşımak için bir kod kopyala.
Copy again|انسخ مجددًا|Copiar de nuevo|Copiar de novo|Copier encore|Yine kopyala
Copy save code|نسخ رمز الحفظ|Copiar código|Copiar código|Copier le code|Kayıt kodunu kopyala
Could drop by any day. Keep an apple ready.|قد يزورك في أي يوم. جهّز له تفاحة.|Puede pasar cualquier día. Ten lista una manzana.|Pode aparecer a qualquer dia. Deixe uma maçã pronta.|Peut passer un de ces jours. Garde une pomme prête.|Her an uğrayabilir. Bir elma hazır tut.
Cozy Beret|بيريه دافئة|Boina acogedora|Boina aconchegante|Béret douillet|Sıcacık bere
Cozy Hearts|قلوب دافئة|Corazones tiernos|Corações fofos|Petits cœurs|Tatlı kalpler
Cozy Lanterns|فوانيس دافئة|Farolillos|Lanternas aconchegantes|Lanternes douces|Sıcak fenerler
Cracked!|تشققت!|¡Agrietada!|Rachou!|Fissurée !|Çatladı!
Crunch!|قرمشة!|¡Crac!|Croc!|Croc !|Kıtır!
Daily|اليومية|Diario|Diária|Du jour|Günlük
Deep Lagoon|بحيرة عميقة|Laguna profunda|Lagoa profunda|Lagon profond|Derin lagün
Delete|حذف|Borrar|Apagar|Effacer|Sil
Diamond trophy|كأس ماسي|Trofeo de diamante|Troféu de diamante|Trophée diamant|Elmas kupa
Diamond trophy!|كأس ماسي!|¡Trofeo de diamante!|Troféu de diamante!|Trophée diamant !|Elmas kupa!
Doctor Mirror|مرآة الطبيب|Espejo de doctor|Espelho de médico|Miroir de docteur|Doktor aynası
Double Dose|جرعة مضاعفة|Dosis doble|Dose dupla|Double dose|Çift doz
Double twist|تغيير مزدوج|Doble giro|Surpresa dupla|Double surprise|Çifte sürpriz
Double!|مضاعف!|¡Doble!|Dobro!|Double !|İki kat!
Early Screening|كشف مبكر|Detección temprana|Detecção precoce|Dépistage précoce|Erken tarama
Eat 10 snacks total|كُل 10 وجبات إجمالًا|Come 10 bocados en total|Coma 10 lanches no total|Mange 10 encas au total|Toplam 10 atıştırmalık ye
Eat 4 snacks in runs|كُل 4 وجبات في الجولات|Come 4 bocados en carreras|Coma 4 lanches nas corridas|Mange 4 encas en course|Koşularda 4 atıştırmalık ye
Eat a treat close by and the cell turns into flowers.|كُل حلوى قريبة فتتحول الخلية إلى زهور.|Come un dulce cercano y la célula se vuelve flores.|Coma um doce por perto e a célula vira flores.|Mange un gâteau tout près et la cellule devient fleurs.|Yakınında bir tatlı ye, hücre çiçeğe dönüşür.
Eat one snack, pop out of the other|كُل وجبة واخرج من الأخرى|Come uno y sal por el otro|Coma um e saia pelo outro|Mange l'un, ressors par l'autre|Birini ye, diğerinden çık
Eat {n} snacks in Zen|كُل {n} وجبة في وضع السكينة|Come {n} bocados en Zen|Coma {n} lanches no Zen|Mange {n} encas en Zen|Zen modunda {n} atıştırmalık ye
Eat {n} snacks in one run|كُل {n} وجبة في جولة واحدة|Come {n} bocados en una carrera|Coma {n} lanches em uma corrida|Mange {n} encas en une course|Tek koşuda {n} atıştırmalık ye
Endless|بلا نهاية|Infinito|Infinito|Infini|Sonsuz
Events|فعاليات|Eventos|Eventos|Événements|Etkinlik
Every cell is tougher. Vitamins x1.5|كل الخلايا أقوى. الفيتامينات x1.5|Todas las células son más duras. Vitaminas x1.5|Todas as células são mais fortes. Vitaminas x1.5|Toutes les cellules sont plus coriaces. Vitamines x1.5|Her hücre daha dayanıklı. Vitamin x1.5
Every harvest +10%, forever|كل حصاد +10% للأبد|Cada cosecha +10 %, para siempre|Toda colheita +10%, para sempre|Chaque récolte +10 %, pour toujours|Her hasat +%10, sonsuza dek
Every check-up +15% vitamins, forever|كل فحص +15% فيتامينات للأبد|Cada chequeo +15 % de vitaminas, para siempre|Todo check-up +15% de vitaminas, para sempre|Chaque bilan +15 % de vitamines, pour toujours|Her kontrolde +%15 vitamin, sonsuza dek
Every combo +10%, forever|كل كومبو +10% للأبد|Cada combo +10 %, para siempre|Todo combo +10%, para sempre|Chaque combo +10 %, pour toujours|Her kombo +%10, sonsuza dek
Every {n}th snack x{x}|كل وجبة رقم {n}: x{x}|Cada {n} bocados x{x}|A cada {n} lanches x{x}|Un encas sur {n} : x{x}|Her {n}. lokma x{x}
Everything at once. Vitamins x2|كل شيء معًا. الفيتامينات x2|Todo a la vez. Vitaminas x2|Tudo ao mesmo tempo. Vitaminas x2|Tout à la fois. Vitamines x2|Hepsi birden. Vitamin x2
Everything grows x{x} from now on|كل شيء ينمو x{x} من الآن|Desde ahora todo crece x{x}|A partir de agora tudo cresce x{x}|Tout pousse x{x} désormais|Artık her şey x{x} büyür
Everything x{x}|كل شيء x{x}|Todo x{x}|Tudo x{x}|Tout x{x}|Her şey x{x}
Everything x{x}!|كل شيء x{x}!|¡Todo x{x}!|Tudo x{x}!|Tout x{x} !|Her şey x{x}!
Extra Life|حياة إضافية|Vida extra|Vida extra|Vie en plus|Ek can
Extra hungry: combo +{n}|جائعة جدًا: كومبو +{n}|Más hambre: combo +{n}|Mais fome: combo +{n}|Très faim : combo +{n}|Çok aç: kombo +{n}
Fairy Lights|أضواء معلقة|Guirnalda de luces|Pisca-pisca|Guirlande lumineuse|Peri ışıkları
Feed Sera|أطعم سيرا|Alimenta a Sera|Alimente a Sera|Nourris Sera|Sera'yı besle
Find the Teddy|ابحث عن الدبدوب|Busca al osito|Ache o ursinho|Trouve le nounours|Ayıcığı bul
Finish|إنهاء|Terminar|Encerrar|Terminer|Bitir
Finish 2 Snack Runs|أنهِ جولتين|Termina 2 carreras|Termine 2 corridas|Termine 2 courses|2 koşu bitir
Finish and keep the harvest|إنهاء والاحتفاظ بالحصاد|Terminar y guardar la cosecha|Encerrar e manter a colheita|Terminer et garder la récolte|Bitir ve hasadı al
Firefly Glow|وهج اليراعات|Luciérnagas|Vaga-lumes|Lueur de lucioles|Ateş böceği ışığı
Flower Bed|حوض زهور|Parterre de flores|Canteiro de flores|Parterre de fleurs|Çiçek tarhı
Flower Crown|تاج زهور|Corona de flores|Coroa de flores|Couronne de fleurs|Çiçek tacı
Flying snack|وجبة طائرة|Bocado volador|Lanche voador|Encas volant|Uçan atıştırmalık
Garden|الحديقة|Jardín|Jardim|Jardin|Bahçe
Gem|جوهرة|=|=|=|=
Get it for {n}|احصل عليه مقابل {n}|Consíguelo por {n}|Leve por {n}|Prends-le pour {n}|{n} karşılığında al
Get ready: {name}|استعد: {name}|Prepárate: {name}|Prepare-se: {name}|Prépare-toi : {name}|Hazır ol: {name}
Gilded Scales|حراشف مذهبة|Escamas doradas|Escamas douradas|Écailles dorées|Yaldızlı pullar
Go out one side, come in the other|اخرج من جانب وادخل من الآخر|Sal por un lado, entra por el otro|Saia por um lado, entre pelo outro|Sors d'un côté, entre de l'autre|Bir yandan çık, öbüründen gir
Go!|انطلق!|¡Ya!|Já!|Go !|Başla!
Gold Sparkles|بريق ذهبي|Destellos dorados|Brilhos dourados|Étincelles d'or|Altın pırıltı
Gold trophy|كأس ذهبي|Trofeo de oro|Troféu de ouro|Trophée d'or|Altın kupa
Gold trophy!|كأس ذهبي!|¡Trofeo de oro!|Troféu de ouro!|Trophée d'or !|Altın kupa!
Golden Garden|الحديقة الذهبية|Jardín dorado|Jardim dourado|Jardin doré|Altın Bahçe
Golden Laurel|إكليل ذهبي|Laurel dorado|Louro dourado|Laurier d'or|Altın defne
Golden run|جولة ذهبية|Carrera dorada|Corrida dourada|Course dorée|Altın koşu
Golden run (x5) for {n}|جولة ذهبية (x5) مقابل {n}|Carrera dorada (x5) por {n}|Corrida dourada (x5) por {n}|Course dorée (x5) pour {n}|Altın koşu (x5): {n}
Golden run! Everything x{x}|جولة ذهبية! كل شيء x{x}|¡Carrera dorada! Todo x{x}|Corrida dourada! Tudo x{x}|Course dorée ! Tout x{x}|Altın koşu! Her şey x{x}
Golden!|ذهبي!|¡Dorado!|Dourado!|Doré !|Altın!
Got it|فهمت|Entendido|Entendi|Compris|Anladım
Grandma Nour|الجدة نور|Abuela Nour|Vovó Nour|Mamie Nour|Nur Nine
Grandpa Idris|الجد إدريس|Abuelo Idris|Vovô Idris|Papi Idris|İdris Dede
Grandpa Leo|الجد ليو|Abuelo Leo|Vovô Leo|Papi Leo|Leo Dede
Grumpy patients, a hidden teddy and a kind doctor.|مرضى عابسون ودبدوب مختبئ وطبيب لطيف.|Pacientes gruñones, un osito escondido y un doctor amable.|Pacientes rabugentos, um ursinho escondido e um médico gentil.|Des patients grognons, un nounours caché et un gentil docteur.|Huysuz hastalar, saklı bir ayıcık ve nazik bir doktor.
Guide her to every bite|وجّهها إلى كل قضمة|Guíala a cada bocado|Leve-a a cada mordida|Guide-la vers chaque bouchée|Onu her lokmaya götür
Harvest|الحصاد|Cosecha|Colheita|Récolte|Hasat
Hats|قبعات|Gorros|Chapéus|Chapeaux|Şapkalar
Hearts come more often|القلوب تأتي أكثر|Más corazones|Corações mais frequentes|Des cœurs plus souvent|Kalpler daha sık gelir
Helpers|المساعدون|Ayudantes|Ajudantes|Aides|Yardımcılar
Helpers work {n}s longer|المساعدون يعملون {n}ث أطول|Trabajan {n}s más|Trabalham {n}s a mais|Travaillent {n}s de plus|{n}sn daha uzun çalışır
Helpers x{x}|المساعدون x{x}|Ayudantes x{x}|Ajudantes x{x}|Aides x{x}|Yardımcılar x{x}
Honey Gold|ذهب العسل|Oro miel|Ouro mel|Miel doré|Bal altını
House call! Heart: happy. Tail: wiggly. Prescription: one more snack.|زيارة منزلية! القلب: سعيد. الذيل: متراقص. الوصفة: وجبة أخرى.|¡Visita a domicilio! Corazón: feliz. Cola: inquieta. Receta: un bocado más.|Visita em casa! Coração: feliz. Cauda: agitada. Receita: mais um lanche.|Visite à domicile ! Cœur : heureux. Queue : frétillante. Ordonnance : encore un encas.|Ev ziyareti! Kalp: mutlu. Kuyruk: kıpır kıpır. Reçete: bir atıştırmalık daha.
How far?|إلى أي مدى؟|¿Hasta dónde?|Até onde?|Jusqu'où ?|Ne kadar?
I counted every apple on the tree. Then one fell and I had to start over.|عددت كل تفاحة على الشجرة، ثم سقطت واحدة فبدأت من جديد.|Conté todas las manzanas del árbol. Luego cayó una y tuve que empezar otra vez.|Contei todas as maçãs da árvore. Aí uma caiu e tive que recomeçar.|J'ai compté toutes les pommes de l'arbre. Puis une est tombée et j'ai dû recommencer.|Ağaçtaki bütün elmaları saydım. Sonra biri düştü, baştan başladım.
I fixed your gate. It was not broken, but now it is very fixed.|أصلحت بوابتك. لم تكن معطلة، لكنها الآن صالحة جدًا.|Arreglé tu puerta. No estaba rota, pero ahora está muy arreglada.|Consertei seu portão. Não estava quebrado, mas agora está muito consertado.|J'ai réparé ton portail. Il n'était pas cassé, mais là il est très réparé.|Kapını tamir ettim. Bozuk değildi ama artık çok sağlam.
I followed the rainbow. You were at the end of it.|تبعت قوس قزح، فوجدتك في نهايته.|Seguí el arcoíris. Tú estabas al final.|Segui o arco-íris. Você estava no fim dele.|J'ai suivi l'arc-en-ciel. Tu étais au bout.|Gökkuşağını izledim. Sonunda sen vardın.
I had hair when I arrived. Nobody believes me.|كان لي شعر حين وصلت. لا أحد يصدقني.|Tenía pelo cuando llegué. Nadie me cree.|Eu tinha cabelo quando cheguei. Ninguém acredita.|J'avais des cheveux en arrivant. Personne ne me croit.|Geldiğimde saçım vardı. Kimse inanmıyor.
I hid in the flowers for an hour. Then I remembered nobody was seeking.|اختبأت بين الزهور ساعة، ثم تذكرت أن لا أحد يبحث عني.|Me escondí una hora entre las flores. Luego recordé que nadie me buscaba.|Me escondi nas flores por uma hora. Aí lembrei que ninguém procurava.|Je me suis caché une heure dans les fleurs. Puis je me suis rappelé que personne ne cherchait.|Bir saat çiçeklerde saklandım. Sonra kimsenin aramadığını hatırladım.
I only came to pick up my brother. The apples are fine, I suppose. Can I have another?|جئت فقط لأخذ أخي. التفاح لا بأس به. هل لي بواحدة أخرى؟|Solo vine por mi hermano. Las manzanas están bien, supongo. ¿Me das otra?|Só vim buscar meu irmão. As maçãs são boas, acho. Posso pegar outra?|Je suis juste venue chercher mon frère. Les pommes sont pas mal. J'en veux bien une autre ?|Sadece kardeşimi almaya geldim. Elmalar fena değil. Bir tane daha alabilir miyim?
I planted a tree like this once. Sit under it long enough and it tells you things.|زرعت شجرة مثلها يومًا. اجلس تحتها طويلًا وستحكي لك أشياء.|Una vez planté un árbol así. Siéntate debajo un buen rato y te cuenta cosas.|Já plantei uma árvore assim. Sente embaixo dela por um tempo e ela conta coisas.|J'ai planté un arbre comme ça. Assieds-toi dessous assez longtemps et il te raconte des choses.|Bir zamanlar böyle bir ağaç dikmiştim. Altında uzun oturursan sana bir şeyler anlatır.
Iron Bloom|زهرة حديدية|Flor de hierro|Flor de ferro|Fleur de fer|Demir çiçek
It appears on your club token card|يظهر على بطاقة النادي|Aparece en tu tarjeta del club|Aparece no seu cartão do clube|Il s'affiche sur ta carte du club|Kulüp kartında görünür
It hops away. Catch it!|إنها تقفز. أمسكها!|Se escapa a saltos. ¡Atrápalo!|Ele foge pulando. Pegue!|Il s'enfuit. Attrape-le !|Zıplayıp kaçıyor. Yakala!
Juicier Runs|جولات أغنى|Carreras jugosas|Corridas suculentas|Courses juteuses|Daha sulu koşular
Just in time!|في الوقت المناسب!|¡Justo a tiempo!|Bem na hora!|Juste à temps !|Tam vaktinde!
Keep Sera close|أبقِ سيرا قريبة|Ten a Sera cerca|Tenha a Sera por perto|Garde Sera près de toi|Sera yanında olsun
Keep going|متابعة|Seguir|Continuar|Continuer|Devam et
Keep my orchard|أبقِ بستاني|Conservar mi huerto|Manter meu pomar|Garder mon verger|Bahçem kalsın
Keep {n}% of Bigger Bites|احتفظ بـ {n}% من القضمات الأكبر|Conserva {n}% de Mordiscos|Mantém {n}% das Mordidas|Garde {n}% des Bouchées|Lokmanın %{n} kadarı kalır
Language|اللغة|Idioma|Idioma|Langue|Dil
Lavender Dream|حلم الخزامى|Sueño de lavanda|Sonho de lavanda|Rêve de lavande|Lavanta rüyası
Less motion|حركة أقل|Menos movimiento|Menos movimento|Moins d'animations|Daha az hareket
Let's grow!|هيا ننمو!|¡A crecer!|Vamos crescer!|On grandit !|Haydi büyüyelim!
Little Notes|نغمات صغيرة|Notitas|Notinhas|Petites notes|Minik notalar
Longer Help|مساعدة أطول|Ayuda más larga|Ajuda mais longa|Aide prolongée|Daha uzun yardım
Loop {n}|الدورة {n}|Vuelta {n}|Volta {n}|Boucle {n}|{n}. tur
Loop {n} of {m}|الدورة {n} من {m}|Vuelta {n} de {m}|Volta {n} de {m}|Boucle {n} sur {m}|Tur {n} / {m}
Loops {a} to {b}|الدورات {a} إلى {b}|Vueltas {a} a {b}|Voltas {a} a {b}|Boucles {a} à {b}|{a} - {b}. turlar
Made it!|نجوت!|¡Lo lograste!|Conseguiu!|Réussi !|Başardın!
Map|الخريطة|Mapa|Mapa|Carte|Harita
Matched!|تطابق!|¡Coinciden!|Combinou!|Assortis !|Eşleşti!
Maya|مايا|=|=|=|=
Maybe later|ربما لاحقًا|Quizá luego|Talvez depois|Plus tard|Belki sonra
MediqClub card|بطاقة MediqClub|Tarjeta MediqClub|Cartão MediqClub|Carte MediqClub|MediqClub kartı
MediqClub code|رمز MediqClub|Código MediqClub|Código MediqClub|Code MediqClub|MediqClub kodu
Meet {n} visitors|قابل {n} زوار|Conoce a {n} visitantes|Conheça {n} visitantes|Rencontre {n} visiteurs|{n} ziyaretçiyle tanış
Members can show a token card after a great run|يمكن للأعضاء إظهار بطاقة بعد جولة رائعة|Los socios pueden mostrar una tarjeta tras una gran carrera|Membros podem mostrar um cartão após uma ótima corrida|Les membres peuvent montrer une carte après une belle course|Üyeler harika bir koşudan sonra kart gösterebilir
Midnight Garden|حديقة منتصف الليل|Jardín de medianoche|Jardim da meia-noite|Jardin de minuit|Gece yarısı bahçesi
Mission done!|اكتملت المهمة!|¡Misión cumplida!|Missão cumprida!|Mission accomplie !|Görev tamam!
Missions|المهام|Misiones|Missões|Missions|Görevler
Mo|مو|=|=|=|=
More golden runs|جولات ذهبية أكثر|Más carreras doradas|Mais corridas douradas|Plus de courses dorées|Daha çok altın koşu
Mr. Bello|السيد بيلو|Sr. Bello|Sr. Bello|M. Bello|Bay Bello
Music|الموسيقى|Música|Música|Musique|Müzik
My lunch break is thirty minutes. I have been here for two hours.|استراحة غدائي نصف ساعة. أنا هنا منذ ساعتين.|Tengo treinta minutos para comer. Llevo dos horas aquí.|Meu almoço é de trinta minutos. Estou aqui há duas horas.|Ma pause dure trente minutes. Je suis là depuis deux heures.|Öğle aram otuz dakika. İki saattir buradayım.
Mystery patient|مريض غامض|Paciente misterioso|Paciente misterioso|Patient mystère|Gizemli hasta
Need {n} more seeds|ينقصك {n} بذرة|Faltan {n} semillas|Faltam {n} sementes|Il manque {n} graines|{n} tohum daha gerek
New in your orchard|جديد في بستانك|Novedades en tu huerto|Novidades no seu pomar|Nouveau dans ton verger|Bahçende yeni
New next loop|جديد في الدورة التالية|Nuevo en la próxima vuelta|Novidades na próxima volta|Nouveau à la prochaine boucle|Sonraki turda yeni
New style: {name}!|مظهر جديد: {name}!|Nuevo estilo: ¡{name}!|Novo estilo: {name}!|Nouveau style : {name} !|Yeni stil: {name}!
Next level: taps x{x}!|المستوى التالي: الضغطات x{x}!|Próximo nivel: ¡toques x{x}!|Próximo nível: toques x{x}!|Prochain niveau : tapes x{x} !|Sonraki seviye: dokunuş x{x}!
Next: loop {n}, with a bigger goal|التالي: الدورة {n} بهدف أكبر|Sigue: vuelta {n}, con una meta mayor|A seguir: volta {n}, com meta maior|Ensuite : boucle {n}, un plus grand but|Sırada: {n}. tur, daha büyük hedef
Next: the clinic opens|التالي: تفتح العيادة|Sigue: abre la clínica|A seguir: abre a clínica|Ensuite : la clinique ouvre|Sırada: klinik açılıyor
Next: the garden opens|التالي: تفتح الحديقة|Sigue: abre el jardín|A seguir: abre o jardim|Ensuite : le jardin ouvre|Sırada: bahçe açılıyor
Nice to meet you|سررت بلقائك|Mucho gusto|Muito prazer|Enchanté !|Tanıştığımıza sevindim
Nice! Combo +{n}|رائع! كومبو +{n}|¡Bien! Combo +{n}|Boa! Combo +{n}|Bien ! Combo +{n}|Güzel! Kombo +{n}
No Trail|بلا أثر|Sin estela|Sem rastro|Sans traînée|İz yok
No crashing|بلا اصطدام|Sin choques|Sem batidas|Sans accident|Çarpma yok
Not yet|ليس بعد|Aún no|Ainda não|Pas encore|Henüz değil
Nothing can hurt you here|لا شيء يؤذيك هنا|Aquí nada te hace daño|Aqui nada te machuca|Rien ne peut te blesser ici|Burada sana bir şey olmaz
Off|إيقاف|No|Não|Non|Kapalı
On|تشغيل|Sí|Sim|Oui|Açık
One life used. Tap to go on.|استُخدمت حياة. اضغط للمتابعة.|Usaste una vida. Toca para seguir.|Uma vida usada. Toque para continuar.|Une vie utilisée. Touche pour continuer.|Bir can gitti. Devam için dokun.
One more shield|درع إضافي|Un escudo más|Mais um escudo|Un bouclier de plus|Bir kalkan daha
One more try each run|محاولة إضافية كل جولة|Un intento más por carrera|Mais uma chance por corrida|Un essai de plus par course|Her koşuda bir şans daha
Only {n} away from your best|تبقى {n} فقط لرقمك القياسي|A solo {n} de tu récord|Só {n} para o seu recorde|À seulement {n} de ton record|Rekoruna sadece {n} kaldı
Open walls|جدران مفتوحة|Muros abiertos|Paredes abertas|Murs ouverts|Açık duvarlar
Opens after your second run|تفتح بعد جولتك الثانية|Se abre tras tu segunda carrera|Abre após sua segunda corrida|S'ouvre après ta deuxième course|İkinci koşundan sonra açılır
Orchard|البستان|Huerto|Pomar|Verger|Bahçem
Orchard Leaves|أوراق البستان|Hojas del huerto|Folhas do pomar|Feuilles du verger|Bahçe yaprakları
Parade!|موكب!|¡Desfile!|Desfile!|Parade !|Geçit!
Paste your save code here. It replaces the game on this phone.|الصق رمز الحفظ هنا. سيحل محل اللعبة على هذا الهاتف.|Pega aquí tu código. Reemplaza la partida de este teléfono.|Cole seu código aqui. Ele substitui o jogo neste celular.|Colle ton code ici. Il remplace la partie de ce téléphone.|Kayıt kodunu buraya yapıştır. Bu telefondaki oyunun yerine geçer.
Pastel Prism|طيف الباستيل|Prisma pastel|Prisma pastel|Prisme pastel|Pastel prizma
Patient Crew|فريق المرضى|Equipo de pacientes|Turma de pacientes|Équipe de patients|Hasta ekibi
patient|مريض|paciente|paciente|patient|hasta
patients|مرضى|pacientes|pacientes|patients|hasta
Paused|توقف مؤقت|Pausa|Pausa|Pause|Durduruldu
Pink and blue cells|خلايا وردية وزرقاء|Células rosas y azules|Células rosas e azuis|Cellules roses et bleues|Pembe ve mavi hücreler
Pink and blue ribbons, and cells that need catching early.|أشرطة وردية وزرقاء، وخلايا يجب كشفها مبكرًا.|Lazos rosas y azules, y células que hay que detectar pronto.|Fitas rosas e azuis, e células para detectar cedo.|Des rubans roses et bleus, et des cellules à repérer tôt.|Pembe ve mavi kurdeleler, erken yakalanması gereken hücreler.
Pink ribbon|شريط وردي|Lazo rosa|Fita rosa|Ruban rose|Pembe kurdele
Pink ribbon x{x}|شريط وردي x{x}|Lazo rosa x{x}|Fita rosa x{x}|Ruban rose x{x}|Pembe kurdele x{x}
Play|العب|Jugar|Jogar|Jouer|Oyna
Pop a pink and a blue ribbon together for a shield.|فرقع شريطًا ورديًا وآخر أزرق معًا لتحصل على درع.|Toca un lazo rosa y uno azul a la vez para un escudo.|Estoure uma fita rosa e uma azul juntas e ganhe um escudo.|Éclate un ruban rose et un bleu ensemble pour un bouclier.|Kalkan için pembe ve mavi kurdeleyi birlikte patlat.
Pop!|هوب!|¡Pop!|Pop!|Pop !|Pop!
Portals|بوابات|Portales|Portais|Portails|Geçitler
Press the gold button|اضغط الزر الذهبي|Pulsa el botón dorado|Aperte o botão dourado|Appuie sur le bouton doré|Altın düğmeye bas
Privacy|الخصوصية|Privacidad|Privacidade|Confidentialité|Gizlilik
Put up|ضعها|Colocar|Colocar|Installer|Yerleştir
Rainbow Dust|غبار قوس قزح|Polvo de arcoíris|Pó de arco-íris|Poussière d'arc-en-ciel|Gökkuşağı tozu
Rapid Mutators|خلايا سريعة التحور|Mutadoras rápidas|Mutantes rápidas|Mutantes rapides|Hızlı mutasyon
Reach 3 snacks in one run|كُل 3 وجبات في جولة واحدة|Llega a 3 bocados en una carrera|Chegue a 3 lanches em uma corrida|Atteins 3 encas en une course|Tek koşuda 3 atıştırmalığa ulaş
Reach 6 snacks in one run|كُل 6 وجبات في جولة واحدة|Llega a 6 bocados en una carrera|Chegue a 6 lanches em uma corrida|Atteins 6 encas en une course|Tek koşuda 6 atıştırmalığa ulaş
Reach loop {n}|ابلغ الدورة {n}|Llega a la vuelta {n}|Chegue à volta {n}|Atteins la boucle {n}|{n}. tura ulaş
Restore|استعادة|Restaurar|Restaurar|Restaurer|Geri yükle
Restore a save|استعادة حفظ|Restaurar partida|Restaurar jogo|Restaurer une partie|Kayıt geri yükle
Ribbon Booth|كشك الأشرطة|Puesto de lazos|Barraca de fitas|Stand de rubans|Kurdele standı
Ribbon pops|فرقعة الأشرطة|Lazos sorpresa|Fitas surpresa|Rubans surprises|Kurdele patlatma
Ribbon power|قوة الشريط|Poder del lazo|Poder da fita|Pouvoir du ruban|Kurdele gücü
Ribbon power x{x}|قوة الشريط x{x}|Poder del lazo x{x}|Poder da fita x{x}|Pouvoir du ruban x{x}|Kurdele gücü x{x}
Ribbon shields for your run|دروع الأشرطة لجولتك|Escudos de lazo en la carrera|Escudos de fita na corrida|Boucliers rubans en course|Koşuna kurdele kalkanı
Ripe Rush|سباق النضج|Fruta madura|Fruta madura|Fruit mûr|Olgun elma
Robin|روبن|=|=|=|=
Rogue Cells|خلايا شاردة|Células rebeldes|Células rebeldes|Cellules rebelles|Asi hücreler
Rogue cells|خلايا شاردة|Células rebeldes|Células rebeldes|Cellules rebelles|Asi hücreler
Rosie|روزي|=|=|=|=
Royal Crown|تاج ملكي|Corona real|Coroa real|Couronne royale|Kraliyet tacı
Run harvest x{x}|حصاد الجولة x{x}|Cosecha x{x}|Colheita x{x}|Récolte x{x}|Koşu hasadı x{x}
Runs need {n}% fewer taps|ضغطات أقل {n}% لكل جولة|{n}% menos toques|{n}% menos toques|{n}% de tapes en moins|%{n} daha az dokunuş
Sakura Blossom|زهر الساكورا|Flor de sakura|Flor de sakura|Fleur de sakura|Sakura çiçeği
Sakura Petals|بتلات الساكورا|Pétalos de sakura|Pétalas de sakura|Pétales de sakura|Sakura yaprakları
Sami|سامي|=|=|=|=
Save backup|نسخة احتياطية|Copia de seguridad|Backup|Sauvegarde|Yedekle
Save code copied|تم نسخ الرمز|Código copiado|Código copiado|Code copié|Kod kopyalandı
Saved|تم الحفظ|Guardado|Salvo|Enregistré|Kaydedildi
Saved!|نجت!|¡Salvada!|Salva!|Sauvée !|Kurtuldu!
Second Opinion|رأي ثانٍ|Segunda opinión|Segunda opinião|Deuxième avis|İkinci görüş
See the next treat early|شاهد الحلوى التالية مبكرًا|Ve el próximo dulce antes|Veja o próximo doce antes|Vois le prochain gâteau|Sonraki tatlıyı önceden gör
Sera's Orchard|بستان سيرا|=|=|=|=
Sera bumped the garden wall|اصطدمت سيرا بجدار الحديقة|Sera chocó con el muro del jardín|Sera bateu no muro do jardim|Sera a heurté le mur du jardin|Sera bahçe duvarına çarptı
Sera bumped the clinic wall|اصطدمت سيرا بجدار العيادة|Sera chocó con la pared de la clínica|Sera bateu na parede da clínica|Sera a heurté le mur de la clinique|Sera klinik duvarına çarptı
Sera bumped the garden hedge|اصطدمت سيرا بسياج الحديقة|Sera chocó con el seto|Sera bateu na cerca viva|Sera a heurté la haie|Sera çite çarptı
Sera bumped her own tail|اصطدمت سيرا بذيلها|Sera chocó con su propia cola|Sera bateu na própria cauda|Sera s'est cognée à sa queue|Sera kendi kuyruğuna çarptı
Sera bumped a rogue cell|اصطدمت سيرا بخلية شاردة|Sera chocó con una célula rebelde|Sera bateu numa célula rebelde|Sera a heurté une cellule rebelle|Sera asi bir hücreye çarptı
Sera is already {n}% hungry again|سيرا جائعة من جديد بنسبة {n}%|Sera ya vuelve a tener {n}% de hambre|Sera já está com {n}% de fome|Sera a déjà de nouveau faim à {n}%|Sera şimdiden %{n} acıktı
Sera is full!|شبعت سيرا!|¡Sera está llena!|Sera está cheia!|Sera n'a plus faim !|Sera doydu!
Sera is hungry.|سيرا جائعة.|Sera tiene hambre.|Sera está com fome.|Sera a faim.|Sera acıktı.
Sera let me touch her tail. It rattles! Best day ever.|تركتني سيرا ألمس ذيلها. إنه يخشخش! أجمل يوم.|Sera me dejó tocarle la cola. ¡Suena! El mejor día.|Sera deixou eu tocar na cauda dela. Ela chacoalha! Melhor dia.|Sera m'a laissé toucher sa queue. Elle fait du bruit ! Meilleur jour.|Sera kuyruğuna dokunmama izin verdi. Çıngırdıyor! En güzel gün.
Sera napped in the shade while the Snacklets filled baskets.|غفت سيرا في الظل بينما ملأ الصغار السلال.|Sera durmió a la sombra mientras los Snacklets llenaban cestas.|Sera cochilou na sombra enquanto os Snacklets enchiam cestas.|Sera a dormi à l'ombre pendant que les Snacklets remplissaient des paniers.|Snacklet'ler sepetleri doldururken Sera gölgede kestirdi.
Sera speeds up more slowly|سيرا تتسارع أبطأ|Sera acelera más despacio|Sera acelera mais devagar|Sera accélère moins vite|Sera daha yavaş hızlanır
Settings|الإعدادات|Ajustes|Ajustes|Réglages|Ayarlar
Shake the tree, meet the Snacklets, help Sera eat.|هز الشجرة، وتعرّف على الصغار، وساعد سيرا على الأكل.|Sacude el árbol, conoce a los Snacklets y ayuda a Sera a comer.|Sacuda a árvore, conheça os Snacklets e ajude a Sera a comer.|Secoue l'arbre, rencontre les Snacklets, aide Sera à manger.|Ağacı salla, Snacklet'lerle tanış, Sera'nın yemesine yardım et.
Share anonymous play stats|مشاركة إحصاءات مجهولة|Compartir datos anónimos|Compartilhar dados anônimos|Partager des stats anonymes|Anonim oyun verisi paylaş
Share picture|مشاركة صورة|Compartir foto|Compartilhar foto|Partager l'image|Resmi paylaş
She is ready!|إنها مستعدة!|¡Está lista!|Ela está pronta!|Elle est prête !|Sera hazır!
Shield!|درع!|¡Escudo!|Escudo!|Bouclier !|Kalkan!
Shields recharge in runs|الدروع تتجدد في الجولات|Los escudos se recargan|Escudos recarregam|Les boucliers se rechargent|Kalkanlar yenilenir
Shiny lantern. Very shiny. I did not take it. I am only telling you that I could.|فانوس لامع. لامع جدًا. لم آخذه. أقول فقط إنني أستطيع.|Farol brillante. Muy brillante. No me lo llevé. Solo digo que podría.|Lanterna brilhante. Muito brilhante. Não peguei. Só digo que poderia.|Lanterne brillante. Très brillante. Je ne l'ai pas prise. Je dis juste que je pourrais.|Parlak fener. Çok parlak. Almadım. Sadece alabileceğimi söylüyorum.
Show this screen to a MediqClub member to claim your club token.|أظهر هذه الشاشة لعضو في MediqClub لاستلام رمزك.|Muestra esta pantalla a un miembro de MediqClub para recibir tu ficha.|Mostre esta tela a um membro do MediqClub para receber sua ficha.|Montre cet écran à un membre du MediqClub pour recevoir ton jeton.|Kulüp jetonunu almak için bu ekranı bir MediqClub üyesine göster.
Silver trophy|كأس فضي|Trofeo de plata|Troféu de prata|Trophée d'argent|Gümüş kupa
Silver trophy!|كأس فضي!|¡Trofeo de plata!|Troféu de prata!|Trophée d'argent !|Gümüş kupa!
Sky Rainbow|قوس قزح|Arcoíris|Arco-íris|Arc-en-ciel|Gökkuşağı
Slip through the gaps in your tail|مرّ عبر الفجوات في ذيلك|Pasa por los huecos de tu cola|Passe pelos vãos da sua cauda|Passe par les trous de ta queue|Kuyruğundaki boşluklardan geç
Snack Run!|هيا إلى الجولة!|¡A comer!|Hora do lanche!|À table !|Atıştırma koşusu!
Snacklet|سناكلت|=|=|=|=
Soap Bubbles|فقاعات صابون|Pompas de jabón|Bolhas de sabão|Bulles de savon|Sabun köpüğü
Someone is hoping for this in your orchard: {name}|هناك من يتمنى رؤية هذا في بستانك: {name}|Alguien espera ver esto en tu huerto: {name}|Alguém espera ver isto no seu pomar: {name}|Quelqu'un espère voir ceci dans ton verger : {name}|Birisi bahçende bunu görmeyi umuyor: {name}
Sounds|الأصوات|Sonidos|Sons|Sons|Sesler
Spread the Word|انشر الوعي|Corre la voz|Espalhe a palavra|Fais passer le mot|Duyur
Spreading Cells|خلايا منتشرة|Células que se extienden|Células que se espalham|Cellules envahissantes|Yayılan hücreler
Sprout Leaf|برعم صغير|Brote|Brotinho|Petite pousse|Filiz
Stache Power|قوة الشارب|Poder del bigote|Poder do bigode|Pouvoir de la moustache|Bıyık gücü
Starry Hat|قبعة النجوم|Gorro estrellado|Chapéu estrelado|Chapeau étoilé|Yıldızlı şapka
Start over|البدء من جديد|Empezar de cero|Recomeçar|Recommencer|Baştan başla
Start over?|البدء من جديد؟|¿Empezar de cero?|Recomeçar?|Tout recommencer ?|Baştan mı?
Steady Pace|وتيرة ثابتة|Paso firme|Ritmo firme|Rythme tranquille|Sakin tempo
Steering|التوجيه|Dirección|Direção|Direction|Yönlendirme
Still ripe!|ما زالت ناضجة!|¡Aún madura!|Ainda madura!|Encore mûre !|Hâlâ olgun!
Straw Hat|قبعة قش|Sombrero de paja|Chapéu de palha|Chapeau de paille|Hasır şapka
Stronger Together|معًا أقوى|Más fuertes juntos|Juntos mais fortes|Plus forts ensemble|Birlikte güçlü
Stubborn Nodes|عقد عنيدة|Nudos tercos|Nós teimosos|Nœuds tenaces|İnatçı düğümler
Style|الأزياء|Estilo|Estilo|Style|Stil
Surge Sprint|سباق الموجة|Sprint de oleadas|Sprint de ondas|Sprint des vagues|Dalga koşusu
Surge Waves|موجات متصاعدة|Oleadas|Ondas|Vagues|Dalgalar
Surge! Everything x{x}|موجة! كل شيء x{x}|¡Oleada! Todo x{x}|Onda! Tudo x{x}|Vague ! Tout x{x}|Dalga! Her şey x{x}
Surge! {n}s|موجة! {n}ث|¡Oleada! {n}s|Onda! {n}s|Vague ! {n}s|Dalga! {n}sn
Surprise!|مفاجأة!|¡Sorpresa!|Surpresa!|Surprise !|Sürpriz!
Sweet Tooth|محبة الحلوى|Golosa|Formiguinha|Bec sucré|Tatlı düşkünü
Swipe|سحب|Deslizar|Deslizar|Glisser|Kaydır
Tap Share, then "Add to Home Screen"|اضغط مشاركة ثم "إضافة إلى الشاشة الرئيسية"|Toca Compartir y luego "Añadir a inicio"|Toque em Compartilhar e "Adicionar à Tela de Início"|Touche Partager, puis « Sur l'écran d'accueil »|Paylaş'a, sonra "Ana Ekrana Ekle"ye dokun
Tap sides|ضغط الجانبين|Tocar lados|Tocar lados|Toucher les côtés|Yanlara dokun
Tap the booth 8 times to cheer everyone up|اضغط الكشك 8 مرات لتبهج الجميع|Toca el puesto 8 veces para animar a todos|Toque na barraca 8 vezes para animar todos|Tape le stand 8 fois pour remonter le moral|Herkesi neşelendirmek için standa 8 kez dokun
Tap the booth to feed her|اضغط الكشك لإطعامها|Toca el puesto para alimentarla|Toque na barraca para alimentá-la|Tape le stand pour la nourrir|Onu beslemek için standa dokun
Tap the tree 15 times|اضغط الشجرة 15 مرة|Toca el árbol 15 veces|Toque na árvore 15 vezes|Tape l'arbre 15 fois|Ağaca 15 kez dokun
Tap the tree to feed her|اضغط الشجرة لإطعامها|Toca el árbol para alimentarla|Toque na árvore para alimentá-la|Tape l'arbre pour la nourrir|Onu beslemek için ağaca dokun
Tap the tree to shake|اضغط الشجرة لتهزها|Toca el árbol para que|Toque na árvore para|Tape l'arbre pour|Ağaca dokun,
some apples loose.|ويسقط بعض التفاح.|caigan unas manzanas.|soltar umas maçãs.|faire tomber des pommes.|birkaç elma düşsün.
to start your first run.|لتبدأ جولتك الأولى.|para tu primera carrera.|para sua primeira corrida.|pour ta première course.|ve ilk koşuna başla.
Taps x{x}|الضغطات x{x}|Toques x{x}|Toques x{x}|Tapes x{x}|Dokunuş x{x}
Team Call|نداء الفريق|Llamada al equipo|Chamada da equipe|Appel d'équipe|Ekip çağrısı
Teddy|دبدوب|Osito|Ursinho|Nounours|Ayıcık
Thank you for playing. The orchard goes on for as long as you like.|شكرًا للعبك. البستان مستمر ما شئت.|Gracias por jugar. El huerto sigue todo lo que quieras.|Obrigado por jogar. O pomar continua o quanto você quiser.|Merci d'avoir joué. Le verger continue aussi longtemps que tu veux.|Oynadığın için teşekkürler. Bahçe sen istedikçe sürer.
That code is not right|هذا الرمز غير صحيح|Ese código no es correcto|Esse código não está certo|Ce code n'est pas bon|Bu kod doğru değil
That is not a save code|هذا ليس رمز حفظ|Eso no es un código de partida|Isso não é um código de jogo|Ce n'est pas un code de sauvegarde|Bu bir kayıt kodu değil
That little snake looks cold. I am knitting her something.|تبدو الأفعى الصغيرة بردانة. أحيك لها شيئًا.|Esa serpientita parece tener frío. Le estoy tejiendo algo.|Aquela cobrinha parece com frio. Estou tricotando algo para ela.|Ce petit serpent a l'air d'avoir froid. Je lui tricote quelque chose.|Şu küçük yılan üşümüş gibi. Ona bir şey örüyorum.
That save code is damaged|رمز الحفظ هذا تالف|Ese código está dañado|Esse código está danificado|Ce code est abîmé|Bu kayıt kodu bozuk
The Crow|الغراب|El Cuervo|O Corvo|Le Corbeau|Karga
The Grand Finale|الختام الكبير|La gran final|A grande final|Le grand final|Büyük final
The clinic is open!|افتُتحت العيادة!|¡La clínica está abierta!|A clínica abriu!|La clinique est ouverte !|Klinik açıldı!
The fireflies asked if it is real. A gentleman never says.|سألت اليراعات إن كان حقيقيًا. السيد المحترم لا يجيب.|Las luciérnagas preguntaron si es de verdad. Un caballero nunca lo dice.|Os vaga-lumes perguntaram se é de verdade. Um cavalheiro nunca conta.|Les lucioles ont demandé si c'est une vraie. Un gentleman ne le dit jamais.|Ateş böcekleri gerçek mi diye sordu. Bir beyefendi asla söylemez.
The first quiet moment all week. Please do not tell the children where I am.|أول لحظة هدوء هذا الأسبوع. لا تخبر الأطفال أين أنا.|El primer momento tranquilo de la semana. No les digas a los niños dónde estoy.|O primeiro momento de paz da semana. Não conte às crianças onde estou.|Le premier moment calme de la semaine. Ne dis pas aux enfants où je suis.|Haftanın ilk sessiz anı. Lütfen çocuklara nerede olduğumu söyleme.
The garden is open!|افتُتحت الحديقة!|¡El jardín está abierto!|O jardim abriu!|Le jardin est ouvert !|Bahçe açıldı!
The last check-up!|الفحص الأخير!|¡El último chequeo!|O último check-up!|Le dernier bilan !|Son kontrol!
The orchard starts fresh. You keep your vitamins, outfits and album.|يبدأ البستان من جديد. تبقى فيتاميناتك وأزياؤك وألبومك.|El huerto empieza de nuevo. Conservas vitaminas, trajes y álbum.|O pomar recomeça. Você mantém vitaminas, roupas e álbum.|Le verger repart à zéro. Tu gardes tes vitamines, tenues et album.|Bahçe baştan başlar. Vitaminlerin, kıyafetlerin ve albümün kalır.
The orchard starts fresh. You keep your vitamins, outfits, album and {n}% of Bigger Bites.|يبدأ البستان من جديد. تبقى فيتاميناتك وأزياؤك وألبومك و{n}% من القضمات الأكبر.|El huerto empieza de nuevo. Conservas vitaminas, trajes, álbum y {n}% de Mordiscos.|O pomar recomeça. Você mantém vitaminas, roupas, álbum e {n}% das Mordidas.|Le verger repart à zéro. Tu gardes vitamines, tenues, album et {n}% des Bouchées.|Bahçe baştan başlar. Vitaminlerin, kıyafetlerin, albümün ve lokmanın %{n} kadarı kalır.
The parade cleared {n} cells|أزال الموكب {n} خلايا|El desfile eliminó {n} células|O desfile eliminou {n} células|La parade a éliminé {n} cellules|Geçit {n} hücre temizledi
The same board for everyone today|اللوحة نفسها للجميع اليوم|El mismo tablero para todos hoy|O mesmo tabuleiro para todos hoje|Le même plateau pour tous aujourd'hui|Bugün herkese aynı tahta
There is no signal out here. I sort of love it.|لا إشارة هنا. وهذا يعجبني نوعًا ما.|Aquí no hay señal. En el fondo me encanta.|Não tem sinal aqui. Até que eu adoro.|Il n'y a pas de réseau ici. J'adore un peu ça.|Burada çekmiyor. Aslında hoşuma gitti.
This browser is blocking saves|هذا المتصفح يمنع الحفظ|Este navegador bloquea el guardado|Este navegador bloqueia o salvamento|Ce navigateur bloque la sauvegarde|Bu tarayıcı kaydı engelliyor
This is the last loop. After it, the orchard goes on for as long as you like.|هذه الدورة الأخيرة. بعدها يستمر البستان ما شئت.|Es la última vuelta. Después, el huerto sigue todo lo que quieras.|Esta é a última volta. Depois, o pomar continua o quanto quiser.|C'est la dernière boucle. Ensuite, le verger continue tant que tu veux.|Bu son tur. Sonrasında bahçe sen istedikçe sürer.
Three apples a day, and look at me. Forty-nine for the ninth year running.|ثلاث تفاحات يوميًا، وانظر إليّ. في التاسعة والأربعين للعام التاسع على التوالي.|Tres manzanas al día, y mírame. Cuarenta y nueve por noveno año seguido.|Três maçãs por dia, e olhe para mim. Quarenta e nove pelo nono ano seguido.|Trois pommes par jour, et regarde-moi. Quarante-neuf ans pour la neuvième année.|Günde üç elma, bak bana. Dokuz yıldır kırk dokuz yaşındayım.
Tired helpers: tap {n}x|مساعدون متعبون: اضغط {n}|Ayudantes cansados: toca {n}x|Ajudantes cansados: toque {n}x|Aides fatiguées : tape {n}x|Yorgun yardımcılar: {n} dokunuş
Today: {n}|اليوم: {n}|Hoy: {n}|Hoje: {n}|Aujourd'hui : {n}|Bugün: {n}
Together! Your next run x{x}|معًا! جولتك القادمة x{x}|¡Juntos! Próxima carrera x{x}|Juntos! Próxima corrida x{x}|Ensemble ! Prochaine course x{x}|Birlikte! Sıradaki koşun x{x}
Trails|آثار|Estelas|Rastros|Traînées|İzler
treat|حلوى|dulce|doce|gâteau|tatlı
treats|حلويات|dulces|doces|gâteaux|tatlı
Twin Storm|عاصفة توأم|Tormenta gemela|Tempestade gêmea|Double tempête|İkiz fırtına
Two rules change at once|قاعدتان تتغيران معًا|Cambian dos reglas a la vez|Duas regras mudam de uma vez|Deux règles changent à la fois|Aynı anda iki kural değişir
Uncle Dan|العم دان|Tío Dan|Tio Dan|Oncle Dan|Dan Amca
United Mastery|إتقان الاتحاد|Maestría unida|Maestria unida|Maîtrise unie|Birlik ustalığı
Unused life|حياة لم تُستخدم|Vida sin usar|Vida não usada|Vie non utilisée|Kullanılmayan can
Upgrades|الترقيات|Mejoras|Melhorias|Améliorations|Geliştirme
Urgent Triage|فرز عاجل|Triaje urgente|Triagem urgente|Tri urgent|Acil triyaj
Hidden cells|خلايا مخفية|Células ocultas|Células ocultas|Cellules cachées|Gizli hücreler
Vibration|الاهتزاز|Vibración|Vibração|Vibrations|Titreşim
Visitors|الزوار|Visitantes|Visitantes|Visiteurs|Ziyaretçiler
Visitors come by while you play and while you are away. Decorations bring them sooner.|يأتي الزوار أثناء لعبك وغيابك. الزينة تجلبهم أسرع.|Los visitantes vienen mientras juegas y mientras no estás. Los adornos los atraen antes.|Visitantes vêm enquanto você joga e enquanto está fora. Enfeites os trazem mais cedo.|Les visiteurs passent quand tu joues et quand tu es absent. Les décorations les attirent.|Ziyaretçiler sen oynarken de yokken de uğrar. Süsler onları daha çabuk getirir.
Vitamins for every 5 snacks|فيتامينات لكل 5 وجبات|Vitaminas cada 5 bocados|Vitaminas a cada 5 lanches|Des vitamines tous les 5 encas|Her 5 lokmada vitamin
Wave {n}|الموجة {n}|Oleada {n}|Onda {n}|Vague {n}|{n}. dalga
wave {n}|الموجة {n}|oleada {n}|onda {n}|vague {n}|{n}. dalga
Wave {n}: {name}|الموجة {n}: {name}|Oleada {n}: {name}|Onda {n}: {name}|Vague {n} : {name}|{n}. dalga: {name}
Wear|ارتداء|Usar|Usar|Porter|Giy
Welcome back|مرحبًا بعودتك|Qué bueno verte|Que bom te ver|Bon retour|Tekrar hoş geldin
Welcome back to loop {n}|مرحبًا بعودتك إلى الدورة {n}|De vuelta en la vuelta {n}|De volta à volta {n}|Bon retour à la boucle {n}|{n}. tura hoş geldin
Welcome back! Your next run is golden|مرحبًا بعودتك! جولتك القادمة ذهبية|¡Hola de nuevo! Tu próxima carrera es dorada|Olá de novo! Sua próxima corrida é dourada|Bon retour ! Ta prochaine course est dorée|Tekrar hoş geldin! Sıradaki koşun altın
What's your name?|ما اسمك؟|¿Cómo te llamas?|Qual é o seu nome?|Comment t'appelles-tu ?|Adın ne?
Winter Scarf|وشاح شتوي|Bufanda de invierno|Cachecol de inverno|Écharpe d'hiver|Kış atkısı
Wonderful|رائع|Maravilloso|Maravilha|Merveilleux|Harika
Working x{n}|يعملون x{n}|Trabajando x{n}|Trabalhando x{n}|Au travail x{n}|Çalışıyor x{n}
Wow!|واو!|¡Guau!|Uau!|Waouh !|Vay!
You finished the story!|أكملت القصة!|¡Terminaste la historia!|Você terminou a história!|Tu as fini l'histoire !|Hikâyeyi bitirdin!
You found Teddy!|وجدت الدبدوب!|¡Encontraste al osito!|Você achou o ursinho!|Tu as trouvé Nounours !|Ayıcığı buldun!
Your best is {n}|أفضل ما لديك {n}|Tu récord es {n}|Seu recorde é {n}|Ton record est {n}|Rekorun {n}
Your harvest is safe either way|حصادك آمن في كل الأحوال|Tu cosecha está a salvo de todos modos|Sua colheita está salva de qualquer forma|Ta récolte est sauve dans tous les cas|Hasadın her durumda güvende
Your helpers kept the orchard busy while you rested.|أبقى مساعدوك البستان نشيطًا أثناء راحتك.|Tus ayudantes cuidaron el huerto mientras descansabas.|Seus ajudantes cuidaram do pomar enquanto você descansava.|Tes aides se sont occupées du verger pendant ton repos.|Sen dinlenirken yardımcıların bahçeyle ilgilendi.
Your journey|رحلتك|Tu viaje|Sua jornada|Ton voyage|Yolculuğun
Your next run is already golden|جولتك القادمة ذهبية بالفعل|Tu próxima carrera ya es dorada|Sua próxima corrida já é dourada|Ta prochaine course est déjà dorée|Sıradaki koşun zaten altın
Your next run is golden!|جولتك القادمة ذهبية!|¡Tu próxima carrera es dorada!|Sua próxima corrida é dourada!|Ta prochaine course est dorée !|Sıradaki koşun altın!
Your orchard, upgrades, outfits and album go back to the very beginning. This cannot be undone.|يعود بستانك وترقياتك وأزياؤك وألبومك إلى البداية. لا يمكن التراجع.|Tu huerto, mejoras, trajes y álbum vuelven al principio. No se puede deshacer.|Seu pomar, melhorias, roupas e álbum voltam ao começo. Não dá para desfazer.|Ton verger, tes améliorations, tenues et album repartent de zéro. C'est définitif.|Bahçen, geliştirmelerin, kıyafetlerin ve albümün en başa döner. Geri alınamaz.
Your save code|رمز الحفظ|Tu código|Seu código|Ton code|Kayıt kodun
Yum!|لذيذ!|¡Ñam!|Nham!|Miam !|Nefis!
Zaki|زكي|=|=|=|Zeki
Zen|سكينة|Zen|Zen|Zen|Zen
snacks in one run|وجبة في جولة واحدة|bocados en una carrera|lanches em uma corrida|encas en une course|atıştırmalık, tek koşuda
{a} a tap|{a} لكل ضغطة|{a} por toque|{a} por toque|{a} par tape|dokunuşa {a}
{a} a tap · {b} a second|{a} لكل ضغطة · {b} في الثانية|{a} por toque · {b} por segundo|{a} por toque · {b} por segundo|{a} par tape · {b} par seconde|dokunuşa {a} · saniyede {b}
{name} is yours!|{name} صار لك!|¡{name} es tuyo!|{name} é seu!|{name} est à toi !|{name} artık senin!
{name} level {n}: x{x}!|{name} مستوى {n}: x{x}!|{name} nivel {n}: ¡x{x}!|{name} nível {n}: x{x}!|{name} niveau {n} : x{x} !|{name} seviye {n}: x{x}!
{n} apples in the pot|{n} تفاحة في الرصيد|{n} manzanas en juego|{n} maçãs em jogo|{n} pommes en jeu|havuzda {n} elma
{n} of {m} in your album|{n} من {m} في ألبومك|{n} de {m} en tu álbum|{n} de {m} no seu álbum|{n} sur {m} dans ton album|albümünde {n} / {m}
{n} snacks eaten in Zen so far|{n} وجبة في وضع السكينة حتى الآن|{n} bocados en Zen hasta ahora|{n} lanches no Zen até agora|{n} encas en Zen jusqu'ici|Zen'de şimdiye dek {n} atıştırmalık
{n} snacks in one run|{n} وجبة في جولة واحدة|{n} bocados en una carrera|{n} lanches em uma corrida|{n} encas en une course|Tek koşuda {n} atıştırmalık
{n} snacks so far|{n} وجبة حتى الآن|{n} bocados hasta ahora|{n} lanches até agora|{n} encas jusqu'ici|şimdiye dek {n}
{n} snacks, further than ever|{n} وجبة، أبعد من أي وقت مضى|{n} bocados, más lejos que nunca|{n} lanches, mais longe do que nunca|{n} encas, plus loin que jamais|{n} atıştırmalık, hiç olmadığı kadar
{n} to your best|{n} لرقمك القياسي|{n} para tu récord|{n} para o recorde|{n} avant ton record|rekoruna {n}
`;
window.LANG_PACK = { ar: {}, es: {}, pt: {}, fr: {}, tr: {} };
for (const row of LANG_ROWS.trim().split('\n')) { const c = row.split('|'); ['ar', 'es', 'pt', 'fr', 'tr'].forEach((l, i) => { if (c[i + 1] && c[i + 1] !== '=') LANG_PACK[l][c[0]] = c[i + 1]; }); }
