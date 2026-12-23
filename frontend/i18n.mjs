/* Draft localisation catalogue; not yet connected to the public reader.
 * Translated artwork and editorial approval are separate release gates. */
export const LOCALES=Object.freeze(['pt-BR','en','fr','es','pt-PT','ja-JP']);
export const DEFAULT_LOCALE='pt-BR';
export const LANGUAGE_NAMES=Object.freeze({'pt-BR':'Português (Brasil)',en:'English',fr:'Français',es:'Español (Latinoamérica)','pt-PT':'Português (Portugal)','ja-JP':'日本語'});
const messages={
 "readerBrand": [
  "APEX READER",
  "APEX READER",
  "LECTEUR APEX",
  "LECTOR APEX",
  "LEITOR APEX",
  "APEX リーダー"
 ],
 "imageFitLegend": [
  "Ajuste da imagem",
  "Image fit",
  "Ajustement de l’image",
  "Ajuste de la imagen",
  "Ajuste da imagem",
  "画像の表示調整"
 ],
 "skip": [
  "Pular para o conteúdo",
  "Skip to content",
  "Aller au contenu",
  "Saltar al contenido",
  "Saltar para o conteúdo",
  "コンテンツへ移動"
 ],
 "menu": [
  "Menu",
  "Menu",
  "Menu",
  "Menú",
  "Menu",
  "メニュー"
 ],
 "nav": [
  "Navegação",
  "Navigation",
  "Navigation",
  "Navegación",
  "Navegação",
  "ナビゲーション"
 ],
 "chapters": [
  "Capítulos",
  "Chapters",
  "Chapitres",
  "Capítulos",
  "Capítulos",
  "話一覧"
 ],
 "covers": [
  "Capas",
  "Covers",
  "Couvertures",
  "Portadas",
  "Capas",
  "表紙"
 ],
 "readContinue": [
  "Ler / continuar",
  "Read / resume",
  "Lire / reprendre",
  "Leer / continuar",
  "Ler / continuar",
  "読む・続きを読む"
 ],
 "copyTitle": [
  "Copiar link da obra",
  "Copy series link",
  "Copier le lien de l’œuvre",
  "Copiar enlace de la obra",
  "Copiar ligação da obra",
  "作品のリンクをコピー"
 ],
 "preferences": [
  "Preferências",
  "Preferences",
  "Préférences",
  "Preferencias",
  "Preferências",
  "環境設定"
 ],
 "theme": [
  "Tema",
  "Theme",
  "Thème",
  "Tema",
  "Tema",
  "テーマ"
 ],
 "dark": [
  "Escuro",
  "Dark",
  "Sombre",
  "Oscuro",
  "Escuro",
  "ダーク"
 ],
 "themeHint": [
  "O tema vale para a estante e para o leitor.",
  "The theme applies to the library and reader.",
  "Le thème s’applique à la bibliothèque et au lecteur.",
  "El tema se aplica a la biblioteca y al lector.",
  "O tema aplica-se à biblioteca e ao leitor.",
  "テーマは本棚とリーダーの両方に適用されます。"
 ],
 "darkHint": [
  "Cinza e baixo brilho",
  "Grey and low brightness",
  "Gris et faible luminosité",
  "Gris y poco brillo",
  "Cinzento e pouco brilho",
  "グレー・低輝度"
 ],
 "cursor": [
  "Cursor",
  "Cursor",
  "Cursor",
  "Cursor",
  "Cursor",
  "Cursor"
 ],
 "cursorHint": [
  "Grafite frio",
  "Cool graphite",
  "Graphite froid",
  "Grafito frío",
  "Grafite frio",
  "クールなグラファイト"
 ],
 "oled": [
  "Preto / OLED",
  "Black / OLED",
  "Noir / OLED",
  "Negro / OLED",
  "Preto / OLED",
  "ブラック／OLED"
 ],
 "oledHint": [
  "Fundo preto puro",
  "Pure black background",
  "Fond noir pur",
  "Fondo negro puro",
  "Fundo preto puro",
  "漆黒の背景"
 ],
 "slate": [
  "Slate",
  "Slate",
  "Ardoise",
  "Pizarra",
  "Ardósia",
  "スレート"
 ],
 "slateHint": [
  "Azul acinzentado",
  "Blue-grey",
  "Bleu gris",
  "Azul grisáceo",
  "Azul acinzentado",
  "ブルーグレー"
 ],
 "dracula": [
  "Dracula",
  "Dracula",
  "Dracula",
  "Drácula",
  "Dracula",
  "Dracula"
 ],
 "draculaHint": [
  "Roxo e lilás",
  "Purple and lilac",
  "Violet et lilas",
  "Morado y lila",
  "Roxo e lilás",
  "紫とライラック"
 ],
 "light": [
  "Claro",
  "Light",
  "Clair",
  "Claro",
  "Claro",
  "ライト"
 ],
 "lightHint": [
  "Branco e traço nítido",
  "White and crisp linework",
  "Blanc et trait net",
  "Blanco y trazo nítido",
  "Branco e traço nítido",
  "白背景とくっきりした線画"
 ],
 "cream": [
  "Creme",
  "Cream",
  "Crème",
  "Crema",
  "Creme",
  "クリーム"
 ],
 "creamHint": [
  "Papel em tom quente",
  "Warm paper tone",
  "Papier aux tons chauds",
  "Papel de tono cálido",
  "Papel em tom quente",
  "温かみのある紙の色"
 ],
 "search": [
  "Buscar capítulos",
  "Search chapters",
  "Rechercher des chapitres",
  "Buscar capítulos",
  "Pesquisar capítulos",
  "話を検索"
 ],
 "genreSport": [
  "ESPORTE",
  "SPORTS",
  "SPORT",
  "DEPORTE",
  "DESPORTO",
  "スポーツ"
 ],
 "genreDrama": [
  "DRAMA",
  "DRAMA",
  "DRAME",
  "DRAMA",
  "DRAMA",
  "ドラマ"
 ],
 "genreMotorsport": [
  "AUTOMOBILISMO",
  "MOTORSPORT",
  "SPORT AUTOMOBILE",
  "AUTOMOVILISMO",
  "AUTOMOBILISMO",
  "モータースポーツ"
 ],
 "publicationStatus": [
  "Publicação: 2026, em andamento",
  "Publication: 2026, ongoing",
  "Publication : 2026, en cours",
  "Publicación: 2026, en curso",
  "Publicação: 2026, em publicação",
  "2026年刊行開始・連載中"
 ],
 "read": [
  "Ler",
  "Read",
  "Lire",
  "Leer",
  "Ler",
  "読む"
 ],
 "languageTitle": [
  "Idioma da obra",
  "Edition language",
  "Langue de l’édition",
  "Idioma de la edición",
  "Idioma da obra",
  "作品の言語"
 ],
 "available": [
  "Disponível",
  "Available",
  "Disponible",
  "Disponible",
  "Disponível",
  "公開中"
 ],
 "preparing": [
  "Em preparação",
  "In preparation",
  "En préparation",
  "En preparación",
  "Em preparação",
  "準備中"
 ],
 "synopsis": [
  "Francisco Serra tem doze anos e passa os sábados no kartódromo onde seu pai trabalha. Enquanto outros garotos treinam, ele ajuda a varrer os boxes. Até que um velho kart de número 53 lhe dá a chance de entrar na pista. No Recife de 2004, entre a escola, a família e as dificuldades de começar sem dinheiro, Francisco descobre que aprender a correr vai muito além de baixar o tempo de uma volta.",
  "Twelve-year-old Francisco Serra spends Saturdays at the kart track where his father works. While other boys practise, he helps sweep the garages. Then an old kart numbered 53 gives him a chance to get out on the track. In Recife in 2004, between school, family and the difficulties of starting with no money, Francisco discovers that learning to race is about far more than shaving time off a lap.",
  "Francisco Serra a douze ans et passe ses samedis sur la piste de karting où travaille son père. Pendant que les autres garçons s’entraînent, il aide à balayer les stands. Jusqu’au jour où un vieux kart portant le numéro 53 lui offre l’occasion de prendre la piste. À Recife, en 2004, entre l’école, la famille et les difficultés d’un départ sans argent, Francisco découvre qu’apprendre à courir va bien au-delà d’améliorer un temps au tour.",
  "Francisco Serra tiene doce años y pasa los sábados en el kartódromo donde trabaja su padre. Mientras otros chicos entrenan, él ayuda a barrer los boxes. Hasta que un viejo kart con el número 53 le da la oportunidad de salir a la pista. En Recife, en 2004, entre la escuela, la familia y las dificultades de empezar sin dinero, Francisco descubre que aprender a competir es mucho más que rebajar el tiempo de una vuelta.",
  "Francisco Serra tem doze anos e passa os sábados no kartódromo onde o pai trabalha. Enquanto os outros rapazes treinam, ajuda a varrer as boxes. Até que um velho kart com o número 53 lhe dá a oportunidade de entrar em pista. No Recife de 2004, entre a escola, a família e as dificuldades de começar sem dinheiro, Francisco descobre que aprender a correr vai muito além de baixar o tempo de uma volta.",
  "12歳のフランシスコ・セラは、父親が働くカート場で土曜日を過ごしている。ほかの少年たちが練習する間、彼はピットの掃き掃除を手伝う。そんなある日、53番の古いカートが、彼にコースへ出る機会を与える。2004年のレシフェ。学校や家族、資金のない中での挑戦を通して、フランシスコはレースを学ぶことが単にラップタイムを縮めることではないと知っていく。"
 ],
 "more": [
  "Ver mais",
  "Read more",
  "Voir plus",
  "Ver más",
  "Ver mais",
  "もっと見る"
 ],
 "less": [
  "Mostrar menos",
  "Show less",
  "Voir moins",
  "Mostrar menos",
  "Mostrar menos",
  "閉じる"
 ],
 "about": [
  "Sobre",
  "About",
  "À propos",
  "Acerca de",
  "Sobre",
  "作品情報"
 ],
 "workFacts": [
  "Ficha da obra",
  "Series information",
  "Fiche de l’œuvre",
  "Ficha de la obra",
  "Ficha da obra",
  "作品データ"
 ],
 "aboutDescription": [
  "Mangá brasileiro independente de esporte e drama.",
  "An independent Brazilian sports drama manga.",
  "Un manga brésilien indépendant de sport et de drame.",
  "Manga brasileño independiente de deporte y drama.",
  "Manga brasileiro independente de desporto e drama.",
  "ブラジル発の自主制作スポーツ・ドラマ漫画。"
 ],
 "language": [
  "Idioma",
  "Language",
  "Langue",
  "Idioma",
  "Idioma",
  "言語"
 ],
 "publication": [
  "Publicação",
  "Publication",
  "Publication",
  "Publicación",
  "Publicação",
  "刊行"
 ],
 "aboutPublication": [
  "2026 · Em andamento",
  "2026 · Ongoing",
  "2026 · En cours",
  "2026 · En curso",
  "2026 · Em publicação",
  "2026年・連載中"
 ],
 "publishedChapters": [
  "Capítulos publicados",
  "Published chapters",
  "Chapitres publiés",
  "Capítulos publicados",
  "Capítulos publicados",
  "公開済みの話"
 ],
 "format": [
  "Formato",
  "Format",
  "Format",
  "Formato",
  "Formato",
  "形式"
 ],
 "digitalEdition": [
  "Edição digital",
  "Digital edition",
  "Édition numérique",
  "Edición digital",
  "Edição digital",
  "電子版"
 ],
 "demoEdition": [
  "Edição demonstrativa",
  "Demo edition",
  "Édition de démonstration",
  "Edición de demostración",
  "Edição de demonstração",
  "デモ版"
 ],
 "library": [
  "Biblioteca",
  "Library",
  "Bibliothèque",
  "Biblioteca",
  "Biblioteca",
  "本棚"
 ],
 "previous": [
  "Anterior",
  "Previous",
  "Précédent",
  "Anterior",
  "Anterior",
  "前へ"
 ],
 "next": [
  "Próxima",
  "Next",
  "Suivant",
  "Siguiente",
  "Seguinte",
  "次へ"
 ],
 "goPage": [
  "Ir para a página",
  "Go to page",
  "Aller à la page",
  "Ir a la página",
  "Ir para a página",
  "ページへ移動"
 ],
 "chapter": [
  "Capítulo",
  "Chapter",
  "Chapitre",
  "Capítulo",
  "Capítulo",
  "話"
 ],
 "page": [
  "Página",
  "Page",
  "Page",
  "Página",
  "Página",
  "ページ"
 ],
 "chapterPrev": [
  "Capítulo anterior",
  "Previous chapter",
  "Chapitre précédent",
  "Capítulo anterior",
  "Capítulo anterior",
  "前の話"
 ],
 "chapterNext": [
  "Próximo capítulo",
  "Next chapter",
  "Chapitre suivant",
  "Capítulo siguiente",
  "Capítulo seguinte",
  "次の話"
 ],
 "volumePrev": [
  "Volume anterior",
  "Previous volume",
  "Tome précédent",
  "Volumen anterior",
  "Volume anterior",
  "前の巻"
 ],
 "volumeNext": [
  "Próximo volume",
  "Next volume",
  "Tome suivant",
  "Volumen siguiente",
  "Volume seguinte",
  "次の巻"
 ],
 "copyPage": [
  "Copiar link desta página",
  "Copy page link",
  "Copier le lien de cette page",
  "Copiar enlace de esta página",
  "Copiar ligação desta página",
  "このページのリンクをコピー"
 ],
 "readerSettings": [
  "Configurações do leitor",
  "Reader settings",
  "Paramètres de lecture",
  "Ajustes del lector",
  "Definições do leitor",
  "リーダー設定"
 ],
 "layout": [
  "Layout",
  "Layout",
  "Disposition",
  "Diseño",
  "Disposição",
  "レイアウト"
 ],
 "fullscreen": [
  "Tela cheia",
  "Fullscreen",
  "Plein écran",
  "Pantalla completa",
  "Ecrã inteiro",
  "全画面表示"
 ],
 "exitFullscreen": [
  "Sair da tela cheia",
  "Exit fullscreen",
  "Quitter le plein écran",
  "Salir de pantalla completa",
  "Sair do ecrã inteiro",
  "全画面表示を終了"
 ],
 "keysHint": [
  "Setas ou PageUp / PageDown · Home / End · M abre ajustes · Esc fecha ajustes ou zoom.",
  "Arrow keys or PageUp / PageDown · Home / End · M opens settings · Esc closes settings or zoom.",
  "Flèches ou PageUp / PageDown · Home / End · M ouvre les réglages · Échap ferme les réglages ou le zoom.",
  "Flechas o PageUp / PageDown · Home / End · M abre ajustes · Esc cierra ajustes o zoom.",
  "Setas ou PageUp / PageDown · Home / End · M abre definições · Esc fecha definições ou zoom.",
  "矢印キーまたは PageUp / PageDown・Home / End・M で設定・Esc で設定や拡大を閉じる。"
 ],
 "pageLayout": [
  "Layout de página",
  "Page layout",
  "Disposition des pages",
  "Diseño de página",
  "Disposição da página",
  "ページレイアウト"
 ],
 "imageFit": [
  "Ajuste de imagem",
  "Image fit",
  "Ajustement de l’image",
  "Ajuste de imagen",
  "Ajuste da imagem",
  "画像の調整"
 ],
 "shortcuts": [
  "Atalhos",
  "Shortcuts",
  "Raccourcis",
  "Atajos",
  "Atalhos",
  "ショートカット"
 ],
 "behavior": [
  "Comportamentos",
  "Behaviour",
  "Comportements",
  "Comportamientos",
  "Comportamentos",
  "動作"
 ],
 "display": [
  "Exibição",
  "Display",
  "Affichage",
  "Visualización",
  "Visualização",
  "表示"
 ],
 "single": [
  "Página única",
  "Single page",
  "Page simple",
  "Página única",
  "Página única",
  "単ページ"
 ],
 "double": [
  "Página dupla",
  "Double page",
  "Double page",
  "Página doble",
  "Página dupla",
  "見開き"
 ],
 "long": [
  "Faixa vertical",
  "Vertical strip",
  "Défilement vertical",
  "Tira vertical",
  "Faixa vertical",
  "縦スクロール"
 ],
 "wide": [
  "Faixa horizontal",
  "Horizontal strip",
  "Défilement horizontal",
  "Tira horizontal",
  "Faixa horizontal",
  "横スクロール"
 ],
 "direction": [
  "Direção de leitura",
  "Reading direction",
  "Sens de lecture",
  "Sentido de lectura",
  "Sentido de leitura",
  "読む方向"
 ],
 "ltr": [
  "Esquerda para direita",
  "Left to right",
  "De gauche à droite",
  "De izquierda a derecha",
  "Da esquerda para a direita",
  "左から右へ"
 ],
 "rtl": [
  "Direita para esquerda",
  "Right to left",
  "De droite à gauche",
  "De derecha a izquierda",
  "Da direita para a esquerda",
  "右から左へ"
 ],
 "offset": [
  "Deslocar o primeiro par",
  "Offset the first pair",
  "Décaler la première double page",
  "Desplazar el primer par",
  "Deslocar o primeiro par",
  "最初の見開きをずらす"
 ],
 "header": [
  "Mostrar o cabeçalho",
  "Show header",
  "Afficher l’en-tête",
  "Mostrar encabezado",
  "Mostrar o cabeçalho",
  "ヘッダーを表示"
 ],
 "barStyle": [
  "Estilo da barra de progresso",
  "Progress bar style",
  "Style de la barre de progression",
  "Estilo de la barra de progreso",
  "Estilo da barra de progresso",
  "進捗バーのスタイル"
 ],
 "hidden": [
  "Oculta",
  "Hidden",
  "Masquée",
  "Oculta",
  "Oculta",
  "非表示"
 ],
 "line": [
  "Linha fina",
  "Thin line",
  "Ligne fine",
  "Línea fina",
  "Linha fina",
  "細い線"
 ],
 "segments": [
  "Segmentos",
  "Segments",
  "Segments",
  "Segmentos",
  "Segmentos",
  "区切り表示"
 ],
 "barPosition": [
  "Posição da barra",
  "Bar position",
  "Position de la barre",
  "Posición de la barra",
  "Posição da barra",
  "バーの位置"
 ],
 "bottom": [
  "Embaixo",
  "Bottom",
  "En bas",
  "Abajo",
  "Em baixo",
  "下"
 ],
 "left": [
  "Esquerda",
  "Left",
  "Gauche",
  "Izquierda",
  "Esquerda",
  "左"
 ],
 "right": [
  "Direita",
  "Right",
  "Droite",
  "Derecha",
  "Direita",
  "右"
 ],
 "top": [
  "Em cima",
  "Top",
  "En haut",
  "Arriba",
  "Em cima",
  "上"
 ],
 "fitScreen": [
  "Ajustar à tela",
  "Fit to screen",
  "Ajuster à l’écran",
  "Ajustar a la pantalla",
  "Ajustar ao ecrã",
  "画面に合わせる"
 ],
 "width": [
  "Largura",
  "Width",
  "Largeur",
  "Anchura",
  "Largura",
  "幅"
 ],
 "height": [
  "Altura",
  "Height",
  "Hauteur",
  "Altura",
  "Altura",
  "高さ"
 ],
 "native": [
  "Original",
  "Original",
  "Original",
  "Original",
  "Original",
  "原寸"
 ],
 "zoom": [
  "Ampliação",
  "Zoom",
  "Zoom",
  "Ampliación",
  "Ampliação",
  "拡大"
 ],
 "keyMenu": [
  "Mostrar ou fechar o menu",
  "Show or close menu",
  "Afficher ou fermer le menu",
  "Mostrar o cerrar el menú",
  "Mostrar ou fechar o menu",
  "メニューの開閉"
 ],
 "keyDirection": [
  "Navegar na direção de leitura",
  "Navigate in reading direction",
  "Naviguer dans le sens de lecture",
  "Navegar en el sentido de lectura",
  "Navegar no sentido de leitura",
  "読む方向に沿って移動"
 ],
 "keyPrevNext": [
  "Anterior / próxima",
  "Previous / next",
  "Précédent / suivant",
  "Anterior / siguiente",
  "Anterior / seguinte",
  "前へ／次へ"
 ],
 "keyHomeEnd": [
  "Início / fim do capítulo",
  "Start / end of chapter",
  "Début / fin du chapitre",
  "Inicio / fin del capítulo",
  "Início / fim do capítulo",
  "話の先頭／末尾"
 ],
 "keyEsc": [
  "Fechar ajustes, painel ou ampliação",
  "Close settings, panel or zoom",
  "Fermer les réglages, le panneau ou le zoom",
  "Cerrar ajustes, panel o ampliación",
  "Fechar definições, painel ou ampliação",
  "設定・パネル・拡大を閉じる"
 ],
 "pin": [
  "Fixar menu lateral no desktop",
  "Pin side menu on desktop",
  "Épingler le menu latéral sur ordinateur",
  "Fijar menú lateral en escritorio",
  "Fixar o menu lateral no computador",
  "PCでサイドメニューを固定"
 ],
 "hints": [
  "Mostrar dicas de navegação",
  "Show navigation hints",
  "Afficher les conseils de navigation",
  "Mostrar consejos de navegación",
  "Mostrar sugestões de navegação",
  "操作ヒントを表示"
 ],
 "motion": [
  "Animar interface e troca de página",
  "Animate interface and page turns",
  "Animer l’interface et les changements de page",
  "Animar la interfaz y el cambio de página",
  "Animar a interface e a mudança de página",
  "UIとページ切り替えをアニメーション"
 ],
 "background": [
  "Fundo do leitor",
  "Reader background",
  "Fond du lecteur",
  "Fondo del lector",
  "Fundo do leitor",
  "リーダーの背景"
 ],
 "white": [
  "Branco",
  "White",
  "Blanc",
  "Blanco",
  "Branco",
  "白"
 ],
 "titlePage": [
  "Página do título",
  "Series page",
  "Page de l’œuvre",
  "Página de la obra",
  "Página da obra",
  "作品ページ"
 ],
 "openMenu": [
  "Abrir menu",
  "Open menu",
  "Ouvrir le menu",
  "Abrir menú",
  "Abrir menu",
  "メニューを開く"
 ],
 "backMenu": [
  "Voltar ao menu",
  "Back to menu",
  "Retour au menu",
  "Volver al menú",
  "Voltar ao menu",
  "メニューへ戻る"
 ],
 "closeMenu": [
  "Fechar menu",
  "Close menu",
  "Fermer le menu",
  "Cerrar menú",
  "Fechar menu",
  "メニューを閉じる"
 ],
 "generalNavigation": [
  "Navegação geral",
  "General navigation",
  "Navigation générale",
  "Navegación general",
  "Navegação geral",
  "全体ナビゲーション"
 ],
 "chooseTheme": [
  "Escolher tema",
  "Choose theme",
  "Choisir un thème",
  "Elegir tema",
  "Escolher tema",
  "テーマを選ぶ"
 ],
 "searchPlaceholder": [
  "Nome ou número do capítulo",
  "Chapter name or number",
  "Nom ou numéro du chapitre",
  "Nombre o número del capítulo",
  "Nome ou número do capítulo",
  "話のタイトルまたは番号"
 ],
 "save": [
  "Salvar obra",
  "Save series",
  "Enregistrer l’œuvre",
  "Guardar obra",
  "Guardar obra",
  "作品を保存"
 ],
 "unsave": [
  "Remover dos salvos",
  "Remove from saved",
  "Retirer des favoris",
  "Quitar de guardados",
  "Remover dos guardados",
  "保存済みから削除"
 ],
 "languageCurrent": [
  "Idioma: {language}",
  "Language: {language}",
  "Langue : {language}",
  "Idioma: {language}",
  "Idioma: {language}",
  "言語：{language}"
 ],
 "languages": [
  "Idiomas da obra",
  "Edition languages",
  "Langues de l’édition",
  "Idiomas de la obra",
  "Idiomas da obra",
  "作品の言語"
 ],
 "titleCopyFallback": [
  "Link da obra para copiar",
  "Series link to copy",
  "Lien de l’œuvre à copier",
  "Enlace de la obra para copiar",
  "Ligação da obra para copiar",
  "コピーする作品リンク"
 ],
 "sections": [
  "Seções da obra",
  "Series sections",
  "Sections de l’œuvre",
  "Secciones de la obra",
  "Secções da obra",
  "作品のセクション"
 ],
 "sort": [
  "Inverter ordem dos capítulos",
  "Reverse chapter order",
  "Inverser l’ordre des chapitres",
  "Invertir orden de los capítulos",
  "Inverter ordem dos capítulos",
  "話の並び順を反転"
 ],
 "sortShort": [
  "Inverter ordem",
  "Reverse order",
  "Inverser l’ordre",
  "Invertir orden",
  "Inverter ordem",
  "並び順を反転"
 ],
 "reader": [
  "Leitor",
  "Reader",
  "Lecteur",
  "Lector",
  "Leitor",
  "リーダー"
 ],
 "openReaderMenu": [
  "Abrir menu de leitura",
  "Open reading menu",
  "Ouvrir le menu de lecture",
  "Abrir menú de lectura",
  "Abrir menu de leitura",
  "読書メニューを開く"
 ],
 "readerMenu": [
  "Menu de leitura",
  "Reading menu",
  "Menu de lecture",
  "Menú de lectura",
  "Menu de leitura",
  "読書メニュー"
 ],
 "readingArea": [
  "Área de leitura",
  "Reading area",
  "Zone de lecture",
  "Área de lectura",
  "Área de leitura",
  "読書エリア"
 ],
 "showSettings": [
  "Mostrar ajustes",
  "Show settings",
  "Afficher les réglages",
  "Mostrar ajustes",
  "Mostrar definições",
  "設定を表示"
 ],
 "closeReadingMenu": [
  "Fechar menu de leitura",
  "Close reading menu",
  "Fermer le menu de lecture",
  "Cerrar menú de lectura",
  "Fechar menu de leitura",
  "読書メニューを閉じる"
 ],
 "closeSettings": [
  "Fechar ajustes",
  "Close settings",
  "Fermer les réglages",
  "Cerrar ajustes",
  "Fechar definições",
  "設定を閉じる"
 ],
 "editionShortcuts": [
  "Atalhos da edição",
  "Edition shortcuts",
  "Raccourcis de l’édition",
  "Atajos de la edición",
  "Atalhos da edição",
  "版のショートカット"
 ],
 "pageCopyFallback": [
  "Link desta página para copiar",
  "Page link to copy",
  "Lien de cette page à copier",
  "Enlace de esta página para copiar",
  "Ligação desta página para copiar",
  "コピーするページリンク"
 ],
 "closeReaderSettings": [
  "Fechar configurações",
  "Close settings",
  "Fermer les paramètres",
  "Cerrar configuración",
  "Fechar definições",
  "設定を閉じる"
 ],
 "settings": [
  "Configurações",
  "Settings",
  "Paramètres",
  "Ajustes",
  "Definições",
  "設定"
 ],
 "offlineTitleLink": [
  "Esta edição offline não tem um link para compartilhar.",
  "This offline edition has no shareable link.",
  "Cette édition hors ligne n’a pas de lien partageable.",
  "Esta edición sin conexión no tiene un enlace para compartir.",
  "Esta edição offline não tem uma ligação para partilhar.",
  "このオフライン版には共有できるリンクがありません。"
 ],
 "titleCopied": [
  "Link da obra copiado.",
  "Series link copied.",
  "Lien de l’œuvre copié.",
  "Enlace de la obra copiado.",
  "Ligação da obra copiada.",
  "作品のリンクをコピーしました。"
 ],
 "titleSelectCopy": [
  "Selecione e copie o link da obra.",
  "Select and copy the series link.",
  "Sélectionnez et copiez le lien de l’œuvre.",
  "Selecciona y copia el enlace de la obra.",
  "Selecione e copie a ligação da obra.",
  "作品のリンクを選択してコピーしてください。"
 ],
 "resume": [
  "Continuar · {page}",
  "Resume · {page}",
  "Reprendre · {page}",
  "Continuar · {page}",
  "Continuar · {page}",
  "続きを読む・{page}"
 ],
 "volume": [
  "Volume {n}",
  "Volume {n}",
  "Tome {n}",
  "Volumen {n}",
  "Volume {n}",
  "第{n}巻"
 ],
 "volumeShort": [
  "Vol. {n}",
  "Vol. {n}",
  "T. {n}",
  "Vol. {n}",
  "Vol. {n}",
  "第{n}巻"
 ],
 "partial": [
  "parcial",
  "partial",
  "partiel",
  "parcial",
  "parcial",
  "一部公開"
 ],
 "chapterRange": [
  "Cap. {start}–{end}",
  "Ch. {start}–{end}",
  "Ch. {start}–{end}",
  "Cap. {start}–{end}",
  "Cap. {start}–{end}",
  "第{start}話～第{end}話"
 ],
 "chapterShort": [
  "Cap. {n}",
  "Ch. {n}",
  "Ch. {n}",
  "Cap. {n}",
  "Cap. {n}",
  "第{n}話"
 ],
 "reading": [
  "Em leitura",
  "Reading",
  "En cours de lecture",
  "En lectura",
  "Em leitura",
  "読書中"
 ],
 "beforeBookmark": [
  "Antes do marcador",
  "Before bookmark",
  "Avant le marque-page",
  "Antes del marcador",
  "Antes do marcador",
  "しおりより前"
 ],
 "noSearch": [
  "Nenhum capítulo encontrado.",
  "No chapters found.",
  "Aucun chapitre trouvé.",
  "No se encontraron capítulos.",
  "Nenhum capítulo encontrado.",
  "話が見つかりませんでした。"
 ],
 "noChapters": [
  "Nenhum capítulo disponível nesta edição.",
  "No chapters are available in this edition.",
  "Aucun chapitre disponible dans cette édition.",
  "No hay capítulos disponibles en esta edición.",
  "Nenhum capítulo disponível nesta edição.",
  "この版には公開済みの話がありません。"
 ],
 "recoverPage": [
  "Esta página não está nesta edição. Abri um ponto próximo sem alterar seu marcador.",
  "This page is not in this edition. A nearby point was opened without changing your bookmark.",
  "Cette page ne figure pas dans cette édition. Un point proche a été ouvert sans modifier votre marque-page.",
  "Esta página no está en esta edición. Se abrió un punto próximo sin cambiar tu marcador.",
  "Esta página não está nesta edição. Foi aberto um ponto próximo sem alterar o seu marcador.",
  "この版には該当ページがありません。しおりを変更せず、近くのページを開きました。"
 ],
 "recoverVolume": [
  "Este link não corresponde a um volume desta edição. Escolha um capítulo para continuar.",
  "This link does not match a volume in this edition. Choose a chapter to continue.",
  "Ce lien ne correspond à aucun tome de cette édition. Choisissez un chapitre pour continuer.",
  "Este enlace no corresponde a un volumen de esta edición. Elige un capítulo para continuar.",
  "Esta ligação não corresponde a um volume desta edição. Escolha um capítulo para continuar.",
  "このリンクに対応する巻がありません。続けるには話を選んでください。"
 ],
 "retry": [
  "Tentar novamente",
  "Try again",
  "Réessayer",
  "Intentar de nuevo",
  "Tentar novamente",
  "再試行"
 ],
 "imageError": [
  "A página não carregou.",
  "The page did not load.",
  "La page n’a pas chargé.",
  "La página no se cargó.",
  "A página não carregou.",
  "ページを読み込めませんでした。"
 ],
 "retrying": [
  "Tentando novamente…",
  "Trying again…",
  "Nouvel essai…",
  "Intentando de nuevo…",
  "A tentar novamente…",
  "再読み込み中…"
 ],
 "cover": [
  "Capa",
  "Cover",
  "Couverture",
  "Portada",
  "Capa",
  "表紙"
 ],
 "backcover": [
  "Contracapa",
  "Back cover",
  "Quatrième de couverture",
  "Contraportada",
  "Contracapa",
  "裏表紙"
 ],
 "frontmatter": [
  "Editorial",
  "Editorial",
  "Éditorial",
  "Editorial",
  "Editorial",
  "編集ページ"
 ],
 "spread": [
  "Abertura",
  "Opening spread",
  "Double page d’ouverture",
  "Apertura",
  "Abertura",
  "扉ページ"
 ],
 "pageNumber": [
  "Página {n}",
  "Page {n}",
  "Page {n}",
  "Página {n}",
  "Página {n}",
  "{n}ページ"
 ],
 "leafNumber": [
  "Folha {n}",
  "Leaf {n}",
  "Feuillet {n}",
  "Hoja {n}",
  "Folha {n}",
  "{n}枚目"
 ],
 "chapterLeaves": [
  "Folhas do capítulo: {n} / {total}",
  "Chapter leaves: {n} / {total}",
  "Feuillets du chapitre : {n} / {total}",
  "Hojas del capítulo: {n} / {total}",
  "Folhas do capítulo: {n} / {total}",
  "話の全ページ：{n}／{total}"
 ],
 "editionProgress": [
  "Progresso da edição",
  "Edition progress",
  "Progression de l’édition",
  "Progreso de la edición",
  "Progresso da edição",
  "読書進捗"
 ],
 "progressAria": [
  "{page} — folha {n} de {total}",
  "{page} — leaf {n} of {total}",
  "{page} — feuillet {n} sur {total}",
  "{page} — hoja {n} de {total}",
  "{page} — folha {n} de {total}",
  "{page} — 全{total}枚中{n}枚目"
 ],
 "nextChapterShort": [
  "Próx. cap.",
  "Next ch.",
  "Chap. suiv.",
  "Sig. cap.",
  "Cap. seg.",
  "次の話"
 ],
 "prevChapterShort": [
  "Cap. ant.",
  "Prev. ch.",
  "Chap. préc.",
  "Cap. ant.",
  "Cap. ant.",
  "前の話"
 ],
 "goChapter": [
  "Ir para {title} — {volume}",
  "Go to {title} — {volume}",
  "Aller à {title} — {volume}",
  "Ir a {title} — {volume}",
  "Ir para {title} — {volume}",
  "{title}へ移動 — {volume}"
 ],
 "noChapterDirection": [
  "Sem capítulo nessa direção",
  "No chapter in this direction",
  "Aucun chapitre dans ce sens",
  "No hay capítulo en esa dirección",
  "Sem capítulo nesse sentido",
  "この方向には話がありません"
 ],
 "noVolumeDirection": [
  "Sem volume nessa direção",
  "No volume in this direction",
  "Aucun tome dans ce sens",
  "No hay volumen en esa dirección",
  "Sem volume nesse sentido",
  "この方向には巻がありません"
 ],
 "endAvailable": [
  "Fim das páginas disponíveis.",
  "End of available pages.",
  "Fin des pages disponibles.",
  "Fin de las páginas disponibles.",
  "Fim das páginas disponíveis.",
  "公開済みページはここまでです。"
 ],
 "continueChapter": [
  "Continuar · {title}",
  "Continue · {title}",
  "Continuer · {title}",
  "Continuar · {title}",
  "Continuar · {title}",
  "続き・{title}"
 ],
 "offlineBookmarkCopied": [
  "Marcador copiado para este arquivo.",
  "Bookmark copied for this file.",
  "Marque-page copié pour ce fichier.",
  "Marcador copiado para este archivo.",
  "Marcador copiado para este ficheiro.",
  "このファイル用のしおりをコピーしました。"
 ],
 "linkCopied": [
  "Link copiado.",
  "Link copied.",
  "Lien copié.",
  "Enlace copiado.",
  "Ligação copiada.",
  "リンクをコピーしました。"
 ],
 "selectCopy": [
  "Selecione e copie o endereço.",
  "Select and copy the address.",
  "Sélectionnez et copiez l’adresse.",
  "Selecciona y copia la dirección.",
  "Selecione e copie o endereço.",
  "アドレスを選択してコピーしてください。"
 ],
 "saved": [
  "Obra salva",
  "Series saved",
  "Œuvre enregistrée",
  "Obra guardada",
  "Obra guardada",
  "作品を保存しました"
 ],
 "removed": [
  "Removida dos salvos",
  "Removed from saved",
  "Retirée des favoris",
  "Eliminada de guardados",
  "Removida dos guardados",
  "保存済みから削除しました"
 ],
 "saveFailed": [
  "Não foi possível salvar a preferência neste navegador.",
  "The preference could not be saved in this browser.",
  "Impossible d’enregistrer la préférence dans ce navigateur.",
  "No se pudo guardar la preferencia en este navegador.",
  "Não foi possível guardar a preferência neste navegador.",
  "このブラウザーに設定を保存できませんでした。"
 ],
 "manifestInvalid": [
  "manifesto inválido",
  "invalid manifest",
  "manifeste invalide",
  "manifiesto no válido",
  "manifesto inválido",
  "マニフェストが無効です"
 ],
 "libraryError": [
  "Não deu para abrir a estante. {detail}",
  "The library could not be opened. {detail}",
  "Impossible d’ouvrir la bibliothèque. {detail}",
  "No se pudo abrir la biblioteca. {detail}",
  "Não foi possível abrir a biblioteca. {detail}",
  "本棚を開けませんでした。{detail}"
 ],
 "pagesLeafSummary": [
  "{leaves} · {pages}",
  "{leaves} · {pages}",
  "{leaves} · {pages}",
  "{leaves} · {pages}",
  "{leaves} · {pages}",
  "{leaves}・{pages}"
 ],
 "factsSummary": [
  "{volumes} · {chapters} · {leaves}",
  "{volumes} · {chapters} · {leaves}",
  "{volumes} · {chapters} · {leaves}",
  "{volumes} · {chapters} · {leaves}",
  "{volumes} · {chapters} · {leaves}",
  "{volumes}・{chapters}・{leaves}"
 ],
 "releasePending": [
  "Esta tradução ainda está em preparação.",
  "This translation is still in preparation.",
  "Cette traduction est encore en préparation.",
  "Esta traducción aún está en preparación.",
  "Esta tradução ainda está em preparação.",
  "この翻訳版は準備中です。"
 ],
 "comments": [
  "Comentários",
  "Comments",
  "Commentaires",
  "Comentarios",
  "Comentários",
  "コメント"
 ],
 "terms": [
  "Termos de uso",
  "Terms of use",
  "Conditions d’utilisation",
  "Términos de uso",
  "Termos de utilização",
  "利用規約"
 ],
 "privacy": [
  "Privacidade",
  "Privacy",
  "Confidentialité",
  "Privacidad",
  "Privacidade",
  "プライバシー"
 ],
 "termsPrivacy": [
  "Termos e privacidade",
  "Terms and privacy",
  "Conditions et confidentialité",
  "Términos y privacidad",
  "Termos e privacidade",
  "利用規約とプライバシー"
 ],
 "privacyText1": [
  "Esta é a edição digital de APEX, um mangá brasileiro independente.",
  "This is the digital edition of APEX, an independent Brazilian manga.",
  "Voici l’édition numérique d’APEX, un manga brésilien indépendant.",
  "Esta es la edición digital de APEX, un manga brasileño independiente.",
  "Esta é a edição digital de APEX, um manga brasileiro independente.",
  "本サイトは、ブラジルの自主制作漫画『APEX』の電子版です。"
 ],
 "privacyText2": [
  "O leitor guarda o progresso, a marcação de obra salva e o tema no navegador. Não há conta ou comentários neste leitor, e ele não pede seu e-mail.",
  "The reader stores reading progress, saved-series status and theme in your browser. This reader has no accounts or comments and does not ask for your email address.",
  "Le lecteur enregistre la progression de lecture, l’état des œuvres enregistrées et le thème dans votre navigateur. Il ne comporte ni compte ni commentaires et ne demande pas votre adresse e-mail.",
  "El lector guarda el progreso, el estado de la obra guardada y el tema en tu navegador. No hay cuentas ni comentarios en este lector y no te pide tu correo electrónico.",
  "O leitor guarda o progresso, a indicação de obra guardada e o tema no navegador. Este leitor não tem contas nem comentários, e não solicita o seu endereço de e-mail.",
  "リーダーは、読書の進捗、作品の保存状態、テーマをブラウザーに保存します。アカウント機能やコメント機能はなく、メールアドレスの入力も求めません。"
 ],
 "privacyText3": [
  "A hospedagem pode processar dados técnicos da conexão para disponibilizar o site.",
  "The hosting provider may process technical connection data to make the site available.",
  "L’hébergeur peut traiter des données techniques de connexion afin de rendre le site accessible.",
  "El proveedor de alojamiento puede tratar datos técnicos de conexión para ofrecer el sitio.",
  "O fornecedor de alojamento pode tratar dados técnicos da ligação para disponibilizar o sítio.",
  "サイトを提供するため、ホスティング事業者が接続に関する技術的データを処理する場合があります。"
 ],
 "chapterList": [
  "Lista de capítulos",
  "Chapter list",
  "Liste des chapitres",
  "Lista de capítulos",
  "Lista de capítulos",
  "話一覧"
 ],
 "chapterPagination": [
  "Paginação dos capítulos",
  "Chapter pagination",
  "Pagination des chapitres",
  "Paginación de capítulos",
  "Paginação dos capítulos",
  "話一覧のページ切り替え"
 ],
 "chapterListPrev": [
  "Página anterior da lista",
  "Previous list page",
  "Page précédente de la liste",
  "Página anterior de la lista",
  "Página anterior da lista",
  "一覧の前のページ"
 ],
 "chapterListNext": [
  "Próxima página da lista",
  "Next list page",
  "Page suivante de la liste",
  "Página siguiente de la lista",
  "Página seguinte da lista",
  "一覧の次のページ"
 ],
 "close": [
  "Fechar",
  "Close",
  "Fermer",
  "Cerrar",
  "Fechar",
  "閉じる"
 ]
};
const titles={
 "c1": [
  "Cinquenta e três",
  "Fifty-Three",
  "Cinquante-trois",
  "Cincuenta y tres",
  "Cinquenta e três",
  "五十三"
 ],
 "c2": [
  "Uma volta",
  "One Lap",
  "Un tour",
  "Una vuelta",
  "Uma volta",
  "一周"
 ],
 "c3": [
  "Uma coisa de cada vez",
  "One Thing at a Time",
  "Une chose à la fois",
  "Una cosa a la vez",
  "Uma coisa de cada vez",
  "ひとつずつ"
 ],
 "c4": [
  "O mesmo sábado",
  "The Same Saturday",
  "Le même samedi",
  "El mismo sábado",
  "O mesmo sábado",
  "同じ土曜日"
 ],
 "c5": [
  "O que custa uma volta",
  "What a Lap Costs",
  "Ce que coûte un tour",
  "Lo que cuesta una vuelta",
  "O que custa uma volta",
  "一周の代償"
 ],
 "c6": [
  "Mais de um kart",
  "More Than One Kart",
  "Plus d’un kart",
  "Más de un kart",
  "Mais de um kart",
  "カートは一台だけじゃない"
 ]
};
export const MESSAGE_KEYS=Object.freeze(Object.keys(messages));
export function localeCode(code){return LOCALES.includes(code)?code:DEFAULT_LOCALE;}
const index=code=>LOCALES.indexOf(localeCode(code));
export function t(code,key,params={}){
 const row=messages[key];if(!row)throw new Error('Unknown translation key: '+key);
 return row[index(code)].replace(/\{([a-zA-Z]+)\}/g,(_,name)=>{
  if(!Object.hasOwn(params,name))throw new Error('Missing translation parameter: '+name);
  return String(params[name]);
 });
}
export function draftChapterTitle(code,id,original){
 if(!titles[id])return original;
 return titles[id][index(code)];
}
export const number=(code,n)=>new Intl.NumberFormat(localeCode(code)).format(n);
const noun={
 'pt-BR':{volume:['volume','volumes'],chapter:['capítulo','capítulos'],page:['página','páginas'],leaf:['folha','folhas']},
 en:{volume:['volume','volumes'],chapter:['chapter','chapters'],page:['page','pages'],leaf:['leaf','leaves']},
 fr:{volume:['tome','tomes'],chapter:['chapitre','chapitres'],page:['page','pages'],leaf:['feuillet','feuillets']},
 es:{volume:['volumen','volúmenes'],chapter:['capítulo','capítulos'],page:['página','páginas'],leaf:['hoja','hojas']},
 'pt-PT':{volume:['volume','volumes'],chapter:['capítulo','capítulos'],page:['página','páginas'],leaf:['folha','folhas']}
};
export function quantity(code,kind,n){if(localeCode(code)==='ja-JP'){const units={volume:'巻',chapter:'話',page:'ページ',leaf:'枚'};if(!units[kind])throw Error('Unknown count kind');return number(code,n)+units[kind];}const pair=noun[localeCode(code)][kind];if(!pair)throw Error('Unknown count kind');return number(code,n)+' '+pair[new Intl.PluralRules(localeCode(code)).select(n)==='one'?0:1];}
export function facts(code,{volumes,chapters,leaves}){return t(code,'factsSummary',{volumes:quantity(code,'volume',volumes),chapters:quantity(code,'chapter',chapters),leaves:quantity(code,'leaf',leaves)});}
const hex=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
const stablePageId=(v,p)=>v.id+'/'+p.id;
/** Catalogue is built from reviewed assets only, never from localStorage. */
export function editionReady(code,catalog,manifest,sourceFingerprint){
 const locale=localeCode(code);if(locale===DEFAULT_LOCALE)return code===DEFAULT_LOCALE;
 const e=catalog?.editions?.[locale];
 if(!e||e.status!=='approved'||e.sourceSha256!==sourceFingerprint||!hex(sourceFingerprint)||e.locale!==locale||!hex(e.manifestSha256)||!/^editions\/(en|fr|es|pt-PT|ja-JP)\/manifest\.json$/.test(e.manifestPath)||e.manifestPath!=='editions/'+locale+'/manifest.json')return false;
 if(!e.pages||!e.chapterTitles)return false;
 const expected=manifest.volumes.flatMap(v=>v.pages.map(p=>stablePageId(v,p)));
 const chapters=manifest.volumes.flatMap(v=>v.chapters.map(c=>v.id+'/'+c.id));
 if(Object.keys(e.pages).length!==expected.length||Object.keys(e.chapterTitles).length!==chapters.length)return false;
 return expected.every(id=>hex(e.pages[id]?.assetSha256)&&e.pages[id]?.status==='approved'&&typeof e.pages[id]?.alt==='string'&&e.pages[id].alt.trim().length>0)&&chapters.every(id=>typeof e.chapterTitles[id]==='string'&&e.chapterTitles[id].trim().length>0);
}
export function selectEdition(requested,catalog,manifest,sourceFingerprint){
 if(!LOCALES.includes(requested))return {locale:DEFAULT_LOCALE,available:false,reason:'unknown'};
 if(!editionReady(requested,catalog,manifest,sourceFingerprint))return {locale:DEFAULT_LOCALE,available:false,reason:'pending'};
 return {locale:requested,available:true,manifestPath:requested===DEFAULT_LOCALE?'manifest.json':catalog.editions[requested].manifestPath};
}
/** Static controls opt into translation. Targets must be text-only spans, so SVGs and event listeners survive. */
export function applyStatic(root,locale){
 const safe=localeCode(locale);
 for(const node of root.querySelectorAll('[data-i18n]'))node.textContent=t(safe,node.dataset.i18n);
 for(const attr of ['aria-label','title','placeholder','alt']){
  for(const node of root.querySelectorAll('[data-i18n-'+attr+']'))node.setAttribute(attr,t(safe,node.getAttribute('data-i18n-'+attr)));
 }
 const doc=root.ownerDocument??root;doc.documentElement?.setAttribute('lang',safe);
}

