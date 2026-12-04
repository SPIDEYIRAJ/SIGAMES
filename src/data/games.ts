import { bigPictureGames } from "./bigPicture";

/** Cover art, screenshots and video attached to a title's page. */
export type GameMedia = {
  /** Transparent logo mark shown over the banner. */
  logo?: string;
  /** Wide key art used as the hero image and video poster. */
  banner?: string;
  screenshots?: { src: string; caption: string }[];
  trailer?: { src: string; poster?: string; caption: string };
  videos?: { id: string; title: string; author: string; poster: string }[];
  /** Structured extras such as developer, publisher and release date. */
  facts?: { label: string; value: string }[];
};

/** A preset asked at the entrance before the link is built. `query` is appended
 * to the server URL as-is (it always carries the `?mode=` parameter). */
export type GameMode = {
  id: string;
  label: string;
  query: string;
  note?: string;
};

/** One way to launch a title: most games have a single server, some carry mirrors. */
export type GameServer = {
  id: string;
  label: string;
  url: string;
  /** Host refuses framing (X-Frame-Options / CSP frame-ancestors): hand the link over instead. */
  external?: boolean;
  note?: string;
  /** Presets the player picks on this server's own page; the chosen `query` is
   * appended to `url` (GTA V V2 asks for its start mode this way). */
  modes?: GameMode[];
  /** Shows the gold recommended star and makes this the default pick. */
  recommended?: boolean;
  /** The mirror the entrance should select before the player changes it. */
  preferred?: boolean;
};

export type Game = {
  id: string;
  title: string;
  category: string;
  tags: string[];
  description: string;
  controls: string;
  thumbnail: string;
  sourceUrl: string;
  type: "iframe" | "external";
  /** True for the locally hosted HTML browser games added from the source packet. */
  htmlGame?: boolean;
  /** Marks a freshly added title in the library. */
  isNew?: boolean;
  heavy?: boolean;
  /** Hides every outbound affordance and locks down view-source / devtools. */
  lockLinks?: boolean;
  /** Served from its own top-level page (for example /gta-vicecity). */
  standalone?: boolean;
  /** Opens the title in the player's own browser tab instead of the in-page launcher (GTA V). */
  openInNewTab?: boolean;
  /** Mirrors of the same game; the launch page lets the player pick one (one card on the home). */
  servers?: GameServer[];
  extensionNotice?: boolean;
  extensionUrl?: string;
  /** Gallery and game information shown on the title's own page. */
  media?: GameMedia;
};

/** Decodes a target that is kept out of plain view in the shipped source. */
function decodeTarget(encoded: string): string {
  try {
    return typeof atob === "function" ? atob(encoded) : "";
  } catch {
    return "";
  }
}

/** Deterministic star cover so locally hosted games get art without remote images. */
function cover(seed: number): string {
  let state = (seed * 2654435761) % 4294967296;
  const random = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  const hue = Math.floor(random() * 360);
  const hueB = (hue + 40 + Math.floor(random() * 60)) % 360;
  const cx = 90 + random() * 220;
  const cy = 80 + random() * 150;
  const radius = 42 + random() * 46;

  let stars = "";
  for (let i = 0; i < 26; i += 1) {
    const x = Math.round(random() * 400);
    const y = Math.round(random() * 300);
    const r = (0.7 + random() * 1.5).toFixed(2);
    const o = (0.2 + random() * 0.65).toFixed(2);
    stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${o}"/>`;
  }
  const ring = random() > 0.45
    ? `<ellipse cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" rx="${(radius * 1.9).toFixed(0)}" ry="${(radius * 0.5).toFixed(0)}" fill="none" stroke="hsl(${hueB} 80% 78%)" stroke-opacity=".28" stroke-width="1.5" transform="rotate(-18 ${cx.toFixed(0)} ${cy.toFixed(0)})"/>`
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 58% 24%)"/><stop offset="1" stop-color="hsl(${hueB} 52% 11%)"/></linearGradient><radialGradient id="p" cx="34%" cy="28%"><stop offset="0" stop-color="hsl(${hueB} 88% 74%)"/><stop offset="1" stop-color="hsl(${hue} 72% 40%)"/></radialGradient></defs><rect width="400" height="300" fill="url(#b)"/>${stars}${ring}<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${radius.toFixed(0)}" fill="url(#p)"/></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, " "))}`;
}

type LocalGame = [title: string, category: string, tags: string[], description: string, controls: string];


const localGames: LocalGame[] = [
  ["Starfighter SI-01", "Action", ["Shooter", "Space", "Original"], "Fly the SI-01 through the debris belt and hold your line as long as you can.", "Move with the arrow keys or the mouse, fire with Space or click. Every cleared wave raises the stakes."],
  ["Candy Crush", "Puzzle", ["Match 3", "Casual"], "Swap candies and clear the board in endless or timed mode.", "Click or tap two adjacent candies to swap them. Match three or more in a row to clear them."],
  ["Pac-Man", "Arcade", ["Maze", "Classic"], "Clear every dot on the maze while the ghosts hunt you down.", "Use the arrow keys or W A S D to steer. Eat the power pellet to turn the tables on the ghosts."],
  ["Chess", "Puzzle", ["Strategy", "Classic"], "The full board game against a built-in opponent.", "Click a piece to select it, then click a highlighted square to move. Castling and promotion are supported."],
  ["Doodle Jump", "Arcade", ["Platform", "Endless"], "Bounce upward through platforms as high as you can climb.", "Steer with the arrow keys or A D. The platforms fall away, so keep climbing."],
  ["Solitaire", "Classic", ["Cards", "Puzzle"], "Klondike solitaire with the classic draw and stock rules.", "Click a card or a stack to move it. Double-click the stock to deal a new card, or the waste to send it back."],
  ["Sudoku", "Puzzle", ["Numbers", "Logic"], "Fill the 9x9 grid so every row, column and box adds up.", "Click a cell then type 1-9. Conflicting entries turn red so you can spot mistakes."],
  ["Crossy Road", "Arcade", ["Endless", "Adventure"], "Hop across lanes of traffic and never stop moving.", "Use the arrow keys, W A S D, or swipe to hop forward and sideways. One extra life."],
  ["Rock Paper Scissors", "Classic", ["Quick", "Versus"], "Classic best-of throwdown against the computer.", "Pick rock, paper or scissors, then click throw. First to the target score wins."],
  ["Flappy Bird", "Arcade", ["Endless", "One Button"], "Thread the gaps and keep the bird airborne.", "Click, tap or press Space to flap upward. Let go to fall."],
  ["2048", "Puzzle", ["Numbers", "Casual"], "Slide the tiles and build the 2048 tile.", "Use the arrow keys to push the whole board. Merge equal numbers to double them."],
  ["Wordle", "Puzzle", ["Words", "Daily"], "Guess the hidden word in six tries using color clues.", "Type a word and press Enter. Green means correct spot, yellow means wrong spot."],
  ["Hangman", "Puzzle", ["Words", "Classic"], "Guess the word one letter at a time before the run ends.", "Type a letter and press Enter, or guess the whole word. Six wrong guesses ends the round."],
  ["Tower Blocks", "Arcade", ["Skill", "Stacking"], "Balance the growing tower and drop each block true.", "Move with the mouse or arrow keys, then click or press Space to drop the block."],
  ["Archery", "Action", ["Aim", "Skill"], "Hit the bullseye and beat the clock across rounds.", "Hold and release the mouse or Space to draw the bow. Power sets the arrow speed, aim sets the flight."],
  ["Tic Tac Toe", "Classic", ["Strategy", "Versus"], "Three in a row against a sharp computer opponent.", "Click any empty square to place your mark."],
  ["Minesweeper", "Puzzle", ["Logic", "Classic"], "Clear the board without detonating a mine.", "Click to reveal a cell, right-click to flag it. Numbers show how many mines touch that cell."],
  ["Speed Typing", "Classic", ["Typing", "Reflex"], "Type the passage as fast and as accurately as you can.", "Just start typing. The clock runs until you finish the whole text."],
  ["Breakout", "Arcade", ["Paddle", "Classic"], "Bounce the ball and knock out every brick.", "Move the mouse or use the arrow keys to slide the paddle. Don't drop the ball."],
  ["Ping Pong", "Sports", ["Versus", "Reflex"], "Fast table tennis against a quick computer returner.", "Move with the mouse or the W and S keys. The first to eleven takes the match."],
  ["Tetris", "Arcade", ["Blocks", "Classic"], "Stack falling tetrominoes and clear complete lines.", "Arrow keys to move and rotate, down arrow to soft drop, space to hard drop."],
  ["Tilting Maze", "Puzzle", ["Maze", "Reflex"], "Guide the ball through the maze by tilting the board.", "Tilt with the arrow keys or W A S D. The ball keeps rolling with gravity."],
  ["Memory Card", "Puzzle", ["Memory", "Cards"], "Flip two cards at a time and match every pair.", "Click a card to flip it, then click a second to test the pair."],
  ["Number Guessing", "Classic", ["Numbers", "Quick"], "Find the hidden number in as few guesses as possible.", "Type a number and press Enter. Warmer and colder hints point you in the right direction."],
  ["Snake", "Arcade", ["Classic", "Reflex"], "Eat the food, grow longer, and stay off the walls.", "Steer with the arrow keys or W A S D."],
  ["Connect Four", "Classic", ["Strategy", "Versus"], "Drop tokens and line up four before the computer does.", "Click a column to drop your token into it."],
  ["Insect Catcher", "Action", ["Reflex", "Quick"], "Swat the fast insects and let the harmless ones go.", "Click or tap an insect to squash it. Grabbing a ladybird costs you points."],
  ["Speed Typer", "Classic", ["Typing", "Speed"], "Race the clock across random words and sentences.", "Type the text shown. Correct letters lock in green, mistakes flash red."],
  ["Dice Roll", "Classic", ["Dice", "Quick"], "Roll one or many dice and read the totals instantly.", "Set the dice count, then press roll to shake and total them."],
  ["Shape Clicker", "Arcade", ["Reflex", "Quick"], "Click the matching shape as fast as it appears.", "Click the shape named on screen before the timer runs out."],
  ["Typing Challenge", "Classic", ["Typing", "Words"], "Type the quote correctly before the clock wipes it.", "Type along with the quote. Backspace is allowed, mistakes cost time."],
  ["Speak Number Guess", "Classic", ["Voice", "Numbers"], "Say the number out loud and the game listens for it.", "Allow microphone access, then speak the number you think is hidden."],
  ["Fruit Slicer", "Action", ["Reflex", "Fun"], "Slice the fruit and dodge the bombs.", "Drag across the screen to cut everything in the swipe path."],
  ["Quiz", "Puzzle", ["Quiz", "Trivia"], "Answer the questions and climb the scoreboard.", "Click the answer you think is right. Each correct answer adds to your streak."],
  ["Emoji Catcher", "Arcade", ["Reflex", "Fun"], "Catch the good emoji and avoid the bombs.", "Move with the mouse or arrow keys and collect what falls."],
  ["Whack-a-mole", "Arcade", ["Reflex", "Classic"], "Whack the mole before it dives back underground.", "Click or tap the moles as they pop up. Each one is worth more than the last."],
  ["Simon Says", "Classic", ["Memory", "Reflex"], "Repeat the growing colour and sound sequence.", "Click the coloured pads in the order they light up. Survive as many rounds as you can."],
  ["Sliding Puzzle", "Puzzle", ["Tiles", "Logic"], "Slide the numbered tiles back into perfect order.", "Click a tile next to the gap to slide it. Use shuffle if you get stuck."],
  ["Mastermind", "Puzzle", ["Logic", "Strategy"], "Crack the secret code using smart feedback.", "Click pegs to cycle their colour, then submit. Black and white pegs show how close you are."],
  ["Blackjack", "Classic", ["Cards", "Casual"], "Twenty-one against the dealer, played properly.", "Click to hit or stand. Blackjack pays three to two. Dealer stands on soft seventeen."],
  ["Bubble Shooter", "Puzzle", ["Bubbles", "Match"], "Match three or more bubbles and clear the board.", "Aim with the mouse, click or tap to shoot, and swap colours with the right button."],
  ["Checkers", "Classic", ["Strategy", "Board"], "The classic draughts board with jumping captures.", "Click a piece then a highlighted square to move. Long-range jumps are legal."],
  ["Space Invaders", "Arcade", ["Shooter", "Classic"], "Defend the planet from descending waves of invaders.", "Use the arrow keys to move and fire. Clear a wave to face a faster one."],
  ["Asteroids", "Arcade", ["Shooter", "Space"], "Drift through open space and split incoming rocks.", "Thrust with the up arrow, rotate with the left and right arrows, fire with Space."],
  ["Reversi", "Classic", ["Strategy", "Board"], "Flip discs to trap your opponent's pieces.", "Click a valid square to place a disc. You must flip at least one enemy disc."],
  ["Mahjong Solitaire", "Classic", ["Tiles", "Match"], "Clear the layered tile pyramid by matching free pairs.", "Click two tiles that match and are not covered. Clear the whole layout to win."],
  ["Frogger", "Arcade", ["Retro", "Adventure"], "Carry the frog safely across the traffic and the river.", "Use the arrow keys to hop. Use the logs to ride across the water."],
  ["Poker", "Classic", ["Cards", "Strategy"], "Five-card draw poker against the computer table.", "Choose your cards, then draw. Make the best hand you can from seven cards."],
  ["Battleship", "Puzzle", ["Strategy", "Board"], "Sink the hidden fleet before the computer sinks yours.", "Click a cell to fire. A hit or miss mark appears. Sink every ship to win."],
  ["Nonogram", "Puzzle", ["Logic", "Picross"], "Use the numbers to paint the hidden picture.", "Click a cell to fill it, right-click to mark it empty. The numbers show each row and column's run lengths."],
  ["Lights Out", "Puzzle", ["Logic", "Strategy"], "Flip the grid to switch every light off.", "Click any square to toggle it and its neighbours. Clear the whole board."],
];

// Directory names under public/games, in the same order as localGames above.
const localSlugs = [
  "51-starfighter-si-01",
  "01-candy-crush-game",
  "02-pac-man-game",
  "03-chess-game",
  "04-doodle-jump-game",
  "05-solitaire-game",
  "06-sudoku-game",
  "07-crossy-road-game",
  "08-rock-paper-scissors",
  "09-flappy-bird-game",
  "10-2048-game",
  "11-wordle-game",
  "12-hangman-game",
  "13-tower-blocks",
  "14-archery-game",
  "15-tic-tac-toe",
  "16-minesweeper-game",
  "17-speed-typing-game",
  "18-breakout-game",
  "19-ping-pong-game",
  "20-tetris-game",
  "21-tilting-maze-game",
  "22-memory-card-game",
  "23-type-number-guessing-game",
  "24-snake-game",
  "25-connect-four-game",
  "26-insect-catch-game",
  "27-typing-game",
  "28-dice-roll-simulator",
  "29-shape-clicker-game",
  "30-typing-game",
  "31-speak-number-guessing-game",
  "32-fruit-slicer-game",
  "33-quiz-game",
  "34-emoji-catcher-game",
  "35-whack-a-mole-game",
  "36-simon-says-game",
  "37-sliding-puzzle-game",
  "38-mastermind-game",
  "39-blackjack-game",
  "40-bubble-shooter-game",
  "41-checkers-game",
  "42-space-invaders-game",
  "43-asteroids-game",
  "44-reversi-game",
  "45-mahjong-solitaire-game",
  "46-frogger-game",
  "47-poker-game",
  "48-battleship-game",
  "49-nonogram-game",
  "50-lights-out-game",
];

/** [id, title, category, tags, description, controls, sourceUrl, heavy] for remotely hosted titles. */
type RemoteGame = [string, string, string, string[], string, string, string, boolean];

