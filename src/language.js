export const languages={en:'English',it:'Italiano',de:'Deutsch',es:'Español',fr:'Français',ru:'Русский',zh:'简体中文'}
const codes=Object.keys(languages)
export function detectLanguage(preferred,fallback){
 for(const tag of [...(preferred||[]),fallback]){
 const code=String(tag).toLowerCase().split(/[-_]/)[0]
 if(codes.includes(code))return code
 }
 return 'en'
}
const browserLanguage=()=>detectLanguage(globalThis.navigator?.languages,globalThis.navigator?.language)
export let preference='auto'
try{
 const saved=localStorage.trashLanguage
 if(codes.includes(saved))preference=saved
}catch{}
export let lang=preference==='auto'?browserLanguage():preference
export function language(){
 document.documentElement.lang=lang==='zh'?'zh-Hans':lang
 document.querySelector('.turn strong').textContent=tr('rotate')
}
export function switchLanguage(code){
 preference=codes.includes(code)?code:'auto'
 lang=preference==='auto'?browserLanguage():preference
 try{
 if(preference==='auto')localStorage.removeItem('trashLanguage')
 else localStorage.trashLanguage=lang
 }catch{}
 language()
}

// Columns follow the language selector order. The first value is the fallback.
export const messages={
 language:['Language','Lingua','Sprache','Idioma','Langue','Язык','语言'],
 auto:['Automatic','Automatica','Automatisch','Automático','Automatique','Автоматически','跟随浏览器'],
 graphics:['This game requires WebGPU or WebGL 2.','Per giocare serve WebGPU o WebGL 2.','Dieses Spiel benötigt WebGPU oder WebGL 2.','Este juego requiere WebGPU o WebGL 2.','Ce jeu nécessite WebGPU ou WebGL 2.','Для игры требуется WebGPU или WebGL 2.','此游戏需要 WebGPU 或 WebGL 2。'],
 rotate:['Turn your device sideways','Ruota il dispositivo in orizzontale','Dreh dein Gerät ins Querformat','Gira el dispositivo en horizontal','Tournez votre appareil à l’horizontale','Поверните устройство горизонтально','请将设备转至横屏'],
 enter:['Start','Inizia','Starten','Empezar','Démarrer','Начать','开始'],
 exitFull:['Exit full screen','Esci da schermo intero','Vollbild verlassen','Salir de pantalla completa','Quitter le plein écran','Выйти из полноэкранного режима','退出全屏'],
 full:['Full screen','Schermo intero','Vollbild','Pantalla completa','Plein écran','Полный экран','全屏'],
 menu:['Menu','Menu','Menü','Menú','Menu','Меню','菜单'],
 play:['PLAY','GIOCA','SPIELEN','JUGAR','JOUER','ИГРАТЬ','开始游戏'],
 music:['Music','Musica','Musik','Música','Musique','Музыка','音乐'],
 sound:['Sound effects','Effetti sonori','Soundeffekte','Efectos de sonido','Effets sonores','Звуковые эффекты','音效'],
 levels:['Levels','Livelli','Level','Niveles','Niveaux','Уровни','关卡'],
 choose:['Choose a location','Scegli la tappa','Ort wählen','Elige un lugar','Choisissez une étape','Выберите локацию','选择地点'],
 help:['How to play','Come si gioca','Spielanleitung','Cómo jugar','Comment jouer','Как играть','玩法说明'],
 ball:['Beach ball','Pallina','Strandball','Pelota de playa','Ballon de plage','Пляжный мяч','沙滩球'],
 pull:['Pull down and left. Release to launch.','Trascina in basso a sinistra e rilascia per lanciare.','Nach links unten ziehen und zum Werfen loslassen.','Arrastra hacia abajo y a la izquierda. Suelta para lanzar.','Tirez vers le bas à gauche et relâchez pour lancer.','Потяните вниз и влево. Отпустите для броска.','向左下方拖动，松开发射。'],
 sort:['Hit the right bin. A direct hit clears any obstacle.','Centra il bidone giusto. Un colpo diretto elimina qualsiasi ostacolo.','Triff die richtige Tonne. Ein Volltreffer räumt jedes Hindernis aus dem Weg.','Acierta en el contenedor correcto. Un impacto directo elimina cualquier obstáculo.','Visez le bon bac. Un coup direct élimine tout obstacle.','Попадите в нужный бак. Прямое попадание убирает любое препятствие.','瞄准正确的垃圾桶。直接击中任何障碍物即可将其清除。'],
 useBall:['Tap the ball for one extra shot at any obstacle. Save it for +% points.','Tocca la pallina per un tiro extra contro qualsiasi ostacolo. Conservala per +% punti.','Tippe auf den Ball für einen Extrawurf gegen ein beliebiges Hindernis. Spare ihn für +% Punkte.','Toca la pelota para derribar cualquier obstáculo. Si la guardas, ganas % puntos.','Touchez le ballon pour viser un obstacle fixe ou mobile. Gardez-le pour gagner % points.','Коснитесь мяча, чтобы сбить препятствие. Сберегите мяч и получите % очков.','点击沙滩球，可额外发射一次，清除任一障碍。保留到过关可得 % 分。'],
 gelato:['Hit the right bin with 1, 2 or 3 cones in one shot for % bonus points.','Centra il bidone giusto con 1, 2 o 3 gelati in un tiro per % punti bonus.','Richtige Tonne und 1, 2 oder 3 Eis in einem Wurf bringen % Bonuspunkte.','Acierta con 1, 2 o 3 helados en un tiro y gana % puntos extra.','Visez le bon bac avec 1, 2 ou 3 glaces en un tir pour % points bonus.','Собери 1, 2 или 3 мороженых за бросок и попади в нужный бак за % очков бонуса.','一次收集 1、2 或 3 个冰淇淋并投进正确的垃圾桶，分别加 % 分。'],
 stars:['Hit every shot for three stars. Precision and streaks earn extra points.','Fai sempre centro per tre stelle. Tiri precisi e centri consecutivi valgono di più.','Triff jedes Mal für drei Sterne. Präzision und Serien geben Extrapunkte.','Acierta siempre para ganar tres estrellas. La precisión y las rachas dan más puntos.','Visez juste à chaque tir pour trois étoiles. Précision et séries rapportent plus.','Без промахов вы получите три звезды. За точность и серии дают больше очков.','全部投对可获三星。精准命中和连续命中可获得额外分数。'],
 aim:['Aim','Mira','Zielen','Apuntar','Viser','Прицел','瞄准'],
 launch:['Space to launch','Spazio per tirare','Leertaste zum Werfen','Espacio para lanzar','Espace pour lancer','Пробел для броска','空格键发射'],
 pause:['Pause','Pausa','Pause','Pausa','Pause','Пауза','暂停'],
 paused:['Paused','In pausa','Pause','En pausa','En pause','Пауза','已暂停'],
 guide:['Sorting guide','Guida ai rifiuti','Trennhilfe','Guía de reciclaje','Guide du tri','Сортировка','分类指南'],
 waste:['Sorting guide','Rifiuti','Trennhilfe','Reciclaje','Guide du tri','Сортировка','分类指南'],
 back:['Back','Indietro','Zurück','Volver','Retour','Назад','返回'],
 resume:['Resume','Riprendi','Weiter','Continuar','Reprendre','Продолжить','继续'],
 best:['Best','Record','Rekord','Récord','Record','Рекорд','最高分'],
 restart:['Restart','Ricomincia','Neu starten','Reiniciar','Recommencer','Начать заново','重新开始'],
 clean:['Lakeshore clean!','Lungolago pulito!','Seeufer sauber!','¡Orilla limpia!','Rive nettoyée !','Берег чист!','湖岸清理完毕！'],
 complete:['Level complete!','Livello superato!','Level geschafft!','¡Nivel superado!','Niveau réussi !','Уровень пройден!','过关成功！'],
 again:['Try again?','Riproviamo?','Noch mal?','¿Otro intento?','On réessaie ?','Ещё раз?','再试一次？'],
 all:['All 15 levels complete','Hai completato i 15 livelli','Alle 15 Level geschafft','Has superado los 15 niveles','Les 15 niveaux sont terminés','Пройдены все 15 уровней','全部15关已完成'],
 unlocked:['Unlocked','Sbloccato','Freigeschaltet','Desbloqueado','Débloqué','Открыто','已解锁'],
 target:['Target','Obiettivo','Ziel','Objetivo','Objectif','Цель','目标'],
 record:['New best!','Nuovo record!','Neuer Rekord!','¡Nuevo récord!','Nouveau record !','Новый рекорд!','新纪录！'],
 retry:['Retry','Rigioca','Nochmal','Reintentar','Rejouer','Повторить','再玩一次'],
 next:['Next','Avanti','Weiter','Siguiente','Suite','Далее','下一关'],
 hits:['Hits','Centri','Treffer','Aciertos','Réussites','Попадания','命中次数'],
 left:['Shots left','Tiri rimasti','Würfe übrig','Tiros restantes','Tirs restants','Осталось бросков','剩余次数'],
 clear:['Clear!','Via!','Weg!','¡Despejado!','Dégagé !','Готово!','清除成功！'],
 miss:['Miss!','Mancato!','Daneben!','¡Fallaste!','Raté !','Мимо!','没中！'],
 bull:['Bullseye!','Centro!','Volltreffer!','¡En el centro!','En plein centre !','В яблочко!','正中靶心！'],
 streak:['Streak','Serie','Serie','Racha','Série','Серия','连击'],
 blocked:['Blocked!','Ostacolo!','Blockiert!','¡Bloqueado!','Bloqué !','Преграда!','被挡住了！'],
}
export const tr=key=>messages[key][codes.indexOf(lang)]??messages[key][0]
const places={
 en:['The promenade','Old harbour','Surf beach','Lakeside lawn','Sunset bay'],
 it:['Lungolago','Porto vecchio','Spiaggia del surf','Prato sul lago','Baia al tramonto'],
 de:['Uferweg','Alter Hafen','Surfstrand','Seewiese','Abendbucht'],
 es:['El paseo','Puerto viejo','Playa de surf','El prado','Bahía del sol'],
 fr:['La promenade','Vieux port','Plage du surf','La prairie','Baie du soir'],
 ru:['Набережная','Старый порт','Пляж сёрферов','Лужайка','Бухта заката'],
 zh:['湖滨步道','老港口','冲浪海滩','湖畔草坪','落日湾']
}
export const place=i=>places[lang][i]
const bins={
 en:['Organic','Glass','Plastic & cans','Paper & cardboard','Non-recyclable'],
 it:['Umido','Vetro','Plastica e lattine','Carta e cartone','Non riciclabile'],
 de:['Biomüll','Glas','Plastik und Dosen','Papier und Pappe','Restmüll'],
 es:['Orgánico','Vidrio','Plástico y latas','Papel y cartón','No reciclable'],
 fr:['Biodéchets','Verre','Plastique et canettes','Papier et carton','Non recyclable'],
 ru:['Органика','Стекло','Пластик и банки','Бумага и картон','Прочие отходы'],
 zh:['厨余垃圾','玻璃','塑料和易拉罐','纸张和纸板','其他垃圾']
}
export const binNames=()=>bins[lang]
const signs={
 en:['Organic','Glass','Plastic|& cans','Paper|Cardboard','Non|recyclable'],
 it:['Umido','Vetro','Plastica|e lattine','Carta|Cartone','Non|riciclabile'],
 de:['Biomüll','Glas','Plastik|Dosen','Papier|Pappe','Restmüll'],
 es:['Orgánico','Vidrio','Plástico|y latas','Papel|Cartón','No|reciclable'],
 fr:['Biodéchets','Verre','Plastique|Canettes','Papier|Carton','Non|recyclable'],
 ru:['Органика','Стекло','Пластик|Банки','Бумага|Картон','Прочие|отходы'],
 zh:['厨余垃圾','玻璃','塑料|易拉罐','纸张|纸板','其他垃圾']
}
export const labels=()=>signs[lang].map(n=>n.toUpperCase().split('|'))
const objects={
 en:'Banana peel|Pizza slice|Apple core|Glass bottle|Glass jar|Drinking glass|Can|Plastic bottle|Plastic bag|Newspaper|Pizza box|Notebook|Ballpoint pen|Diaper|Dog waste bag|Watermelon rind|Chicken drumstick|Used napkin|Clear glass bottle|Gold can|Crushed plastic cup|Drink carton|Crumpled paper|Sanitary pad',
 de:'Bananenschale|Pizzastück|Apfelrest|Glasflasche|Schraubglas|Trinkglas|Getränkedose|Plastikflasche|Plastiktüte|Zeitung|Pizzakarton|Heft|Kugelschreiber|Windel|Hundekotbeutel|Melonenschale|Hähnchenkeule|Benutzte Serviette|Klare Glasflasche|Goldene Dose|Zerdrückter Plastikbecher|Getränkekarton|Zerknülltes Papier|Damenbinde',
 es:'Cáscara de plátano|Porción de pizza|Corazón de manzana|Botella de vidrio|Tarro de vidrio|Vaso de vidrio|Lata|Botella de plástico|Bolsa de plástico|Periódico|Caja de pizza|Cuaderno|Bolígrafo|Pañal|Bolsa con excrementos de perro|Cáscara de sandía|Muslo de pollo|Servilleta usada|Botella de vidrio transparente|Lata dorada|Vaso de plástico aplastado|Cartón de bebida|Papel arrugado|Compresa',
 fr:'Peau de banane|Part de pizza|Trognon de pomme|Bouteille en verre|Bocal en verre|Verre à boire|Canette|Bouteille en plastique|Sac en plastique|Journal|Boîte à pizza|Cahier|Stylo à bille|Couche|Sac à déjections canines|Écorce de pastèque|Pilon de poulet|Serviette usagée|Bouteille en verre transparent|Canette dorée|Gobelet en plastique écrasé|Brique de boisson|Papier froissé|Serviette hygiénique',
 ru:'Банановая кожура|Кусок пиццы|Огрызок яблока|Стеклянная бутылка|Стеклянная банка|Стакан|Жестяная банка|Пластиковая бутылка|Пластиковый пакет|Газета|Коробка от пиццы|Тетрадь|Шариковая ручка|Подгузник|Пакет с собачьими экскрементами|Арбузная корка|Куриная ножка|Использованная салфетка|Прозрачная стеклянная бутылка|Золотистая банка|Смятый пластиковый стаканчик|Пакет из-под сока|Смятая бумага|Гигиеническая прокладка',
 zh:'香蕉皮|披萨片|苹果核|玻璃瓶|玻璃罐|玻璃杯|易拉罐|塑料瓶|塑料袋|报纸|披萨盒|笔记本|圆珠笔|纸尿裤|宠物粪便袋|西瓜皮|鸡腿|用过的餐巾纸|透明玻璃瓶|金色易拉罐|压扁的塑料杯|饮料盒|纸团|卫生巾'
}
for(const key of Object.keys(objects))objects[key]=objects[key].split('|')
export const itemName=(o,i)=>lang==='it'?o.name:objects[lang][i]
