export type Lang = 'en' | 'de'

export interface KidsPoint {
  icon: string
  title: string
  text: string
}

export interface KidsText {
  title: string
  size: string
  intro: string
  points: KidsPoint[]
  tryIt: string[]
  funFact: string
  words: [string, string][]
}

export const UI: Record<Lang, Record<string, string>> = {
  en: {
    kids: 'Explained for kids',
    kidsMode: 'Kids mode',
    howSmall: 'How small?',
    tryIt: 'Try it!',
    how: 'How it works',
    funFact: 'Did you know?',
    words: 'Word box',
    read: 'Read aloud',
    stop: 'Stop',
    done: 'All done – great job! 🎉 Zoom in to the next level.',
    doneLast: 'All done – you are a magnet expert now! 🏆',
  },
  de: {
    kids: 'Für Kinder erklärt',
    kidsMode: 'Kinder-Modus',
    howSmall: 'Wie klein?',
    tryIt: 'Probier’s aus!',
    how: 'So funktioniert es',
    funFact: 'Wusstest du?',
    words: 'Wörterkiste',
    read: 'Vorlesen',
    stop: 'Stopp',
    done: 'Alles geschafft – super gemacht! 🎉 Zoom jetzt in die nächste Stufe.',
    doneLast: 'Alles geschafft – jetzt bist du Magnet-Profi! 🏆',
  },
}