// Games loaded straight from their own origins. A few hosts send framing blocks,
// so those entries launch through the copy-link + new-tab flow instead of this
// frame. Titles with more than one mirror live in `serverGames` below and show a
// server picker on their own page, keeping a single card in the library.
const remoteGames: RemoteGame[] = [
  ["proxy-cuphead", "Cuphead", "Action", ["Boss Rush", "Run and Gun", "Browser Ready"],
    "Cuphead's run-and-gun boss ladder, drawn like a 1930s cartoon.",
    "Arrow keys or W A S D to move, Z or J to shoot, X or K to dash. Learn each pattern and punish it.",
    "https://wasm.rip/files/cuphead/index.html", true],
  ["proxy-stardew", "Stardew Valley", "Sandbox", ["Farming", "Simulation", "Browser Ready"],
    "Restore the old farm: plant, mine, fish and build a life in the valley.",
    "W A S D to walk, the mouse to use tools and talk, E for the inventory. The day ends whether you are ready or not.",
    "https://wasm.rip/files/stardewvalley/index.html", true],
  ["proxy-lethal", "Lethal Company", "Horror", ["Co-op", "Survival", "Browser Ready"],
    "Scrape together enough scrap to make quota before the moons run out of mercy.",
    "W A S D to move, E to grab, Shift to sprint. Keep the doors shut and the lights on.",
    "https://wasm.rip/files/lethal/index.html", true],
  ["proxy-peak", "PEAK", "Party", ["Co-op", "Climbing", "Browser Ready"],
    "Four climbers, one mountain and a stamina bar that never forgives.",
    "W A S D to move, hold Space to jump, mouse to look. Climb together or fall alone.",
    "https://wasm.rip/files/peak/PEAK.html", true],
  ["proxy-rimworld", "RimWorld", "Sandbox", ["Colony", "Strategy", "Browser Ready"],
    "Build a colony on the rim and survive whatever the storyteller throws at it.",
    "The mouse selects and orders everything, W A S D pans the map. Watch the mood and the walls.",
    "https://wasm.rip/files/rimworld/index.html", true],
  ["proxy-inscryption", "Inscryption", "Horror", ["Card Game", "Puzzle", "Browser Ready"],
    "A card game that escapes its box and drags you into the dark behind it.",
    "Click a card to play it, then click a target. Read every rule before you break one.",
    "https://wasm.rip/files/inscryption/index.html", true],
  ["proxy-bendy", "Bendy (BATIM)", "Horror", ["Survival", "Horror", "Browser Ready"],
    "Escape the ink-soaked studio while Bendy hunts the hallways.",
    "W A S D to move, mouse to look, E to interact. Hide when the ink runs thick.",
    "https://wasm.rip/files/BATIM/index.html", true],
  ["proxy-miside", "MiSide", "Horror", ["Psychological", "Horror", "Browser Ready"],
    "A cute virtual world that starts noticing you watching it.",
    "W A S D to move, mouse to look, click to interact. Not every menu option is safe.",
    "https://wasm.rip/files/miside/miside.html", true],
  ["proxy-oneshot", "OneShot", "Puzzle", ["Adventure", "Story", "Browser Ready"],
    "One shot to save a world that knows you exist.",
    "Arrow keys to move, Enter to talk, the mouse to solve. Whatever you choose, it sticks.",
    "https://wasm.rip/files/oneshot-wme/index.html", true],
  ["proxy-helltaker", "Helltaker", "Puzzle", ["Choices", "Quick", "Browser Ready"],
    "Solve the grid, win the demon party, try not to overthink the heels.",
    "Arrow keys move one square at a time. Reach the demon before your turns run out.",
    "https://wasm.rip/files/Helltaker/helltaker.html", false],
  ["proxy-fez", "FEZ", "Action", ["Platform", "Indie", "Browser Ready"],
    "Turn a 3D world through four flat faces and rethink every platform you see.",
    "Arrows or W A S D to move, Q and E to rotate the world around you.",
    "https://wasm.rip/files/FEZ/fez.html", true],
  ["proxy-brotato", "Brotato", "Arcade", ["Bullet Hell", "Roguelite", "Browser Ready"],
    "A potato with too many guns survives wave after wave of enemies.",
    "W A S D or the arrows to move, your weapons fire on their own. Dodge first.",
    "https://wasm.rip/files/bpac/index.html", false],
  ["proxy-ravenfield", "Ravenfield", "Shooter", ["FPS", "Sandbox", "Browser Ready"],
    "Big-team battles with throwback low-poly soldiers and no fuss.",
    "W A S D to move, mouse to aim, click to fire, R to reload. Pick a side and push the line.",
    "https://wasm.rip/files/ravenfield/index.html", true],
  ["proxy-clustertruck", "Clustertruck", "Physics", ["Platform", "Reflex", "Browser Ready"],
    "The floor is a convoy of trucks and it never stops moving.",
    "W A S D to move, Space to jump, Shift to slide. Never touch the ground.",
    "https://wasm.rip/files/ClusterTruck/clustertruck.html", true],
  ["proxy-plagueinc", "Plague Inc", "Puzzle", ["Strategy", "Simulation", "Browser Ready"],
    "Design a plague and outsmart the cure before it ships.",
    "The mouse evolves and spreads everything. Watch the news for the cure's progress.",
    "https://wasm.rip/files/plauge/index.html", false],
  ["proxy-lobcorp", "Lobotomy Corporation", "Horror", ["Management", "Horror", "Browser Ready"],
    "A facility that harvests monsters from its own inmates. Keep it contained.",
    "The mouse runs the rooms and the agents. Read every warning before you open a door.",
    "https://wasm.rip/files/lob-corp/index.html", true],
  ["proxy-trombonechamp", "Trombone Champ", "Party", ["Rhythm", "Music", "Browser Ready"],
    "The trombone rhythm game where every wrong note is entirely your fault.",
    "Hold Space or the mouse and slide to reach each pitch. Keep the beat, keep the pride.",
    "https://wasm.rip/files/tchamp/index.html", false],
  ["proxy-granny3", "Granny 3", "Horror", ["Escape", "Horror", "Browser Ready"],
    "Three days in the house, and Granny has new toys this time.",
    "W A S D to move, mouse to look, E to interact. Noise is a timer, so move quietly.",
    "https://wasm.rip/files/granny/granny3.html", true],
  ["proxy-howtofish", "How to Fish", "Sports", ["Fishing", "Relaxing", "Browser Ready"],
    "Cast, wait, and land the catch of the day.",
    "The mouse casts and reels, Space hooks. Keep the line tight and the patience longer.",
    "https://wasm.rip/files/HowToFish/HowToFish.html", false],
  ["proxy-scp", "SCP: Containment Breach", "Horror", ["Survival", "Sci-Fi", "Browser Ready"],
    "The facility is breached. Do not let anything with a number get close to you.",
    "W A S D to move, E to interact, Shift to run. Read the documents and close the doors behind you.",
    "https://wasm.rip/files/scp/index.html", true],
  ["proxy-baldi", "Baldi's Birthday Bash", "Horror", ["Puzzle", "Horror", "Browser Ready"],
    "Collect the notebooks, answer the questions, and outrun the maths teacher.",
    "W A S D to move, E to grab. Wrong answers make him faster, so get them right.",
    "https://wasm.rip/files/birthdaybash/index.html", true],
  ["proxy-boilnoodles", "Boil Noodles at Night", "Party", ["Cooking", "Cozy", "Browser Ready"],
    "A late-night noodle stand: serve the bowl and mind the clock.",
    "The mouse picks and serves, Space boils. Watch the pot before it spills over.",
    "https://wasm.rip/files/boilnoodles/index.html", false],
  ["proxy-cheeserolling", "Cheese Rolling", "Physics", ["Physics", "Ragdoll", "Browser Ready"],
    "Chase a wheel of cheese down a very steep hill and try to land it.",
    "Arrows or W A S D to tumble, Space to jump. Gravity does most of the work.",
    "https://wasm.rip/files/cheese-rolling/index.html", false],
  ["proxy-diceamillion", "Dice A Million", "Puzzle", ["Dice", "Numbers", "Browser Ready"],
    "Roll, combine and hit the target number before the dice run out.",
    "Click to roll, click again to lock the dice you want. Match the goal to advance.",
    "https://wasm.rip/files/diceAmillion/diceamillion.html", false],
  ["proxy-mfdw2", "Man From The Window 2", "Horror", ["Stealth", "Horror", "Browser Ready"],
    "He is already on the way to the window. Do not let him see you.",
    "W A S D to move, E to interact. Watch the window and keep perfectly still.",
    "https://wasm.rip/files/MFDW2/index.html", true],
  ["proxy-beatblock", "Beatblock", "Arcade", ["Rhythm", "Reflex", "Browser Ready"],
    "Ride the beat through a tunnel that reacts to whatever is playing.",
    "Hold Space to shield and release to pass the gates. Timing beats speed.",
    "https://wasm.rip/files/beatblock/index.html", false],
  ["proxy-happyroom", "Happy Room", "Physics", ["Sandbox", "Physics", "Browser Ready"],
    "A toybox of traps for a very durable test dummy.",
    "The mouse places traps and props, then the physics take over. Combine them for higher scores.",
    "https://wasm.rip/files/happy-room/index.html", false],
  ["proxy-agesofconflict", "Ages of Conflict", "Puzzle", ["Strategy", "Map", "Browser Ready"],
    "Paint the whole map your colour, one country at a time.",
    "Click a country to select it, then click a neighbour to attack it.",
    "https://wasm.rip/files/aoc/index.html", false],
  ["proxy-whiletruelearn", "while True: learn()", "Puzzle", ["Programming", "Puzzle", "Browser Ready"],
    "Teach a cat-fetching machine with code blocks instead of arguments.",
    "Drag blocks into the pipeline with the mouse, then run it and read the output.",
    "https://wasm.rip/files/wtl/index.html", false],
  ["proxy-crashoutcrew", "Crashout Crew", "Arcade", ["Racing", "Party", "Browser Ready"],
    "Tiny cars, big pile-ups, one finish line that nobody respects.",
    "Arrows or W A S D to drive, Space for a burst of speed. Survive the first corner.",
    "https://wasm.rip/files/cc/index.html", true],
  ["proxy-mfds", "Message From Deep Space", "Arcade", ["Mystery", "Short", "Browser Ready"],
    "A signal arrives from somewhere far away. Someone has to answer it.",
    "The mouse explores and answers. Headphones make it land harder.",
    "https://wasm.rip/files/TMFDS/index.html", false],
  ["proxy-dudestop", "Dude, Stop", "Puzzle", ["Point and Click", "Comedy", "Browser Ready"],
    "Someone keeps tidying up your beautiful chaos. Stop them.",
    "Click the world to interact and solve each scene in as few moves as possible.",
    "https://wasm.rip/files/dudestop/index.html", false],
  ["proxy-hillclimb", "Hill Climb Racing", "Racing", ["Driving", "Physics", "Browser Ready"],
    "Gas, gravity, and a chassis that folds the moment you land wrong.",
    "Right arrow or D for gas, left arrow or A to reverse. Land on the wheels.",
    "https://wasm.rip/files/hcr/index.html", false],
  ["proxy-toasterball", "Toasterball", "Physics", ["Sports", "Physics", "Browser Ready"],
    "Bread-based soccer with far too much bounce.",
    "Arrows or W A S D to shove, Space to jump. Score however it happens to go in.",
    "https://wasm.rip/files/toasterball/index.html", false],
  ["proxy-minecraft", "Minecraft 1.8.8", "Sandbox", ["Building", "Survival", "Browser Ready"],
    "The classic 1.8.8 build: mine, craft, build, and watch the sun go down.",
    "W A S D to move, mouse to look and mine, Space to jump, E for the inventory, click to place.",
    "https://wasmarcade.com/minecraft", true],
  ["proxy-flashgames", "Flash Games", "Arcade", ["Collection", "Retro", "Browser Ready"],
    "A cabinet of old Flash titles kept alive in the browser.",
    "Each game keeps its own keys, most use the arrows and Space.",
    "https://wasmarcade.com/flash-games", false],
  ["proxy-arcadeclassics", "Arcade Classics", "Classic", ["Retro", "Collection", "Browser Ready"],
    "Coin-op staples in one cabinet.",
    "Arrows to steer, Space to start, P to pause. Every game shows its own layout.",
    "https://wasmarcade.com/retro-games", false],
  ["proxy-tf2", "Team Fortress 2", "Shooter", ["FPS", "Multiplayer", "Browser Ready"],
    "Nine classes, one payload and endless arguing at the spawn door.",
    "W A S D to move, mouse to aim, click to fire, number keys for class abilities.",
    "https://tf2.riddy.workers.dev/", true],
  ["proxy-doom2", "DOOM II Multiplayer", "Shooter", ["FPS", "Multiplayer", "Browser Ready"],
    "Hell on Earth, this time with company.",
    "W A S D to move, the mouse to aim, click or Ctrl to fire, Space to open doors.",
    "https://doom.pieter.com/", true],
  ["proxy-mw2", "Modern Warfare 2", "Shooter", ["FPS", "Campaign", "Browser Ready"],
    "The campaign through the proxy: no Russian, plenty of noise.",
    "W A S D to move, mouse to aim, click to fire, R to reload, C to crouch.",
    "https://ovz-game-production.up.railway.app/", true],
  ["proxy-runescapeclassic", "RuneScape Classic", "Action", ["MMO", "RPG", "Browser Ready"],
    "The old-school world of Gielinor, exactly as slow and as charming as you remember.",
    "Click to walk, fight and gather. Read the skills menu before you grind.",
    "https://runescapeclassic.gold/", true],
  ["web-pokemon-redstone", "Pokémon Redstone", "Sandbox", ["Pokemon", "Adventure", "Browser Ready"],
    "A fan-made Pokémon adventure built on the Redstone engine.",
    "Arrow keys or W A S D to move, Enter to interact and talk. Keep the team fed and healthy.",
    "https://pokemon-redstone.pages.dev/", true],
  ["web-gta-chinatown", "GTA Chinatown Wars", "Action", ["Open World", "Driving", "Browser Ready"],
    "Liberty City from above, with the Triads pulling every string.",
    "W A S D or the arrows to move and drive, mouse to aim. Touch and swipe where the build asks for it.",
    "https://gta-chinatown-wars.pages.dev/", true],
  ["web-lego-island", "LEGO Island", "Action", ["Platform", "Retro", "Browser Ready"],
    "The Brickster is loose and the Info Man needs a courier.",
    "Arrows or W A S D to move, Space to jump, Enter to talk and collect the studs.",
    "https://isle.pizza/", true],
  ["web-taipei-rush", "Taipei Rush", "Racing", ["Driving", "Endless", "Browser Ready"],
    "Dodge through Taipei traffic at rush hour and keep the run alive.",
    "Arrow keys or A D to steer, Space or up to boost. Watch the mirror more than the speedo.",
    "https://www.taipei-rush.app/", true],
  ["web-redcoats", "Redcoats", "Action", ["Strategy", "Action", "Browser Ready"],
    "Hold the line with a squad that reloads one volley at a time.",
    "Mouse to order your squad, arrow keys to pan the battlefield.",
    "https://redcoats.io/app/", true],
  ["web-salty-seas", "Salty Seas", "Action", ["Sailing", "Co-op", "Browser Ready"],
    "Crew a ship through hostile water and argue about who mans the cannons.",
    "W A S D to steer, mouse to aim the guns, Space to fire.",
    "https://saltyseas.io/app/", true],
  ["web-park-baron", "Park Baron", "Puzzle", ["Management", "Tycoon", "Browser Ready"],
    "Lay out the rides, price the tickets and keep the guests happy.",
    "The mouse places paths and rides. Watch the happiness meter before you raise prices.",
    "https://parkbaron.com/play", true],
  ["web-sandstorm", "SandStorm", "Arcade", ["Survival", "Action", "Browser Ready"],
    "Hold the outpost while the sandstorm rolls in.",
    "W A S D to move, mouse to aim, click to fire. Keep your back to the wall.",
    "https://sandstorm.ink/play.html", true],
  ["web-seedbed", "Seedbed", "Sandbox", ["Farming", "Cozy", "Browser Ready"],
    "A quiet plot of land, a few seeds and all the time in the world.",
    "The mouse plants, waters and harvests. Click a tool, then click the plot.",
    "https://playseedbed.com/", true],
  ["web-halo-community", "Halo CE — Community Port", "Shooter", ["FPS", "Story", "Browser Ready"],
    "Halo: Combat Evolved, ported to the browser by the community.",
    "W A S D to move, mouse to aim, click to fire, R to reload, E to swap weapons.",
    "https://halo.exenu.co.uk/", true],
  ["web-dragonball-bt3", "Dragon Ball Z BT3", "Action", ["Fighting", "Anime", "Browser Ready"],
    "Budokai-style battles with ki blasts that fill the whole screen.",
    "Arrows or W A S D to move, Z or J to attack, X or K to blast, Shift to charge.",
    "https://dragonballbt3.online/", true],
  ["web-city-chase", "City Chase", "Action", ["Escape", "Runner", "Browser Ready"],
    "The sirens are behind you and the rooftops are ahead.",
    "Arrow keys or W A S D to run and jump, Space for the slide. Do not get cornered.",
    "https://playgama.com/export/game/city-chase-escape-police?clid=p_a1e62e06-8452-4b40-8f90-5af6adddadc6", true],
  ["web-binding-isaac", "Binding of Isaac: Repentance+", "Action", ["Roguelite", "Bullet Hell", "Browser Ready"],
    "Every run down into the basement is a different bad idea.",
    "W A S D to move, arrows to shoot tears, Space to use the active item.",
    "https://tboi.online/", true],
  ["web-tweetcraft", "Tweetcraft", "Arcade", ["Social", "Creative", "Browser Ready"],
    "Build and explore a world made out of posts.",
    "W A S D to move, Space to jump, mouse to interact with what you find.",
    "https://tweetcraft.jai.vin/", true],
  ["web-super-mario-zombies", "Super Mario Zombies", "Arcade", ["Platform", "Parody", "Browser Ready"],
    "The plumber's worst week, with far more teeth than usual.",
    "Arrows or W A S D to move, Space to jump. Stomp first, ask questions later.",
    "https://smz.fun/", true],
  ["web-crash-bash", "Crash Bash Online", "Party", ["Party", "Multiplayer", "Browser Ready"],
    "Wumpa-fuelled party games for up to four.",
    "Arrows to move, Space to use your item, number keys for player two and beyond.",
    "https://crashbash.app/", true],
];

// The three headline titles lead the library, in this order, then the rest follow.
/** Hosts that send X-Frame-Options / CSP frame-ancestors, so they cannot load in this frame.
 * Each entry was probed: the cross-origin iframe is refused, so its card hands over a link. */
const NON_FRAMABLE_HOSTS = [
  "wasmarcade.com",
  "wasm.rip",
  "spawn.co",
  "playgta5.pro",
  "dos.zone",
  "bunnyhop.lol",
  "2004.lostcity.rs",
  "lasvegasherogame.com",
  "waw.fun",
  "zombies.concentric.live",
  "fifa14.online",
  "pes14.online",
  "wwepain.online",
  "burnout3.online",
  "mortalkombatsm.online",
  "tekkendr.live",
  "nfsunderground2.site",
  "midnighhtclub3.online",
  "morrowind.app",
  "pokeweb.morisoba.moe",
];

/** Cover art that ships with the latest batch of titles. */
const IMG = "https://www.inxanitylabs.com/assets/games/";

