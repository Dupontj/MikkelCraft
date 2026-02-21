// Game constants
const BLOCK_SIZE = 1;
const WORLD_WIDTH = 80;
const WORLD_DEPTH = 80;
const WORLD_HEIGHT = 30;
const RENDER_DISTANCE = 60;

// Game state
const gameState = {
    selectedType: 'grass',
    selectedCategory: 'block',
    selectedTool: 'hand',
    world: new Map(), // Use Map for sparse 3D world
    artifacts: [],
    inventory: {
        wood: 0,
        coins: 0
    },
    workers: [], // Array of workers
    animals: [], // Array of animals
    health: 10, // Player health (10 lives)
    maxHealth: 10,
    lastDamageTime: 0, // Cooldown for taking damage
    controls: {
        moveForward: false,
        moveBackward: false,
        moveLeft: false,
        moveRight: false,
        moveUp: false,
        moveDown: false
    },
    mouse: {
        x: 0,
        y: 0
    }
};

// Worker constants
const WORKER_PERMANENT_COST = 500; // Permanent worker cost
const WORKER_TEMP_WAGE = 2; // Temporary worker coins per minute
const WORKER_CHOP_INTERVAL = 3000; // 3 seconds per tree
const WORKER_SEARCH_RADIUS = 20; // Search radius for trees
const WORKER_MOVE_SPEED = 0.05; // Movement speed (blocks per frame)
const WORKER_PLANT_RANGE = 100; // Range for permanent workers to plant trees
const WORKER_IDLE_TIMEOUT = 60000; // 1 minute idle before temp worker disappears

// Animal constants
const ANIMAL_MOVE_SPEED = 0.03; // Movement speed (blocks per frame)
const ANIMAL_WANDER_RANGE = 15; // How far animals wander from spawn
const ANIMAL_ATTACK_RANGE = 1.5; // Distance to attack player
const ANIMAL_ATTACK_COOLDOWN = 2000; // 2 seconds between attacks
const ANIMAL_PLAYER_DETECT_RANGE = 8; // How far animals can detect player
const DAMAGE_COOLDOWN = 1000; // Player damage cooldown (1 second)

// Block definitions
const BLOCKS = {
    grass: { color: 0x7CB342, name: 'Gras' },
    dirt: { color: 0x8D6E63, name: 'Aarde' },
    stone: { color: 0x9E9E9E, name: 'Steen' },
    wood: { color: 0x6D4C41, name: 'Hout' },
    glass: { color: 0x90CAF9, name: 'Glas', transparent: true, opacity: 0.5 }
};

// Artifact definitions
const ARTIFACTS = {
    tree: { name: 'Boom', choppable: true, drops: { wood: 3 } },
    house: { name: 'Huis', choppable: false },
    chest: { name: 'Kist', choppable: false },
    torch: { name: 'Fakkel', choppable: false }
};

// NPC dialog messages
const NPC_MESSAGES = [
    "Welkom in deze 3D voxel wereld! Ik ben je guide en help je op weg.",
    "Gebruik WASD om te bewegen en de muis om rond te kijken. Klik eerst op het scherm om te beginnen!",
    "Met de linker muisknop kun je blokken plaatsen. Kies een blok type in het menu linksboven.",
    "Rechter muisknop verwijdert blokken. Handiger voor grote aanpassingen!",
    "Bomen zijn waardevol! Kap ze met de bijl (selecteer bijl tool) om hout te verzamelen.",
    "Hout kun je verkopen voor muntjes! Klik op 'Verkoop Hout' in je voorraad. 1 hout = 5 muntjes!",
    "Met muntjes kun je nieuwe items kopen in de winkel rechtsboven. Spaar voor mooie dingen!",
    "Probeer een huis te bouwen! Het kost 75 muntjes maar ziet er geweldig uit.",
    "Fakkels verlichten de omgeving met echt licht. Perfect voor 's nachts... oh wacht, het is altijd dag hier! 😄",
    "Je kunt niet door muren heen lopen dankzij collision detection. Probeer maar!",
    "Glas blokken zijn transparant. Perfect voor ramen in je bouwwerken!",
    "De wereld is 80x80 blokken groot. Genoeg ruimte om te verkennen en bouwen!",
    "Tip: Kap bomen, verkoop het hout voor muntjes, en koop nieuwe items. Dat is de economie hier!",
    "Veel plezier met bouwen! Kom gerust terug als je meer vragen hebt. 🎮"
];

let currentMessageIndex = 0;