/** Validate an already SHA-verified manifest against the base edition and release approval.
 * The build pipeline must additionally hash every actual file; only then emit approval catalog. */
export function validateLocalizedManifest(locale,translated,source,catalog,sourceFingerprint,manifestSha){
 if(locale===DEFAULT_LOCALE)return translated===source;
 if(!editionReady(locale,catalog,source,sourceFingerprint))return false;
 const e=catalog.editions[locale];
 if(manifestSha!==e.manifestSha256||translated.locale!==locale||translated.readingDirection!==source.readingDirection||translated.volumes?.length!==source.volumes.length)return false;
 // Locale releases share logical reading identity, not physical filenames.
 if((translated.progressId??translated.editionId)!==(source.progressId??source.editionId))return false;
 return source.volumes.every((v,i)=>{
  const w=translated.volumes[i];if(!w||w.id!==v.id||w.ordinal!==v.ordinal||w.pages?.length!==v.pages.length||w.chapters?.length!==v.chapters.length)return false;
  if(!v.chapters.every((c,j)=>{const d=w.chapters[j];return d?.id===c.id&&d.firstPageId===c.firstPageId&&d.lastPageId===c.lastPageId&&d.title===e.chapterTitles[v.id+'/'+c.id]}))return false;
  return v.pages.every((p,j)=>{const q=w.pages[j],a=e.pages[stablePageId(v,p)];return q?.id===p.id&&q.ordinal===p.ordinal&&q.kind===p.kind&&q.layout===p.layout&&q.chapterId===p.chapterId&&q.displayNumber===p.displayNumber&&q.alt===a.alt&&Array.isArray(q.variants)&&q.variants.length>0&&q.variants.every(x=>hex(x.sha256)&&Array.isArray(a.variantHashes)&&a.variantHashes.includes(x.sha256))&&q.variants.some(x=>x.sha256===a.assetSha256);});
 });
}
export const EMPTY_RELEASE_CATALOG=Object.freeze({editions:Object.freeze({})});
export function sourceKey(source){return Object.keys(messages).find(k=>messages[k][0]===source&&!source.includes('{'));}
