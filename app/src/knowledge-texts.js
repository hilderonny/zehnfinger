// Wissenstexte (decision 0049): 30 child-friendly texts in 6 topics, written by Claude, checked by the owner. Pure data.
// Source of the wording: plans/M11-texts/texts.md (copied unchanged).

/** @typedef {{id: string, title: string, text: string}} KnowledgeText */
/** @typedef {{id: string, name: string, icon: string, texts: KnowledgeText[]}} KnowledgeTopic */

/** @type {KnowledgeTopic[]} */
export const KNOWLEDGE_TOPICS = [
  { id: 'tiere', name: 'Tiere', icon: '🐋', texts: [
    { id: 'blauwal', title: 'Der Blauwal',
      text: 'Der Blauwal ist das größte Tier, das je auf der Erde gelebt hat. Er kann über dreißig Meter lang werden und so viel wiegen wie zwanzig Elefanten. Trotzdem frisst er winzige Krebse, die Krill heißen. Davon schluckt er an einem Tag mehrere Tonnen. Sein Herz allein wiegt etwa so viel wie zwei erwachsene Männer.' },
    { id: 'bienen', title: 'Honigbienen',
      text: 'Honigbienen leben in großen Völkern mit vielen tausend Tieren. Jedes Volk hat eine Königin, die Eier legt. Die Arbeiterinnen sammeln Nektar und Blütenstaub. Mit einem Tanz zeigen sie den anderen Bienen, wo es gute Blüten gibt. Für ein Glas Honig fliegen die Bienen zusammen so weit, dass es mehr als zweimal um die Erde reichen würde.' },
    { id: 'krake', title: 'Der Krake',
      text: 'Ein Krake hat acht Arme mit vielen Saugnäpfen. Er hat drei Herzen und blaues Blut. Kraken sind sehr schlau. Sie können Gläser aufdrehen und sich Wege merken. Wenn Gefahr droht, wechseln sie blitzschnell die Farbe oder spritzen eine dunkle Tinte ins Wasser. Dann verschwinden sie in der Wolke und sind weg.' },
    { id: 'pinguine', title: 'Pinguine',
      text: 'Pinguine sind Vögel, die nicht fliegen können. Dafür sind sie ausgezeichnete Schwimmer, denn ihre Flügel sind zu Flossen geworden. Fast alle Pinguine leben auf der Südhalbkugel der Erde. Der Kaiserpinguin brütet im eisigen Winter der Antarktis. Das Männchen hält das Ei auf seinen Füßen warm und frisst dabei wochenlang nichts.' },
    { id: 'fledermaeuse', title: 'Fledermäuse',
      text: 'Fledermäuse sind die einzigen Säugetiere, die richtig fliegen können. Die meisten jagen in der Nacht. Dabei rufen sie sehr hohe Töne, die wir Menschen nicht hören. Das Echo verrät ihnen, wo Insekten fliegen und wo Hindernisse sind. Am Tag schlafen sie kopfüber hängend in Höhlen, auf Dachböden oder in hohlen Bäumen. Im Winter halten viele Fledermäuse Winterschlaf.' },
  ] },
  { id: 'weltall', name: 'Weltall', icon: '🪐', texts: [
    { id: 'sonne', title: 'Die Sonne',
      text: 'Die Sonne ist ein Stern, also eine riesige Kugel aus heißem Gas. Sie ist so groß, dass mehr als eine Million Erden hineinpassen würden. Ihr Licht braucht etwa acht Minuten, bis es bei uns ankommt. Ohne die Sonne gäbe es kein Leben auf der Erde, denn sie schenkt uns Licht und Wärme. Schau aber niemals direkt in die Sonne, das schadet den Augen.' },
    { id: 'mond', title: 'Der Mond',
      text: 'Der Mond kreist um die Erde. Für eine Runde braucht er knapp einen Monat. Er leuchtet nicht selbst, sondern wird von der Sonne angestrahlt. Deshalb sehen wir ihn mal als schmale Sichel und mal als runde Scheibe. Im Jahr neunzehnhundertneunundsechzig betraten zum ersten Mal Menschen den Mond. Ihre Fußspuren sind wohl noch heute dort, weil es auf dem Mond keinen Wind gibt.' },
    { id: 'planeten', title: 'Die Planeten',
      text: 'Acht Planeten kreisen um unsere Sonne. Merkur ist ihr am nächsten, Neptun ist am weitesten entfernt. Die Erde ist der dritte Planet. Jupiter ist der größte. Er ist so groß, dass alle anderen Planeten zusammen in ihn hineinpassen würden. Saturn erkennt man an seinen schönen Ringen. Sie bestehen aus unzähligen Brocken aus Eis und Gestein.' },
    { id: 'raumstation', title: 'Die Raumstation',
      text: 'Die Internationale Raumstation fliegt in etwa vierhundert Kilometern Höhe um die Erde. Sie umrundet unseren Planeten in ungefähr anderthalb Stunden. Die Astronauten an Bord sehen deshalb jeden Tag etwa sechzehn Sonnenaufgänge. Weil dort alles schwebt, schlafen sie in Schlafsäcken, die an der Wand befestigt sind. Auch Wasser schwebt als zitternde Kugel durch die Luft.' },
    { id: 'sternschnuppen', title: 'Sternschnuppen',
      text: 'Eine Sternschnuppe ist gar kein Stern. Es ist ein kleines Stück Gestein aus dem All, oft nicht größer als ein Sandkorn. Wenn es sehr schnell in die Lufthülle der Erde rast, wird es so heiß, dass es verglüht. Dabei sehen wir einen hellen Streifen am Himmel. Im August kann man in klaren Nächten besonders viele Sternschnuppen sehen.' },
  ] },
  { id: 'koerper', name: 'Körper', icon: '🫀', texts: [
    { id: 'herz', title: 'Das Herz',
      text: 'Das Herz ist ein Muskel, ungefähr so groß wie deine Faust. Es pumpt das Blut durch den ganzen Körper. Das Blut bringt Sauerstoff und Nährstoffe zu allen Teilen des Körpers. Bei Kindern schlägt das Herz in Ruhe etwa achtzig Mal in der Minute, beim Rennen noch viel schneller. Das Herz macht niemals Pause, solange wir leben.' },
    { id: 'knochen', title: 'Die Knochen',
      text: 'Ein erwachsener Mensch hat ungefähr zweihundert Knochen. Ein Baby hat sogar noch mehr, weil einige Knochen erst später zusammenwachsen. Der längste Knochen ist der Oberschenkelknochen. Die kleinsten Knochen sitzen im Ohr. Einer davon heißt Steigbügel und ist kleiner als ein Reiskorn. Wenn ein Knochen bricht, kann er wieder zusammenwachsen.' },
    { id: 'zaehne', title: 'Die Zähne',
      text: 'Kinder haben zwanzig Milchzähne. Ab etwa sechs Jahren fallen sie nach und nach aus, und darunter wachsen die bleibenden Zähne. Ein Erwachsener hat bis zu zweiunddreißig Zähne. Der Zahnschmelz ist der härteste Stoff im ganzen Körper. Trotzdem können Bakterien ihn angreifen, wenn wir viel Zucker essen. Deshalb putzen wir die Zähne zweimal am Tag.' },
    { id: 'gehirn', title: 'Das Gehirn',
      text: 'Das Gehirn steuert alles, was wir tun. Mit ihm denken, fühlen, sprechen und erinnern wir uns. Bei Erwachsenen wiegt es etwas mehr als eine Packung Mehl. Im Gehirn arbeiten Milliarden Nervenzellen, die sich ständig winzige Signale schicken. Auch im Schlaf ist das Gehirn fleißig. Es sortiert dann, was wir am Tag gelernt haben, zum Beispiel neue Tasten auf der Tastatur.' },
    { id: 'augen', title: 'Die Augen',
      text: 'Unsere Augen funktionieren ein wenig wie eine Kamera. Licht fällt durch die Pupille, das schwarze Loch in der Mitte des Auges. Im Dunkeln wird die Pupille groß, damit mehr Licht hineinkommt. Im Hellen wird sie klein. Hinten im Auge entsteht ein Bild, das auf dem Kopf steht. Erst das Gehirn dreht es richtig herum. Wir blinzeln viele tausend Mal am Tag.' },
  ] },
  { id: 'natur', name: 'Erde und Natur', icon: '🌋', texts: [
    { id: 'vulkane', title: 'Vulkane',
      text: 'Tief unter der Erdoberfläche ist es so heiß, dass Gestein schmilzt. Dieses flüssige Gestein heißt Magma. Bei einem Vulkan drückt es sich durch Spalten nach oben. Kommt es aus dem Berg heraus, nennt man es Lava. Sie kann über tausend Grad heiß sein. Wenn die Lava abkühlt, wird sie wieder zu festem Stein. So sind viele Inseln entstanden, zum Beispiel Island und Hawaii.' },
    { id: 'regenbogen', title: 'Der Regenbogen',
      text: 'Ein Regenbogen entsteht, wenn die Sonne scheint und es gleichzeitig regnet. Das Sonnenlicht sieht weiß aus, besteht aber aus vielen Farben. In den Regentropfen wird das Licht gebrochen und in seine Farben zerlegt. Dann sehen wir Rot, Orange, Gelb, Grün, Blau und Violett. Einen Regenbogen siehst du nur, wenn die Sonne hinter dir steht.' },
    { id: 'baeume', title: 'Bäume',
      text: 'Bäume sind die größten Pflanzen der Welt. Mit ihren Wurzeln holen sie Wasser aus dem Boden. Ihre Blätter nutzen das Sonnenlicht, um daraus Nahrung herzustellen. Dabei geben sie Sauerstoff ab, den wir zum Atmen brauchen. An den Jahresringen im Stamm kann man sehen, wie alt ein Baum ist. Manche Bäume werden mehrere tausend Jahre alt.' },
    { id: 'gewitter', title: 'Gewitter',
      text: 'Bei einem Gewitter laden sich Wolken elektrisch auf. Ein Blitz ist ein riesiger elektrischer Funke, heißer als die Oberfläche der Sonne. Die Luft um den Blitz dehnt sich so schnell aus, dass es knallt. Das ist der Donner. Weil Licht schneller ist als Schall, sehen wir den Blitz zuerst. Zählst du die Sekunden bis zum Donner und teilst durch drei, weißt du ungefähr, wie viele Kilometer das Gewitter entfernt ist.' },
    { id: 'meer', title: 'Das Meer',
      text: 'Mehr als zwei Drittel der Erde sind mit Meer bedeckt. Darum sieht unser Planet aus dem All blau aus. Das Meerwasser ist salzig, deshalb können wir es nicht trinken. Die tiefste Stelle liegt im Pazifik und ist fast elf Kilometer tief. Dort ist es stockdunkel und eiskalt. Trotzdem leben dort seltsame Tiere, von denen viele noch gar nicht erforscht sind.' },
  ] },
  { id: 'erfindungen', name: 'Erfindungen', icon: '💡', texts: [
    { id: 'buchdruck', title: 'Der Buchdruck',
      text: 'Früher mussten Bücher mit der Hand abgeschrieben werden. Das dauerte oft viele Monate. Um vierzehnhundertfünfzig erfand Johannes Gutenberg in Mainz eine neue Art, Bücher zu drucken. Er benutzte einzelne Buchstaben aus Metall, die man immer wieder neu zusammensetzen konnte. So wurden Bücher billiger, und viel mehr Menschen konnten lesen lernen.' },
    { id: 'tastatur', title: 'Die Tastatur',
      text: 'Bevor es Computer gab, schrieb man mit der Schreibmaschine. Bei jedem Anschlag schlug ein kleiner Hebel mit einem Buchstaben auf ein Farbband und das Papier. Die Anordnung der Buchstaben auf deiner Tastatur stammt noch aus dieser Zeit. Weil im Deutschen das Z viel häufiger ist als das Y, liegt es oben in der ersten Reihe. Die ersten sechs Buchstaben dieser Reihe ergeben deshalb QWERTZ.' },
    { id: 'telefon', title: 'Das Telefon',
      text: 'Mit dem Telefon kann man mit Menschen sprechen, die weit weg sind. Alexander Graham Bell meldete es vor ungefähr hundertfünfzig Jahren als seine Erfindung an. Schon vorher hatte der Deutsche Philipp Reis ein Gerät gebaut, das Töne übertragen konnte. Die ersten Telefone hatten eine Kurbel und hingen an der Wand. Heute tragen wir kleine Telefone in der Tasche, die auch Fotos machen.' },
    { id: 'fahrrad', title: 'Das Fahrrad',
      text: 'Das erste Fahrrad hatte keine Pedale. Karl Drais erfand es im Jahr achtzehnhundertsiebzehn in Mannheim. Man saß darauf und stieß sich mit den Füßen vom Boden ab. Man nannte es Laufmaschine oder Draisine. Erst später kamen Pedale, Kette und Bremsen dazu. Heute ist das Fahrrad sehr beliebt, denn es braucht kein Benzin und hält fit.' },
    { id: 'computer', title: 'Der Computer',
      text: 'Die ersten Computer waren so groß wie ein ganzes Zimmer. Einen der ersten, der wirklich funktionierte, baute Konrad Zuse im Jahr neunzehnhunderteinundvierzig in Berlin. Heute steckt in jedem Handy ein Computer, der viel schneller rechnet als diese Riesen. Computer kennen eigentlich nur zwei Zeichen, eins und null. Daraus setzen sie alles zusammen, Bilder, Musik und Texte.' },
  ] },
  { id: 'frueher', name: 'Früher', icon: '🏰', texts: [
    { id: 'dinosaurier', title: 'Dinosaurier',
      text: 'Vor vielen Millionen Jahren lebten auf der Erde die Dinosaurier. Manche waren riesig und fraßen Pflanzen, andere waren schnelle Jäger. Der Tyrannosaurus hatte Zähne so lang wie Bananen. Vor etwa sechsundsechzig Millionen Jahren starben die Dinosaurier aus, wahrscheinlich nach dem Einschlag eines großen Asteroiden. Die Vögel stammen von ihnen ab.' },
    { id: 'pyramiden', title: 'Die Pyramiden',
      text: 'Die alten Ägypter bauten vor über viertausend Jahren riesige Pyramiden. Sie waren Grabmäler für ihre Könige, die Pharaonen. Die größte ist die Cheops-Pyramide. Sie besteht aus über zwei Millionen Steinblöcken, viele davon schwerer als ein Auto. Tausende Arbeiter halfen beim Bau. Wie genau sie die schweren Steine nach oben brachten, wird bis heute erforscht.' },
    { id: 'ritter', title: 'Ritter und Burgen',
      text: 'Im Mittelalter lebten Ritter auf Burgen. Eine Burg hatte dicke Mauern, Türme und oft einen Graben mit Wasser. Eine Rüstung aus Metall war schwer, aber die Ritter konnten sich darin trotzdem gut bewegen. Schon als Kinder lernten zukünftige Ritter reiten und kämpfen. Zuerst dienten sie als Page, später als Knappe. Erst danach wurden sie zum Ritter geschlagen.' },
    { id: 'roemer', title: 'Die Römer',
      text: 'Vor etwa zweitausend Jahren herrschten die Römer über ein riesiges Reich. Es reichte bis in das Gebiet, das heute Deutschland ist. Die Römer bauten gerade Straßen, Brücken und Wasserleitungen. Städte wie Köln, Trier und Augsburg wurden von ihnen gegründet. Die Römer sprachen Latein. Viele unserer Wörter stammen davon ab, zum Beispiel Fenster und Mauer.' },
    { id: 'wikinger', title: 'Die Wikinger',
      text: 'Die Wikinger lebten vor mehr als tausend Jahren im Norden Europas. Sie waren geschickte Seefahrer und bauten schnelle Schiffe aus Holz. Mit ihnen fuhren sie bis nach Island, Grönland und sogar nach Amerika. Viele Wikinger waren Bauern, Händler und Handwerker. Hörner an den Helmen hatten sie übrigens nicht, das ist eine Erfindung aus späterer Zeit.' },
  ] },
];

/** All texts in list order. */
export const KNOWLEDGE_TEXTS = KNOWLEDGE_TOPICS.flatMap((topic) => topic.texts);

/** @type {Record<string, KnowledgeText>} */
export const KNOWLEDGE_BY_ID = Object.fromEntries(KNOWLEDGE_TEXTS.map((text) => [text.id, text]));

/** Topic of a text. @param {string} id @returns {KnowledgeTopic|undefined} */
export const topicOf = (id) => KNOWLEDGE_TOPICS.find((topic) => topic.texts.some((text) => text.id === id));

/**
 * Next text after id in list order: the first not collected one after it (wrapping), else the one right after it.
 * @param {string} id
 * @param {string[]} collected
 * @returns {KnowledgeText}
 */
export function nextKnowledgeText(id, collected) {
  const start = KNOWLEDGE_TEXTS.findIndex((text) => text.id === id);
  /** @param {number} n */
  const after = (n) => KNOWLEDGE_TEXTS[(start + n) % KNOWLEDGE_TEXTS.length];
  for (let n = 1; n <= KNOWLEDGE_TEXTS.length; n += 1) if (!collected.includes(after(n).id)) return after(n);
  return after(1);
}