/** Confirmed page-1 covers for the community-dump batch, keyed by game id. */
const COVERS: Record<string, string> = {
  "starcraft-openbw": "https://ported2browser.com/storage/covers/starcraft-openbw.webp",
  "mario-kart-64-online": "https://ported2browser.com/storage/covers/mario-kart-64-online.webp",
  "fifa-14": "https://ported2browser.com/storage/covers/fifa-14.webp",
  "do-not-take-this-cat-home": "https://ported2browser.com/storage/covers/do-not-take-this-cat-home.webp",
  "dbz-budokai3": "https://ported2browser.com/storage/covers/dbz-budokai-3.webp",
  "gran-turismo-4": "https://ported2browser.com/storage/covers/gran-turismo-4.webp",
  "nfs-underground-2": "https://ported2browser.com/storage/covers/need-for-speed-underground-2-pc.webp",
  "street-fighter-anniversary": "https://ported2browser.com/storage/covers/street-fighter-ac.webp",
  "downhill-domination": "https://ported2browser.com/storage/covers/downhill-domination.webp",
  "super-mario-galaxy": "https://ported2browser.com/storage/covers/super-mario-galaxy.webp",
  "worms-ow2": "https://ported2browser.com/storage/covers/worms-ow-2.webp",
  "pokemon-park-tycoon": "https://ported2browser.com/storage/covers/pokemon-park-tycoon.webp",
  "tekken-4": "https://ported2browser.com/storage/covers/tekken-4.webp",
  "soulcalibur-2": "https://ported2browser.com/storage/covers/soulcalibur-2.webp",
  zeldamon: "https://ported2browser.com/storage/covers/zeldamon.webp",
  "ssx-3": "https://ported2browser.com/storage/covers/ssx-3.webp",
  "marvel-vs-capcom-2": "https://ported2browser.com/storage/covers/marvel-vs-capcom-2.webp",
  "pes-2011": "https://ported2browser.com/storage/covers/pro-evolution-soccer-11.webp",
  "dbz-budokai": "https://ported2browser.com/storage/covers/dbz-budokai.webp",
  "resident-evil-4": "https://ported2browser.com/storage/covers/resident-evil-4.webp",
  "formula-one-06": "https://ported2browser.com/storage/covers/formula-one-06.webp",
  "slime-rancher": "https://ported2browser.com/storage/covers/slime-rancher.webp",
  pokeisaac: "https://ported2browser.com/storage/covers/pokeisaac.webp",
  "tekken-5": "https://ported2browser.com/storage/covers/tekken-5.webp",
  "def-jam-fight-for-ny": "https://ported2browser.com/storage/covers/def-jam-fight-for-ny.webp",
  burnout3: "https://ported2browser.com/storage/covers/burnout-3-takedown.webp",
};

/** SI premium proxy routes are always handed over as a link, never framed: every
 * title (or server) whose URL points at this host opens in the player's own tab. */
const PREMIUM_HOST = "sigamespremiumrp.spideyiraj1925.workers.dev";

/** True only when the URL itself lives on the premium host — a proxy URL that
 *  carries it inside `?url=` is a different host and can be framed. */
function isPremiumUrl(url: string): boolean {
  try {
    return new URL(url).hostname === PREMIUM_HOST;
  } catch {
    return url.includes(PREMIUM_HOST);
  }
}

function handOverPremium<T extends Game>(list: T[]): T[] {
  return list.map((game) => {
    const onPremium = isPremiumUrl(game.sourceUrl);
    const servers = game.servers?.map((server) =>
      isPremiumUrl(server.url) && !server.external ? { ...server, external: true } : server,
    );
    if (!onPremium && !servers) return game;
    return { ...game, ...(servers ? { servers } : {}), ...(onPremium ? { openInNewTab: true } : {}) };
  });
}

/** [id, title, category, tags, description, controls, sourceUrl, type, heavy, cover?] for titles played on their own site. */
type LinkedGame = [string, string, string, string[], string, string, string, Game["type"], boolean, string?];

// Hosts that refuse to be framed (X-Frame-Options / CSP frame-ancestors) or are
// plain pages rather than an embeddable build: each card hands the player over
// to the game's own page instead of loading it in this frame. Every URL was
// checked for reachability and for its framing headers before being listed.
const linkedGames: LinkedGame[] = [
  ["snail-mail", "Snail Mail", "Arcade", ["Casual", "Side Scroller", "Browser Ready"],
    "Deliver the mail at a snail's pace — crawl, boost and pipe your way across each letter run.",
    "Click the frame first so it takes the keyboard, then use the arrow keys to move and Space for a burst of speed. Reach the mailbox at the end of the route.",
    "https://snail.banteg.xyz/", "iframe", false],
  ["nfs-most-wanted", "Need for Speed: Most Wanted", "Racing", ["Police Chase", "Open World", "Classic"],
    "The blacklist pursuit against the cops — the BMW M3 GTR run, played from the game's own playgta5.pro page.",
    "Click the page first so it takes the keyboard, then drive with the key map in its Keyboard and gamepad panel; a gamepad works too. Set the resolution and full screen from the page's own options.",
    "https://nfs.playgta5.pro", "external", false],
  ["nfs-underground-2", "Need for Speed: Underground 2", "Racing", ["Street Racing", "Tuning", "Night"],
    "Street racing after dark: build the car, run the circuits and own Bayview.",
    "Arrow keys or W A S D to drive, Space for the handbrake, Shift for nitrous. Click into the game window so it takes the keyboard.",
    "https://nfsu2.xyz/", "external", true],
  ["midnight-club-3-dub", "Midnight Club 3: DUB Edition", "Racing", ["Street Racing", "Open World", "Browser Ready"],
    "Three cities, tuned rides and the DUB remix scene, streamed in this frame through the RetroStic player.",
    "Click the frame to focus it, then steer with the arrow keys and use the emulator's button keys for the menus. The ROM streams in first — give it a moment.",
    "https://www.retrostic.com/roms/psp/midnight-club-3-dub-edition-83822/play", "iframe", true],
  ["wwe-smackdown-raw-2011", "WWE SmackDown vs. Raw 2011", "Sports", ["Wrestling", "Fighting"],
    "The full 2011 roster, story mode and pay-per-views, running on the game's own site.",
    "Arrow keys to move around the ring, with the action keys for strikes, grapples and signatures. Follow the key map the site shows before each match.",
    "https://wwe2011.online/", "external", true],
  ["pes-2014", "PES 2014", "Sports", ["Football", "Classic"],
    "Pro Evolution Soccer 2014, playable from its Game-Game page — the supplied link had moved.",
    "Arrow keys to move and pass, A to shoot, D to through ball, S to sprint, following the site's on-screen key map.",
    "https://game-game.com/online-pes2014/", "external", true],
  ["fifa-14", "FIFA 14", "Sports", ["Football", "Classic"],
    "FIFA 14 in the browser on Y8 — kick-offs, leagues and Ultimate-style squads from its own page.",
    "Arrow keys or W A S D to move, the letter keys to pass, shoot and slide as shown by the site's overlay. Click the game first so it takes the keys.",
    "https://www.y8.com/games/fifa_14", "external", false],
  ["tekken-5-dark-resurrection", "Tekken 5: Dark Resurrection", "Fighting", ["Fighting", "Classic", "Browser Ready"],
    "The PSP Dark Resurrection cut with the full roster and extra stages, streamed in this frame.",
    "Click the frame to focus it, then move with the arrow keys and attack with the emulator's button keys. The ROM streams in before the fight starts.",
    "https://www.retrostic.com/roms/psp/tekken-dark-resurrection-83778/play", "iframe", true],
  ["pes-2011", "PES 2011", "Sports", ["Football", "Flash"],
    "The PES 2011 browser game on JeuxD, played full-screen on its own page.",
    "Arrow keys to move and pass, Space to shoot — the page runs its game once it loads. This host only serves plain HTTP, so it opens as a normal page.",
    "http://www.jeuxd.fr/pes-2011-flash-gratuit-en-plein-ecran", "external", false],
  ["pokemon-games", "Pokémon Games (18)", "RPG", ["Collection", "Retro"],
    "Eighteen Pokémon titles gathered on one RetroGamesNexus series page — the classic handheld generations in one place.",
    "Pick a generation on the series page, then play with that game's own controls; the handheld originals follow the usual D-pad and A/B layout.",
    "https://retrogamesnexus.com/game-series/pokemon-games", "external", false],
  ["majesty-gold-hd", "Majesty Gold HD", "Strategy", ["Kingdom", "Classic"],
    "The GOG.com page for Majesty Gold HD — the kingdom-defence classic with its expansions.",
    "Left-click to place buildings and post bounties, drag to scroll the map. Heroes act on their own; your job is the economy and the rewards.",
    "https://www.gog.com/game/majesty_gold_hd", "external", false],
  ["portal", "Portal", "Puzzle", ["FPS", "First-Person", "Classic", "Browser Ready"],
    "The Aperture test chambers, ported to the browser — the whole run downloads straight into this frame.",
    "W A S D to move, mouse to look, click to fire the portal gun, E to lift objects. Blue is your entry, orange your exit.",
    "https://yikes.pw/portal/", "iframe", true],
  ["no-one-lives-forever", "No One Lives Forever", "Shooter", ["FPS", "Spy", "Classic", "Browser Ready"],
    "Cate Archer's sixties spy-caper FPS in the browser — gadgets, disguises and cat-and-mouse missions.",
    "W A S D to move, mouse to aim, click to fire, R to reload, F for doors and pickups. Use the gadgets when stealth stops working.",
    "https://playnolf.com", "iframe", true],
  ["morrowind", "The Elder Scrolls III: Morrowind", "RPG", ["Open World", "Fantasy"],
    "Vvardenfell through the Virtastic browser build of Morrowind — the page opens on the host's own site.",
    "W A S D to move, mouse to look, left-click to attack, I for inventory and J for the journal. Reading the journal is half the trip.",
    "https://morrowind.virtastic.app", "external", true],
  ["super-monkey-ball", "Super Monkey Ball", "Arcade", ["Party", "Classic", "Browser Ready"],
    "AiAi and the crew rolling through the maze worlds in a browser port of the party classic.",
    "Arrow keys or the mouse to tilt the world; the monkey rolls wherever you point it. Keep to the middle of the path — the edges drop away.",
    "https://monkeyball-online.pages.dev", "iframe", true],
  ["quake-episode-1", "Quake (Episode 1)", "Shooter", ["FPS", "Classic", "Browser Ready"],
    "The original Quake's first episode running through the netquake.io port, right in this frame.",
    "W A S D to move, mouse to aim, click to shoot, Space to jump, E to use switches. The first slipgate is straight ahead.",
    "https://www.netquake.io/", "iframe", true],
  ["crimsonland", "Crimsonland", "Shooter", ["Top Down", "Survival", "Classic"],
    "The top-down carnage classic — dozens of weapons and a screen full of bugs, on the game's own site.",
    "W A S D or the arrows to move, mouse to aim and shoot, Space for the special weapon. Grab every perk that drops.",
    "https://crimson.land/play", "external", true],
  ["cricket-07", "Cricket 07", "Sports", ["Cricket", "Sports", "Multiplayer"],
    "Cricket 07 in the browser — full innings with bat and ball, plus online 1v1 through the page's own room codes.",
    "Batting: S for the normal shot, hold Shift for the lofted one, D for the advanced shot, arrows for shot direction, D to take a run and A to cancel. Bowling: S for the stock delivery, A / D / Shift / Alt for the specials, arrows to place the ball. W to go back, Esc to pause.",
    "https://cricket.playgta5.pro", "external", false],
  ["road-rash", "Road Rash", "Racing", ["Motorbike", "Beat 'em up", "Classic"],
    "Road Rash back in your browser — race, fight and relive the classic motorcycle brawls from its own play page.",
    "Accelerate with ↑, steer with ← and →, punch with Space, kick with K, and pause with Esc. Land your hits while you hold your speed.",
    "https://roadrash.playgta5.pro/play.html", "external", false],
  // ── Latest batch: titles that run inside this frame ───────────────────────
  ["princejs", "Prince of Persia (JS)", "Platformer", ["Classic", "Browser Ready"],
    "The 1989 classic rebuilt in JavaScript — the same twelve rooms and the same sixty minutes, no emulator in the way.",
    "Arrows to run, jump and climb, Shift to stand and crouch, Ctrl to stab. Click the frame first so it takes the keys.",
    "https://princejs.com/", "iframe", false],
  ["harvest", "Harvest: Massive Encounter", "Strategy", ["Tower Defense", "Base Building", "Browser Ready"],
    "Drop harvester beams on an alien world and hold the line — every night brings a bigger wave of bugs.",
    "Left-click to place harvesters, turrets and research labs, drag to scroll the map. Build wide early and let the lasers do the rest.",
    "https://harvest.banteg.xyz/", "iframe", true, IMG + "harvest-massive-encounter-art.webp"],
  ["myth", "Myth: The Fallen Levels", "Strategy", ["Tactics", "Fantasy", "Browser Ready"],
    "Bungie's tactical classic — small armies, real physics and no rebuilding the dead between fights.",
    "Left-click to select your warband, right-click to move or attack, Tab to cycle units, B for the minimap. Lead with the archers.",
    "https://myth.game/", "iframe", true],
  ["cyberpunk", "Cyberpunk 2077", "RPG", ["Open World", "Story", "Browser Ready"],
    "Night City through the browser build — the whole prologue to the endgame, no launcher required.",
    "W A S D to move, mouse to look, click to attack, Tab for the inventory. Follow the page's own key map for the rest.",
    "https://cyberpunk2077.lol/game", "iframe", true, IMG + "cyberpunk-2077-art.webp"],
  ["cuphead-wally", "Cuphead: Wally Warbles", "Action", ["Boss Fight", "Run and Gun", "Scratch"],
    "Wally Warbles in a cage match — one of Cuphead's feathered boss fights, running from its own build.",
    "Arrow keys to move, Space to jump, Z to shoot and X to dash — the project shows its own key layout on the start screen. Watch for the eggs.",
    "https://turbowarp.org/178944041", "iframe", false, IMG + "cuphead-wally-warbles-art.webp"],
  // ── Latest batch: titles that hand over their own page ────────────────────
  ["bunnyhop", "bunnyhop.lol", "Shooter", ["Counter-Strike", "Bunnyhop", "Multiplayer"],
    "Counter-Strike: Source bunny hopping across 600+ maps, from bhop_eazy to the hardest runs — nothing to install.",
    "Hold jump and keep your strafe rhythm: A and D to strafe with the mouse turning in sync. Click the frame first so it takes the keys.",
    "https://bunnyhop.lol/", "external", false],
  ["2004scape", "2004Scape", "RPG", ["MMO", "Browser", "Multiplayer"],
    "A free, open-source preservation of the 2004-era browser MMO — community-run and free to play.",
    "Click to walk, use the tabs for inventory, stats and the map, and the chat box for commands. Make an account on the page to keep your progress.",
    "https://2004.lostcity.rs/", "external", true],
  ["gh3", "Guitar Hero III", "Rhythm", ["Music", "Guitar", "Browser"],
    "Legends of rock from the site's own browser page — the fretboard and the crowd in one place.",
    "The site's own key map runs the frets and the strum — click the page first so it takes the keyboard, then keep to the beat.",
    "https://lasvegasherogame.com/gh3/", "external", false, IMG + "guitar-hero-3-art.webp"],
  ["wwepain", "WWE Here Comes the Pain", "Sports", ["Wrestling", "Fighting"],
    "SmackDown! Here Comes the Pain in the browser — solo exhibition or an online 1v1.",
    "Arrow keys to move around the ring, the action keys for strikes, grapples and finishers — the page shows its key map before the bell.",
    "https://wwepain.online/", "external", true, IMG + "wwe-here-comes-the-pain-art.webp"],
  ["burnout3", "Burnout 3: Takedown", "Racing", ["Racing", "Destruction", "Classic"],
    "Burnout 3 in the browser — crash traffic for takedowns and boost through the races.",
    "Arrow keys or W A S D to drive, Space for the handbrake. The page also takes a gamepad.",
    "https://burnout3.online/", "external", true, IMG + "burnout-3-art.webp"],
  ["mk-shaolin-monks", "Mortal Kombat: Shaolin Monks", "Fighting", ["Fighting", "Co-op", "Classic"],
    "Shaolin Monks on the browser build — story mode with a friend or a straight Versus bout.",
    "Arrow keys to move and jump, the action keys for punches, kicks and grapples — the page's key map shows the rest.",
    "https://mortalkombatsm.online/", "external", true, IMG + "mk-shaolin-monks-art.webp"],
  ["diablo2", "Diablo II", "Action", ["RPG", "Hack and Slash", "DOS"],
    "The 2000 action-RPG classic through the DOS.zone player — Baal, the Cow King and all.",
    "Left-click to move and attack, right-click for skills, I for inventory, C for the character sheet, Esc to save and quit.",
    "https://dos.zone/diablo-2/", "external", true, IMG + "diablo.webp"],
  ["mk-trilogy", "Mortal Kombat Trilogy", "Fighting", ["Fighting", "Classic", "DOS"],
    "Every fighter and every arena from the 1996 compilation, in the browser.",
    "Arrows to move, jump and crouch, Ctrl and Alt for the attacks, Enter to block. The pause screen shows the full key map.",
    "https://dos.zone/mortal-kombat-trilogy/", "external", true],
  ["resident-evil", "Resident Evil", "Horror", ["Survival Horror", "Classic", "DOS"],
    "Survive the Spencer Mansion — the original 1996 survival horror through the DOS.zone player.",
    "Arrows to move, Enter to interact and fire through doors, Esc for the menu. Ink ribbons still save your game.",
    "https://dos.zone/resident-evil/", "external", true],
  ["tomb-raider", "Tomb Raider", "Action", ["Adventure", "Classic", "DOS"],
    "Lara's first outing — the 1996 original through the DOS.zone player.",
    "Arrows to move and turn, Ctrl to interact, Shift to jump and grab ledges, Space to walk carefully. The start screen shows the key map.",
    "https://dos.zone/tomb-raider/", "external", true],
  ["fallout", "Fallout", "RPG", ["Post Apocalyptic", "Turn Based", "DOS"],
    "The 1997 wasteland classic through the DOS.zone player — choices first, gunfire second.",
    "The mouse rules the wasteland: left-click to move and act, right-click to inspect, I for inventory, Esc to save.",
    "https://dos.zone/fallout/", "external", true],
  ["theme-hospital", "Theme Hospital", "Simulation", ["Management", "Classic", "DOS"],
    "Cure bloaty-headed patients and keep the ward in the black — Bullfrog's 1997 classic in the browser.",
    "Left-click to place rooms and buy equipment, drag to scroll, and the bottom bar for finances and research.",
    "https://dos.zone/theme-hospital/", "external", true],
  ["worms-armageddon", "Worms Armageddon", "Strategy", ["Turn Based", "Multiplayer", "DOS"],
    "The worm-fighting peak — land, aim, and blow the other team into next week.",
    "Left-click to aim, hold to build power, release to fire. Enter ends the turn and the bottom bar switches items.",
    "https://dos.zone/worms-armageddon/", "external", true],
  ["age-of-empires2", "Age of Empires II", "Strategy", ["RTS", "Historical", "DOS"],
    "Gather, build and conquer in the 1999 classic, through the DOS.zone player.",
    "Left-click to select units and buildings, right-click to move or attack, the bottom panel to produce and advance ages.",
    "https://dos.zone/age-of-empires2/", "external", true],
  ["warcraft3", "Warcraft III", "Strategy", ["RTS", "Fantasy", "DOS"],
    "Heroes, gold and the Scourge — Warcraft III through the DOS.zone player.",
    "Left-click to select, right-click to order, the command card for abilities and buildings. Send your hero to the tavern first.",
    "https://dos.zone/warcraft-iii/", "external", true],
  ["red-alert", "Command & Conquer: Red Alert", "Strategy", ["RTS", "Classic", "DOS"],
    "The Soviet and Allied campaigns of the 1996 classic, in the browser.",
    "Left-click to select, right-click to move, the right-hand sidebar to build units and structures. Keep an eye on the minimap.",
    "https://dos.zone/command-conquer-red-alert/", "external", true],
  ["homm2", "Heroes of Might and Magic II", "Strategy", ["Turn Based", "Fantasy", "DOS"],
    "Build your castle, recruit heroes and take the adventure map one town at a time.",
    "Left-click to move your hero and pick town options, right-click to inspect a tile, the bottom bar for army and gold.",
    "https://dos.zone/heroes-of-might-and-magic-ii/", "external", true],
  ["prince-dos", "Prince of Persia (DOS)", "Platformer", ["Classic", "DOS"],
    "The original 1990 DOS release through the DOS.zone player — sixty minutes to rescue the princess.",
    "Arrows to run and jump, Shift to stand and climb, Ctrl to stab. Guards take two hits; the spikes take one.",
    "https://dos.zone/prince-of-persia-1990/", "external", true],
  ["nfs-dos", "Need for Speed (DOS)", "Racing", ["Racing", "Classic", "DOS"],
    "The 1995 original through the DOS.zone player — supercars, police chases and the Ferraris of the era.",
    "Up to accelerate, Down to brake, Left and Right to steer, Enter for the menu. Pick your car before the light turns green.",
    "https://dos.zone/the-need-for-speed-sep-1995/", "external", true],
  ["gta-vc-dos", "GTA Vice City (DOS)", "Action", ["Open World", "Driving", "DOS"],
    "Vice City through the open-source DOS engine build — neon, bikes and bad decisions.",
    "Arrows to walk and drive, Enter to get in and out of cars, Ctrl to fire. The whole city is open from the first mission.",
    "https://dos.zone/grand-theft-auto-vice-city/", "external", true, IMG + "gta-vice-city.webp"],
  ["doom", "Doom", "Shooter", ["FPS", "Classic", "DOS"],
    "1993's Doom through the DOS.zone player — E1M1 and the rest of the show.",
    "W A S D or the arrows to move, Ctrl to fire, Space to use doors, Shift to run, 1-7 to switch weapons.",
    "https://dos.zone/doom-dec-1993/", "external", true, IMG + "doom.webp"],
  ["doom2", "Doom II", "Shooter", ["FPS", "Classic", "DOS"],
    "Hell on Earth — Doom II through the DOS.zone player.",
    "W A S D to move, Ctrl to fire, Space to use, Shift to run, Tab for the map. The super shotgun is one key away.",
    "https://dos.zone/doom-ii-oct-10-1994/", "external", true, IMG + "doom.webp"],
  ["quake-dos", "Quake (DOS)", "Shooter", ["FPS", "Classic", "DOS"],
    "The 1996 original through the DOS.zone player — before the ports, at the source.",
    "W A S D to move, mouse to turn, Ctrl to fire, Space to jump, Enter to use. Click the frame first so it takes the keys.",
    "https://dos.zone/quake-1996/", "external", true, IMG + "quake-art.webp"],
  ["wolfenstein3d", "Wolfenstein 3D", "Shooter", ["FPS", "Classic", "DOS"],
    "BJ's first escape from Castle Wolfenstein, straight in the browser.",
    "Arrows to move and turn, Ctrl to fire, Alt to open doors and use, Shift to run, Space to open secret walls.",
    "https://dos.zone/wolfenstein-3d-may-05-1992/", "external", true],
  ["duke-nukem-3d", "Duke Nukem 3D", "Shooter", ["FPS", "Action", "DOS"],
    "Groovy — Duke Nukem 3D through the DOS.zone player.",
    "W A S D to move, Ctrl to fire, Space to kick and use, Enter to open, Alt to aim. Kick everything that moves.",
    "https://dos.zone/duke-nukem-3d-1996/", "external", true],
  // ── Latest additions: six titles that load straight into this frame ──────
  ["slither-io", "Slither.io", "Arcade", [".io", "Multiplayer", "Snake"],
    "Eat the glowing orbs, coil around the stragglers and grow the longest snake on the server.",
    "Steer with the mouse or your finger — the snake follows it wherever you go. Hold click (or Space) to burn mass for a burst of speed; use it to cut someone off, not to cruise.",
    "https://slither.io/", "iframe", false],
  ["shellshock-io", "Shell Shockers", "Shooter", ["FPS", "Multiplayer", "Eggs"],
    "First-person egg warfare: crack the other team before anyone cracks you.",
    "W A S D to move, mouse to aim, click to fire, R to reload, 1-4 to swap weapons. Pick your class from the lobby before you spawn.",
    "https://shellshock.io/", "iframe", true],
  ["surviv-io", "Surviv.io", "Shooter", ["Battle Royale", "Top Down", "Multiplayer"],
    "A top-down battle royale: loot the buildings, out-shoot the room and be the last player standing.",
    "W A S D to move, mouse to aim, click to fire, R to reload, E to pick up gear, Tab for the full map. Loot fast — the storm closes in.",
    "https://surviv.io/", "iframe", true],
  ["sandspiel", "Sandspiel", "Sandbox", ["Physics", "Creative", "Falling Sand"],
    "A falling-sand toybox: pour water, grow plants, set fires and watch the elements argue with each other.",
    "Pick an element from the bar (or the number keys), then click and drag on the grid to pour it. Right-click erases, and the bottom row holds the sand you have already dropped.",
    "https://sandspiel.club/", "iframe", false],
  ["hextris", "Hextris", "Puzzle", ["Stacking", "Reflex", "Rhythm"],
    "Rotate the hexagon and slot incoming blocks onto its sides — the stack speeds up the longer you last.",
    "Left and Right arrows (or A and D) rotate the hexagon. Line up three of the same colour on one side to clear them.",
    "https://hextris.github.io/", "iframe", false],
  ["skribbl-io", "Skribbl.io", "Party", ["Drawing", "Guessing", "Multiplayer"],
    "One player draws, the whole lobby races to guess it — word chaos in a room of strangers or friends.",
    "Draw with the mouse in the canvas, type guesses into the chat box and press Enter. Room codes let you bring your own lobby along.",
    "https://skribbl.io/", "iframe", false],
];

