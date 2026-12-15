/* Star Academy data: curriculum, phoneme speech table, dex, word pictures.
   Everything a grown-up or developer is likely to edit lives in this file. */
window.DR = window.DR || {};

/* ---------------------------------------------------------------------------
   PHONEME SPEECH TABLE (edit me)
   The browser's speech engine reads normal spelling, so each letter sound is
   mapped to a spelling that the engine is likely to read as the *sound*.
   - Continuous sounds use repeated letters or a short cue.
   - Stop sounds (b d g p t k c) use a clipped spelling where one works.
   Change a value here and reload; nothing else needs to change.
   "cue" is shown on screen (not spoken) as a reminder of the sound.
--------------------------------------------------------------------------- */
DR.PHONEMES = {
  s:  { say: "sss",  cue: "sss",  key: "sun",  type: "continuous" },
  a:  { say: "ah",   cue: "a",    key: "ant",  type: "vowel" },
  t:  { say: "tuh",  cue: "t",    key: "tub",  type: "stop" },
  p:  { say: "puh",  cue: "p",    key: "pig",  type: "stop" },
  i:  { say: "ih",   cue: "i",    key: "igloo",type: "vowel" },
  n:  { say: "nnn",  cue: "nnn",  key: "net",  type: "continuous" },
  m:  { say: "mmm",  cue: "mmm",  key: "moon", type: "continuous" },
  d:  { say: "duh",  cue: "d",    key: "dog",  type: "stop" },
  g:  { say: "guh",  cue: "g",    key: "gum",  type: "stop" },
  o:  { say: "o",    cue: "o",    key: "octopus", type: "vowel" },
  c:  { say: "kuh",  cue: "c",    key: "cat",  type: "stop" },
  k:  { say: "kuh",  cue: "k",    key: "kite", type: "stop" },
  e:  { say: "eh",   cue: "e",    key: "egg",  type: "vowel" },
  u:  { say: "uh",   cue: "u",    key: "up",   type: "vowel" },
  r:  { say: "rrr",  cue: "rrr",  key: "rat",  type: "continuous" },
  h:  { say: "huh",  cue: "h",    key: "hat",  type: "continuous" },
  b:  { say: "buh",  cue: "b",    key: "bus",  type: "stop" },
  f:  { say: "fff",  cue: "fff",  key: "fan",  type: "continuous" },
  l:  { say: "lll",  cue: "lll",  key: "leg",  type: "continuous" },
  j:  { say: "juh",  cue: "j",    key: "jam",  type: "stop" },
  v:  { say: "vvv",  cue: "vvv",  key: "van",  type: "continuous" },
  w:  { say: "wuh",  cue: "w",    key: "web",  type: "continuous" },
  x:  { say: "ks",   cue: "ks",   key: "fox",  type: "continuous" },
  y:  { say: "yuh",  cue: "y",    key: "yak",  type: "continuous" },
  z:  { say: "zzz",  cue: "zzz",  key: "zip",  type: "continuous" },
  qu: { say: "kwuh", cue: "kw",   key: "queen", type: "stop" }
};

/* Spoken praise and prompts (plain sentences read well by every engine). */
DR.LINES = {
  greet: "Welcome to Star Academy! I am Master Rexo. Let us learn to read together.",
  correct: ["Great job!", "You did it!", "Wonderful reading!", "Super work!", "Yes! That's right!"],
  tryAgain: "Good try! Listen again.",
  belt: "You earned your {belt} belt! You practiced and stayed focused.",
  dexNew: "A new friend joined your Dino Dex!"
};

