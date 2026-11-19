// ---------------------------------------------------------------------------
// ALL GAME CONTENT LIVES HERE. Nothing is fetched from a server.
//
// START_DATE: the date that shows GAMES[0]. Each day after that moves to the
// next game. When the list runs out it loops back to the start.
//
// Each game is a list of 7 rounds. Each round has:
//   prompt:  the question shown to the player
//   answers: every answer you will accept, as
//            [ "Display name", percentOfPlayers, "alias", "alias", ... ]
//
// percentOfPlayers is how common the answer is (hardcoded, no real players).
// The most common answer in a round is worth 5 points. Everything else
// scales up toward 100 the rarer it is. Anything not on the list scores 0.
// Aliases are other spellings you want to accept (case and accents ignore).
// Small typos are forgiven automatically.
// ---------------------------------------------------------------------------

const START_DATE = "2026-11-19";
const SECONDS_PER_ROUND = 20;

const GAMES = [
  // ===== GAME 1 (placeholder content until real clues are added) =====
  [
    {
      prompt: "Name a fruit",
      answers: [
        ["Apple", 24], ["Banana", 18], ["Orange", 10], ["Strawberry", 8],
        ["Grape", 6], ["Mango", 5], ["Pineapple", 4], ["Watermelon", 4],
        ["Peach", 3], ["Pear", 2.5], ["Cherry", 2.5], ["Blueberry", 2],
        ["Kiwi", 1.5, "kiwifruit"], ["Lemon", 1.2], ["Raspberry", 1],
        ["Plum", 0.8], ["Lime", 0.7], ["Cantaloupe", 0.6], ["Papaya", 0.6],
        ["Pomegranate", 0.5], ["Coconut", 0.5], ["Grapefruit", 0.4],
        ["Apricot", 0.4], ["Blackberry", 0.4], ["Avocado", 0.3],
        ["Tomato", 0.3], ["Honeydew", 0.3, "honeydew melon"], ["Fig", 0.25],
        ["Nectarine", 0.25], ["Cranberry", 0.2], ["Tangerine", 0.2],
        ["Clementine", 0.2], ["Passion fruit", 0.15, "passionfruit"],
        ["Dragon fruit", 0.15, "dragonfruit", "pitaya"], ["Lychee", 0.12, "litchi"],
        ["Guava", 0.12], ["Persimmon", 0.1], ["Date", 0.1], ["Quince", 0.05],
        ["Kumquat", 0.05], ["Starfruit", 0.05, "carambola"], ["Durian", 0.05],
        ["Jackfruit", 0.05], ["Rambutan", 0.03], ["Mangosteen", 0.03],
        ["Gooseberry", 0.04], ["Elderberry", 0.03], ["Mulberry", 0.04],
        ["Boysenberry", 0.02], ["Loquat", 0.02], ["Ugli fruit", 0.01],
        ["Pawpaw", 0.02], ["Feijoa", 0.01], ["Tamarind", 0.02],
        ["Soursop", 0.01, "guanabana"], ["Cherimoya", 0.01], ["Yuzu", 0.02],
        ["Huckleberry", 0.02], ["Currant", 0.03], ["Olive", 0.02],
      ],
    },
    {
      prompt: "Name a U.S. state",
      answers: [
        ["California", 16, "cali"], ["Texas", 12], ["New York", 10], ["Florida", 9],
        ["Alaska", 4], ["Hawaii", 4], ["Ohio", 3.5], ["Washington", 3],
        ["Colorado", 3], ["Michigan", 2.5], ["Illinois", 2.5], ["Georgia", 2.5],
        ["Arizona", 2], ["Nevada", 2], ["Oregon", 2], ["Pennsylvania", 2],
        ["Massachusetts", 1.5], ["New Jersey", 1.5], ["Virginia", 1.5],
        ["North Carolina", 1.2], ["Tennessee", 1.2], ["Louisiana", 1],
        ["Utah", 1], ["Montana", 0.8], ["Minnesota", 0.8], ["Kansas", 0.8],
        ["Oklahoma", 0.7], ["Alabama", 0.7], ["Kentucky", 0.6],
        ["Wisconsin", 0.6], ["Missouri", 0.6], ["Idaho", 0.5],
        ["Maine", 0.5], ["Vermont", 0.5], ["South Carolina", 0.5],
        ["Mississippi", 0.5], ["New Mexico", 0.4], ["Iowa", 0.4],
        ["Indiana", 0.4], ["Arkansas", 0.4], ["Connecticut", 0.3],
        ["Maryland", 0.3], ["Nebraska", 0.3], ["Wyoming", 0.3],
        ["West Virginia", 0.25], ["New Hampshire", 0.25], ["Rhode Island", 0.2],
        ["South Dakota", 0.2], ["North Dakota", 0.2], ["Delaware", 0.15],
      ],
    },
    {
      prompt: "Name an animal with stripes",
      answers: [
        ["Zebra", 40], ["Tiger", 30], ["Skunk", 5], ["Bee", 4, "bumblebee", "honeybee"],
        ["Raccoon", 3], ["Chipmunk", 2], ["Clownfish", 2, "clown fish"],
        ["Okapi", 1], ["Lemur", 1, "ring tailed lemur", "ringtailed lemur"],
        ["Badger", 0.8], ["Wasp", 0.8], ["Hyena", 0.6, "striped hyena"],
        ["Snake", 0.6], ["Coral snake", 0.4], ["Bongo", 0.2],
        ["Numbat", 0.15], ["Tasmanian tiger", 0.15, "thylacine"],
        ["Zebra fish", 0.2, "zebrafish"], ["Tabby cat", 0.5, "tabby", "cat"],
        ["Striped bass", 0.1], ["Kudu", 0.15], ["Nyala", 0.05],
        ["Tapir", 0.1, "baby tapir"], ["Lionfish", 0.3], ["Garter snake", 0.2],
        ["Angelfish", 0.2], ["Mongoose", 0.1, "banded mongoose"],
        ["Quagga", 0.05], ["Zebra shark", 0.05], ["Sergeant major", 0.02],
        ["Moorish idol", 0.03], ["Cinnabar caterpillar", 0.01],
      ],
    },
    {
      prompt: "Name a country in Europe",
      answers: [
        ["France", 18], ["Germany", 14], ["Italy", 12], ["Spain", 10],
        ["United Kingdom", 8, "uk", "england", "britain", "great britain"],
        ["Ireland", 4], ["Portugal", 3.5], ["Greece", 3.5], ["Sweden", 3],
        ["Netherlands", 3, "holland"], ["Switzerland", 3], ["Norway", 2.5],
        ["Poland", 2], ["Belgium", 1.5], ["Austria", 1.5], ["Denmark", 1.5],
        ["Finland", 1.2], ["Russia", 1], ["Ukraine", 1], ["Iceland", 0.8],
        ["Czech Republic", 0.6, "czechia"], ["Hungary", 0.5], ["Croatia", 0.5],
        ["Romania", 0.4], ["Bulgaria", 0.3], ["Serbia", 0.3], ["Scotland", 0.3],
        ["Wales", 0.2], ["Luxembourg", 0.2], ["Monaco", 0.2], ["Slovakia", 0.2],
        ["Slovenia", 0.15], ["Lithuania", 0.15], ["Latvia", 0.12],
        ["Estonia", 0.12], ["Belarus", 0.1], ["Malta", 0.1], ["Albania", 0.1],
        ["Bosnia and Herzegovina", 0.08, "bosnia"], ["Montenegro", 0.06],
        ["Moldova", 0.05], ["North Macedonia", 0.05, "macedonia"],
        ["Andorra", 0.05], ["Liechtenstein", 0.05], ["San Marino", 0.04],
        ["Vatican City", 0.05, "vatican", "holy see"], ["Kosovo", 0.03],
        ["Cyprus", 0.05],
      ],
    },
    {
      prompt: "Name a color",
      answers: [
        ["Blue", 25], ["Red", 22], ["Green", 12], ["Purple", 8, "violet"],
        ["Yellow", 7], ["Orange", 5], ["Pink", 4], ["Black", 3], ["White", 2],
        ["Teal", 1.5], ["Turquoise", 1], ["Gray", 1, "grey"], ["Brown", 1],
        ["Magenta", 0.8], ["Indigo", 0.6], ["Maroon", 0.5], ["Cyan", 0.5],
        ["Lavender", 0.4], ["Gold", 0.4], ["Silver", 0.3], ["Beige", 0.3],
        ["Navy", 0.3, "navy blue"], ["Crimson", 0.3], ["Lime", 0.2, "lime green"],
        ["Aqua", 0.2], ["Coral", 0.2], ["Burgundy", 0.15], ["Mauve", 0.12],
        ["Chartreuse", 0.1], ["Fuchsia", 0.1], ["Periwinkle", 0.08],
        ["Cerulean", 0.08], ["Ochre", 0.05], ["Vermilion", 0.04],
        ["Taupe", 0.05], ["Sienna", 0.04, "burnt sienna"], ["Puce", 0.02],
        ["Celadon", 0.02], ["Mustard", 0.05], ["Olive", 0.08],
        ["Salmon", 0.08], ["Ivory", 0.06], ["Amber", 0.06],
        ["Emerald", 0.06], ["Scarlet", 0.08], ["Plum", 0.04],
        ["Cobalt", 0.04], ["Sepia", 0.03], ["Ultramarine", 0.02],
      ],
    },
    {
      prompt: "Name an Olympic sport",
      answers: [
        ["Swimming", 18], ["Gymnastics", 14], ["Track and field", 12, "track", "athletics", "running"],
        ["Basketball", 6], ["Soccer", 5, "football"], ["Diving", 4],
        ["Volleyball", 4, "beach volleyball"], ["Tennis", 3], ["Boxing", 3],
        ["Wrestling", 3], ["Figure skating", 3, "skating", "ice skating"],
        ["Skiing", 3, "alpine skiing"], ["Hockey", 2.5, "ice hockey"],
        ["Fencing", 2], ["Snowboarding", 2], ["Rowing", 1.5], ["Cycling", 1.5],
        ["Archery", 1.2], ["Bobsled", 1, "bobsleigh"], ["Curling", 1],
        ["Weightlifting", 1], ["Judo", 0.8], ["Taekwondo", 0.6],
        ["Water polo", 0.6], ["Equestrian", 0.5, "horse riding", "dressage", "show jumping"],
        ["Field hockey", 0.4], ["Table tennis", 0.5, "ping pong"],
        ["Badminton", 0.4], ["Golf", 0.4], ["Sailing", 0.3], ["Canoeing", 0.3, "kayaking", "canoe"],
        ["Shooting", 0.3], ["Triathlon", 0.3], ["Speed skating", 0.4],
        ["Luge", 0.4], ["Skeleton", 0.2], ["Biathlon", 0.2],
        ["Handball", 0.2], ["Rugby", 0.2, "rugby sevens"], ["Surfing", 0.3],
        ["Skateboarding", 0.3], ["Sport climbing", 0.15, "climbing", "rock climbing"],
        ["Breaking", 0.1, "breakdancing"], ["Modern pentathlon", 0.05, "pentathlon"],
        ["Artistic swimming", 0.1, "synchronized swimming"],
        ["Trampoline", 0.1], ["Nordic combined", 0.03], ["Ski jumping", 0.15],
        ["Softball", 0.1], ["Baseball", 0.3], ["Karate", 0.1],
      ],
    },
    {
      prompt: "Name a breakfast food",
      answers: [
        ["Eggs", 20, "egg", "scrambled eggs", "fried eggs"], ["Pancakes", 18, "pancake"],
        ["Bacon", 12], ["Cereal", 9], ["Waffles", 7, "waffle"],
        ["Toast", 6], ["Oatmeal", 4, "porridge"], ["French toast", 4],
        ["Sausage", 3], ["Bagel", 2.5, "bagels"], ["Yogurt", 2, "yoghurt"],
        ["Hash browns", 2, "hashbrowns"], ["Omelette", 1.5, "omelet"],
        ["Muffin", 1, "muffins"], ["Croissant", 1], ["Granola", 0.8],
        ["Grits", 0.5], ["Biscuits and gravy", 0.5, "biscuits"],
        ["Breakfast burrito", 0.4], ["Donut", 0.4, "doughnut"],
        ["Avocado toast", 0.4], ["Smoothie", 0.3], ["Fruit", 0.3],
        ["Eggs Benedict", 0.2], ["Crepes", 0.2, "crepe"], ["Quiche", 0.1],
        ["Frittata", 0.08], ["Shakshuka", 0.05], ["Congee", 0.05],
        ["Chilaquiles", 0.04], ["Huevos rancheros", 0.05], ["Kedgeree", 0.01],
        ["Scone", 0.08, "scones"], ["Blintz", 0.02, "blintzes"],
        ["Pop Tart", 0.15, "poptart", "pop tarts"], ["Cinnamon roll", 0.15],
        ["Corned beef hash", 0.05, "hash"], ["Scrapple", 0.02], ["Kippers", 0.01],
        ["Black pudding", 0.02], ["Dosa", 0.02], ["Idli", 0.02],
        ["Chia pudding", 0.03], ["Muesli", 0.05], ["Danish", 0.05],
      ],
    },
  ],
];