// Titles that carry more than one mirror. They stay a single card in the library;
// the player picks which server to use on the game's own page. A server that
// refuses framing is marked `external` and hands over its link instead.
const serverGames: Game[] = [
  {
    id: "cs16",
    title: "Counter-Strike 1.6",
    category: "Shooter",
    tags: ["FPS", "Multiplayer", "Browser Ready"],
    description: "The original Counter-Strike 1.6 in the browser, across five community servers.",
    controls: "W A S D to move, mouse to aim, click to fire, R to reload, B for the buy menu. Walk before you shoot.",
    thumbnail: cover(900),
    sourceUrl: "https://wasm.rip/files/gstrike/index.html",
    type: "iframe",
    heavy: true,
    isNew: true,
    servers: [
      { id: "wasmrip", label: "Server 1 — wasm.rip", url: "https://wasm.rip/files/gstrike/index.html" },
      { id: "combat", label: "Server 2 — CombatSkirmish", url: "https://combatskirmish.net/quickjoin" },
      { id: "csjs", label: "Server 3 — CSJS", url: "https://csjs.live/" },
      { id: "spawn", label: "Server 4 — Spawn", url: "https://www.spawn.co/@smallzero/counter-strike-spawn/play", external: true, note: "Spawn blocks embedding, so this one opens in your own tab." },
      { id: "xash", label: "Server 5 — Xash3D", url: "https://x8bitrain.github.io/webXash/", note: "The Half-Life / CS 1.6 Xash3D port." },
    ],
  },
  {
    id: "gta3",
    title: "GTA III",
    category: "Action",
    tags: ["Open World", "Driving", "Browser Ready"],
    description: "Liberty City in 2001: steal cars, run jobs and keep moving through the story.",
    controls: "W A S D or the arrows to walk and drive, mouse to look, Enter to get in and out of cars.",
    thumbnail: cover(901),
    sourceUrl: "https://wasm.rip/files/gta3/index.html",
    type: "iframe",
    heavy: true,
    isNew: true,
    servers: [
      { id: "wasmrip", label: "Server 1 — wasm.rip", url: "https://wasm.rip/files/gta3/index.html" },
      { id: "arcade", label: "Server 2 — wasmarcade", url: "https://wasmarcade.com/gta3", external: true, note: "The arcade host blocks embedding, so this one opens in your own tab." },
    ],
  },
  {
    id: "world-at-war-zombies",
    title: "World at War Zombies",
    category: "Shooter",
    tags: ["FPS", "Zombies", "Co-op", "Browser Ready"],
    description: "The four original Call of Duty: World at War maps — Nacht der Untoten, Verrückt, Shi No Numa and Der Riese — with a second community build alongside.",
    controls: "W A S D to move, mouse to aim, click to shoot, R to reload, F to buy doors and weapons. Hold the windows and watch the points.",
    thumbnail: IMG + "cod-waw-zombies-art.webp",
    sourceUrl: "https://waw.fun/",
    type: "iframe",
    heavy: true,
    isNew: true,
    servers: [
      { id: "wawfun", label: "Server 1 — waw.fun", url: "https://waw.fun/", external: true, note: "The four original WaW maps — this host blocks embedding, so it opens in your own tab." },
      { id: "concentric", label: "Server 2 — concentric", url: "https://zombies.concentric.live/", external: true, note: "The community build with Nacht, Verrückt and Kino der Toten, solo or with friends. It opens in your own tab too." },
    ],
  },
];

// Cover art and extra mirrors handed over with the latest batch of titles.
// `servers` append to whatever the card already carries and the whole row gets
// renumbered; a mirror that refuses framing is marked `external`, so it hands
// over its link instead of trying to load in this frame.
type ServerAdd = { name: string; url: string; external?: boolean; lead?: boolean };
type LibraryPatch = { thumbnail?: string; servers?: ServerAdd[] };

const LIBRARY_PATCH: Record<string, LibraryPatch> = {
  "gta-vicecity": { thumbnail: IMG + "gta-vice-city.webp", servers: [{ name: "Rabisco", url: "https://gta.rabisco.net/" }] },
  gta3: { thumbnail: IMG + "gta-3.webp" },
  "web-gta-chinatown": { thumbnail: IMG + "gta-chinatown-wars.webp" },
  // GTA V mirrors. The old pages.dev build stopped answering and was replaced
  // by playgta5.com, which serves the browser build (checked 200, no framing
  // headers, but it is offered as a hand-over link like the other two).
  "gta-v": {
    thumbnail: IMG + "gta-v.webp",
    // The five-server row lives on the game itself so the recommended mirrors
    // keep their numbers instead of being renumbered by the patch pass.
  },
  cs16: { thumbnail: IMG + "counter-strike.webp" },
  "half-life": { thumbnail: IMG + "half-life.webp", servers: [{ name: "Xash3D", url: "https://x8bitrain.github.io/webXash/" }] },
  "proxy-tf2": { thumbnail: IMG + "team-fortress-2.webp" },
  "halo-ce": { thumbnail: IMG + "halo-ce.webp", servers: [{ name: "OpenHalo", url: "https://openhaloce.com/" }] },
  "halo-ce-mobile": { thumbnail: IMG + "halo-ce-mobile.webp" },
  "web-halo-community": { thumbnail: IMG + "halo-ce.webp" },
  // vel.gg/bo1z answers 451 (Unavailable For Legal Reasons) from some regions,
  // so the healthy bsz mirror leads the row; bo1z stays selectable as Server 2.
  "bo1-zombies": { thumbnail: IMG + "bo1-zombies.webp", servers: [{ name: "bsz", url: "https://vel.gg/bsz", lead: true }] },
  "proxy-mw2": { thumbnail: IMG + "modern-warfare-2.webp", servers: [{ name: "iw4browse", url: "https://iw4browse.iw4b.workers.dev/" }] },
  "proxy-doom2": { thumbnail: IMG + "doom.webp" },
  "quake-episode-1": { thumbnail: IMG + "quake-art.webp", servers: [{ name: "pages.dev", url: "https://quake-srp.pages.dev/" }] },
  "quake-3": { thumbnail: IMG + "quake-3.webp" },
  "quake-2": { thumbnail: IMG + "quake-2.webp" },
  "quake-1": { thumbnail: IMG + "quakeworld.webp" },
  rtcw: { thumbnail: IMG + "rtcw.webp" },
  "unreal-tournament": { thumbnail: IMG + "urban-terror.webp" },
  "simpsons-hit-run": { thumbnail: IMG + "simpsons-hit-and-run.webp" },
  diablo: { thumbnail: IMG + "diablo.webp" },
  "proxy-minecraft": { thumbnail: IMG + "minecraft.webp" },
  "skate-3": { thumbnail: IMG + "skate-3.webp" },
  "cs-surf": { thumbnail: IMG + "surfd.webp" },
  "pes-6": { thumbnail: IMG + "pes-6.webp" },
  "pes-2011": { thumbnail: COVERS["pes-2011"], servers: [{ name: "optijuegos", url: "https://pes11.optijuegos.net/" }] },
  "pes-2014": { thumbnail: IMG + "pes-2014-art.webp", servers: [{ name: "pes14.online", url: "https://pes14.online/", external: true }] },
  "fifa-14": { thumbnail: COVERS["fifa-14"], servers: [{ name: "fifa14.online", url: "https://fifa14.online/", external: true }, { name: "GamingRetro", url: "https://fifa14.gamingretro.online/", external: true }] },
  "cricket-07": { thumbnail: IMG + "cricket-07-art.webp", servers: [{ name: "dhaiwat", url: "https://cricket07.dhaiwat.com/" }] },
  "wwe-smackdown-raw-2011": { thumbnail: IMG + "wwe-svr-2011-art.webp" },
  "tekken-5-dark-resurrection": { thumbnail: IMG + "tekken-5-dark-resurrection-art.webp", servers: [{ name: "tekkendr.live", url: "https://tekkendr.live/", external: true }, { name: "Recomp", url: "https://tkdr-recomp.pages.dev/" }] },
  "nfs-most-wanted": { thumbnail: IMG + "nfs-most-wanted-art.webp", servers: [{ name: "lauta.site", url: "https://nfsmwested.lauta.site/" }] },
  // Fresh mirrors handed over with the community dump. Hosts that answer with
  // X-Frame-Options stay `external`, so the picker hands the link over.
  burnout3: { thumbnail: COVERS.burnout3, servers: [{ name: "GamingRetro", url: "https://burnout3.gamingretro.online/", external: true }] },
  "mk-shaolin-monks": { servers: [{ name: "GamingRetro", url: "https://mortalkombatsm.gamingretro.online/", external: true }] },
  wwepain: { servers: [{ name: "GamingRetro", url: "https://wwepain.gamingretro.online/", external: true }] },
  gh3: { servers: [{ name: "diary", url: "https://gh3.thediaryofchris.net/index.html" }] },
  "nfs-underground-2": { thumbnail: COVERS["nfs-underground-2"], servers: [{ name: "nfsunderground2.site", url: "https://nfsunderground2.site/", external: true }] },
  "midnight-club-3-dub": { thumbnail: IMG + "midnight-club-3-art.webp", servers: [{ name: "midnighhtclub3.online", url: "https://midnighhtclub3.online/", external: true }] },
  "web-dragonball-bt3": { thumbnail: IMG + "dragon-ball-bt3.webp" },
  "super-monkey-ball": { thumbnail: IMG + "super-monkey-ball-art.webp" },
  "proxy-flashgames": { thumbnail: IMG + "flash-games.webp" },
  "proxy-arcadeclassics": { thumbnail: IMG + "arcade-classics.webp" },
  "majesty-gold-hd": { thumbnail: IMG + "majesty-gold-hd-art.webp", servers: [{ name: "boland.co", url: "https://majesty.boland.co/" }] },
  crimsonland: { thumbnail: IMG + "crimsonland-art.webp" },
  "web-lego-island": { thumbnail: IMG + "lego-island.webp" },
  "web-pokemon-redstone": { thumbnail: IMG + "pokemon-redstone.webp" },
  "pokemon-games": { thumbnail: IMG + "pokemon-red-to-black-art.webp", servers: [{ name: "pokeweb", url: "https://pokeweb.morisoba.moe/", external: true }] },
  "web-park-baron": { thumbnail: IMG + "park-baron.webp" },
  "web-seedbed": { thumbnail: IMG + "seedbed.webp" },
  portal: { thumbnail: IMG + "portal-art.webp" },
  "snail-mail": { thumbnail: IMG + "snail-mail-art.webp" },
  morrowind: { thumbnail: IMG + "morrowind-art.webp", servers: [{ name: "morrowind.app", url: "https://morrowind.app/", external: true }] },
  "web-super-mario-zombies": { thumbnail: IMG + "super-mario-zombies.webp" },
  "web-tweetcraft": { thumbnail: IMG + "tweetcraft.webp" },
  "web-binding-isaac": { thumbnail: IMG + "binding-of-isaac.webp" },
  "proxy-runescapeclassic": { thumbnail: IMG + "runescape-classic.webp" },
};

function hostLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "main";
  }
}

/** Folds LIBRARY_PATCH into a copy of the library: covers swap in, mirrors append and get renumbered. */
function applyLibraryPatch(list: Game[]): Game[] {
  return list.map((game) => {
    const patch = LIBRARY_PATCH[game.id];
    if (!patch) return game;

    let servers = game.servers;
    if (!servers && patch.servers) {
      servers = [{ id: "main", label: `Server 1 — ${hostLabel(game.sourceUrl)}`, url: game.sourceUrl, external: Boolean(game.openInNewTab) }];
    }
    if (servers && patch.servers) {
      const known = new Set(servers.map((server) => server.url));
      let mirror = 0;
      const marked = patch.servers
        .filter((entry) => !known.has(entry.url))
        .map((entry) => ({ id: `mirror-${++mirror}`, label: entry.name, url: entry.url, external: entry.external, lead: entry.lead }));
      // `lead` is only a marker for this reordering step, so it is dropped here.
      const toServer = ({ id, label, url, external }: { id: string; label: string; url: string; external?: boolean; lead?: boolean }): GameServer => ({ id, label, url, external });
      const leading = marked.filter((entry) => entry.lead).map(toServer);
      const trailing = marked.filter((entry) => !entry.lead).map(toServer);
      servers = [...leading, ...servers, ...trailing].map((server, index) => {
        const parts = server.label.split("—");
        const suffix = parts.slice(1).join("—").trim();
        // A label with no suffix is either a raw host name (number it) or an
        // already numbered `Server N` left by a previous pass (keep it as is),
        // so re-running the patch never produces "Server 2 — Server 2".
        const alreadyNumbered = /^server\s+\d+$/i.test(server.label.trim());
        const name = suffix || (alreadyNumbered ? "" : server.label.trim());
        return { ...server, label: name ? `Server ${index + 1} — ${name}` : `Server ${index + 1}` };
      });
    }

    return {
      ...game,
      ...(patch.thumbnail ? { thumbnail: patch.thumbnail } : {}),
      ...(servers ? { servers } : {}),
    };
  });
}

/** Redaction mark shown wherever a destination used to be spelled out. */
const REDACTED = "••••••";

/** A full link, a query string, or a bare hostname (lowercase, known TLD).
 * Deliberately case-sensitive so prose like "U.S. government" survives it. */
const URL_IN_TEXT = /https?:\/\/[^\s)"]+|\?[A-Za-z0-9_=&%./+-]+|\b(?:[a-z0-9-]+\.)+(?:com|net|org|io|dev|app|site|online|live|pro|xyz|fun|lol|rs|co|top|gg|me|tv|cc|fm|ru|uk|us|de|fr|jp|in|info|biz|cloud|page|sh|rip|wtf|link|zone|tech|store|club|work|works|team|play|game|games|world)\b(?:\/[^\s]*)?/g;

/** Strips anything URL-shaped out of a sentence of copy. */
function redactText(text: string): string {
  return text.replace(URL_IN_TEXT, REDACTED);
}

/** Server cards read as `Server 1`, `Server 2` and nothing else: the friendly
 * suffix behind the dash (host name, build name) never reaches the interface.
 * Build tags are the exception — `v1`, `v2` and `multiplayer v1` are labels the
 * owner sets on purpose, not host names, so they stay. */
function redactLabel(label: string): string {
  const numbered = label.match(/^server\s+(\d+)/i);
  if (numbered) {
    const suffix = label.split(/[—–-]/).slice(1).join("-").trim();
    const safeTag = /^(?:multiplayer\s+)?v\d+(?:\s+pages)?$/i.test(suffix);
    return safeTag ? `Server ${numbered[1]} — ${suffix}` : `Server ${numbered[1]}`;
  }
  return redactText(label).replace(/\s*[—–-]\s*•+\s*$/, "").trim() || "Server";
}

/** One pass over the library: descriptions, controls and every server/mode label
 * and note lose their links. `sourceUrl`, thumbnails and media are left alone —
 * the launcher still needs them, they are just never rendered as text. */
function redactLibrary<T extends Game>(list: T[]): T[] {
  return list.map((game) => {
    const servers = game.servers?.map((server) => ({
      ...server,
      label: redactLabel(server.label),
      ...(server.note ? { note: redactText(server.note) } : {}),
      ...(server.modes
        ? {
            modes: server.modes.map((mode) => ({
              ...mode,
              label: redactText(mode.label),
              ...(mode.note ? { note: redactText(mode.note) } : {}),
            })),
          }
        : {}),
    }));
    return {
      ...game,
      description: redactText(game.description),
      controls: redactText(game.controls),
      ...(servers ? { servers } : {}),
    };
  });
}

/** [id, title, category, tags, description, controls, sourceUrl, external?] for the
 * community dump. Every host was probed for framing headers: the ones that answer
 * with X-Frame-Options / CSP frame-ancestors carry `external`, so the card hands the
 * link over instead of loading a refused frame. Everything else runs in this frame. */
type ImportedGame = [string, string, string, string[], string, string, string, boolean?];