/* Belts, in order. Each level teaches a phonics stage. */
DR.LEVELS = [
  { id: "white",  belt: "White",  color: "#f4f1e8", ink: "#3a3a3a", place: "Egg Valley",      kind: "letters", letters: ["s","a","t","p"],              icon: "egg" },
  { id: "yellow", belt: "Yellow", color: "#ffd93b", ink: "#5a4500", place: "Nest Hollow",     kind: "letters", letters: ["i","n","m","d"],              icon: "nest" },
  { id: "orange", belt: "Orange", color: "#ff9f43", ink: "#5a2d00", place: "Fern Forest",     kind: "letters", letters: ["g","o","c","k"],              icon: "fern" },
  { id: "green",  belt: "Green",  color: "#3cc46a", ink: "#063d1c", place: "Pebble River",    kind: "letters", letters: ["e","u","r"],                  icon: "river" },
  { id: "blue",   belt: "Blue",   color: "#3d8bff", ink: "#ffffff", place: "Crystal Cave",    kind: "letters", letters: ["h","b","f","l"],              icon: "cave" },
  { id: "purple", belt: "Purple", color: "#9b6bff", ink: "#ffffff", place: "Blending Jungle", kind: "blend",   words: "core",                        icon: "jungle" },
  { id: "red",    belt: "Red",    color: "#ff5252", ink: "#ffffff", place: "Builder Ridge",   kind: "build",   words: "core",                        icon: "ridge" },
  { id: "brown",  belt: "Brown",  color: "#9a6234", ink: "#ffffff", place: "Echo Canyon",     kind: "review",  letters: ["j","v","w","x","y","z"],     icon: "canyon" },
  { id: "black",  belt: "Black",  color: "#23232b", ink: "#ffffff", place: "Star Volcano",    kind: "sight",                                            icon: "volcano" }
];

/* CVC words. "core" words use letters taught by the blue belt. */
DR.WORDS = [
  "sat","pat","tap","sap","sit","pit","tin","pin","nip","tip","sad","pad","mad","map","mat","pan","man","dad","did","dim",
  "dig","pig","dog","pot","top","cot","cop","cat","cap","can","tag","nap","net","pen","hen","ten","red","bed","run","sun",
  "bug","bun","cup","hug","hut","hot","hop","log","fog","fan","hat","rat","bat","bag","rag","leg","lip","lid","fun","bus","mud","rug","cub"
];
DR.WORDS_EXTRA = ["jam","van","web","fox","yak","zip","jet","vet","wig","box","yam","six","jug","wag"];

/* Sight words (Dolch pre-primer), taught as whole words. "decodable" marks ones the child can also sound out. */
DR.SIGHT = [
  { w: "the",  decodable: false }, { w: "I",    decodable: false }, { w: "a",   decodable: true },
  { w: "and",  decodable: true },  { w: "see",  decodable: false }, { w: "to",  decodable: false },
  { w: "is",   decodable: true },  { w: "can",  decodable: true },  { w: "go",  decodable: false },
  { w: "we",   decodable: false }, { w: "my",   decodable: false }, { w: "me",  decodable: false },
  { w: "look", decodable: false }, { w: "you",  decodable: false }, { w: "said",decodable: false },
  { w: "come", decodable: false }, { w: "here", decodable: false }, { w: "play",decodable: false },
  { w: "like", decodable: false }, { w: "little", decodable: false }
];