export const KIDS: Record<string, Record<Lang, KidsText>> = {
  magnet: {
    en: {
      title: 'A magnet has two ends: North and South',
      size: 'About as big as your hand (10 cm).',
      intro:
        'Every magnet has a North pole (red) and a South pole (blue). Around the magnet there is an invisible “force zone”. We call it the magnetic field. You can’t see it – but iron filings and compass needles can feel it!',
      points: [
        { icon: '🧲', title: 'Opposites attract', text: 'North and South pull towards each other. North and North push each other away – and so do South and South.' },
        {
          icon: '➰',
          title: 'Field lines',
          text: 'The lines show the path of the invisible force. They come out of the North pole and go back into the South pole. Inside the magnet they go on – so every line is a loop without an end. Field lines never cross.',
        },
        {
          icon: '🧭',
          title: 'The compass',
          text: 'A compass needle is a tiny magnet. Its red tip always follows the field lines. That is how a compass finds north on Earth – because the Earth itself is a giant magnet!',
        },
        {
          icon: '💪',
          title: 'Stronger up close',
          text: 'Near the poles the lines are crowded together: the force is strong. Far away they spread out: the force is weak. Place the compass in different spots and watch the number change.',
        },
        {
          icon: '🧲',
          title: 'The horseshoe magnet',
          text: 'Bend a bar magnet into a U and you get a horseshoe magnet. Now North and South sit right next to each other. The field lines jump across the short gap between the two ends – so the force there is extra strong. Great for picking up nails!',
        },
        {
          icon: '🔍',
          title: 'What is inside?',
          text: 'A magnet is full of tiny arrows that all point from S to N. We will zoom in and find out what these arrows are!',
        },
      ],
      tryIt: [
        'Tap on different spots around the magnet to put the compass there. Where does the red tip point?',
        'Tap “Iron filings” – this is what you see when you sprinkle iron dust on paper above a magnet.',
        'Turn on “X-ray”: inside the magnet, all the little arrows point the same way!',
        'Tap “Horseshoe”: where is the field strongest? Tap around to find out.',
      ],
      funFact:
        'The Earth is a giant magnet. Its magnetic field protects us from dangerous particles from the Sun – and it makes the colourful Northern Lights in the sky!',
      words: [
        ['Magnetic field', 'the invisible zone around a magnet where it can push or pull'],
        ['Pole', 'an end of a magnet, where the force is strongest'],
        ['Field line', 'a line that shows which way a compass needle would point'],
        ['Horseshoe magnet', 'a magnet bent into a U, so both poles are close together'],
      ],
    },
    de: {
      title: 'Ein Magnet hat zwei Enden: Nordpol und Südpol',
      size: 'Etwa so groß wie deine Hand (10 cm).',
      intro:
        'Jeder Magnet hat einen Nordpol (rot) und einen Südpol (blau). Um den Magneten herum gibt es eine unsichtbare „Kraftzone“. Wir nennen sie Magnetfeld. Du kannst es nicht sehen – aber Eisenspäne und Kompassnadeln spüren es!',
      points: [
        { icon: '🧲', title: 'Gegensätze ziehen sich an', text: 'Nordpol und Südpol ziehen sich an. Nordpol und Nordpol stoßen sich ab – Südpol und Südpol auch.' },
        {
          icon: '➰',
          title: 'Feldlinien',
          text: 'Die Linien zeigen den Weg der unsichtbaren Kraft. Sie kommen aus dem Nordpol heraus und laufen in den Südpol zurück. Im Inneren des Magneten geht es weiter – so ist jede Linie eine Schleife ohne Ende. Feldlinien kreuzen sich nie.',
        },
        {
          icon: '🧭',
          title: 'Der Kompass',
          text: 'Eine Kompassnadel ist ein winziger Magnet. Ihre rote Spitze folgt immer den Feldlinien. So findet ein Kompass auf der Erde den Norden – denn die Erde selbst ist ein riesiger Magnet!',
        },
        {
          icon: '💪',
          title: 'Nah dran ist es stärker',
          text: 'In der Nähe der Pole liegen die Linien dicht beieinander: Die Kraft ist stark. Weiter weg liegen sie weit auseinander: Die Kraft ist schwach. Setz den Kompass an verschiedene Stellen und schau, wie sich die Zahl ändert.',
        },
        {
          icon: '🧲',
          title: 'Der Hufeisenmagnet',
          text: 'Biegt man einen Stabmagneten zu einem U, bekommt man einen Hufeisenmagneten. Jetzt liegen Nordpol und Südpol direkt nebeneinander. Die Feldlinien springen über die kurze Lücke zwischen den beiden Enden – deshalb ist die Kraft dort besonders stark. Super zum Hochheben von Nägeln!',
        },
        {
          icon: '🔍',
          title: 'Was ist da drin?',
          text: 'Ein Magnet ist voller winziger Pfeile, die alle von S nach N zeigen. Wir zoomen hinein und finden heraus, was diese Pfeile sind!',
        },
      ],
      tryIt: [
        'Tippe auf verschiedene Stellen rund um den Magneten, um den Kompass dorthin zu setzen. Wohin zeigt die rote Spitze?',
        'Tippe auf „Iron filings“ (Eisenspäne) – so sieht es aus, wenn man Eisenpulver auf ein Blatt über einem Magneten streut.',
        'Schalte „X-ray“ (Röntgenblick) ein: Im Magneten zeigen alle kleinen Pfeile in dieselbe Richtung!',
        'Tippe auf „Horseshoe“ (Hufeisen): Wo ist das Feld am stärksten? Tippe herum und finde es heraus.',
      ],
      funFact:
        'Die Erde ist ein riesiger Magnet. Ihr Magnetfeld schützt uns vor gefährlichen Teilchen von der Sonne – und es sorgt für die bunten Polarlichter am Himmel!',
      words: [
        ['Magnetfeld', 'die unsichtbare Zone um einen Magneten, in der er ziehen oder drücken kann'],
        ['Pol', 'ein Ende des Magneten, wo die Kraft am stärksten ist'],
        ['Feldlinie', 'eine Linie, die zeigt, wohin eine Kompassnadel zeigen würde'],
        ['Hufeisenmagnet', 'ein zu einem U gebogener Magnet – beide Pole liegen nah beieinander'],
      ],
    },
  },

  domains: {
    en: {
      title: 'Inside iron: teams of tiny magnets',
      size: 'As thin as a hair (0.1 mm) – you need a microscope to see this.',
      intro:
        'Iron is full of billions of tiny magnets. They form teams, called domains. In one team everybody points the same way: the red team points up, the blue team points down. When the teams point in different directions, they cancel each other out – and the iron is not a magnet.',
      points: [
        {
          icon: '👥',
          title: 'Teams (domains)',
          text: 'Each tiny magnet likes to point the same way as its neighbours – like friends who copy each other. That is why big areas of the same colour grow.',
        },
        {
          icon: '🔥',
          title: 'Too hot = chaos',
          text: 'Heat makes the tiny magnets wiggle. Above a special temperature, the Curie point, they wiggle so much that the teams fall apart. For iron that is 770 °C! A red-hot iron nail is not magnetic.',
        },
        { icon: '❄️', title: 'Cooling down', text: 'When the iron cools down again, small teams appear and grow bigger and bigger – just like in the simulation.' },
        {
          icon: '🧠',
          title: 'Magnets have a memory',
          text: 'Push the teams with a strong magnetic field and they all turn the same way. Switch the field off – most of them stay! That is how a nail becomes a magnet, and how old hard disks stored photos. The curve on the right shows this “memory loop”.',
        },
      ],
      tryIt: [
        'Press ❄ “Cool through the Curie point” and watch the teams form.',
        'Move the Temperature slider far to the right: everything gets mixed up, like a snowstorm.',
        'Press ↻ “Hysteresis loop” and watch red and blue take turns winning.',
      ],
      funFact:
        'You can make a magnet yourself: stroke an iron nail 20 times in the same direction with a magnet. You line up the teams inside – and the nail can pick up paper clips!',
      words: [
        ['Domain', 'a team area where all tiny magnets point the same way'],
        ['Curie point', 'the temperature where a magnet stops being a magnet'],
        ['Hysteresis', 'the “memory” of a magnet'],
      ],
    },
    de: {
      title: 'Im Eisen: Mannschaften aus winzigen Magneten',
      size: 'So dünn wie ein Haar (0,1 mm) – dafür brauchst du ein Mikroskop.',
      intro:
        'Eisen ist voll von Milliarden winziger Magnete. Sie bilden Mannschaften, die man Domänen nennt. In einer Mannschaft zeigen alle in dieselbe Richtung: Das rote Team zeigt nach oben, das blaue nach unten. Zeigen die Teams in verschiedene Richtungen, heben sie sich gegenseitig auf – und das Eisen ist kein Magnet.',
      points: [
        {
          icon: '👥',
          title: 'Mannschaften (Domänen)',
          text: 'Jeder winzige Magnet möchte in dieselbe Richtung zeigen wie seine Nachbarn – wie Freunde, die sich gegenseitig nachmachen. Deshalb wachsen große Flächen in derselben Farbe.',
        },
        {
          icon: '🔥',
          title: 'Zu heiß = Chaos',
          text: 'Wärme bringt die winzigen Magnete zum Zappeln. Über einer bestimmten Temperatur, dem Curie-Punkt, zappeln sie so stark, dass die Teams zerfallen. Bei Eisen sind das 770 °C! Ein glühender Eisennagel ist nicht magnetisch.',
        },
        { icon: '❄️', title: 'Abkühlen', text: 'Kühlt das Eisen wieder ab, entstehen kleine Teams, die immer größer werden – genau wie in der Simulation.' },
        {
          icon: '🧠',
          title: 'Magnete haben ein Gedächtnis',
          text: 'Schubst man die Teams mit einem starken Magnetfeld, drehen sich alle in dieselbe Richtung. Schaltet man das Feld ab, bleiben die meisten so! So wird ein Nagel zum Magneten – und so haben alte Festplatten Fotos gespeichert. Die Kurve rechts zeigt diese „Gedächtnis-Schleife“.',
        },
      ],
      tryIt: [
        'Drück auf ❄ „Cool through the Curie point“ (durch den Curie-Punkt abkühlen) und schau, wie sich die Teams bilden.',
        'Schieb den Regler „Temperature“ (Temperatur) ganz nach rechts: Alles wird durcheinandergewirbelt – wie ein Schneesturm.',
        'Drück auf ↻ „Hysteresis loop“ (Gedächtnis-Schleife) und beobachte, wie abwechselnd Rot und Blau gewinnt.',
      ],
      funFact:
        'Du kannst selbst einen Magneten bauen: Streich 20-mal in derselben Richtung mit einem Magneten über einen Eisennagel. Damit richtest du die Teams im Inneren aus – und der Nagel kann Büroklammern hochheben!',
      words: [
        ['Domäne', 'ein Team-Bereich, in dem alle winzigen Magnete in dieselbe Richtung zeigen'],
        ['Curie-Punkt', 'die Temperatur, bei der ein Magnet aufhört, ein Magnet zu sein'],
        ['Hysterese', 'das „Gedächtnis“ eines Magneten'],
      ],
    },
  },

  wall: {
    en: {
      title: 'Where two teams meet: the domain wall',
      size: 'About 1000 times thinner than a hair.',
      intro:
        'Between the red team and the blue team there is a border: the domain wall. But the arrows do not flip all at once. They turn slowly, step by step – like a stadium wave, or like sunflowers slowly turning to follow the sun.',
      points: [
        {
          icon: '🤝',
          title: 'Neighbours don’t like big differences',
          text: 'Each tiny magnet wants to point almost the same way as its neighbour. So the turn is shared by many atoms – in iron by more than 200 of them.',
        },
        {
          icon: '📏',
          title: 'But not too wide either',
          text: 'The iron crystal has favourite directions: up or down. Pointing sideways costs energy. So the wall can’t be too wide. The wall is a compromise between both wishes – just like when two friends want to play different games.',
        },
        { icon: '🚶', title: 'Walls can move', text: 'A magnetic field pushes the wall. The team that agrees with the field grows bigger. This is how a piece of iron becomes magnetic.' },
        {
          icon: '🪨',
          title: 'Stuck on bumps',
          text: 'Tiny mistakes in the crystal are like stones in the way. The wall gets stuck until the push is strong enough. That is why good magnets stay magnetic for years.',
        },
      ],
      tryIt: [
        'Move the “Applied field” slider to the right: the red team grows.',
        'With “Crystal defects” switched on, a small field is not enough – the wall gets stuck on a grey dot!',
        'Make “Anisotropy K” bigger: the wall gets thinner. Make “Exchange stiffness A” bigger: it gets wider.',
      ],
      funFact:
        'Scientists are building “racetrack memory”: data is stored as domain walls that race along tiny wires. It could be super fast and super small.',
      words: [
        ['Domain wall', 'the border between two teams, where the arrows slowly turn around'],
        ['Anisotropy', 'the favourite direction of the crystal'],
        ['Defect', 'a tiny mistake in the crystal where the wall can get stuck'],
      ],
    },
    de: {
      title: 'Wo zwei Teams sich treffen: die Domänenwand',
      size: 'Etwa 1000-mal dünner als ein Haar.',
      intro:
        'Zwischen dem roten und dem blauen Team gibt es eine Grenze: die Domänenwand. Aber die Pfeile klappen nicht alle auf einmal um. Sie drehen sich langsam, Schritt für Schritt – wie eine La-Ola-Welle im Stadion oder wie Sonnenblumen, die sich langsam zur Sonne drehen.',
      points: [
        {
          icon: '🤝',
          title: 'Nachbarn mögen keine großen Unterschiede',
          text: 'Jeder winzige Magnet will fast genauso zeigen wie sein Nachbar. Deshalb teilen sich viele Atome die Drehung – bei Eisen mehr als 200.',
        },
        {
          icon: '📏',
          title: 'Aber auch nicht zu breit',
          text: 'Der Eisenkristall hat Lieblingsrichtungen: oben oder unten. Zur Seite zu zeigen kostet Energie. Deshalb darf die Wand nicht zu breit werden. Die Wand ist ein Kompromiss zwischen beiden Wünschen – wie wenn zwei Freunde verschiedene Spiele spielen wollen.',
        },
        { icon: '🚶', title: 'Wände können wandern', text: 'Ein Magnetfeld schiebt die Wand. Das Team, das zum Feld passt, wird größer. So wird ein Stück Eisen magnetisch.' },
        {
          icon: '🪨',
          title: 'Hängen geblieben',
          text: 'Winzige Fehler im Kristall sind wie Steine im Weg. Die Wand bleibt hängen, bis der Schubs stark genug ist. Deshalb bleiben gute Magnete jahrelang magnetisch.',
        },
      ],
      tryIt: [
        'Schieb den Regler „Applied field“ (Magnetfeld) nach rechts: Das rote Team wächst.',
        'Wenn „Crystal defects“ (Kristallfehler) an ist, reicht ein kleines Feld nicht – die Wand bleibt an einem grauen Punkt hängen!',
        'Mach „Anisotropy K“ größer: Die Wand wird dünner. Mach „Exchange stiffness A“ größer: Sie wird breiter.',
      ],
      funFact:
        'Forscher bauen einen „Rennbahn-Speicher“: Daten werden als Domänenwände gespeichert, die durch winzige Drähte flitzen. Das könnte superschnell und superklein werden.',
      words: [
        ['Domänenwand', 'die Grenze zwischen zwei Teams, in der sich die Pfeile langsam umdrehen'],
        ['Anisotropie', 'die Lieblingsrichtung des Kristalls'],
        ['Kristallfehler', 'eine winzige Unordnung im Kristall, an der die Wand hängen bleibt'],
      ],
    },
  },

  lattice: {
    en: {
      title: 'Atoms in rows: who points where?',
      size: '1 nanometre – that is only 3 or 4 iron atoms side by side.',
      intro:
        'Now we can see single atoms. They sit in neat rows, like eggs in an egg box. Every atom has its own tiny magnet arrow. What the arrows do depends on how the atoms “get along” with their neighbours.',
      points: [
        {
          icon: '⬆️',
          title: 'Ferromagnet – all the same way',
          text: 'Like a school class where everybody copies their neighbour. All arrows point the same way and together they make a strong magnet. Iron, nickel and cobalt do this.',
        },
        {
          icon: '↕️',
          title: 'Antiferromagnet – always the opposite',
          text: 'Every atom does the opposite of its neighbour: up, down, up, down… The arrows cancel each other out. No magnet – even though every single atom is a little magnet!',
        },
        {
          icon: '⚖️',
          title: 'Ferrimagnet – big and small',
          text: 'Opposite again, but the up-arrows are bigger than the down-arrows. A little bit is left over, so it is a magnet. The very first magnets people ever found, lodestones, are like this.',
        },
        {
          icon: '🔀',
          title: 'Paramagnet – everybody does their own thing',
          text: 'The atoms don’t care about their neighbours. Heat shuffles the arrows around. A magnet close by can only line them up a little bit.',
        },
        { icon: '🌊', title: 'Spin wave', text: 'Nudge one arrow and the wobble is passed on to the next one, and the next… like a stadium wave made of tiny spinning tops.' },
      ],
      tryIt: [
        'Move the Temperature slider up: the arrows start to shake – and when it’s very hot, they get mixed up.',
        'Tap “Antiferromagnet” and look at the “net magnetization” number: almost zero!',
        'Tap “Paramagnet” and move the field slider: the arrows only partly follow.',
      ],
      funFact:
        'Why do neighbours copy each other? Not because of the magnet force – that is much too weak. It is a quantum effect called “exchange”. It is so strong that iron stays magnetic up to 770 °C!',
      words: [
        ['Atom', 'the tiny building block that everything is made of'],
        ['Ferromagnet', 'a material where all arrows point the same way (“ferrum” is Latin for iron)'],
        ['Exchange', 'the quantum effect that makes neighbouring arrows agree or disagree'],
      ],
    },
    de: {
      title: 'Atome in Reihen: Wer zeigt wohin?',
      size: '1 Nanometer – das sind nur 3 bis 4 Eisenatome nebeneinander.',
      intro:
        'Jetzt sehen wir einzelne Atome. Sie sitzen ordentlich in Reihen, wie Eier in einem Eierkarton. Jedes Atom hat seinen eigenen kleinen Magnetpfeil. Was die Pfeile machen, hängt davon ab, wie sich die Atome mit ihren Nachbarn „verstehen“.',
      points: [
        {
          icon: '⬆️',
          title: 'Ferromagnet – alle gleich',
          text: 'Wie eine Schulklasse, in der jeder seinen Nachbarn nachmacht. Alle Pfeile zeigen in dieselbe Richtung und ergeben zusammen einen starken Magneten. So machen es Eisen, Nickel und Kobalt.',
        },
        {
          icon: '↕️',
          title: 'Antiferromagnet – immer andersrum',
          text: 'Jedes Atom macht das Gegenteil von seinem Nachbarn: hoch, runter, hoch, runter … Die Pfeile heben sich auf. Kein Magnet – obwohl jedes einzelne Atom ein kleiner Magnet ist!',
        },
        {
          icon: '⚖️',
          title: 'Ferrimagnet – groß und klein',
          text: 'Wieder andersrum, aber die Pfeile nach oben sind größer als die nach unten. Ein bisschen bleibt übrig, deshalb ist es ein Magnet. Die allerersten Magnete, die Menschen gefunden haben – Magneteisenstein –, sind so gebaut.',
        },
        {
          icon: '🔀',
          title: 'Paramagnet – jeder macht, was er will',
          text: 'Die Atome kümmern sich nicht um ihre Nachbarn. Die Wärme wirbelt die Pfeile durcheinander. Ein Magnet in der Nähe kann sie nur ein bisschen ausrichten.',
        },
        { icon: '🌊', title: 'Spinwelle', text: 'Stupst man einen Pfeil an, gibt er das Wackeln an den nächsten weiter, und der an den nächsten … wie eine La-Ola-Welle aus winzigen Kreiseln.' },
      ],
      tryIt: [
        'Schieb den Temperatur-Regler hoch: Die Pfeile fangen an zu zittern – und wenn es sehr heiß ist, geraten sie durcheinander.',
        'Tippe auf „Antiferromagnet“ und schau auf die Zahl „net magnetization“ (Gesamt-Magnetisierung): fast null!',
        'Tippe auf „Paramagnet“ und bewege den Feld-Regler: Die Pfeile folgen nur ein bisschen.',
      ],
      funFact:
        'Warum machen Nachbarn sich nach? Nicht wegen der Magnetkraft – die ist viel zu schwach. Es ist ein Quanten-Effekt namens „Austausch“. Er ist so stark, dass Eisen bis 770 °C magnetisch bleibt!',
      words: [
        ['Atom', 'der winzige Baustein, aus dem alles besteht'],
        ['Ferromagnet', 'ein Stoff, in dem alle Pfeile gleich zeigen („ferrum“ ist Latein für Eisen)'],
        ['Austausch', 'der Quanten-Effekt, der entscheidet, ob Nachbarpfeile gleich oder entgegengesetzt zeigen'],
      ],
    },
  },

  atom: {
    en: {
      title: 'Inside the atom: electrons are tiny magnets',
      size: 'One single atom! About 400,000 atoms side by side are as thick as a hair.',
      intro:
        'An atom has a nucleus in the middle and electrons around it. Every electron is a tiny magnet! But electrons like to live in pairs, and in a pair one points up and the other points down – so they cancel out. Only the “single” electrons without a partner make the atom magnetic.',
      points: [
        {
          icon: '🚌',
          title: 'The bus seat rule',
          text: 'Electrons fill their “seats” (orbitals) like people getting on a bus: everybody first takes an empty double seat alone. Only when every seat is taken do they start sitting in pairs. And all the lonely electrons point the same way! Scientists call this Hund’s rule.',
        },
        {
          icon: '⭐',
          title: 'Iron has 4 singles',
          text: 'In an iron atom, 4 electrons have no partner. That is why iron atoms are strong little magnets. Neon has no singles at all – it is not magnetic.',
        },
        {
          icon: '⚠️',
          title: 'Singles are not enough',
          text: 'Chromium has even 6 single electrons. But its atoms point opposite to their neighbours (antiferromagnet), so chromium is not a magnet. The neighbours have to work together too!',
        },
        {
          icon: '💨',
          title: 'Even air can be magnetic!',
          text: 'An oxygen molecule (O₂) has 2 single electrons. Liquid oxygen, at −183 °C, sticks to a strong magnet! Nitrogen (N₂) only has pairs, so it flows right past the magnet.',
        },
      ],
      tryIt: [
        'Tap different elements and count the yellow single arrows.',
        'Press ▶ “Replay filling” and watch the bus seat rule in action.',
        'Open the “Molecule” tab and compare O₂ with N₂.',
      ],
      funFact:
        'On a warm summer day, a piece of the metal gadolinium is not magnetic. Put it in the fridge – and it becomes magnetic! Its Curie point is only 19 °C.',
      words: [
        ['Electron', 'a tiny particle around the nucleus – and a tiny magnet'],
        ['Orbital', 'a “seat” in the atom with room for at most 2 electrons'],
        ['Unpaired electron', 'a single electron without a partner – it makes the atom magnetic'],
      ],
    },
    de: {
      title: 'Im Atom: Elektronen sind winzige Magnete',
      size: 'Ein einziges Atom! Etwa 400 000 Atome nebeneinander sind so dick wie ein Haar.',
      intro:
        'Ein Atom hat in der Mitte einen Kern und drumherum Elektronen. Jedes Elektron ist ein winziger Magnet! Aber Elektronen leben gern zu zweit, und in einem Paar zeigt eins nach oben und das andere nach unten – so heben sie sich auf. Nur die „Single“-Elektronen ohne Partner machen das Atom magnetisch.',
      points: [
        {
          icon: '🚌',
          title: 'Die Busplatz-Regel',
          text: 'Elektronen besetzen ihre „Sitzplätze“ (Orbitale) wie Leute, die in einen Bus einsteigen: Zuerst setzt sich jeder allein auf einen freien Doppelsitz. Erst wenn alle Sitze belegt sind, setzt man sich zu zweit. Und alle Einzelgänger zeigen in dieselbe Richtung! Forscher nennen das die Hundsche Regel.',
        },
        {
          icon: '⭐',
          title: 'Eisen hat 4 Singles',
          text: 'In einem Eisenatom haben 4 Elektronen keinen Partner. Deshalb sind Eisenatome starke kleine Magnete. Neon hat überhaupt keine Singles – es ist nicht magnetisch.',
        },
        {
          icon: '⚠️',
          title: 'Singles reichen nicht',
          text: 'Chrom hat sogar 6 Single-Elektronen. Aber seine Atome zeigen entgegengesetzt zu ihren Nachbarn (Antiferromagnet), deshalb ist Chrom kein Magnet. Die Nachbarn müssen also auch mitmachen!',
        },
        {
          icon: '💨',
          title: 'Sogar Luft kann magnetisch sein!',
          text: 'Ein Sauerstoffmolekül (O₂) hat 2 Single-Elektronen. Flüssiger Sauerstoff bei −183 °C bleibt an einem starken Magneten hängen! Stickstoff (N₂) hat nur Paare und fließt einfach am Magneten vorbei.',
        },
      ],
      tryIt: [
        'Tippe verschiedene Elemente an und zähle die gelben Einzel-Pfeile.',
        'Drück auf ▶ „Replay filling“ (nochmal füllen) und beobachte die Busplatz-Regel.',
        'Öffne den Tab „Molecule“ (Molekül) und vergleiche O₂ mit N₂.',
      ],
      funFact:
        'An einem warmen Sommertag ist ein Stück des Metalls Gadolinium nicht magnetisch. Leg es in den Kühlschrank – und es wird magnetisch! Sein Curie-Punkt liegt bei nur 19 °C.',
      words: [
        ['Elektron', 'ein winziges Teilchen um den Atomkern – und ein winziger Magnet'],
        ['Orbital', 'ein „Sitzplatz“ im Atom für höchstens 2 Elektronen'],
        ['Ungepaartes Elektron', 'ein Single-Elektron ohne Partner – es macht das Atom magnetisch'],
      ],
    },
  },

  spin: {
    en: {
      title: 'The electron’s secret: spin',
      size: 'Smaller than anything you can imagine – nobody has ever been able to measure the size of an electron.',
      intro:
        'Every electron has something called spin. You can imagine it a bit like a spinning top – and because of its spin, the electron is a tiny magnet. (Scientists say it is even stranger than a real spinning top, but the picture helps!)',
      points: [
        {
          icon: '🌀',
          title: 'Wobbling like a top',
          text: 'Put an electron into a magnetic field and its arrow does not simply flip over. It wobbles around in a circle, like a tilted spinning top. In a strong field this wobble is super fast – about 10 billion times per second!',
        },
        {
          icon: '🪙',
          title: 'Only two answers',
          text: 'When you measure the spin, you only ever get one of two results: “up” or “down” – like a coin that always lands on heads or tails, never in between.',
        },
        {
          icon: '🔬',
          title: 'The famous experiment',
          text: 'In 1922, Otto Stern and Walther Gerlach in Frankfurt shot silver atoms through a magnet. Everybody expected a smeared line on the screen. But they found two separate spots! This proved the “only two answers” rule.',
        },
        {
          icon: '🔁',
          title: 'Back to the start',
          text: 'Electron spins make atoms magnetic. Atoms line up with their neighbours. They form teams called domains. And the teams together make a real magnet. Everything you saw starts right here!',
        },
      ],
      tryIt: [
        'Move the B slider: a stronger field means a faster wobble. At 0 the wobbling stops.',
        'Open “Stern–Gerlach” and switch to “Classical”: you get a smear instead of two spots.',
        'Go back to the bar magnet (↺) and look at it with new eyes!',
      ],
      funFact:
        'MRI scanners in hospitals use the wobbling of spins (in the hydrogen atoms of your body) to take pictures of your insides – without any cutting!',
      words: [
        ['Spin', 'a property of the electron that makes it a tiny magnet'],
        ['Precession', 'the circular wobbling of a spinning top'],
        ['Quantum', 'tiny things can only have certain values – like “up” or “down”'],
      ],
    },
    de: {
      title: 'Das Geheimnis des Elektrons: der Spin',
      size: 'Kleiner als alles, was du dir vorstellen kannst – noch niemand konnte die Größe eines Elektrons messen.',
      intro:
        'Jedes Elektron hat etwas, das man Spin nennt. Du kannst dir das ein bisschen wie einen Kreisel vorstellen – und wegen seines Spins ist das Elektron ein winziger Magnet. (Forscher sagen: In Wirklichkeit ist es noch seltsamer als ein echter Kreisel – aber das Bild hilft!)',
      points: [
        {
          icon: '🌀',
          title: 'Taumeln wie ein Kreisel',
          text: 'Bringt man ein Elektron in ein Magnetfeld, klappt sein Pfeil nicht einfach um. Er taumelt im Kreis herum, wie ein schräger Kreisel. In einem starken Feld ist dieses Taumeln superschnell – etwa 10 Milliarden Mal pro Sekunde!',
        },
        {
          icon: '🪙',
          title: 'Nur zwei Antworten',
          text: 'Wenn man den Spin misst, bekommt man immer nur eins von zwei Ergebnissen: „oben“ oder „unten“ – wie eine Münze, die immer Kopf oder Zahl zeigt, nie etwas dazwischen.',
        },
        {
          icon: '🔬',
          title: 'Das berühmte Experiment',
          text: '1922 schossen Otto Stern und Walther Gerlach in Frankfurt Silberatome durch einen Magneten. Alle erwarteten einen verschmierten Streifen auf dem Schirm. Aber sie fanden zwei getrennte Flecken! Das bewies die „Nur zwei Antworten“-Regel.',
        },
        {
          icon: '🔁',
          title: 'Zurück zum Anfang',
          text: 'Elektronen-Spins machen Atome magnetisch. Die Atome richten sich nach ihren Nachbarn aus. Sie bilden Teams, die Domänen. Und alle Teams zusammen ergeben einen echten Magneten. Alles, was du gesehen hast, fängt genau hier an!',
        },
      ],
      tryIt: [
        'Bewege den B-Regler: Stärkeres Feld heißt schnelleres Taumeln. Bei 0 hört das Taumeln auf.',
        'Öffne „Stern–Gerlach“ und schalte auf „Classical“ (klassisch): Statt zwei Flecken entsteht ein Streifen.',
        'Geh zurück zum Stabmagneten (↺) und schau ihn dir mit neuen Augen an!',
      ],
      funFact:
        'MRT-Geräte im Krankenhaus nutzen das Taumeln von Spins (in den Wasserstoffatomen deines Körpers), um Bilder von deinem Inneren zu machen – ganz ohne Aufschneiden!',
      words: [
        ['Spin', 'eine Eigenschaft des Elektrons, die es zu einem winzigen Magneten macht'],
        ['Präzession', 'das kreisende Taumeln eines Kreisels'],
        ['Quanten', 'winzige Dinge können nur bestimmte Werte haben – zum Beispiel „oben“ oder „unten“'],
      ],
    },
  },
}