const importedGames: ImportedGame[] = [
  ["starcraft-openbw", "StarCraft", "Strategy", ["RTS", "Classic", "Multiplayer"],
    "The original StarCraft running on the open-source OpenBW engine, with the Terran, Zerg and Protoss campaigns in the browser.",
    "Left-click and drag to select units, right-click to move and attack, number keys for control groups. Build an economy before you build an army.",
    "https://openbw.heiner.ai/"],
  ["do-not-take-this-cat-home", "Do NOT Take This Cat Home", "Horror", ["Indie", "Short", "Point and Click"],
    "A strange little cat wants to come home with you. The house rules are simple, and breaking them is not wise.",
    "Click or tap to interact with objects, doors and the cat. Read everything twice — the warnings are there for a reason.",
    "https://raw.githack.com/freebuisness/html/main/193-fix2.html"],
  ["dbz-budokai3", "DBZ: Budokai 3", "Fighting", ["Anime", "Tournament", "Classic"],
    "Dragon Ball Z: Budokai 3 with its full roster, capsule customization and the Dragon Universe story mode.",
    "Follow the key map the page shows, then use the movement keys to fly and the action keys for light, heavy and special attacks. Charge ki to transform.",
    "https://dragonballbudokai3.gamingretro.online/", true],
  ["gran-turismo-4", "Gran Turismo 4", "Racing", ["Simulation", "Driving", "Classic"],
    "The biggest Gran Turismo of the PS2 era: hundreds of cars, licence tests and endurance races.",
    "Arrow keys or the left stick to steer and accelerate, with the brake keys the page lists. Save the tuning money for the right car.",
    "https://granturismo4.gamingretro.online/", true],
  ["street-fighter-anniversary", "Street Fighter Anniversary Collection", "Fighting", ["Arcade", "Versus", "Classic"],
    "Hyper Street Fighter II and Street Fighter III: Third Strike bundled in one arcade collection.",
    "Movement keys to walk and jump, action keys for punches, kicks and throws. Hold down to charge, tap forward for specials.",
    "https://streetfighteranniversary.gamingretro.online/", true],
  ["downhill-domination", "Downhill Domination", "Sports", ["Extreme Sports", "Racing", "Classic"],
    "Mountain bike racing with combat: punch, kick and throw your way down the mountain first.",
    "Steer and pedal with the movement keys, action keys to attack rivals and pull tricks. Land square or lose your speed.",
    "https://downhilldomination.gamingretro.online/", true],
  ["super-mario-galaxy", "Super Mario Galaxy", "Platform", ["3D Platformer", "Space", "Fan Port"],
    "Mario's gravity-bending space adventure, rebuilt for the browser by the community.",
    "W A S D to run, Space to jump, mouse to spin and aim the star cursor. Click the frame first so it takes the keyboard.",
    "https://raw.githack.com/T4ctica1YT/SMGwebport/main/index.html"],
  ["worms-ow2", "Worms: Open Warfare 2", "Strategy", ["Turn Based", "Artillery", "Worms"],
    "The handheld Worms entry, ported to the web: teams of worms, bazookas and a lot of accidental self-damage.",
    "Move with the arrow keys, aim and hold to charge a shot, then release. Mind the wind before you fire the bazooka.",
    "https://dezm0n.itch.io/worms-ow2-web", true],
  ["pokemon-park-tycoon", "Pokémon Park Tycoon", "Simulation", ["Tycoon", "Pokémon", "Building"],
    "Build and run a Pokémon theme park: rides, habitats, staff and the visitors who pay for all of it.",
    "Click to place paths, rides and habitats, then manage prices and staff from the panels. Keep the guests happy to keep the money coming.",
    "https://www.spawn.co/@smallzero/pokemon-park-tycoon/play", true],
  ["tekken-4", "Tekken 4", "Fighting", ["Arcade", "Versus", "Classic"],
    "The fourth King of Iron Fist Tournament, with its walls, uneven stages and the return of Kazuya.",
    "Movement keys to step and sidestep, action keys for punches, kicks and throws. Use the walls to cut off an escape.",
    "https://tekken4.gamingretro.online/", true],
  ["soulcalibur-2", "Soulcalibur II", "Fighting", ["Weapons", "Versus", "Classic"],
    "The weapon-based fighter with its three guest characters and the hunt for Soul Edge.",
    "Movement keys to step, guard and sidestep, action keys for horizontal and vertical strikes. Guard impacts win the tight rounds.",
    "https://soulcalibur2online.cc/"],
  ["zeldamon", "Zeldamon", "Adventure", ["Pokémon", "Zelda", "Crossover"],
    "A Zelda-shaped adventure where captured monsters do the fighting — a crossover fan game.",
    "Arrow keys to move, action keys to talk, inspect and battle. Explore every cave before you take on the dungeons.",
    "https://zeldamon.pages.dev/"],
  ["ssx-3", "SSX 3", "Sports", ["Snowboarding", "Extreme Sports", "Classic"],
    "SSX 3's open mountain: three peaks, big air and a soundtrack built for the ride.",
    "Movement keys to steer and crouch, action keys to grab and spin. Land clean to bank the trick score.",
    "https://ssx3.gamingretro.online/", true],
  ["marvel-vs-capcom-2", "Marvel vs. Capcom 2", "Fighting", ["Tag Team", "Arcade", "Classic"],
    "The three-on-three tag fighter with the full Marvel and Capcom roster.",
    "Movement keys to move and jump, action keys for light, heavy and assist calls. Learn one hyper combo and land it.",
    "https://marvelvscapcom2.gamingretro.online/", true],
  ["dbz-budokai", "DBZ: Budokai", "Fighting", ["Anime", "Tournament", "Classic"],
    "The first Budokai: the Saiyan saga through the Cell Games, with capsule customization.",
    "Movement keys to fly and dodge, action keys for combos and ki blasts. Block before you charge.",
    "https://budokai1online.win/"],
  ["resident-evil-4", "Resident Evil 4", "Horror", ["Survival Horror", "Third Person", "Classic"],
    "Leon's rescue mission in a Spanish village full of very unhappy people.",
    "Movement keys to walk and aim, action keys to shoot, kick and interact. Aim for the legs, then run.",
    "https://residentevil4.gamingretro.online/", true],
  ["formula-one-06", "Formula One 06", "Racing", ["Formula 1", "Simulation", "Classic"],
    "The 2006 Formula One season: full grids, real circuits and a career mode.",
    "Steer and accelerate with the movement keys, brake keys the page lists for the corners. Short-shift to keep traction.",
    "https://f12006.gamingretro.online/", true],
  ["slime-rancher", "Slime Rancher (Web Port)", "Simulation", ["Farming", "Cute", "Fan Port"],
    "A browser port of the slime-farming sim: vacuum up slimes, feed them and sell the plorts.",
    "W A S D to move, mouse to look and aim the vacpack, click to suck or shoot. Click the frame first so it takes the keyboard.",
    "https://reeyuki.github.io/SlimeRanch/"],
  ["pokeisaac", "PokéIsaac", "Action", ["Roguelike", "Pokémon", "Crossover"],
    "Binding of Isaac style runs with Pokémon as pickups, tears and enemies.",
    "W A S D to move, arrow keys to shoot, E to use items. Clear each room before the doors unlock.",
    "https://pokeisaac.com/"],
  ["tekken-5", "Tekken 5", "Fighting", ["Arcade", "Versus", "Classic"],
    "The fifth tournament, with the Devil Within mode and the arcade roster in full.",
    "Movement keys to step and back-dash, action keys for the four limbs. Juggle starters are worth learning.",
    "https://tekken5.gamingretro.online/", true],
  ["def-jam-fight-for-ny", "Def Jam: Fight for NY", "Fighting", ["Brawler", "Hip Hop", "Classic"],
    "Street fighting through New York with a crew, a turf map and a lot of style.",
    "Movement keys to move and block, action keys for strikes, grapples and environmental hits. Fight dirty near the crowd.",
    "https://def-jam.gamingretro.online/", true],
  ["virtua-tennis-3", "Virtua Tennis 3", "Sports", ["Tennis", "Arcade", "Classic"],
    "Fast arcade tennis with the full ATP and WTA rosters and a career ladder.",
    "Movement keys to run, action keys for the four shot types. Position early, then aim for the open court.",
    "https://vt3.online/"],
  ["angry-birds-2", "Angry Birds 2 (Port)", "Puzzle", ["Physics", "Slingshot", "Casual"],
    "The birds are back with boss fights, spell cards and a lot more pigs.",
    "Drag back from the slingshot to aim, then release to fire. Tap during flight to trigger each bird's power.",
    "https://naotomori1.github.io/AngryBirds2Port/"],
  ["mk-armageddon", "Mortal Kombat: Armageddon", "Fighting", ["Arcade", "Versus", "Classic"],
    "The biggest Mortal Kombat roster of its era, plus Motor Kombat and Create-a-Fighter.",
    "Movement keys to move and block, action keys for punches, kicks and specials. Finish with the stage fatality.",
    "https://mka.lauta.site/"],
  ["fnaf-series", "Five Nights at Freddy's (Series)", "Horror", ["Survival Horror", "Jump Scare", "Series"],
    "The animatronic night-shift series collected in one browser hub.",
    "Click cameras and doors to manage the building, watch the power meter and the clock. Do not let them reach the office.",
    "https://fivenightsatfreddysgame.io/"],
  ["mini-dayz", "Mini DayZ", "Survival", ["Zombies", "Top Down", "Looting"],
    "A pixel top-down survival game: loot, craft and stay alive in a zombie-filled country.",
    "W A S D to move, mouse to aim and shoot, E to loot containers. Eat and drink before the meters empty.",
    "https://rgc.zone/ports/minidayz/index.html"],
  ["cut-the-rope-dx", "Cut the Rope DX", "Puzzle", ["Physics", "Casual", "Candy"],
    "Feed Om Nom by cutting the right ropes in the right order — the deluxe browser build.",
    "Drag across a rope to slice it, then tap bubbles and stars to collect them. Get the candy into Om Nom's mouth.",
    "https://yell0wsuit.github.io/cuttherope-dx/"],
  ["dbz-budokai2", "DBZ: Budokai 2", "Fighting", ["Anime", "Tournament", "Classic"],
    "The Budokai sequel with the board-game story mode and fused characters.",
    "Movement keys to fly, action keys for combos and ki attacks. Fuse when the story gives you the chance.",
    "https://budokai2onlline.cc/"],
  ["links-arena", "Link's Arena", "Action", ["Zelda", "Arena", "Fan Game"],
    "Wave-based arena combat with Link's full toolkit against Hyrule's worst.",
    "W A S D to move, mouse to aim, click to swing, Space to dash. Swap items from the bar to match the wave.",
    "https://linksarena.pages.dev/"],
  ["neverball", "Neverball", "Arcade", ["Physics", "Marble", "Skill"],
    "Tilt the floor, roll the ball and collect the coins before the clock runs out.",
    "Arrow keys or W A S D to tilt the course, mouse or touch also works on the web build. Roll into every coin, then reach the goal.",
    "https://play.neverball.org/"],
  ["hot-shots-golf", "Hot Shots Golf", "Sports", ["Golf", "Arcade", "Classic"],
    "The first Hot Shots Golf, with its swing meter, cartoon golfers and courses.",
    "Press the action key to start the swing, again at the power mark and once more for accuracy. Read the wind before you club up.",
    "https://oldgames.app/games/ps1/hot-shots-golf-ps1-9226"],
  ["fifa-street-2", "FIFA Street 2", "Sports", ["Football", "Street", "Classic"],
    "Four-a-side street football with tricks, wall passes and no referees.",
    "Movement keys to dribble, action keys for passes, shots and skill moves. Beat your marker with a trick before you shoot.",
    "https://fifastreet2.fun/", true],
  ["diablo-2-survivors", "Diablo II Survivors", "Action", ["Roguelike", "Survivor", "Diablo"],
    "A Diablo II flavoured survivor game: endless waves, auto-attacks and loot that stacks.",
    "Move with W A S D or the arrow keys, attacks fire on their own. Pick upgrades as you level and keep moving.",
    "https://d2survivors.lol/", true],
  ["mega-man-legends", "Mega Man Legends", "Adventure", ["3D", "Action RPG", "Classic"],
    "Mega Man's 3D adventure: explore ruins, loot buster parts and shoot everything.",
    "Movement keys to run, mouse or the aim keys to target, action keys to fire and interact. Lock on before you strafe.",
    "https://oldgames.app/games/ps1/mega-man-legends-ps1-9356"],
  ["happy-wheels", "Happy Wheels", "Arcade", ["Physics", "Ragdoll", "Classic"],
    "The original ragdoll physics game, still running on its own site with the full level browser.",
    "Arrow keys to pedal and lean, Space to jump or let go. The community levels are the real game.",
    "https://totaljerkface.com/happy_wheels.tjf", true],
  ["tremulous", "Tremulous", "Shooter", ["FPS", "Strategy", "Aliens"],
    "Humans versus aliens with buildable bases, in the classic Quake III mod turned standalone game.",
    "W A S D to move, mouse to aim, click to fire, B to open the build menu. Spend your credits on a base before you push.",
    "https://webnova360.com/play-tremulous/", true],
  ["ballance", "Ballance", "Puzzle", ["Physics", "Marble", "Classic"],
    "Guide a marble through suspended tracks and transform it into wood, stone and paper to match each surface.",
    "Arrow keys or W A S D to roll, mouse to look around. Change the marble's material before every obstacle.",
    "https://ballance.fayaz.workers.dev/"],
  ["manic-miner", "Manic Miner", "Platform", ["Retro", "ZX Spectrum", "Classic"],
    "The 1983 Spectrum platformer: twenty caverns, one miner and far too many killer penguins.",
    "Arrow keys to run and jump, with the original keyboard controls listed on the page. Collect every item, then reach the exit.",
    "https://mm.sarson.cz/"],
  ["call-of-mini-dino-hunter", "Call of Mini: Dino Hunter", "Action", ["Shooter", "Dinosaurs", "Browser Ready"],
    "Hunt dinosaurs with a growing arsenal, in the browser version of the mobile shooter.",
    "W A S D to move, mouse to aim, click to fire, R to reload. Aim for weak spots and keep your distance.",
    "https://comdh.krig.games/"],
  ["pokesurvivor", "PokéSurvivor", "Action", ["Roguelike", "Survivor", "Pokémon"],
    "Vampire Survivors rules with Pokémon as your build: pick a starter, stack moves and survive the timer.",
    "W A S D or the arrow keys to move — attacks fire automatically. Choose upgrades when you level and stay clear of the swarm.",
    "https://pokesurvivor.com/"],
  ["friday-night-funkin-clay", "Friday Night Funkin': Clay Mod", "Rhythm", ["Music", "Mod", "Rhythm"],
    "The Clay Mod for Friday Night Funkin', played straight in the browser.",
    "Arrow keys or D F J K to hit the notes as the arrows scroll up. Keep the combo and the opponent will crack first.",
    "https://gamaverse.com/friday-night-funkin-clay-mod-game/"],
  ["spore-origins", "Spore Origins", "Simulation", ["Evolution", "Creature", "Mobile"],
    "The mobile Spore spin-off: eat, grow and evolve a creature through the primordial levels.",
    "Steer with the mouse or touch, eat anything smaller than you and avoid the bigger mouths. Evolve the parts that keep you alive.",
    "https://nomadic-ua.itch.io/spore-origins", true],
  ["amazing-alex", "Amazing Alex", "Puzzle", ["Physics", "Rube Goldberg", "Casual"],
    "The Rube Goldberg puzzler from the makers of Cut the Rope: build a chain reaction to finish the level.",
    "Drag objects from the tray into the scene, then press play. Adjust the angles until the ball reaches the goal.",
    "https://nomadic-ua.itch.io/amazing-alex", true],
  ["minecraft-web-client", "Minecraft Web Client", "Sandbox", ["Voxel", "Building", "Survival"],
    "A web client for Minecraft: dig, build and wander a voxel world without installing anything.",
    "W A S D to move, mouse to look, left click to mine, right click to place. Space to jump, Shift to sneak.",
    "https://mcraft.fun/"],
  ["wosu", "wosu!", "Rhythm", ["osu!", "Rhythm", "Reflex"],
    "A browser take on osu!: click the circles, follow the sliders and chase the combo.",
    "Move the cursor with the mouse and click the numbered circles in time, hold and follow sliders. Set your own difficulty first.",
    "https://wosu.dino.icu/"],
  ["messenger", "Messenger", "Adventure", ["Platformer", "Indie", "Story"],
    "A short, strange platform adventure about delivering a message across a broken world.",
    "Arrow keys to move, Space to jump, X to attack. Talk to everyone and read the signs.",
    "https://messenger.abeto.co/"],
  ["advance-wars-by-web", "Advance Wars By Web", "Strategy", ["Turn Based", "Tactics", "Multiplayer"],
    "Advance Wars against real opponents in the browser, with the full unit roster and map editor.",
    "Click a unit, then a highlighted tile to move and attack. Capture properties with infantry and watch the fuel.",
    "https://awbw.amarriner.com/"],
  ["windows-98", "Windows 98", "Sandbox", ["Simulator", "Retro", "Toy"],
    "A recreation of the Windows 98 desktop in the browser, with the old apps and all the nostalgia.",
    "Click around the desktop, open the Start menu and the bundled programs. Double-click icons like the old days.",
    "https://berrry.wine/"],
  ["fate-stay-night", "Fate/Stay Night", "Visual Novel", ["Visual Novel", "Anime", "Story"],
    "The original Fate visual novel, playable in the browser with its three routes.",
    "Click to advance the text, pick choices to steer the route. Save often — the bad ends are real.",
    "https://fatestaynight.vnovel.org/"],
  ["balatro-web", "Balatro", "Card", ["Roguelike", "Poker", "Deckbuilder"],
    "The poker roguelike: build a deck, break the scoring rules and push the blind counter higher.",
    "Click cards to select a poker hand, then play it or discard. Buy jokers between blinds and watch the multipliers stack.",
    "https://truffled.lol/iframe.html?url=/games/balatro/index.html"],
  ["animal-crossing-web", "Animal Crossing (Web)", "Simulation", ["Life Sim", "Relaxing", "Classic"],
    "Village life in the browser: fish, catch bugs, talk to neighbours and pay off the house.",
    "Move with the arrow keys or the on-screen pad, the action key to interact. Talk to every villager, every day.",
    "https://truffled.lol/iframe.html?url=/games/slider/index.html"],
  ["lego-racers", "LEGO Racers", "Racing", ["Kart", "LEGO", "Classic"],
    "The 1999 LEGO kart racer: build a car from bricks and beat the pants off Rocket Racer.",
    "Arrow keys to drive, action keys to fire the power-ups you pick up. Save your best brick builds for the boss races.",
    "https://steponit.online/"],
  ["pokemon-red-blue-mmo", "Pokémon Red / Blue MMO", "RPG", ["Pokémon", "MMO", "Classic"],
    "The original Kanto adventure with other players in the world — a multiplayer Red and Blue.",
    "Arrow keys to walk, the action keys to talk, battle and use the menu. Trade and battle with the players you meet.",
    "https://redblue.benjamincrozat.com/", true],
  ["1080-snowboarding", "1080° Snowboarding", "Sports", ["Snowboarding", "Retro", "Classic"],
    "Nintendo's 1998 snowboarding classic, in the browser through the lemon-web player.",
    "Movement keys to carve and tuck, action keys for grabs and spins. Land straight or lose the run.",
    "https://www.lemon-web.net/applications/lemon-web-games#1080snowboarding"],
  ["adventure-capitalist", "Adventure Capitalist", "Simulation", ["Idle", "Clicker", "Business"],
    "Buy lemonade stands, banks and space mines until the numbers stop meaning anything.",
    "Click the businesses to buy and upgrade them, and keep an eye on the managers. Idle progress keeps running while you are away.",
    "https://www.lemon-web.net/applications/lemon-web-games#adventurecapitalist"],
  ["conkers-bad-fur-day", "Conker's Bad Fur Day", "Platform", ["3D Platformer", "Mature", "Classic"],
    "The squirrel with the hangover, in all his rude, crude N64 glory.",
    "Movement keys to run and jump, action keys to attack and interact. Talk to the locals — they explain the joke.",
    "https://www.lemon-web.net/applications/lemon-web-games#conkersbadfurday"],
  ["nfs-series", "Need for Speed (Series)", "Racing", ["Racing", "Series", "Classic"],
    "The early Need for Speed games collected in one player, from the 1994 original onward.",
    "Arrow keys to drive, with the brake and handbrake keys the page lists. Pick the car, then learn the course.",
    "https://www.lemon-web.net/applications/lemon-web-games#needforspeed1"],
  ["rayman-series", "Rayman (Series)", "Platform", ["Platformer", "Retro", "Series"],
    "Rayman's early adventures, from the 1995 original through the sequels.",
    "Arrow keys to run and jump, action keys for the fist throw and the hover. Save your lums and grab every cage.",
    "https://www.lemon-web.net/applications/lemon-web-games#rayman1"],
  ["resident-evil-series", "Resident Evil (Series)", "Horror", ["Survival Horror", "Series", "Classic"],
    "The early Resident Evil games in one player, from the mansion onward.",
    "Tank controls with the movement keys, action keys to aim, fire and use items. Conserve ammo and read every file.",
    "https://www.lemon-web.net/applications/lemon-web-games#residentevil1"],
  ["tmnt-series", "TMNT (Series)", "Action", ["Beat 'em Up", "Retro", "Series"],
    "The Teenage Mutant Ninja Turtles classics, from the arcade brawlers to the console ports.",
    "Movement keys to walk, action keys to attack and jump. Attack together — the Foot clan never comes alone.",
    "https://www.lemon-web.net/applications/lemon-web-games#teenagemutantninjaturtles"],
  ["ogre-battle-64", "Ogre Battle 64", "Strategy", ["Tactics", "RPG", "Classic"],
    "The N64 tactical RPG: build units, manage your reputation and fight for the revolution.",
    "Click a unit, then a destination to march it there. Read the alignment and reputation screens before every choice.",
    "https://www.lemon-web.net/applications/lemon-web-games#ogrebattle64personoflordlycaliber"],
  ["paper-mario", "Paper Mario", "RPG", ["Turn Based", "Mario", "Classic"],
    "Mario's paper-thin adventure, with timed hits and a party of partners.",
    "Movement keys to walk, action keys to jump and hammer. Time your attacks on the button prompt for the bonus damage.",
    "https://www.lemon-web.net/applications/lemon-web-games#papermario"],
  ["perfect-dark", "Perfect Dark", "Shooter", ["FPS", "Classic", "Co-op"],
    "Rare's N64 shooter: Joanna Dark, aliens and a whole lot of gadgets.",
    "Movement keys to move, mouse or the aim keys to look, action keys to fire and reload. Use the laptop gun's turret mode.",
    "https://www.lemon-web.net/applications/lemon-web-games#perfectdark"],
  ["quest-64", "Quest 64", "RPG", ["RPG", "Magic", "Classic"],
    "The N64's elemental RPG: aim your magic, dodge in real time and level the four spirits.",
    "Movement keys to move, action keys to cast and switch elements. Aim the spirit magic — there is no auto-target.",
    "https://www.lemon-web.net/applications/lemon-web-games#quest64"],
  ["streets-of-rage-series", "Streets of Rage (Series)", "Action", ["Beat 'em Up", "Retro", "Series"],
    "The Sega brawler trilogy with its soundtrack and the full cast of cops and punks.",
    "Movement keys to walk, action keys to attack and jump. Grab and throw when the crowd gets tight, and mind the specials.",
    "https://www.lemon-web.net/applications/lemon-web-games#streetsofrage1"],
  ["star-wars-series", "Star Wars (Series)", "Action", ["Star Wars", "Retro", "Series"],
    "The classic Star Wars games in one player, from Dark Forces onward.",
    "Movement keys to move, mouse or aim keys to look, action keys to fire and use. Check your mission objectives often.",
    "https://www.lemon-web.net/applications/lemon-web-games#starwarsdarkforces"],
  ["kirby-romhacks", "Kirby Romhacks", "Platform", ["Romhack", "Kirby", "Retro"],
    "A curated Kirby hack — Dream Land 2 DX, with the colour and the extra content added back in.",
    "Arrow keys to walk and duck, action keys to jump and inhale. Spit the ability back out to break the blocks.",
    "https://www.retrogames.cc/gameboy-games/kirbys-dream-land-2-dx.html"],
  ["castlevania-romhacks", "Castlevania Romhacks", "Platform", ["Romhack", "Castlevania", "Retro"],
    "The Holy Relics, a full Castlevania hack with new stages and a remixed castle.",
    "Arrow keys to move, action keys to whip and jump. Learn the pattern of every boss before you trade hits.",
    "https://kbhgames.com/game/castlevania-the-holy-relics", true],
  ["mega-man-romhacks", "Mega Man Romhacks", "Platform", ["Romhack", "Mega Man", "Retro"],
    "Mega Man 4 Minus Infinity: the cult hack that rebuilds the game with its own weapons and stages.",
    "Arrow keys to move and climb, action keys to shoot and jump. Charge the buster and learn each new weapon's use.",
    "https://www.megamangames.net/mega-man-4-minus-infinity.php"],
  ["sonic-romhacks", "Sonic Romhacks", "Platform", ["Romhack", "Sonic", "Retro"],
    "Sonic 3 Complete, the fan-fixed version that brings the best of every regional build together.",
    "Arrow keys to run, action keys to jump and roll. Keep the momentum and take the high routes.",
    "https://www.retrogames.onl/2020/05/sonic-3-complete-sega.html", true],
  ["super-mario-romhacks", "Super Mario Romhacks", "Platform", ["Romhack", "Mario", "Retro"],
    "New Strange Mario Bros, a full Super Mario Bros hack with new levels and strange surprises.",
    "Arrow keys to run, action keys to jump and sprint. Hold the run button to clear the wider gaps.",
    "https://www.smbgames.be/new-strange-mario-bros.php", true],
  ["zelda-romhacks", "Zelda Romhacks", "Adventure", ["Romhack", "Zelda", "Retro"],
    "The Minish Cap, playable in the browser with its shrinking mechanic and kinstone fusion.",
    "Arrow keys to walk, action keys to use the sword and items. Shrink where the story asks and talk to every Minish.",
    "https://romhaven.com/games/the-legend-of-zelda-the-minish-cap/"],
  ["metroid-romhacks", "Metroid Romhacks", "Action", ["Romhack", "Metroid", "Retro"],
    "Metroid Fusion, the handheld chapter with the SA-X hunting you through the station.",
    "Arrow keys to move, action keys to shoot and jump. Run from the SA-X and hunt every hidden expansion.",
    "https://romhaven.com/games/metroid-fusion/"],
  ["final-fantasy-romhacks", "Final Fantasy Romhacks", "RPG", ["Romhack", "Final Fantasy", "Retro"],
    "Final Fantasy VI Brave New World: the full rebalance mod that rewrites every character's role.",
    "Arrow keys to walk and navigate menus, action keys to confirm. Read the ability descriptions — the mod changes them all.",
    "https://romhaven.com/games/final-fantasy-vi-brave-new-world/"],
  ["pokemon-romhacks", "Pokémon Romhacks", "RPG", ["Romhack", "Pokémon", "Retro"],
    "Pokémon Unbound: the fan-made region with its own story, gyms and a big post-game.",
    "Arrow keys to walk, action keys to talk, confirm and use the menu. Catch a balanced team before the first gym.",
    "https://romhaven.com/games/pokemon-unbound/"],
  ["fire-emblem-romhacks", "Fire Emblem Romhacks", "Strategy", ["Romhack", "Fire Emblem", "Retro"],
    "Fire Emblem Vision Quest, a fan campaign with a full cast and its own map set.",
    "Click a unit, then a tile to move and attack. Check the damage forecast before every trade — deaths are permanent.",
    "https://romhaven.com/games/fire-emblem-vision-quest/"],
  ["rpg-maker-compendium", "RPG Maker Compendium", "RPG", ["RPG Maker", "Indie", "Compilation"],
    "A browser player for RPG Maker projects: OFF and the surrounding fan classics.",
    "Arrow keys to walk, action keys to talk and confirm. Save at every save point you pass.",
    "https://makerburns.github.io/OFF-Web-Player"],
  ["visual-novel-compendium", "Visual Novel Compendium", "Visual Novel", ["Visual Novel", "Indie", "Compilation"],
    "Your Turn to Die and other translated visual novels, collected on one page.",
    "Click or press the action key to advance, and pick the choices carefully. The deaths are part of the puzzle.",
    "https://vgperson.com/games/yourturntodie/"],
  ["yno-project", "YNOproject", "MMO", ["Yume Nikki", "Multiplayer", "Exploration"],
    "The Yume Nikki dream worlds with other players wandering them, plus chat and shared effects.",
    "Arrow keys to walk, action keys to interact and open the menu. Use the effects you collect to reach new areas.",
    "https://ynoproject.net/"],
  ["daggerfall", "Daggerfall", "RPG", ["Open World", "Elder Scrolls", "Classic"],
    "Daggerfall rebuilt for the browser: the full Iliac Bay, its dungeons and its politics.",
    "W A S D to move, mouse to look and attack, the number keys for spells and items. Read the quest text — it does not repeat.",
    "https://daggerfalljs.dev/"],
  ["mega-man-rpg-prototype", "Mega Man RPG Prototype", "RPG", ["Mega Man", "Turn Based", "Fan Game"],
    "A fan-made turn-based Mega Man RPG with the full robot master roster.",
    "Pick your ability, then the target, and confirm. Exploit weaknesses — the elemental chart is the whole game.",
    "https://prototype.mmrpg-world.net/file/load/"],
  ["pokeclicker", "PokéClicker", "Idle", ["Idle", "Pokémon", "Clicker"],
    "The idle Pokémon game: click the ball, catch everything and let the numbers grow.",
    "Click the Pokémon to attack, then spend the money on upgrades. Set your party and leave it running.",
    "https://www.pokeclicker.com/"],
  ["pokepath-td", "PokéPath TD", "Tower Defense", ["Pokémon", "Tower Defense", "Strategy"],
    "Tower defence with Pokémon as the towers, each one covering a different type.",
    "Click a spot on the path to place a Pokémon, then upgrade it. Mix the types so nothing walks through.",
    "https://khydra98.itch.io/pokepath", true],
  ["pokerogue", "PokéRogue", "RPG", ["Roguelike", "Pokémon", "Fan Game"],
    "A roguelike Pokémon run: catch, evolve and stack items through endless waves.",
    "Arrow keys or W A S D to move, action keys to confirm. Build one sweeper and keep the team balanced.",
    "https://pokerogue.net/"],
  ["sonic-robo-blast-2", "Sonic Robo Blast 2", "Platform", ["Fan Game", "Doom Engine", "Sonic"],
    "The long-running 3D Sonic fan game built on a modified Doom engine.",
    "W A S D to run, Space to jump, mouse to look. Build speed on the open stretches before the loops.",
    "https://afd2025.srb2.org/", true],
  ["exit-fate", "Exit Fate", "RPG", ["RPG Maker", "Strategy", "Indie"],
    "A full-length RPG Maker tactics story with a large cast and a war to stop.",
    "Arrow keys to walk and navigate the menus, action keys to confirm. Position your party before every battle line.",
    "https://exitfate.radialapps.com/"],
  ["zeno-daily-life", "ZENO Daily Life", "Visual Novel", ["Visual Novel", "Indie", "Slice of Life"],
    "A small daily-life visual novel from the itch.io scene.",
    "Click to advance the dialogue, and choose how you spend the day.",
    "https://e9116.itch.io/zdl912", true],
  ["tsukihime", "Tsukihime", "Visual Novel", ["Visual Novel", "Type-Moon", "Story"],
    "Type-Moon's original visual novel, playable in the browser with both routes.",
    "Click to read on, and pick the choices that keep Shiki alive. Every route ends badly if you rush.",
    "https://tsukiweb.holofield.fr/"],
  ["taiko-no-tatsujin", "Taiko no Tatsujin", "Rhythm", ["Rhythm", "Drums", "Anime"],
    "The drum rhythm game, played in the browser with the full song list.",
    "Press the drum keys or tap the circles as they reach the bar. Keep the combo and watch the gauge.",
    "https://cjdgrevival.com/"],
  ["wipeout", "wipEout", "Racing", ["Anti-Gravity", "Futuristic", "Classic"],
    "The original anti-gravity racer, ported to the browser by the game's own creator.",
    "Arrow keys or W A S D to steer and accelerate, action keys to fire and absorb weapons. Brake into the hairpins.",
    "https://phoboslab.org/wipegame/"],
  ["phantasy-star-online", "Phantasy Star Online", "RPG", ["MMO", "Action RPG", "Classic"],
    "PSO Reborn: the Dreamcast online RPG running again, with its lobbies and rare drops.",
    "W A S D to move, mouse to aim and attack, number keys for the action palette. Party up before the ruins.",
    "https://psoreborn.com/"],
];