/* Dino Dex: original creatures. unlock = belt id that awards the card (or points threshold). */
DR.DEX = [
  { n: 1,  name: "Master Rexo", kind: "Wise mentor dinosaur", art: "rexo",    unlock: "start",  fact: "Master Rexo has taught reading at Star Academy for a hundred years. He loves slow, careful practice." },
  { n: 2,  name: "Pip",         kind: "Baby dinosaur",        art: "pip",     unlock: "start",  fact: "Pip hatched in Egg Valley and is learning letters just like you." },
  { n: 3,  name: "Shelly",      kind: "Turtle",               art: "turtle",  unlock: "white",  fact: "Turtles carry their home on their backs. A turtle shell is made of bone." },
  { n: 4,  name: "Tina",        kind: "Triceratops",          art: "tri",     unlock: "white",  fact: "Triceratops means three-horned face. It ate plants with a beak like a parrot." },
  { n: 5,  name: "Stella",      kind: "Stegosaurus",          art: "stego",   unlock: "yellow", fact: "Stegosaurus had big plates along its back and spikes on its tail." },
  { n: 6,  name: "Gem",         kind: "Gecko",                art: "gecko",   unlock: "yellow", fact: "Geckos have sticky toes that let them climb up walls and across ceilings." },
  { n: 7,  name: "Bronto",      kind: "Brachiosaurus",        art: "bronto",  unlock: "orange", fact: "Brachiosaurus had a very long neck and could reach leaves high in the trees." },
  { n: 8,  name: "Cam",         kind: "Chameleon",            art: "cham",    unlock: "orange", fact: "Chameleons can change color, and their eyes can look in two directions at once." },
  { n: 9,  name: "Anky",        kind: "Ankylosaurus",         art: "anky",    unlock: "green",  fact: "Ankylosaurus was covered in bony armor, like a walking tank." },
  { n: 10, name: "Snap",        kind: "Crocodile",            art: "croc",    unlock: "green",  fact: "Crocodiles have lived on Earth since the time of the dinosaurs." },
  { n: 11, name: "Para",        kind: "Parasaurolophus",      art: "para",    unlock: "blue",   fact: "Parasaurolophus had a long crest on its head that may have worked like a trumpet." },
  { n: 12, name: "Iggy",        kind: "Iguana",               art: "iguana",  unlock: "blue",   fact: "Iguanas love to bask in the sun to warm up their bodies." },
  { n: 13, name: "Terry",       kind: "Pteranodon",           art: "ptero",   unlock: "purple", fact: "Pteranodon was a flying reptile with wings wider than a car." },
  { n: 14, name: "Dash",        kind: "Velociraptor",         art: "raptor",  unlock: "red",    fact: "Velociraptor was about the size of a turkey and had feathers." },
  { n: 15, name: "Spina",       kind: "Spinosaurus",          art: "spino",   unlock: "brown",  fact: "Spinosaurus had a tall sail on its back and liked to hunt fish." },
  { n: 16, name: "Rocco",       kind: "Tyrannosaurus rex",    art: "trex",    unlock: "black",  fact: "Tyrannosaurus rex had a huge head and tiny arms. It was one of the biggest meat eaters." },
  { n: 17, name: "Moss",        kind: "Tortoise",             art: "tortoise",unlock: 150,      fact: "Tortoises live on land and can live for more than a hundred years." },
  { n: 18, name: "Comet",       kind: "Plesiosaurus",         art: "plesio",  unlock: 400,      fact: "Plesiosaurus swam in the sea with four flippers and a long neck." },
  { n: 19, name: "Ziggy",       kind: "Monitor lizard",       art: "monitor", unlock: 700,      fact: "Monitor lizards flick their tongues to smell the air." },
  { n: 20, name: "Nova",        kind: "Diplodocus",           art: "diplo",   unlock: 1000,     fact: "Diplodocus had a tail as long as a whip and was longer than a school bus." }
];

/* Simple vector pictures for words (shown only AFTER a correct answer). */
DR.PICTURES = {
  sun: "☀️", pig: "🐷", dog: "🐶", cat: "🐱", map: "🗺️", bed: "🛏️", cup: "☕", hat: "🎩", bus: "🚌",
  hen: "🐔", pen: "🖊️", net: "🥅", rat: "🐀", bat: "🦇", bag: "👜", fan: "🌀", log: "🪵", bug: "🐛",
  pot: "🍯", bun: "🍞", rug: "🟫", mud: "🟤", jam: "🍓", van: "🚐", web: "🕸️", fox: "🦊", jet: "✈️",
  box: "📦", jug: "🏺", ant: "🐜", top: "🪀", cap: "🧢", can: "🥫", hut: "🛖", tub: "🛁", leg: "🦵",
  lip: "👄", gum: "🍬", run: "🏃", hop: "🐇", sit: "🪑", dig: "⛏️", nap: "😴", sad: "😢", hot: "🔥",
  tag: "🏷️", rag: "🧽", pin: "📌", cub: "🐻", vet: "👩‍⚕️", wig: "💇", pan: "🍳", egg: "🥚", moon: "🌙",
  kite: "🪁", octopus: "🐙", igloo: "🧊", yak: "🐂", zip: "🤐", ten: "🔟", red: "🔴", mad: "😠", hug: "🤗",
  tap: "🚰", lid: "🫙", did: "👍", man: "👨", dad: "👨‍🦱", six: "6️⃣", yam: "🍠", tin: "🥫", dim: "🔅"
};