/** The two RetroGems arcade racers plus the kart racer that carries two hosts. */
const featuredNewGames: Game[] = [
  {
    id: "gta-iv",
    title: "Grand Theft Auto IV",
    category: "Action",
    tags: ["Open World", "Action", "Driving", "Crime", "GTA"],
    description: "Liberty City and Niko Bellic's story, running in the browser. A full open-world crime sandbox: take jobs, drive the city and stay ahead of the police.",
    controls: "W A S D to move, mouse to look and aim, click to shoot or interact, Space to jump, Shift to sprint, number keys to switch weapons. Click the frame first so it takes the keyboard.",
    thumbnail: COVERS["gta-iv"] ?? cover(1020),
    sourceUrl: "https://ps2.playtab.fun/gtfor/",
    type: "iframe",
    heavy: true,
    isNew: true,
    // The PlayTab PS2 host refuses framing: hand the link over instead.
    openInNewTab: true,
  },
  {
    id: "gta-vi",
    title: "Grand Theft Auto VI",
    category: "Action",
    tags: ["Open World", "Action", "Cinematic", "New Release", "GTA"],
    description: "A cinematic big-banner poster page for GTA VI: the intro posters run first, then the title opens in a full frame on its own site.",
    controls: "The intro posters run first; when the handoff is ready, Play opens the game on its own site in full screen.",
    thumbnail: COVERS["gta-vi"] ?? cover(1020),
    sourceUrl: "https://grandtheftgta.com/",
    type: "iframe",
    heavy: true,
    isNew: true,
    standalone: true,
    openInNewTab: false,
  },
  {
    id: "smashline",
    title: "SMASHLINE",
    category: "Racing",
    tags: ["Arcade Racer", "Demolition", "Early Access"],
    description: "The wildest arcade racer on the Web, in Early Access. Smash your rivals, raze the city and watch out for sharks.\n\nA 3D arcade racer in the spirit of the great 2000s crash games: you win by sending your rivals into the scenery and everything else follows. Pedestrians cling to your windscreen, shop windows come with the shoppers inside, buildings collapse and the police have no idea where to look. In the Alps the TV chopper hovers within reach of the ramps and the Chompocalypse sharks leap out of the ravine.\n\nThe Smash Tour runs 21 events with a story told live on the game engine, alongside quick race, Free Chaos and Chaos Taxi. Eleven cars wait in the garage with their parts, paint jobs and neons, and the soundtrack reworks the great classics of music, changing its mood with the action.",
    controls: "W A S D or the arrow keys to drive, Space for the handbrake, Shift for boost. Ram rivals into the scenery to score — and keep an eye on the water.",
    thumbnail: "https://retrogems.fr/wp-content/uploads/rg-studio/smashline/0.26/media/logo.png",
    sourceUrl: "https://retrogems.fr/wp-content/uploads/rg-studio/smashline/0.26/index.html",
    type: "iframe",
    heavy: true,
    isNew: true,
    media: { logo: "https://retrogems.fr/wp-content/uploads/rg-studio/smashline/0.26/media/logo.png" },
  },
  {
    id: "chompocalypse",
    title: "CHOMPOCALYPSE",
    category: "Action",
    tags: ["Shark", "Arcade", "Endless"],
    description: "A starving shark wreaks havoc on a crowded beach until the marine police step in.\n\nYou are a starving shark let loose off a seaside resort in an endlessly generated ocean, where swimmers, surfers, divers and tourists lounging on unicorn floats are all fair game. The more people you eat the higher the wanted level climbs, GTA-star style: marine police boats, jet-skis and taser-wielding divers show up first, then a police submarine and eventually the navy, while small hidden stars help the heat die down.\n\nBig meals trigger mutations through power cards, and progress unlocks five playable classes of eight creatures each — sharks, orcas, mermaids, Greek legends and Asian legends — plus accessories with wacky effects like red beans, a disco ball or a back-mounted rocket. Helicopters can be snatched with a leap out of the water, and luxury yachts, pedal boats and submarines are on the menu too. About fifty legendary creatures emerge as the shark grows, from sirens to the Kraken and all the way up to Poseidon, while assault waves get wilder and the shark fights for its life in the rhythm of BEACH CHOMP.",
    controls: "Swim with the mouse or your finger, click or tap to bite. Eat to climb the wanted level, grab power cards for mutations and leap out of the water to snatch helicopters.",
    thumbnail: "https://retrogems.fr/wp-content/uploads/rg-studio/chompocalypse/0.26/media/logo.png",
    sourceUrl: "https://retrogems.fr/wp-content/uploads/rg-studio/chompocalypse/0.26/index.html",
    type: "iframe",
    heavy: true,
    isNew: true,
    media: { logo: "https://retrogems.fr/wp-content/uploads/rg-studio/chompocalypse/0.26/media/logo.png" },
  },
  {
    id: "mario-kart-64-online",
    title: "Mario Kart 64 Online",
    category: "Racing",
    tags: ["Kart", "Retro", "Multiplayer"],
    description: "Mario Kart 64 running in the browser with online rooms for up to four racers.",
    controls: "Arrow keys to steer and accelerate, Z to drift, A to use an item. Click the frame first so it takes the keyboard.",
    thumbnail: COVERS["mario-kart-64-online"],
    sourceUrl: "https://olivers.tools/kart/",
    type: "iframe",
    heavy: true,
    isNew: true,
    servers: [
      { id: "olivers", label: "Server 1 — olivers.tools", url: "https://olivers.tools/kart/" },
      { id: "truffled", label: "Server 2 — truffled.lol", url: "https://truffled.lol/iframe.html?url=/games/mk64/index.html" },
    ],
  },
];

/** The bulk import, wrapped as library cards with deterministic covers. */
const importedGameEntries: Game[] = importedGames.map(([id, title, category, tags, description, controls, sourceUrl, external], index): Game => ({
  id,
  title,
  category,
  tags,
  description,
  controls,
  sourceUrl,
  thumbnail: COVERS[id] ?? cover(1400 + index),
  type: "iframe",
  heavy: true,
  ...(external ? { openInNewTab: true } : {}),
}));

/** The bulk arcade catalog. Each title carries its canonical PlayTab play link,
 *  exactly as supplied by the catalogue. PlayTab answers those pages with
 *  `X-Frame-Options: SAMEORIGIN` and `frame-ancestors 'self'`, so they are
 *  handed over as links instead of being framed. */
const bigPictureEntries: Game[] = bigPictureGames.map(([slug, title, coverId], index): Game => ({
  id: `bp-${slug}`,
  title,
  category: "Arcade",
  tags: ["Browser Ready"],
  description: `${title} — a browser-ready arcade title.`,
  controls: "Click the frame first so it takes the keyboard. Most titles use the arrow keys or W A S D, with Space or the mouse for actions; any on-screen pad appears in the frame.",
  thumbnail: coverId ? `https://cdn.jsdelivr.net/gh/freebuisness/covers@main/${coverId}.png` : cover(900 + index),
  // Canonical PlayTab link supplied by the catalog: name → slug → play URL.
  sourceUrl: `https://bigpicture.playtab.fun/play/${slug}?bp=1`,
  type: "iframe",
  heavy: true,
  // PlayTab refuses framing, so the player opens this link in a new tab.
  openInNewTab: true,
}));

/** The newest drop, newest first — what the New games shelf lists. */
export const newGames: Game[] = [...featuredNewGames, ...importedGameEntries];

export const games: Game[] = redactLibrary(handOverPremium(applyLibraryPatch([
  {
    id: "gta-v",
    title: "Grand Theft Auto V",
    category: "Action",
    tags: ["Open World", "Action", "Browser Ready"],
    description: "A browser build of GTA V: Story Mode, ported to run in the browser.\n\n\"When a young street hustler, a retired bank robber and a terrifying psychopath find themselves entangled with some of the most frightening and deranged elements of the criminal underworld, the U.S. government and the entertainment industry, they must pull off a series of dangerous heists to survive in a ruthless city in which they can trust nobody, least of all each other.\" — Official Description.",
    controls: "On Server 5, use your keyboard to navigate the first screen — press Enter to start. Then WASD to move, mouse to look around, click to interact, Space to jump, keys to switch weapons and use items. Story Mode starts from the Prologue.\n\nOfficially released September 17, 2013, for Xbox 360 and PlayStation 3, with enhanced Xbox One / PlayStation 4 versions on November 18, 2014, PC on April 14, 2015, and an expanded PlayStation 5 / Xbox Series X|S version on March 15, 2022; the PC version became available on March 4, 2025. Players may also purchase access to GTA V as an add-on for the standalone versions of GTA Online.",
    thumbnail: "https://static.wikia.nocookie.net/gtawiki/images/7/76/CoverArt-GTAV.png/revision/latest?cb=20250708181846",
    // GTA V opens in a new tab by default. Server 5 (in-frame) and Server 6
    // (recommended) are embedded options the player can pick below.
    sourceUrl: "https://playgta5.com/",
    servers: [
      {
        id: "playgta5",
        label: "Server 1 — v2",
        // The v2 build is handed over raw: it does not allow in-page play.
        url: "https://sigamespremiumrp.spideyiraj1925.workers.dev/",
        external: true,
        note: "Open in a new tab yourself and paste it there — this host does not allow in-page play.",
      },
      {
        id: "gta5v2",
        label: "Server 2 — v1",
        // `{enter mode}` is swapped for the picked mode by the player (story /
        // sandbox / sandbox&map=env_test / blank) before the link is copied.
        url: "https://v1-game.playgta5.pro/?mode={enter mode}",
        external: true,
        note: "Copy-link build. Pick a mode below and the copied link carries it into a new tab.",
        modes: [
          { id: "story", label: "Story Mode", query: "?mode=story", note: "The campaign from the Prologue — Story Mode loads straight away." },
          { id: "sandbox", label: "Sandbox Mode", query: "?mode=sandbox", note: "Free roam on the GTA V map at a random spot, every weapon unlocked." },
          { id: "gtavi", label: "GTA VI Map", query: "?mode=sandbox&map=env_test", note: "Sandbox Mode on the env_test level — the GTA VI Map." },
          { id: "title", label: "Title screen", query: "?mode=", note: "No preset — the game's own title screen asks (Enter = Story, Space = Sandbox)." },
        ],
      },
      {
        id: "playgta5-community",
        label: "Server 3 — newest, new tab",
        url: "https://playgta5.com/",
        external: true,
        note: "Open in a new tab yourself and paste the copied link there.",
      },
      {
        id: "playgta5-pages",
        label: "Server 4 — v1 pages",
        url: "https://gta5-87g.pages.dev/",
        external: true,
        note: "Copy-link build. Open a new tab yourself and paste the copied link there.",
      },
      {
        id: "playgta5-multiplayer",
        label: "Server 5 — multiplayer",
        url: "https://playgta5.com/",
        external: true,
        note: "Multiplayer build. Open in a new tab — the multiplayer server does not play inside this frame.",
      },
      {
        id: "playgta5-embedded",
        label: "Server 6 — recommended",
        // Recommended build. It runs in the in-page frame with the full
        // permission set (gamepad, pointer lock, screen wake lock, clipboard).
        url: "https://playgta5.site",
        recommended: true,
        preferred: true,
        note: "Recommended. Runs right here inside SI GAMES — use your keyboard to navigate the first screen, then press Enter to start. If it does not work, open the link in a new tab.",
      },
    ],
    type: "iframe",
    heavy: true,
    standalone: true,
    lockLinks: true,
    media: {
      logo: "https://gtwfilesie.grandtheftwiki.com/GTAV-logo-bare.png",
      banner: "https://steamrip.com/wp-content/uploads/2021/05/GTA-V-Free-Download-Torrent-SteamRip.jpg",
      screenshots: [
        {
          src: "https://steamrip.com/wp-content/uploads/2021/05/GTA-V-Free-Download-Pre-Installed-SteamRip.jpg",
          caption: "Los Santos in full — the Story Mode world.",
        },
        {
          src: "https://steamrip.com/wp-content/uploads/2021/05/GTA-V-Free-Download-SteamRip-300x169.jpg",
          caption: "Street level: cars, cops and open-world chaos.",
        },
      ],
      trailer: {
        src: "https://videos-rockstargames-com.akamaized.net/v4/1s626s55/flv/en-us-1080p.mp4",
        poster: "https://steamrip.com/wp-content/uploads/2021/05/GTA-V-Free-Download-Torrent-SteamRip.jpg",
        caption: "Official trailer — plays right here on this page.",
      },
      videos: [
        {
          id: "QkkoHAzjnUs",
          title: "Grand Theft Auto V Trailer",
          author: "Rockstar Games",
          poster: "https://i.ytimg.com/vi/QkkoHAzjnUs/hqdefault.jpg",
        },
        {
          id: "hvoD7ehZPcM",
          title: "Grand Theft Auto V: The Official Trailer",
          author: "Rockstar Games",
          poster: "https://i.ytimg.com/vi/hvoD7ehZPcM/hqdefault.jpg",
        },
        {
          id: "nzV5_Uhu08A",
          title: "GTA V Trailer #2",
          author: "IGN",
          poster: "https://i.ytimg.com/vi/nzV5_Uhu08A/hqdefault.jpg",
        },
      ],
      facts: [
        { label: "Developer", value: "Rockstar North" },
        { label: "Publisher", value: "Rockstar Games" },
        { label: "Released", value: "17 September 2013" },
        { label: "PC release", value: "14 April 2015" },
        { label: "Genre", value: "Action-adventure · Open world" },
        { label: "Engine", value: "RAGE" },
        { label: "Mode", value: "Single-player Story Mode" },
        { label: "Platforms", value: "PC, PS5, PS4, PS3, Xbox Series X|S, Xbox One, Xbox 360" },
      ],
    },
  },
  {
    id: "the-race",
    title: "THE RACE",
    category: "Racing",
    tags: ["Exclusive", "Racing", "SI Original"],
    description: "The SI GAMES exclusive. Built for this hub — outrun the field and own the leaderboard.",
    controls: "Arrow keys or WASD to steer, Space to brake. Hold the racing line and don't lift.",
    thumbnail: "/thumbs/the-race.svg",
    sourceUrl: "https://sitherace1925.edgeone.dev",
    type: "iframe",
    heavy: true,
    isNew: true,
  },
  {
    id: "endurance-race",
    title: "Endurance Race",
    category: "Racing",
    tags: ["Racing", "Drift", "Rain", "WebGPU"],
    description: "Project Endurance — a rain-soaked night race built with WebGPU and Three.js. A car drifts through the downpour on a wet circuit, headlights cutting the spray as every corner asks for one more slide.\n\nBest played in a WebGPU-capable browser such as Chrome or Edge; the 3D track and rain need hardware acceleration.",
    controls: "W or Arrow Up to accelerate, S or Arrow Down to brake and reverse, A / D or Left / Right to steer. Give it a moment to build the track the first time it loads.",
    thumbnail: "/thumbs/endurance-race.svg",
    sourceUrl: "https://endurance-racing.vercel.app",
    type: "iframe",
    heavy: true,
    isNew: true,
    media: {
      banner: "/thumbs/endurance-race.svg",
      trailer: {
        src: "https://cdn-in.recordit.dev/media/51da14b3-301a-4ba2-97e4-11879f35f5c7/content.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=DO801UKKPV7QEVRY7JEQ%2F20261019%2Fblr1%2Fs3%2Faws4_request&X-Amz-Date=20261019T085819Z&X-Amz-Expires=3600&X-Amz-Signature=76a04591db1da3150f04f63879388193401a4adf9cf542bff8e8bec5ca653520&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject",
        poster: "/thumbs/endurance-race.svg",
        caption: "Endurance Race — a car drifting through the rain on a wet night circuit.",
      },
      facts: [
        { label: "Developer", value: "Anderson Mancini" },
        { label: "Engine", value: "Three.js · WebGPU" },
        { label: "Genre", value: "Racing · Endurance" },
        { label: "Setting", value: "Night circuit · Heavy rain" },
        { label: "Mode", value: "Single player" },
        { label: "Requires", value: "WebGPU browser (Chrome or Edge)" },
      ],
    },
  },
  {
    id: "gta-vicecity",
    title: "GTA Vice City",
    category: "Action",
    tags: ["Open World", "Driving", "Browser Ready"],
    description: "Sunset Strip, neon palms and a city that never closes.",
    controls: "W A S D to move, the mouse to look around, Space to jump or enter a car. It plays in this frame — go fullscreen for the real thing.",
    thumbnail: "/thumbs/gta-vice-city.png",
    sourceUrl: decodeTarget("aHR0cHM6Ly92Yy5jaW5ldm8udXM="),
    type: "iframe",
    heavy: true,
    lockLinks: true,
    standalone: true,
    servers: [
      { id: "cinevo", label: "Server 1 — vc.cinevo.us", url: decodeTarget("aHR0cHM6Ly92Yy5jaW5ldm8udXM=") },
      { id: "arcade", label: "Server 2 — wasmarcade", url: "https://wasmarcade.com/vice-city", external: true, note: "The arcade host blocks embedding, so this one opens in your own tab." },
    ],
  },
  {
    id: "deadshot-io",
    title: "Deadshot.io",
    category: "Shooter",
    tags: ["FPS", "Multiplayer", "Browser Ready"],
    description: "Fast arena FPS with instant respawns, snappy gunplay and online lobbies.",
    controls: "WASD to move, mouse to aim, click to shoot, R to reload, Shift to slide. Pick your loadout and top the scoreboard.",
    thumbnail: "/thumbs/deadshot.jpg",
    sourceUrl: "https://deadshot.io/",
    type: "iframe",
    heavy: true,
  },
  {
    id: "granny",
    title: "Granny",
    category: "Horror",
    tags: ["Horror", "Stealth", "Puzzle"],
    description: "Escape the house before Granny hears you. Five days, one chance at a time.",
    controls: "WASD to move, mouse to look, click to interact and hide. Stay quiet — she hears everything.",
    thumbnail: "/thumbs/granny.jpg",
    sourceUrl: "https://granny-games.com/embed/granny?pub_id=ca-pub-5636557392151555&preroll=0",
    type: "iframe",
    heavy: true,
  },
  {
    id: "among-us",
    title: "Among Us",
    category: "Party",
    tags: ["Multiplayer", "Social Deduction", "Browser Ready"],
    description: "Crewmates finish tasks, impostors sabotage the ship. Trust no one.",
    controls: "Mouse or WASD to move, E or click to use and vent, Tab for tasks. Vote wisely in meetings.",
    thumbnail: "/thumbs/among-us.jpg",
    sourceUrl: "https://stgames.top/unity/amongus/",
    type: "iframe",
    heavy: true,
  },
  {
    id: "traffic-rider",
    title: "Traffic Rider",
    category: "Racing",
    tags: ["Moto", "Endless", "Browser Ready"],
    description: "Weave through endless highway traffic at full throttle in first person.",
    controls: "Arrow keys or WASD to ride, tilt or lean for overtakes, and keep close to traffic for bonus points.",
    thumbnail: "/thumbs/traffic-rider.webp",
    sourceUrl: "https://traffic-rider.io/game/traffic-rider/",
    type: "iframe",
    heavy: true,
  },
  {
    id: "cod-black-ops-zombies",
    title: "Call of Duty: Black Ops — Zombies",
    category: "Shooter",
    tags: ["FPS", "Zombies", "Browser Ready"],
    description: "The 2010 Black Ops Zombies experience, rebuilt for the browser. Survive the horde.",
    controls: "WASD to move, mouse to aim, click to shoot, R to reload, F to buy doors and weapons. Round up points and hold the line.",
    thumbnail: "/thumbs/cod-black-ops-zombies.jpg",
    sourceUrl: "https://nzp.gay/",
    type: "iframe",
    heavy: true,
  },
  {
    id: "climbing-over-it",
    title: "Climb Over It",
    category: "Physics",
    tags: ["Precision", "Rage Game", "Browser Ready"],
    description: "One hammer, one mountain, no checkpoints. Climb, slip, and start over.",
    controls: "Move the mouse to swing the hammer and hook onto rocks. Push down to launch yourself upward. Falling loses progress — stay calm.",
    thumbnail: "/thumbs/climbing-over-it.jpg",
    sourceUrl: "https://ubg76.gitlab.io/climbing-over-it/",
    type: "iframe",
    heavy: true,
  },
  {
    id: "subway-surfers-city",
    title: "Subway Surfers City",
    category: "Arcade",
    tags: ["Endless Runner", "Browser Games"],
    description: "Run, dodge obstacles, collect coins and keep going as far as possible.",
    controls: "Arrow keys or swipe to move, jump and slide. Keep moving to stay ahead of the train.",
    thumbnail: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=85",
    sourceUrl: "https://szhong.4399.com/4399swf//upload_swf/ftp35/liuxinyu/20210324/jj01/index.html",
    type: "iframe",
    heavy: true,
  },
  {
    id: "subway-surfers-classic",
    title: "Subway Surfers Classic",
    category: "Arcade",
    tags: ["Endless Runner", "Classic"],
    description: "The classic endless-running experience.",
    controls: "Use arrow keys or swipe to dodge, jump and slide. Collect coins and avoid the barriers.",
    thumbnail: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQd1SZsWQHnOoHRrrgnZ5LWHhO-PujYzay5GFmNItW3aA&s=10",
    sourceUrl: "https://g.igroutka.ru/games/164/ZXLa594fek6p7nVR/10/subway_surfers_classic/",
    type: "iframe",
    heavy: true,
  },
  {
    id: "geometry-dash-lite",
    title: "Geometry Dash Lite",
    category: "Arcade",
    tags: ["Rhythm", "Puzzle"],
    description: "Jump, fly and survive challenging rhythm-based levels.",
    controls: "Tap, click or press Space to jump. Time each move to the beat and avoid the spikes.",
    thumbnail: "https://geometrydash-pc.com/data/image/options/logo-geometry-dash.webp",
    sourceUrl: "https://geometrydash-pc.com/play/gdlite/",
    type: "iframe",
    heavy: true,
  },
  {
    id: "minecraft-eaglercraft",
    title: "Minecraft — Eaglercraft",
    category: "Sandbox",
    tags: ["Survival", "Adventure", "Browser Games"],
    description: "Shape your own blocky world in a browser-based survival sandbox.",
    controls: "Use the mouse to look around and the keyboard to move, jump and build.",
    thumbnail: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=85",
    sourceUrl: "https://eaglercraft.com",
    type: "iframe",
    heavy: true,
  },
  // ——— Other fan browser ports. Each URL was checked for reachability and for
  // X-Frame-Options / frame-ancestors before being listed, so every one loads in-frame.
  {
    id: "bo1-zombies",
    title: "Black Ops 1 — Zombies",
    category: "Shooter",
    tags: ["FPS", "Zombies", "Browser Ready"],
    description: "Kino-era Black Ops zombies in the browser. Buy weapons, hold the rounds.",
    controls: "WASD to move, mouse to aim, click to shoot, R to reload, F to buy doors and weapons.",
    thumbnail: cover(61),
    sourceUrl: "https://vel.gg/bo1z",
    type: "iframe",
    heavy: true,
  },
  {
    id: "skate-3",
    title: "Skate 3",
    category: "Sports",
    tags: ["Skateboarding", "Open World", "Browser Ready"],
    description: "Kickflip, grind and bail your way across Skate 3 in a browser port.",
    controls: "Arrow keys or WASD to push and steer, use the trick keys to ollie and grind.",
    thumbnail: cover(66),
    sourceUrl: "https://skate.aaddpp.lol",
    type: "iframe",
    heavy: true,
  },
  {
    id: "cs-surf",
    title: "Counter-Strike Surf",
    category: "Shooter",
    tags: ["FPS", "Surf", "Browser Ready"],
    description: "Surf the angled ramps and race the clock in this browser CS build.",
    controls: "WASD to move, mouse to steer, hold Strafe into the ramp. Scroll to switch weapons.",
    thumbnail: cover(67),
    sourceUrl: "https://surfd.net",
    type: "iframe",
    heavy: true,
  },
  {
    id: "halo-ce",
    title: "Halo — Combat Evolved",
    category: "Shooter",
    tags: ["FPS", "Campaign", "Browser Ready"],
    description: "The original Halo campaign, ported to the browser.",
    controls: "WASD to move, mouse to look, click to fire, R to reload, F for melee and grenades.",
    thumbnail: cover(68),
    sourceUrl: "https://mitchellhynes.com/halo/",
    type: "iframe",
    heavy: true,
  },
  {
    id: "halo-ce-mobile",
    title: "Halo CE — Mobile Edition",
    category: "Shooter",
    tags: ["FPS", "Touch", "Browser Ready"],
    description: "Halo Combat Evolved built for touch controls and smaller screens.",
    controls: "Left thumb to move, right thumb to look. Tap to fire and use the on-screen buttons.",
    thumbnail: cover(69),
    sourceUrl: "https://hcemobile.com",
    type: "iframe",
    heavy: true,
  },
  {
    id: "pes-6",
    title: "Pro Evolution Soccer 6",
    category: "Sports",
    tags: ["Football", "Classic", "Browser Ready"],
    description: "PES 6 in the browser. The classic that still plays.",
    controls: "Arrow keys to move and pass, A to shoot, D to through ball, S to sprint.",
    thumbnail: cover(70),
    sourceUrl: "https://pes6.optijuegos.net",
    type: "iframe",
    heavy: true,
  },
  {
    id: "simpsons-hit-run",
    title: "The Simpsons: Hit & Run",
    category: "Action",
    tags: ["Open World", "Driving", "Browser Ready"],
    description: "Drive Springfield and dodge the robots in this browser port.",
    controls: "WASD to move and drive, mouse to look around, Space to jump out of the car.",
    thumbnail: cover(71),
    sourceUrl: "https://shar-wasm.cjoseph.workers.dev/?skipmovie",
    type: "iframe",
    heavy: true,
    servers: [
      { id: "wasm", label: "Server 1 — WASM build", url: "https://shar-wasm.cjoseph.workers.dev/?skipmovie" },
      { id: "arcade", label: "Server 2 — wasmarcade", url: "https://wasmarcade.com/simpsons", external: true, note: "The arcade host blocks embedding, so this one opens in your own tab." },
    ],
  },
  {
    id: "quake-1",
    title: "Quake",
    category: "Shooter",
    tags: ["FPS", "Classic", "Browser Ready"],
    description: "The original 1996 Quake, running in this frame.",
    controls: "WASD to move, mouse to aim, click to shoot, Space to jump, E to use.",
    thumbnail: cover(72),
    sourceUrl: "https://q1.pieter.com",
    type: "iframe",
    heavy: true,
  },
  {
    id: "quake-2",
    title: "Quake 2",
    category: "Shooter",
    tags: ["FPS", "Classic", "Browser Ready"],
    description: "Quake 2 brought to the browser with the same brutal pacing.",
    controls: "WASD to move, mouse to aim, click to fire, Space to jump, F to enter machines.",
    thumbnail: cover(73),
    sourceUrl: "https://q2.pieter.com",
    type: "iframe",
    heavy: true,
  },
  {
    id: "quake-3",
    title: "Quake 3 Arena",
    category: "Shooter",
    tags: ["FPS", "Arena", "Browser Ready"],
    description: "Pure arena fragging, no campaign, all skill.",
    controls: "WASD to move, mouse to aim, click to fire, Space to jump, Ctrl to crouch.",
    thumbnail: cover(74),
    sourceUrl: "https://q3.pieter.com",
    type: "iframe",
    heavy: true,
    servers: [
      { id: "pieter", label: "Server 1 — pieter", url: "https://q3.pieter.com" },
      { id: "q3js", label: "Server 2 — Q3JS", url: "https://q3js.com/" },
    ],
  },
  {
    id: "rtcw",
    title: "Return to Castle Wolfenstein",
    category: "Shooter",
    tags: ["FPS", "Campaign", "Browser Ready"],
    description: "B.J. Blazkowicz breaks out again, in a browser build of RTCW.",
    controls: "WASD to move, mouse to aim, click to shoot, R to reload, F for levers and doors.",
    thumbnail: cover(75),
    sourceUrl: "https://rtcw.pieter.com",
    type: "iframe",
    heavy: true,
  },
  {
    id: "unreal-tournament",
    title: "Urban Terror",
    category: "Shooter",
    tags: ["FPS", "Team Shooter", "Browser Ready"],
    description: "The free Quake-engine shooter — urban maps, a full weapon set and team games, running in this frame.",
    controls: "WASD to move, mouse to aim, click to fire, Space to jump, R to reload. Click the frame first so it takes the keys.",
    thumbnail: cover(76),
    sourceUrl: "https://ut.pieter.com",
    type: "iframe",
    heavy: true,
  },
  {
    id: "half-life",
    title: "Half-Life",
    category: "Shooter",
    tags: ["FPS", "Campaign", "Browser Ready"],
    description: "Gordon Freeman's shift at Black Mesa, ported to the browser.",
    controls: "WASD to move, mouse to look, click to use objects and fire, R to reload, 1-6 for weapons.",
    thumbnail: cover(77),
    sourceUrl: "https://pixelsuft.github.io/hl/",
    type: "iframe",
    heavy: true,
  },
  {
    id: "diablo",
    title: "Diablo",
    category: "Action",
    tags: ["RPG", "Hack and Slash", "Browser Ready"],
    description: "Descend into the cathedral and clear the dungeons in a browser port.",
    controls: "Click to move and attack, number keys for skills. Loot everything you find.",
    thumbnail: cover(79),
    sourceUrl: "https://johnimril.github.io/diablo_web/",
    type: "iframe",
    heavy: true,
  },

  ...remoteGames.map(([id, title, category, tags, description, controls, sourceUrl, heavy], index): Game => ({
    id,
    title,
    category,
    tags,
    description,
    controls,
    sourceUrl,
    thumbnail: cover(200 + index),
    type: "iframe",
    heavy,
    isNew: true,
    // Hosts that refuse framing hand the player the link instead.
    openInNewTab: NON_FRAMABLE_HOSTS.some((host) => sourceUrl.includes(host)),    })),    ...serverGames,
    ...featuredNewGames,
    ...importedGameEntries,
    ...bigPictureEntries,
    ...linkedGames.map(([id, title, category, tags, description, controls, sourceUrl, type, heavy, image], index): Game => ({
    id,
    title,
    category,
    tags,
    description,
    controls,
    sourceUrl,
    thumbnail: image ?? cover(500 + index),
    type,
    heavy,
    isNew: true,
    // Hosts that refuse framing hand their link over instead of loading here.
    openInNewTab: NON_FRAMABLE_HOSTS.some((host) => sourceUrl.includes(host)),
  })),

  // The local HTML builds that ship with the site (public/games/<slug>/index.html).
  // Plain HTML/CSS/JS, no framework — they carry `htmlGame` so the card and the
  // player can flag them as rough, self-contained browser titles.
  ...localGames.map(([title, category, tags, description, controls], index): Game => {
    const id = localSlugs[index];
    return {
      id,
      title,
      category,
      tags,
      description,
      controls,
      thumbnail: cover(index + 1),
      sourceUrl: `/games/${id}/index.html`,
      type: "iframe",
      htmlGame: true,
      isNew: id === "51-starfighter-si-01",
    };
  }),
])));


export const categories = ["All Games", ...Array.from(new Set(games.map((game) => game.category)))];

/** The full library, local HTML builds included — `games` already carries both,
 * so this stays as the plain alias for anything that wants the whole shelf. */
export const allGames: Game[] = games;

