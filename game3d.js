// Game constants
const BLOCK_SIZE = 1;
const WORLD_WIDTH = 8000;
const WORLD_DEPTH = 8000;
const WORLD_HEIGHT = 100;
const RENDER_DISTANCE = 200;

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

// Three.js setup
const canvas = document.getElementById('game-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB);
scene.fog = new THREE.Fog(0x87CEEB, 50, RENDER_DISTANCE);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(WORLD_WIDTH / 2, 15, WORLD_DEPTH / 2);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const sun = new THREE.DirectionalLight(0xffffff, 0.6);
sun.position.set(50, 50, 50);
sun.castShadow = true;
sun.shadow.camera.left = -50;
sun.shadow.camera.right = 50;
sun.shadow.camera.top = 50;
sun.shadow.camera.bottom = -50;
sun.shadow.mapSize.width = 2048;
sun.shadow.mapSize.height = 2048;
scene.add(sun);

// Block geometry cache
const blockGeometry = new THREE.BoxGeometry(BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
const blockMaterials = {};

// Create materials for each block type
for (const [type, data] of Object.entries(BLOCKS)) {
    blockMaterials[type] = new THREE.MeshLambertMaterial({
        color: data.color,
        transparent: data.transparent || false,
        opacity: data.opacity || 1
    });
}

// Raycaster for block picking
const raycaster = new THREE.Raycaster();
raycaster.far = 10;
const mouse = new THREE.Vector2();

// World key helper
function worldKey(x, y, z) {
    return `${Math.floor(x)},${Math.floor(y)},${Math.floor(z)}`;
}

// Create NPC character
function createNPC(x, y, z) {
    const npcGroup = new THREE.Group();

    // Create NPC materials
    if (!blockMaterials.skin) {
        blockMaterials.skin = new THREE.MeshLambertMaterial({ color: 0xFFDBAC, name: 'skin' });
        blockMaterials.shirt = new THREE.MeshLambertMaterial({ color: 0x4169E1, name: 'shirt' });
        blockMaterials.pants = new THREE.MeshLambertMaterial({ color: 0x2F4F4F, name: 'pants' });
        blockMaterials.hair = new THREE.MeshLambertMaterial({ color: 0x3D2817, name: 'hair' });
        blockMaterials.eyes = new THREE.MeshLambertMaterial({ color: 0x1A1A1A, name: 'eyes' });
        blockMaterials.mouth = new THREE.MeshLambertMaterial({ color: 0xFF6B9D, name: 'mouth' });
    }

    // Head (1 block)
    const head = new THREE.Mesh(blockGeometry, blockMaterials.skin);
    head.position.set(0, 1.5, 0);
    head.castShadow = true;
    npcGroup.add(head);

    // Hair (front bangs and top)
    const hairFront = new THREE.Mesh(
        new THREE.BoxGeometry(1, 0.3, 0.2),
        blockMaterials.hair
    );
    hairFront.position.set(0, 1.9, 0.45);
    hairFront.castShadow = true;
    npcGroup.add(hairFront);

    const hairTop = new THREE.Mesh(
        new THREE.BoxGeometry(1, 0.3, 0.9),
        blockMaterials.hair
    );
    hairTop.position.set(0, 2.05, 0);
    hairTop.castShadow = true;
    npcGroup.add(hairTop);

    // Eyes (two small blocks)
    const eyeLeft = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.15, 0.05),
        blockMaterials.eyes
    );
    eyeLeft.position.set(-0.2, 1.6, 0.51);
    npcGroup.add(eyeLeft);

    const eyeRight = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.15, 0.05),
        blockMaterials.eyes
    );
    eyeRight.position.set(0.2, 1.6, 0.51);
    npcGroup.add(eyeRight);

    // Nose (small cube)
    const nose = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.15, 0.1),
        blockMaterials.skin
    );
    nose.position.set(0, 1.45, 0.55);
    npcGroup.add(nose);

    // Mouth (small smile)
    const mouth = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.08, 0.05),
        blockMaterials.mouth
    );
    mouth.position.set(0, 1.25, 0.51);
    npcGroup.add(mouth);

    // Body (1 block)
    const body = new THREE.Mesh(blockGeometry, blockMaterials.shirt);
    body.position.set(0, 0.5, 0);
    body.castShadow = true;
    npcGroup.add(body);

    // Legs (2 blocks, side by side)
    const legLeft = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 1, 0.4),
        blockMaterials.pants
    );
    legLeft.position.set(-0.2, -0.5, 0);
    legLeft.castShadow = true;
    npcGroup.add(legLeft);

    const legRight = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 1, 0.4),
        blockMaterials.pants
    );
    legRight.position.set(0.2, -0.5, 0);
    legRight.castShadow = true;
    npcGroup.add(legRight);

    // Arms (2 blocks)
    const armLeft = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 1, 0.3),
        blockMaterials.shirt
    );
    armLeft.position.set(-0.65, 0.5, 0);
    armLeft.castShadow = true;
    npcGroup.add(armLeft);

    const armRight = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 1, 0.3),
        blockMaterials.shirt
    );
    armRight.position.set(0.65, 0.5, 0);
    armRight.castShadow = true;
    npcGroup.add(armRight);

    npcGroup.position.set(x + 0.5, y + 1, z + 0.5);
    npcGroup.userData = { isNPC: true, x, y, z };
    scene.add(npcGroup);

    return npcGroup;
}

// Create Worker character
function createWorker(x, y, z, workerId) {
    const workerGroup = new THREE.Group();

    // Create worker materials (different color shirt than NPC)
    if (!blockMaterials.workerShirt) {
        blockMaterials.workerShirt = new THREE.MeshLambertMaterial({ color: 0xFF6B35, name: 'workerShirt' });
    }

    // Head
    const head = new THREE.Mesh(blockGeometry, blockMaterials.skin);
    head.position.set(0, 1.5, 0);
    head.castShadow = true;
    workerGroup.add(head);

    // Hair
    const hairFront = new THREE.Mesh(
        new THREE.BoxGeometry(1, 0.3, 0.2),
        blockMaterials.hair
    );
    hairFront.position.set(0, 1.9, 0.45);
    hairFront.castShadow = true;
    workerGroup.add(hairFront);

    const hairTop = new THREE.Mesh(
        new THREE.BoxGeometry(1, 0.3, 0.9),
        blockMaterials.hair
    );
    hairTop.position.set(0, 2.05, 0);
    hairTop.castShadow = true;
    workerGroup.add(hairTop);

    // Eyes
    const eyeLeft = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.15, 0.05),
        blockMaterials.eyes
    );
    eyeLeft.position.set(-0.2, 1.6, 0.51);
    workerGroup.add(eyeLeft);

    const eyeRight = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.15, 0.05),
        blockMaterials.eyes
    );
    eyeRight.position.set(0.2, 1.6, 0.51);
    workerGroup.add(eyeRight);

    // Nose
    const nose = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.15, 0.1),
        blockMaterials.skin
    );
    nose.position.set(0, 1.45, 0.55);
    workerGroup.add(nose);

    // Mouth
    const mouth = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.08, 0.05),
        blockMaterials.mouth
    );
    mouth.position.set(0, 1.25, 0.51);
    workerGroup.add(mouth);

    // Body (orange shirt for workers)
    const body = new THREE.Mesh(blockGeometry, blockMaterials.workerShirt);
    body.position.set(0, 0.5, 0);
    body.castShadow = true;
    workerGroup.add(body);

    // Legs
    const legLeft = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 1, 0.4),
        blockMaterials.pants
    );
    legLeft.position.set(-0.2, -0.5, 0);
    legLeft.castShadow = true;
    workerGroup.add(legLeft);

    const legRight = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 1, 0.4),
        blockMaterials.pants
    );
    legRight.position.set(0.2, -0.5, 0);
    legRight.castShadow = true;
    workerGroup.add(legRight);

    // Arms
    const armLeft = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 1, 0.3),
        blockMaterials.workerShirt
    );
    armLeft.position.set(-0.65, 0.5, 0);
    armLeft.castShadow = true;
    workerGroup.add(armLeft);

    const armRight = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 1, 0.3),
        blockMaterials.workerShirt
    );
    armRight.position.set(0.65, 0.5, 0);
    armRight.castShadow = true;
    workerGroup.add(armRight);

    workerGroup.position.set(x + 0.5, y + 1, z + 0.5);
    workerGroup.userData = { isWorker: true, workerId };
    scene.add(workerGroup);

    return workerGroup;
}

// Hire a permanent worker (no ongoing cost)
function hirePermanentWorker() {
    if (gameState.inventory.coins < WORKER_PERMANENT_COST) {
        alert(`Je hebt niet genoeg muntjes! Een permanente werknemer kost ${WORKER_PERMANENT_COST} muntjes.`);
        return;
    }

    gameState.inventory.coins -= WORKER_PERMANENT_COST;

    // Spawn worker near player
    const spawnX = Math.floor(camera.position.x) + Math.floor(Math.random() * 6) - 3;
    const spawnZ = Math.floor(camera.position.z) + Math.floor(Math.random() * 6) - 3;
    const spawnY = 11; // Surface level

    const workerId = gameState.workers.length;
    const workerMesh = createWorker(spawnX, spawnY, spawnZ, workerId);

    const worker = {
        id: workerId,
        mesh: workerMesh,
        x: spawnX,
        y: spawnY,
        z: spawnZ,
        targetTree: null,
        isWorking: true,
        isPermanent: true, // No wage needed
        lastChopTime: Date.now(),
        isMoving: false,
        targetX: spawnX,
        targetZ: spawnZ,
        walkAnimation: 0,
        lastActiveTime: Date.now() // Track when worker last did something
    };

    gameState.workers.push(worker);
    updateInventoryUI();
}

// Hire a temporary worker (needs ongoing payment)
function hireTempWorker() {
    // Spawn worker near player
    const spawnX = Math.floor(camera.position.x) + Math.floor(Math.random() * 6) - 3;
    const spawnZ = Math.floor(camera.position.z) + Math.floor(Math.random() * 6) - 3;
    const spawnY = 11; // Surface level

    const workerId = gameState.workers.length;
    const workerMesh = createWorker(spawnX, spawnY, spawnZ, workerId);

    const worker = {
        id: workerId,
        mesh: workerMesh,
        x: spawnX,
        y: spawnY,
        z: spawnZ,
        targetTree: null,
        isWorking: true,
        isPermanent: false, // Needs payment
        lastChopTime: Date.now(),
        lastPaymentTime: Date.now(),
        isMoving: false,
        targetX: spawnX,
        targetZ: spawnZ,
        walkAnimation: 0,
        lastActiveTime: Date.now() // Track when worker last did something
    };

    gameState.workers.push(worker);
    updateInventoryUI();
}

// Find nearest tree to a position
function findNearestTree(x, z, radius) {
    let nearestTree = null;
    let minDistance = Infinity;

    for (const artifact of gameState.artifacts) {
        if (artifact.type !== 'tree') continue;

        const dx = artifact.x - x;
        const dz = artifact.z - z;
        const distance = Math.sqrt(dx * dx + dz * dz);

        if (distance < radius && distance < minDistance) {
            minDistance = distance;
            nearestTree = artifact;
        }
    }

    return nearestTree;
}

// Update worker AI
function updateWorkers(deltaTime) {
    const currentTime = Date.now();

    // Remove workers that should be removed (use reverse loop to safely remove)
    for (let i = gameState.workers.length - 1; i >= 0; i--) {
        const worker = gameState.workers[i];

        // Check if temporary worker has been idle too long
        if (!worker.isPermanent && currentTime - worker.lastActiveTime >= WORKER_IDLE_TIMEOUT) {
            // Remove worker
            scene.remove(worker.mesh);
            gameState.workers.splice(i, 1);
            continue;
        }
    }

    for (const worker of gameState.workers) {
        if (!worker.isWorking) continue;

        // Check payment for temporary workers (every minute)
        if (!worker.isPermanent && currentTime - worker.lastPaymentTime >= 60000) {
            if (gameState.inventory.coins >= WORKER_TEMP_WAGE) {
                gameState.inventory.coins -= WORKER_TEMP_WAGE;
                worker.lastPaymentTime = currentTime;
                updateInventoryUI();
            } else {
                // Out of money, stop working
                worker.isWorking = false;
                showWorkerDialog(worker.id);
                continue;
            }
        }

        // Find tree to chop if not already targeting one
        if (!worker.targetTree || !gameState.artifacts.includes(worker.targetTree)) {
            worker.targetTree = findNearestTree(worker.x, worker.z, WORKER_SEARCH_RADIUS);

            if (worker.targetTree) {
                // Set target position
                worker.targetX = worker.targetTree.x;
                worker.targetZ = worker.targetTree.z;
                worker.isMoving = true;
                worker.lastActiveTime = currentTime; // Update active time
            } else {
                // No tree found - permanent workers can plant trees
                if (worker.isPermanent && currentTime - worker.lastChopTime >= WORKER_CHOP_INTERVAL) {
                    plantTreeNearWorker(worker);
                    worker.lastChopTime = currentTime;
                    worker.lastActiveTime = currentTime;
                }
            }
        }

        // Move towards target tree
        if (worker.isMoving && worker.targetTree) {
            const dx = worker.targetX - worker.x;
            const dz = worker.targetZ - worker.z;
            const distance = Math.sqrt(dx * dx + dz * dz);

            if (distance > 0.5) {
                // Still moving towards tree
                const moveX = (dx / distance) * WORKER_MOVE_SPEED;
                const moveZ = (dz / distance) * WORKER_MOVE_SPEED;

                worker.x += moveX;
                worker.z += moveZ;

                // Update mesh position
                worker.mesh.position.x = worker.x + 0.5;
                worker.mesh.position.z = worker.z + 0.5;

                // Rotate worker to face direction of movement
                const angle = Math.atan2(dx, dz);
                worker.mesh.rotation.y = angle;

                // Walking animation (bob up and down, swing arms)
                worker.walkAnimation += 0.15;
                const bobAmount = Math.sin(worker.walkAnimation) * 0.05;
                worker.mesh.position.y = worker.y + 1 + bobAmount;

                // Animate arms
                if (worker.mesh.children.length >= 7) {
                    const armLeft = worker.mesh.children[5];
                    const armRight = worker.mesh.children[6];
                    armLeft.rotation.x = Math.sin(worker.walkAnimation) * 0.5;
                    armRight.rotation.x = -Math.sin(worker.walkAnimation) * 0.5;
                }
            } else {
                // Reached the tree
                worker.isMoving = false;
                worker.x = worker.targetX;
                worker.z = worker.targetZ;
                worker.mesh.position.x = worker.x + 0.5;
                worker.mesh.position.z = worker.z + 0.5;
                worker.mesh.position.y = worker.y + 1;

                // Reset arm positions
                if (worker.mesh.children.length >= 7) {
                    worker.mesh.children[5].rotation.x = 0;
                    worker.mesh.children[6].rotation.x = 0;
                }

                // Chop the tree if enough time has passed
                if (currentTime - worker.lastChopTime >= WORKER_CHOP_INTERVAL) {
                    removeArtifact(worker.targetTree.x, worker.targetTree.y, worker.targetTree.z);
                    worker.targetTree = null;
                    worker.lastChopTime = currentTime;
                    worker.lastActiveTime = currentTime;
                }
            }
        } else if (!worker.isMoving && worker.targetTree &&
                   currentTime - worker.lastChopTime >= WORKER_CHOP_INTERVAL) {
            // At tree and ready to chop
            removeArtifact(worker.targetTree.x, worker.targetTree.y, worker.targetTree.z);
            worker.targetTree = null;
            worker.lastChopTime = currentTime;
            worker.lastActiveTime = currentTime;
        }
    }
}

// Plant a tree near a worker (for permanent workers)
function plantTreeNearWorker(worker) {
    // Find a random spot within range
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * WORKER_PLANT_RANGE;

    const plantX = Math.floor(worker.x + Math.cos(angle) * distance);
    const plantZ = Math.floor(worker.z + Math.sin(angle) * distance);
    const plantY = 11; // Surface level

    // Check if position is valid (within world bounds)
    if (plantX >= 0 && plantX < WORLD_WIDTH && plantZ >= 0 && plantZ < WORLD_DEPTH) {
        // Check if there's already a tree nearby
        const nearbyTree = findNearestTree(plantX, plantZ, 5);
        if (!nearbyTree) {
            // Plant the tree
            createTree(plantX, plantY, plantZ);
        }
    }
}

// Show dialog when worker runs out of money
function showWorkerDialog(workerId) {
    const dialog = document.getElementById('npc-dialog');
    const textElement = document.getElementById('npc-text');
    const nameElement = document.getElementById('npc-name');

    nameElement.textContent = `👷 Werknemer #${workerId + 1}`;
    textElement.textContent = `Baas! Mijn loon is op. Ik heb ${WORKER_TEMP_WAGE} muntjes per minuut nodig om door te werken. Zal ik doorgaan of neem je ontslag?`;

    dialog.style.display = 'block';

    // Replace close button temporarily
    const closeBtn = document.getElementById('npc-close');
    const oldCloseBtn = closeBtn.cloneNode(true);
    closeBtn.parentNode.replaceChild(oldCloseBtn, closeBtn);

    oldCloseBtn.textContent = `Ga door (${WORKER_TEMP_WAGE}💰/min)`;
    oldCloseBtn.addEventListener('click', () => {
        if (gameState.inventory.coins >= WORKER_TEMP_WAGE) {
            gameState.workers[workerId].isWorking = true;
            gameState.workers[workerId].lastPaymentTime = Date.now();
            hideNPCDialog();
        } else {
            alert('Je hebt niet genoeg muntjes!');
        }
    });

    document.exitPointerLock();
}

// Build a standard city
function buildCity(centerX, centerZ, surfaceY) {
    console.log('Building city...');

    const citySize = 50; // City grid size
    const streetWidth = 3;
    const blockSize = 15;

    // Empire State Building in the center
    console.log('Building Empire State Building...');
    createHouse10(centerX - 3, surfaceY + 1, centerZ - 3);

    // Build city blocks around the center
    const buildingTypes = [
        { func: createHouse1, size: 5 },  // Basic house
        { func: createHouse2, size: 3 },  // Small cottage
        { func: createHouse3, size: 7 },  // Large villa
        { func: createHouse4, size: 3 },  // Tower house
        { func: createHouse5, size: 4 },  // Modern cube
        { func: createHouse6, size: 4 },  // Windmill
        { func: createHouse7, size: 4 },  // Log cabin
        { func: createHouse8, size: 5 },  // Castle tower
        { func: createHouse9, size: 3 }   // Beach hut
    ];

    // Build in a grid pattern
    for (let gridX = -3; gridX <= 3; gridX++) {
        for (let gridZ = -3; gridZ <= 3; gridZ++) {
            // Skip center where Empire State Building is
            if (gridX === 0 && gridZ === 0) continue;

            const buildingX = centerX + (gridX * blockSize);
            const buildingZ = centerZ + (gridZ * blockSize);

            // Pick a random building type
            const building = buildingTypes[Math.floor(Math.random() * buildingTypes.length)];
            building.func(buildingX, surfaceY + 1, buildingZ);
        }
    }

    // Add some decorative elements
    // Torches along streets
    for (let i = -3; i <= 3; i++) {
        const streetX = centerX + (i * blockSize);
        for (let j = -3; j <= 3; j++) {
            const streetZ = centerZ + (j * blockSize);

            // Place torches at intersections
            if (i % 2 === 0 && j % 2 === 0) {
                createTorch(streetX, surfaceY + 1, streetZ);
            }
        }
    }

    // Add some chests scattered around
    for (let i = 0; i < 10; i++) {
        const chestX = centerX + Math.floor(Math.random() * citySize) - citySize / 2;
        const chestZ = centerZ + Math.floor(Math.random() * citySize) - citySize / 2;
        createChest(chestX, surfaceY + 1, chestZ);
    }

    // Add trees in park areas
    const parkOffsetX = centerX + 60;
    const parkOffsetZ = centerZ + 60;
    for (let i = 0; i < 15; i++) {
        const treeX = parkOffsetX + Math.floor(Math.random() * 30);
        const treeZ = parkOffsetZ + Math.floor(Math.random() * 30);
        createTree(treeX, surfaceY + 1, treeZ);
    }

    console.log('City built!');
}

// Initialize world
function initWorld() {
    const surfaceY = 10;

    // Create flat terrain
    for (let x = 0; x < WORLD_WIDTH; x++) {
        for (let z = 0; z < WORLD_DEPTH; z++) {
            // Grass layer
            addBlock(x, surfaceY, z, 'grass');

            // Dirt layers
            for (let y = surfaceY - 1; y > surfaceY - 4; y--) {
                addBlock(x, y, z, 'dirt');
            }

            // Stone layers
            for (let y = surfaceY - 4; y >= 0; y--) {
                addBlock(x, y, z, 'stone');
            }
        }
    }

    // Build a standard city in the center
    buildCity(WORLD_WIDTH / 2, WORLD_DEPTH / 2, surfaceY);

    // Add some trees outside the city
    for (let i = 0; i < 50; i++) {
        const x = Math.floor(Math.random() * (WORLD_WIDTH - 10)) + 5;
        const z = Math.floor(Math.random() * (WORLD_DEPTH - 10)) + 5;
        // Avoid the city center
        if (Math.abs(x - WORLD_WIDTH / 2) > 100 || Math.abs(z - WORLD_DEPTH / 2) > 100) {
            createTree(x, surfaceY + 1, z);
        }
    }

    // Add NPC guide near spawn (near city center)
    gameState.npc = createNPC(WORLD_WIDTH / 2 + 20, surfaceY + 1, WORLD_DEPTH / 2 + 20);

    // Spawn forest animals (foxes and bears)
    const animalTypes = ['fox', 'fox', 'fox', 'bear', 'bear']; // More foxes than bears
    for (let i = 0; i < 15; i++) {
        const animalType = animalTypes[Math.floor(Math.random() * animalTypes.length)];
        const x = Math.floor(Math.random() * (WORLD_WIDTH - 100)) + 50;
        const z = Math.floor(Math.random() * (WORLD_DEPTH - 100)) + 50;

        // Avoid spawning too close to city center
        if (Math.abs(x - WORLD_WIDTH / 2) > 150 || Math.abs(z - WORLD_DEPTH / 2) > 150) {
            const animalId = gameState.animals.length;
            const animalMesh = createAnimal(x, surfaceY + 1, z, animalId, animalType);

            gameState.animals.push({
                id: animalId,
                type: animalType,
                mesh: animalMesh,
                x: x,
                y: surfaceY + 1,
                z: z,
                spawnX: x,
                spawnZ: z,
                targetX: x,
                targetZ: z,
                isMoving: false,
                walkAnimation: 0,
                lastWanderTime: Date.now(),
                lastAttackTime: 0
            });
        }
    }
}

// Add block to world
function addBlock(x, y, z, type) {
    const key = worldKey(x, y, z);

    // Remove existing block if any
    if (gameState.world.has(key)) {
        const oldBlock = gameState.world.get(key);
        scene.remove(oldBlock.mesh);
    }

    const mesh = new THREE.Mesh(blockGeometry, blockMaterials[type]);
    mesh.position.set(x + 0.5, y + 0.5, z + 0.5);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData = { type, x, y, z };

    scene.add(mesh);
    gameState.world.set(key, { type, mesh, x, y, z });
}

// Remove block from world
function removeBlock(x, y, z) {
    const key = worldKey(x, y, z);
    if (gameState.world.has(key)) {
        const block = gameState.world.get(key);
        scene.remove(block.mesh);
        gameState.world.delete(key);
    }
}

// Get block at position
function getBlock(x, y, z) {
    return gameState.world.get(worldKey(x, y, z));
}

// Create artifact block with special type
function addArtifactBlock(x, y, z, material, artifactType, artifactBase) {
    const key = worldKey(x, y, z);

    if (gameState.world.has(key)) {
        const oldBlock = gameState.world.get(key);
        scene.remove(oldBlock.mesh);
    }

    const mesh = new THREE.Mesh(blockGeometry, material);
    mesh.position.set(x + 0.5, y + 0.5, z + 0.5);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData = {
        type: material.name || 'artifact',
        x, y, z,
        isArtifact: true,
        artifactType,
        artifactBase
    };

    scene.add(mesh);
    gameState.world.set(key, {
        type: material.name || 'artifact',
        mesh,
        x, y, z,
        isArtifact: true,
        artifactType,
        artifactBase
    });
}

// Create a tree
function createTree(x, y, z) {
    // Create leaf material if not exists
    if (!blockMaterials.leaves) {
        blockMaterials.leaves = new THREE.MeshLambertMaterial({ color: 0x228B22, name: 'leaves' });
    }

    // Trunk (3 blocks high)
    for (let i = 0; i < 3; i++) {
        addArtifactBlock(x, y + i, z, blockMaterials.wood, 'tree', { x, y, z });
    }

    // Leaves (simple cube)
    for (let dx = -1; dx <= 1; dx++) {
        for (let dy = 0; dy <= 2; dy++) {
            for (let dz = -1; dz <= 1; dz++) {
                if (dy === 0 && dx === 0 && dz === 0) continue; // Skip trunk
                const leafX = x + dx;
                const leafY = y + 3 + dy;
                const leafZ = z + dz;

                addArtifactBlock(leafX, leafY, leafZ, blockMaterials.leaves, 'tree', { x, y, z });
            }
        }
    }

    // Store tree info
    gameState.artifacts.push({
        type: 'tree',
        x, y, z
    });
}

// Create house materials (shared across all house types)
function initHouseMaterials() {
    if (!blockMaterials.planks) {
        blockMaterials.planks = new THREE.MeshLambertMaterial({ color: 0xDEB887, name: 'planks' });
    }
    if (!blockMaterials.roof) {
        blockMaterials.roof = new THREE.MeshLambertMaterial({ color: 0x8B4513, name: 'roof' });
    }
    if (!blockMaterials.window) {
        blockMaterials.window = new THREE.MeshLambertMaterial({ color: 0x87CEEB, transparent: true, opacity: 0.6, name: 'window' });
    }
    if (!blockMaterials.bricks) {
        blockMaterials.bricks = new THREE.MeshLambertMaterial({ color: 0xB22222, name: 'bricks' });
    }
    if (!blockMaterials.concrete) {
        blockMaterials.concrete = new THREE.MeshLambertMaterial({ color: 0xC0C0C0, name: 'concrete' });
    }
    if (!blockMaterials.logs) {
        blockMaterials.logs = new THREE.MeshLambertMaterial({ color: 0x654321, name: 'logs' });
    }
}

// House 1: Basic House (5x5 with pyramid roof) - 75 coins
function createHouse1(x, y, z) {
    initHouseMaterials();

    // Floor (5x5)
    for (let dx = 0; dx < 5; dx++) {
        for (let dz = 0; dz < 5; dz++) {
            addArtifactBlock(x + dx, y, z + dz, blockMaterials.planks, 'house1', { x, y, z });
        }
    }

    // Walls (4 blocks high)
    for (let h = 1; h <= 4; h++) {
        for (let dx = 0; dx < 5; dx++) {
            if (h <= 2 && dx === 2) continue; // Door opening
            addArtifactBlock(x + dx, y + h, z, blockMaterials.planks, 'house1', { x, y, z });
            addArtifactBlock(x + dx, y + h, z + 4, blockMaterials.planks, 'house1', { x, y, z });
        }
        for (let dz = 1; dz < 4; dz++) {
            addArtifactBlock(x, y + h, z + dz, blockMaterials.planks, 'house1', { x, y, z });
            if (h === 2 && dz === 2) {
                addArtifactBlock(x + 4, y + h, z + dz, blockMaterials.window, 'house1', { x, y, z });
            } else {
                addArtifactBlock(x + 4, y + h, z + dz, blockMaterials.planks, 'house1', { x, y, z });
            }
        }
    }

    // Roof (pyramid style)
    for (let level = 0; level < 3; level++) {
        const offset = level;
        const size = 5 - level * 2;
        if (size <= 0) break;
        for (let dx = 0; dx < size; dx++) {
            for (let dz = 0; dz < size; dz++) {
                addArtifactBlock(x + offset + dx, y + 5 + level, z + offset + dz, blockMaterials.roof, 'house1', { x, y, z });
            }
        }
    }

    gameState.artifacts.push({ type: 'house1', x, y, z });
}

// House 2: Small Cottage (3x3) - 50 coins
function createHouse2(x, y, z) {
    initHouseMaterials();

    // Floor (3x3)
    for (let dx = 0; dx < 3; dx++) {
        for (let dz = 0; dz < 3; dz++) {
            addArtifactBlock(x + dx, y, z + dz, blockMaterials.planks, 'house2', { x, y, z });
        }
    }

    // Walls (3 blocks high)
    for (let h = 1; h <= 3; h++) {
        for (let dx = 0; dx < 3; dx++) {
            if (h <= 2 && dx === 1) continue; // Door
            addArtifactBlock(x + dx, y + h, z, blockMaterials.planks, 'house2', { x, y, z });
            addArtifactBlock(x + dx, y + h, z + 2, blockMaterials.planks, 'house2', { x, y, z });
        }
        for (let dz = 1; dz < 2; dz++) {
            addArtifactBlock(x, y + h, z + dz, blockMaterials.planks, 'house2', { x, y, z });
            addArtifactBlock(x + 2, y + h, z + dz, blockMaterials.planks, 'house2', { x, y, z });
        }
    }

    // Simple roof
    for (let level = 0; level < 2; level++) {
        const offset = level;
        const size = 3 - level * 2;
        if (size <= 0) break;
        for (let dx = 0; dx < size; dx++) {
            for (let dz = 0; dz < size; dz++) {
                addArtifactBlock(x + offset + dx, y + 4 + level, z + offset + dz, blockMaterials.roof, 'house2', { x, y, z });
            }
        }
    }

    gameState.artifacts.push({ type: 'house2', x, y, z });
}

// House 3: Large Villa (7x7) - 150 coins
function createHouse3(x, y, z) {
    initHouseMaterials();

    // Floor (7x7)
    for (let dx = 0; dx < 7; dx++) {
        for (let dz = 0; dz < 7; dz++) {
            addArtifactBlock(x + dx, y, z + dz, blockMaterials.planks, 'house3', { x, y, z });
        }
    }

    // Walls (5 blocks high)
    for (let h = 1; h <= 5; h++) {
        for (let dx = 0; dx < 7; dx++) {
            if (h <= 3 && dx >= 2 && dx <= 4) continue; // Large door
            addArtifactBlock(x + dx, y + h, z, blockMaterials.bricks, 'house3', { x, y, z });
            addArtifactBlock(x + dx, y + h, z + 6, blockMaterials.bricks, 'house3', { x, y, z });
        }
        for (let dz = 1; dz < 6; dz++) {
            // Windows on sides
            if (h === 3 && (dz === 2 || dz === 4)) {
                addArtifactBlock(x, y + h, z + dz, blockMaterials.window, 'house3', { x, y, z });
                addArtifactBlock(x + 6, y + h, z + dz, blockMaterials.window, 'house3', { x, y, z });
            } else {
                addArtifactBlock(x, y + h, z + dz, blockMaterials.bricks, 'house3', { x, y, z });
                addArtifactBlock(x + 6, y + h, z + dz, blockMaterials.bricks, 'house3', { x, y, z });
            }
        }
    }

    // Flat roof with decorative border
    for (let dx = 0; dx < 7; dx++) {
        for (let dz = 0; dz < 7; dz++) {
            addArtifactBlock(x + dx, y + 6, z + dz, blockMaterials.roof, 'house3', { x, y, z });
        }
    }

    gameState.artifacts.push({ type: 'house3', x, y, z });
}

// House 4: Tower House (3x3 but tall) - 100 coins
function createHouse4(x, y, z) {
    initHouseMaterials();

    // Floor (3x3)
    for (let dx = 0; dx < 3; dx++) {
        for (let dz = 0; dz < 3; dz++) {
            addArtifactBlock(x + dx, y, z + dz, blockMaterials.bricks, 'house4', { x, y, z });
        }
    }

    // Tall walls (8 blocks high - 2 floors)
    for (let h = 1; h <= 8; h++) {
        for (let dx = 0; dx < 3; dx++) {
            if (h <= 2 && dx === 1) continue; // Door at bottom
            if (h === 6 && dx === 1) {
                addArtifactBlock(x + dx, y + h, z, blockMaterials.window, 'house4', { x, y, z });
            } else {
                addArtifactBlock(x + dx, y + h, z, blockMaterials.bricks, 'house4', { x, y, z });
            }
            addArtifactBlock(x + dx, y + h, z + 2, blockMaterials.bricks, 'house4', { x, y, z });
        }
        for (let dz = 1; dz < 2; dz++) {
            if (h === 6) {
                addArtifactBlock(x, y + h, z + dz, blockMaterials.window, 'house4', { x, y, z });
                addArtifactBlock(x + 2, y + h, z + dz, blockMaterials.window, 'house4', { x, y, z });
            } else {
                addArtifactBlock(x, y + h, z + dz, blockMaterials.bricks, 'house4', { x, y, z });
                addArtifactBlock(x + 2, y + h, z + dz, blockMaterials.bricks, 'house4', { x, y, z });
            }
        }

        // Floor separator at level 4
        if (h === 4) {
            for (let dx = 0; dx < 3; dx++) {
                for (let dz = 0; dz < 3; dz++) {
                    addArtifactBlock(x + dx, y + h, z + dz, blockMaterials.planks, 'house4', { x, y, z });
                }
            }
        }
    }

    // Pointed roof
    addArtifactBlock(x + 1, y + 9, z + 1, blockMaterials.roof, 'house4', { x, y, z });

    gameState.artifacts.push({ type: 'house4', x, y, z });
}

// House 5: Modern Cube (4x4 glass) - 80 coins
function createHouse5(x, y, z) {
    initHouseMaterials();

    // Floor (4x4)
    for (let dx = 0; dx < 4; dx++) {
        for (let dz = 0; dz < 4; dz++) {
            addArtifactBlock(x + dx, y, z + dz, blockMaterials.concrete, 'house5', { x, y, z });
        }
    }

    // Walls (4 blocks high) with lots of glass
    for (let h = 1; h <= 4; h++) {
        for (let dx = 0; dx < 4; dx++) {
            if (h <= 2 && dx >= 1 && dx <= 2) {
                if (h === 1) {
                    addArtifactBlock(x + dx, y + h, z, blockMaterials.concrete, 'house5', { x, y, z }); // Door frame
                }
            } else if (h >= 2) {
                addArtifactBlock(x + dx, y + h, z, blockMaterials.window, 'house5', { x, y, z });
            } else {
                addArtifactBlock(x + dx, y + h, z, blockMaterials.concrete, 'house5', { x, y, z });
            }

            if (h >= 2) {
                addArtifactBlock(x + dx, y + h, z + 3, blockMaterials.window, 'house5', { x, y, z });
            } else {
                addArtifactBlock(x + dx, y + h, z + 3, blockMaterials.concrete, 'house5', { x, y, z });
            }
        }
        for (let dz = 1; dz < 3; dz++) {
            if (h >= 2) {
                addArtifactBlock(x, y + h, z + dz, blockMaterials.window, 'house5', { x, y, z });
                addArtifactBlock(x + 3, y + h, z + dz, blockMaterials.window, 'house5', { x, y, z });
            } else {
                addArtifactBlock(x, y + h, z + dz, blockMaterials.concrete, 'house5', { x, y, z });
                addArtifactBlock(x + 3, y + h, z + dz, blockMaterials.concrete, 'house5', { x, y, z });
            }
        }
    }

    // Flat modern roof
    for (let dx = 0; dx < 4; dx++) {
        for (let dz = 0; dz < 4; dz++) {
            addArtifactBlock(x + dx, y + 5, z + dz, blockMaterials.concrete, 'house5', { x, y, z });
        }
    }

    gameState.artifacts.push({ type: 'house5', x, y, z });
}

// House 6: Windmill Style (4x4 with tall structure) - 120 coins
function createHouse6(x, y, z) {
    initHouseMaterials();

    // Base (4x4)
    for (let dx = 0; dx < 4; dx++) {
        for (let dz = 0; dz < 4; dz++) {
            addArtifactBlock(x + dx, y, z + dz, blockMaterials.bricks, 'house6', { x, y, z });
        }
    }

    // Tapered walls (gets smaller as it goes up)
    for (let h = 1; h <= 6; h++) {
        const shrink = Math.floor(h / 3);
        const size = 4 - shrink;
        const offset = shrink / 2;

        for (let dx = 0; dx < size; dx++) {
            for (let dz = 0; dz < size; dz++) {
                if (dx === 0 || dx === size - 1 || dz === 0 || dz === size - 1) {
                    if (h <= 2 && dx === 1 && dz === 0 && size === 4) continue; // Door
                    addArtifactBlock(x + offset + dx, y + h, z + offset + dz, blockMaterials.bricks, 'house6', { x, y, z });
                }
            }
        }
    }

    // Windmill blades
    for (let i = -2; i <= 2; i++) {
        if (i !== 0) {
            addArtifactBlock(x + 2 + i, y + 7, z - 1, blockMaterials.planks, 'house6', { x, y, z });
            addArtifactBlock(x + 2, y + 7 + i, z - 1, blockMaterials.planks, 'house6', { x, y, z });
        }
    }

    gameState.artifacts.push({ type: 'house6', x, y, z });
}

// House 7: Log Cabin (4x4 wooden) - 60 coins
function createHouse7(x, y, z) {
    initHouseMaterials();

    // Floor (4x4)
    for (let dx = 0; dx < 4; dx++) {
        for (let dz = 0; dz < 4; dz++) {
            addArtifactBlock(x + dx, y, z + dz, blockMaterials.logs, 'house7', { x, y, z });
        }
    }

    // Walls (3 blocks high)
    for (let h = 1; h <= 3; h++) {
        for (let dx = 0; dx < 4; dx++) {
            if (h <= 2 && dx >= 1 && dx <= 2) continue; // Door
            addArtifactBlock(x + dx, y + h, z, blockMaterials.logs, 'house7', { x, y, z });
            addArtifactBlock(x + dx, y + h, z + 3, blockMaterials.logs, 'house7', { x, y, z });
        }
        for (let dz = 1; dz < 3; dz++) {
            if (h === 2 && dz === 1) {
                addArtifactBlock(x, y + h, z + dz, blockMaterials.window, 'house7', { x, y, z });
                addArtifactBlock(x + 3, y + h, z + dz, blockMaterials.window, 'house7', { x, y, z });
            } else {
                addArtifactBlock(x, y + h, z + dz, blockMaterials.logs, 'house7', { x, y, z });
                addArtifactBlock(x + 3, y + h, z + dz, blockMaterials.logs, 'house7', { x, y, z });
            }
        }
    }

    // Triangular roof
    for (let level = 0; level < 2; level++) {
        const size = 4 - level;
        const offset = Math.floor(level / 2);
        for (let dx = 0; dx < size; dx++) {
            for (let dz = 0; dz < 4; dz++) {
                addArtifactBlock(x + offset + dx, y + 4 + level, z + dz, blockMaterials.roof, 'house7', { x, y, z });
            }
        }
    }

    gameState.artifacts.push({ type: 'house7', x, y, z });
}

// House 8: Castle Tower (5x5 with battlements) - 200 coins
function createHouse8(x, y, z) {
    initHouseMaterials();

    // Floor (5x5)
    for (let dx = 0; dx < 5; dx++) {
        for (let dz = 0; dz < 5; dz++) {
            addArtifactBlock(x + dx, y, z + dz, blockMaterials.stone, 'house8', { x, y, z });
        }
    }

    // Thick walls (6 blocks high)
    for (let h = 1; h <= 6; h++) {
        for (let dx = 0; dx < 5; dx++) {
            if (h <= 2 && dx === 2) continue; // Door
            addArtifactBlock(x + dx, y + h, z, blockMaterials.stone, 'house8', { x, y, z });
            addArtifactBlock(x + dx, y + h, z + 4, blockMaterials.stone, 'house8', { x, y, z });
        }
        for (let dz = 1; dz < 4; dz++) {
            if (h === 4 && dz === 2) {
                addArtifactBlock(x, y + h, z + dz, blockMaterials.window, 'house8', { x, y, z });
                addArtifactBlock(x + 4, y + h, z + dz, blockMaterials.window, 'house8', { x, y, z });
            } else {
                addArtifactBlock(x, y + h, z + dz, blockMaterials.stone, 'house8', { x, y, z });
                addArtifactBlock(x + 4, y + h, z + dz, blockMaterials.stone, 'house8', { x, y, z });
            }
        }
    }

    // Battlements (crenellations)
    for (let dx = 0; dx < 5; dx += 2) {
        for (let dz = 0; dz < 5; dz += 2) {
            if (dx === 0 || dx === 4 || dz === 0 || dz === 4) {
                addArtifactBlock(x + dx, y + 7, z + dz, blockMaterials.stone, 'house8', { x, y, z });
            }
        }
    }

    gameState.artifacts.push({ type: 'house8', x, y, z });
}

// House 9: Beach Hut (3x4 simple) - 40 coins
function createHouse9(x, y, z) {
    initHouseMaterials();

    // Floor (3x4)
    for (let dx = 0; dx < 3; dx++) {
        for (let dz = 0; dz < 4; dz++) {
            addArtifactBlock(x + dx, y, z + dz, blockMaterials.planks, 'house9', { x, y, z });
        }
    }

    // Walls (2 blocks high - simple)
    for (let h = 1; h <= 2; h++) {
        for (let dx = 0; dx < 3; dx++) {
            if (h === 1 && dx === 1) continue; // Open door
            addArtifactBlock(x + dx, y + h, z, blockMaterials.planks, 'house9', { x, y, z });
            addArtifactBlock(x + dx, y + h, z + 3, blockMaterials.planks, 'house9', { x, y, z });
        }
        for (let dz = 1; dz < 3; dz++) {
            addArtifactBlock(x, y + h, z + dz, blockMaterials.planks, 'house9', { x, y, z });
            addArtifactBlock(x + 2, y + h, z + dz, blockMaterials.planks, 'house9', { x, y, z });
        }
    }

    // Simple flat roof
    for (let dx = 0; dx < 3; dx++) {
        for (let dz = 0; dz < 4; dz++) {
            addArtifactBlock(x + dx, y + 3, z + dz, blockMaterials.roof, 'house9', { x, y, z });
        }
    }

    gameState.artifacts.push({ type: 'house9', x, y, z });
}

// House 10: Empire State Building (7x7 skyscraper) - 1000 coins
function createHouse10(x, y, z) {
    initHouseMaterials();

    const baseSize = 7;
    const mainHeight = 30; // Very tall skyscraper
    const spireHeight = 10;

    // Floor (7x7 base)
    for (let dx = 0; dx < baseSize; dx++) {
        for (let dz = 0; dz < baseSize; dz++) {
            addArtifactBlock(x + dx, y, z + dz, blockMaterials.concrete, 'house10', { x, y, z });
        }
    }

    // Main building body (30 floors)
    for (let h = 1; h <= mainHeight; h++) {
        for (let dx = 0; dx < baseSize; dx++) {
            for (let dz = 0; dz < baseSize; dz++) {
                // Only build the outer walls
                if (dx === 0 || dx === baseSize - 1 || dz === 0 || dz === baseSize - 1) {
                    // Add windows every other floor, every other block
                    if (h % 3 === 1 && (dx + dz) % 2 === 0 && h > 2) {
                        addArtifactBlock(x + dx, y + h, z + dz, blockMaterials.window, 'house10', { x, y, z });
                    } else {
                        addArtifactBlock(x + dx, y + h, z + dz, blockMaterials.concrete, 'house10', { x, y, z });
                    }
                }
            }
        }

        // Door entrance at bottom levels
        if (h <= 3) {
            // Remove center blocks on one side for entrance
            const midPoint = Math.floor(baseSize / 2);
            for (let i = -1; i <= 1; i++) {
                // Remove door blocks if they exist
                const doorBlock = scene.children.find(child =>
                    child.userData.artifactId === 'house10' &&
                    child.position.x === x + midPoint + i &&
                    child.position.y === y + h &&
                    child.position.z === z
                );
                if (doorBlock) {
                    scene.remove(doorBlock);
                }
            }
        }
    }

    // Setback sections (characteristic Empire State Building tiers)
    // First setback at height 30-35
    for (let h = mainHeight + 1; h <= mainHeight + 5; h++) {
        for (let dx = 1; dx < baseSize - 1; dx++) {
            for (let dz = 1; dz < baseSize - 1; dz++) {
                if (dx === 1 || dx === baseSize - 2 || dz === 1 || dz === baseSize - 2) {
                    if (h % 2 === 0 && (dx + dz) % 2 === 0) {
                        addArtifactBlock(x + dx, y + h, z + dz, blockMaterials.window, 'house10', { x, y, z });
                    } else {
                        addArtifactBlock(x + dx, y + h, z + dz, blockMaterials.concrete, 'house10', { x, y, z });
                    }
                }
            }
        }
    }

    // Spire (thin tower on top)
    const spireCenter = Math.floor(baseSize / 2);
    for (let h = 0; h < spireHeight; h++) {
        // Narrow spire
        addArtifactBlock(x + spireCenter, y + mainHeight + 6 + h, z + spireCenter, blockMaterials.concrete, 'house10', { x, y, z });

        // Add some width to the spire base
        if (h < 3) {
            addArtifactBlock(x + spireCenter - 1, y + mainHeight + 6 + h, z + spireCenter, blockMaterials.concrete, 'house10', { x, y, z });
            addArtifactBlock(x + spireCenter + 1, y + mainHeight + 6 + h, z + spireCenter, blockMaterials.concrete, 'house10', { x, y, z });
            addArtifactBlock(x + spireCenter, y + mainHeight + 6 + h, z + spireCenter - 1, blockMaterials.concrete, 'house10', { x, y, z });
            addArtifactBlock(x + spireCenter, y + mainHeight + 6 + h, z + spireCenter + 1, blockMaterials.concrete, 'house10', { x, y, z });
        }
    }

    // Top spire point
    addArtifactBlock(x + spireCenter, y + mainHeight + 6 + spireHeight, z + spireCenter, blockMaterials.concrete, 'house10', { x, y, z });

    gameState.artifacts.push({ type: 'house10', x, y, z });
}

// Legacy function for backward compatibility
function createHouse(x, y, z) {
    createHouse1(x, y, z);
}

// Create a chest
function createChest(x, y, z) {
    // Create chest material
    if (!blockMaterials.chest) {
        blockMaterials.chest = new THREE.MeshLambertMaterial({ color: 0x8B4513, name: 'chest' });
    }
    if (!blockMaterials.chestLock) {
        blockMaterials.chestLock = new THREE.MeshLambertMaterial({ color: 0xFFD700, name: 'chestLock' });
    }

    // Main chest body (2 blocks)
    addArtifactBlock(x, y, z, blockMaterials.chest, 'chest', { x, y, z });
    addArtifactBlock(x, y + 1, z, blockMaterials.chest, 'chest', { x, y, z });

    // Lock (small detail)
    addArtifactBlock(x + 1, y, z, blockMaterials.chestLock, 'chest', { x, y, z });

    gameState.artifacts.push({ type: 'chest', x, y, z });
}

// Create a torch
function createTorch(x, y, z) {
    // Create torch materials
    if (!blockMaterials.stick) {
        blockMaterials.stick = new THREE.MeshLambertMaterial({ color: 0x8B4513, name: 'stick' });
    }
    if (!blockMaterials.flame) {
        blockMaterials.flame = new THREE.MeshLambertMaterial({
            color: 0xFFA500,
            emissive: 0xFF4500,
            emissiveIntensity: 0.8,
            name: 'flame'
        });
    }

    // Stick (2 blocks high)
    addArtifactBlock(x, y, z, blockMaterials.stick, 'torch', { x, y, z });
    addArtifactBlock(x, y + 1, z, blockMaterials.stick, 'torch', { x, y, z });

    // Flame on top
    addArtifactBlock(x, y + 2, z, blockMaterials.flame, 'torch', { x, y, z });

    // Add point light for torch
    const torchLight = new THREE.PointLight(0xFFA500, 1, 10);
    torchLight.position.set(x + 0.5, y + 2.5, z + 0.5);
    torchLight.castShadow = true;
    scene.add(torchLight);

    gameState.artifacts.push({
        type: 'torch',
        x, y, z,
        light: torchLight
    });
}

// Remove single tree block (hand tool)
function removeTreeBlock(x, y, z, blockData) {
    const artifactBase = blockData.artifactBase || { x, y, z };

    // Check if this is a trunk block (within trunk height range)
    const isTrunkBlock = (
        x === artifactBase.x &&
        z === artifactBase.z &&
        y >= artifactBase.y &&
        y < artifactBase.y + 3
    );

    // Remove this single block
    removeBlock(x, y, z);

    // Give small wood reward for each block
    if (isTrunkBlock) {
        gameState.inventory.wood += 1;
    } else {
        // Leaf blocks give 0.3 wood (or every 3 leaves = 1 wood)
        gameState.inventory.wood += 0.3;
    }
    updateInventoryUI();

    // If trunk block was removed, check if trunk is damaged
    if (isTrunkBlock) {
        checkTreeIntegrity(artifactBase);
    }
}

// Check if tree trunk is intact, if not, make tree fall
function checkTreeIntegrity(artifactBase) {
    const baseX = artifactBase.x;
    const baseY = artifactBase.y;
    const baseZ = artifactBase.z;

    // Check if trunk blocks are intact (3 blocks high)
    let trunkIntact = true;
    for (let i = 0; i < 3; i++) {
        const block = getBlock(baseX, baseY + i, baseZ);
        if (!block || block.type !== 'wood') {
            trunkIntact = false;
            break;
        }
    }

    // If trunk is damaged, remove all remaining tree blocks (leaves fall)
    if (!trunkIntact) {
        // Find and remove all blocks of this tree
        const blocksToRemove = [];
        gameState.world.forEach((blockData, key) => {
            if (blockData.isArtifact &&
                blockData.artifactBase.x === baseX &&
                blockData.artifactBase.y === baseY &&
                blockData.artifactBase.z === baseZ) {
                blocksToRemove.push(key);
            }
        });

        // Remove all blocks with slight delay for falling effect
        blocksToRemove.forEach((key, index) => {
            setTimeout(() => {
                const blockData = gameState.world.get(key);
                if (blockData) {
                    removeBlock(blockData.x, blockData.y, blockData.z);
                }
            }, index * 50); // Staggered removal for falling effect
        });

        // Remove from artifacts array
        gameState.artifacts = gameState.artifacts.filter(
            a => !(a.x === baseX && a.y === baseY && a.z === baseZ)
        );
    }
}

// Remove artifact
function removeArtifact(x, y, z) {
    const block = getBlock(x, y, z);
    if (!block || !block.isArtifact) return false;

    const artifactBase = block.artifactBase || { x, y, z };
    const artifactType = block.artifactType;

    // Find and remove all blocks of this artifact
    const blocksToRemove = [];
    gameState.world.forEach((blockData, key) => {
        if (blockData.isArtifact &&
            blockData.artifactBase.x === artifactBase.x &&
            blockData.artifactBase.y === artifactBase.y &&
            blockData.artifactBase.z === artifactBase.z) {
            blocksToRemove.push(key);
        }
    });

    // Remove all blocks
    blocksToRemove.forEach(key => {
        const blockData = gameState.world.get(key);
        removeBlock(blockData.x, blockData.y, blockData.z);
    });

    // Remove lights if torch
    const artifact = gameState.artifacts.find(
        a => a.x === artifactBase.x && a.y === artifactBase.y && a.z === artifactBase.z
    );
    if (artifact && artifact.light) {
        scene.remove(artifact.light);
    }

    // Add resources based on artifact type
    const artifactDef = ARTIFACTS[artifactType];
    if (artifactDef && artifactDef.drops) {
        for (const [resource, amount] of Object.entries(artifactDef.drops)) {
            gameState.inventory[resource] = (gameState.inventory[resource] || 0) + amount;
        }
        updateInventoryUI();
    }

    // Remove from artifacts array
    gameState.artifacts = gameState.artifacts.filter(
        a => !(a.x === artifactBase.x && a.y === artifactBase.y && a.z === artifactBase.z)
    );

    return true;
}

// Camera controls
let pitch = 0;
let yaw = 0;
const moveSpeed = 0.2;
const playerHeight = 1.8;
const playerRadius = 0.3;

// Check if position collides with world
function checkCollision(x, y, z) {
    // Check positions around the player (cylinder collision)
    for (let dy = 0; dy < playerHeight; dy += 0.5) {
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
            const checkX = Math.floor(x + Math.cos(angle) * playerRadius);
            const checkY = Math.floor(y + dy);
            const checkZ = Math.floor(z + Math.sin(angle) * playerRadius);

            const block = getBlock(checkX, checkY, checkZ);
            if (block) {
                return true; // Collision detected
            }
        }
    }

    // Also check center position
    const centerBlock = getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
    if (centerBlock) return true;

    return false;
}

function updateCamera(delta) {
    const direction = new THREE.Vector3();
    const right = new THREE.Vector3();

    // Get camera direction vectors
    camera.getWorldDirection(direction);
    right.crossVectors(direction, camera.up).normalize();

    // Store old position for collision rollback
    const oldPos = camera.position.clone();

    // Movement with collision detection
    if (gameState.controls.moveForward) {
        camera.position.x += direction.x * moveSpeed;
        camera.position.z += direction.z * moveSpeed;

        if (checkCollision(camera.position.x, camera.position.y - playerHeight/2, camera.position.z)) {
            camera.position.x = oldPos.x;
            camera.position.z = oldPos.z;
        }
    }
    if (gameState.controls.moveBackward) {
        camera.position.x -= direction.x * moveSpeed;
        camera.position.z -= direction.z * moveSpeed;

        if (checkCollision(camera.position.x, camera.position.y - playerHeight/2, camera.position.z)) {
            camera.position.x = oldPos.x;
            camera.position.z = oldPos.z;
        }
    }
    if (gameState.controls.moveLeft) {
        camera.position.x -= right.x * moveSpeed;
        camera.position.z -= right.z * moveSpeed;

        if (checkCollision(camera.position.x, camera.position.y - playerHeight/2, camera.position.z)) {
            camera.position.x = oldPos.x;
            camera.position.z = oldPos.z;
        }
    }
    if (gameState.controls.moveRight) {
        camera.position.x += right.x * moveSpeed;
        camera.position.z += right.z * moveSpeed;

        if (checkCollision(camera.position.x, camera.position.y - playerHeight/2, camera.position.z)) {
            camera.position.x = oldPos.x;
            camera.position.z = oldPos.z;
        }
    }
    if (gameState.controls.moveUp) {
        camera.position.y += moveSpeed;

        if (checkCollision(camera.position.x, camera.position.y - playerHeight/2, camera.position.z)) {
            camera.position.y = oldPos.y;
        }
    }
    if (gameState.controls.moveDown) {
        camera.position.y -= moveSpeed;

        if (checkCollision(camera.position.x, camera.position.y - playerHeight/2, camera.position.z)) {
            camera.position.y = oldPos.y;
        }
    }

    // Clamp camera position
    camera.position.y = Math.max(1, Math.min(WORLD_HEIGHT + 10, camera.position.y));
}

// Mouse look
let pointerLocked = false;

canvas.addEventListener('click', () => {
    canvas.requestPointerLock();
});

document.addEventListener('pointerlockchange', () => {
    pointerLocked = document.pointerLockElement === canvas;
});

document.addEventListener('mousemove', (e) => {
    if (!pointerLocked) return;

    const sensitivity = 0.002;
    yaw -= e.movementX * sensitivity;
    pitch -= e.movementY * sensitivity;

    // Clamp pitch
    pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitch));

    // Apply rotation
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
});

// Keyboard controls
document.addEventListener('keydown', (e) => {
    switch (e.code) {
        case 'KeyW': gameState.controls.moveForward = true; break;
        case 'KeyS': gameState.controls.moveBackward = true; break;
        case 'KeyA': gameState.controls.moveLeft = true; break;
        case 'KeyD': gameState.controls.moveRight = true; break;
        case 'Space': gameState.controls.moveUp = true; e.preventDefault(); break;
        case 'ShiftLeft': gameState.controls.moveDown = true; break;
    }
});

document.addEventListener('keyup', (e) => {
    switch (e.code) {
        case 'KeyW': gameState.controls.moveForward = false; break;
        case 'KeyS': gameState.controls.moveBackward = false; break;
        case 'KeyA': gameState.controls.moveLeft = false; break;
        case 'KeyD': gameState.controls.moveRight = false; break;
        case 'Space': gameState.controls.moveUp = false; break;
        case 'ShiftLeft': gameState.controls.moveDown = false; break;
    }
});

// Show NPC dialog
function showNPCDialog() {
    const dialog = document.getElementById('npc-dialog');
    const textElement = document.getElementById('npc-text');

    textElement.textContent = NPC_MESSAGES[currentMessageIndex];
    dialog.style.display = 'block';

    currentMessageIndex = (currentMessageIndex + 1) % NPC_MESSAGES.length;

    // Unlock pointer when dialog is shown
    document.exitPointerLock();
}

function hideNPCDialog() {
    document.getElementById('npc-dialog').style.display = 'none';
}

// Mouse click for block placement/removal
canvas.addEventListener('mousedown', (e) => {
    if (!pointerLocked) return;

    // Raycast from camera center
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);

    // Check NPC first
    if (gameState.npc) {
        const npcIntersects = raycaster.intersectObject(gameState.npc, true);
        if (npcIntersects.length > 0) {
            showNPCDialog();
            return;
        }
    }

    const worldBlocks = Array.from(gameState.world.values()).map(b => b.mesh);
    const intersects = raycaster.intersectObjects(worldBlocks);

    if (intersects.length > 0) {
        const intersect = intersects[0];
        const blockData = intersect.object.userData;

        if (e.button === 2) { // Right click - remove block
            if (blockData.isArtifact && blockData.artifactType === 'tree') {
                // Tree chopping logic
                if (gameState.selectedTool === 'axe') {
                    // Axe: remove whole tree instantly
                    removeArtifact(blockData.x, blockData.y, blockData.z);
                } else {
                    // Hand: remove block by block
                    removeTreeBlock(blockData.x, blockData.y, blockData.z, blockData);
                }
            } else if (blockData.isArtifact) {
                // Other artifacts
                removeArtifact(blockData.x, blockData.y, blockData.z);
            } else {
                // Regular blocks
                removeBlock(blockData.x, blockData.y, blockData.z);
            }
        } else if (e.button === 0) { // Left click - place block
            // Calculate position for new block
            const normal = intersect.face.normal;
            const newX = Math.floor(intersect.point.x + normal.x * 0.5);
            const newY = Math.floor(intersect.point.y + normal.y * 0.5);
            const newZ = Math.floor(intersect.point.z + normal.z * 0.5);

            // Don't place block if it would be inside camera
            const camPos = camera.position;
            const dist = Math.sqrt(
                Math.pow(newX - camPos.x, 2) +
                Math.pow(newY - camPos.y, 2) +
                Math.pow(newZ - camPos.z, 2)
            );

            if (dist > 1.5 && gameState.selectedTool === 'hand') {
                if (gameState.selectedCategory === 'block') {
                    addBlock(newX, newY, newZ, gameState.selectedType);
                } else if (gameState.selectedCategory === 'artifact') {
                    // Place different artifact types
                    switch (gameState.selectedType) {
                        case 'tree':
                            createTree(newX, newY, newZ);
                            break;
                        case 'house1':
                            createHouse1(newX, newY, newZ);
                            break;
                        case 'house2':
                            createHouse2(newX, newY, newZ);
                            break;
                        case 'house3':
                            createHouse3(newX, newY, newZ);
                            break;
                        case 'house4':
                            createHouse4(newX, newY, newZ);
                            break;
                        case 'house5':
                            createHouse5(newX, newY, newZ);
                            break;
                        case 'house6':
                            createHouse6(newX, newY, newZ);
                            break;
                        case 'house7':
                            createHouse7(newX, newY, newZ);
                            break;
                        case 'house8':
                            createHouse8(newX, newY, newZ);
                            break;
                        case 'house9':
                            createHouse9(newX, newY, newZ);
                            break;
                        case 'house10':
                            createHouse10(newX, newY, newZ);
                            break;
                        case 'chest':
                            createChest(newX, newY, newZ);
                            break;
                        case 'torch':
                            createTorch(newX, newY, newZ);
                            break;
                    }
                }
            }
        }
    }
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// NPC dialog close button
document.getElementById('npc-close').addEventListener('click', () => {
    hideNPCDialog();
});

// Window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// UI handlers
document.querySelectorAll('.block-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.block-btn, .artifact-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        gameState.selectedType = btn.dataset.type;
        gameState.selectedCategory = 'block';
    });
});

document.querySelectorAll('.artifact-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.block-btn, .artifact-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        gameState.selectedType = btn.dataset.type;
        gameState.selectedCategory = 'artifact';
    });
});

document.querySelectorAll('.tool-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        gameState.selectedTool = btn.dataset.tool;
    });
});

document.querySelectorAll('.buy-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const shopItem = e.target.closest('.shop-item');
        const itemType = shopItem.dataset.item;
        const cost = parseInt(shopItem.dataset.cost);
        const isSpecial = shopItem.dataset.special;

        if (isSpecial === 'worker-perm') {
            hirePermanentWorker();
        } else if (isSpecial === 'worker-temp') {
            hireTempWorker();
        } else {
            buyItem(itemType, cost);
        }
    });
});

document.getElementById('sell-wood-btn')?.addEventListener('click', () => {
    sellWood();
});

document.getElementById('debug-coins-btn')?.addEventListener('click', () => {
    gameState.inventory.coins += 1000;
    updateInventoryUI();
});

function updateInventoryUI() {
    document.querySelector('#wood-count-inline').textContent = `(${Math.floor(gameState.inventory.wood)})`;
    document.querySelector('#coin-count span').textContent = gameState.inventory.coins;
    updateShopUI();
}

function sellWood() {
    if (gameState.inventory.wood > 0) {
        const coinsPerWood = 5;
        gameState.inventory.coins += gameState.inventory.wood * coinsPerWood;
        gameState.inventory.wood = 0;
        updateInventoryUI();
    }
}

function updateShopUI() {
    document.querySelectorAll('.shop-item').forEach(item => {
        const cost = parseInt(item.dataset.cost);
        const buyBtn = item.querySelector('.buy-btn');

        const canAfford = gameState.inventory.coins >= cost;

        if (canAfford) {
            item.classList.add('affordable');
            item.classList.remove('unaffordable');
            buyBtn.disabled = false;
        } else {
            item.classList.remove('affordable');
            item.classList.add('unaffordable');
            buyBtn.disabled = true;
        }
    });
}

function buyItem(itemType, cost) {
    if (gameState.inventory.coins >= cost) {
        gameState.inventory.coins -= cost;

        gameState.selectedType = itemType;
        gameState.selectedCategory = 'artifact';
        gameState.selectedTool = 'hand';

        document.querySelectorAll('.block-btn, .artifact-btn, .tool-btn').forEach(b => b.classList.remove('active'));
        document.querySelector(`.artifact-btn[data-type="${itemType}"]`)?.classList.add('active');
        document.querySelector('.tool-btn[data-tool="hand"]').classList.add('active');

        updateInventoryUI();
    }
}

// Create Animal character (fox or bear)
function createAnimal(x, y, z, animalId, type = 'fox') {
    const animalGroup = new THREE.Group();

    // Create animal materials
    if (!blockMaterials.foxFur) {
        blockMaterials.foxFur = new THREE.MeshLambertMaterial({ color: 0xFF6B35, name: 'foxFur' });
        blockMaterials.foxWhite = new THREE.MeshLambertMaterial({ color: 0xFFEBCD, name: 'foxWhite' });
        blockMaterials.bearFur = new THREE.MeshLambertMaterial({ color: 0x654321, name: 'bearFur' });
        blockMaterials.animalEyes = new THREE.MeshLambertMaterial({ color: 0x000000, name: 'animalEyes' });
        blockMaterials.nose = new THREE.MeshLambertMaterial({ color: 0x000000, name: 'nose' });
    }

    if (type === 'fox') {
        // Fox - smaller and orange
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.6), blockMaterials.foxFur);
        body.position.set(0, 0.3, 0);
        body.castShadow = true;
        animalGroup.add(body);

        const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), blockMaterials.foxFur);
        head.position.set(0, 0.3, 0.5);
        head.castShadow = true;
        animalGroup.add(head);

        const snout = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.2), blockMaterials.foxWhite);
        snout.position.set(0, 0.2, 0.75);
        animalGroup.add(snout);

        const nose = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), blockMaterials.nose);
        nose.position.set(0, 0.2, 0.85);
        animalGroup.add(nose);

        // Ears
        const earLeft = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.25, 0.15), blockMaterials.foxFur);
        earLeft.position.set(-0.2, 0.6, 0.5);
        earLeft.castShadow = true;
        animalGroup.add(earLeft);

        const earRight = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.25, 0.15), blockMaterials.foxFur);
        earRight.position.set(0.2, 0.6, 0.5);
        earRight.castShadow = true;
        animalGroup.add(earRight);

        // Eyes
        const eyeLeft = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.05), blockMaterials.animalEyes);
        eyeLeft.position.set(-0.15, 0.4, 0.76);
        animalGroup.add(eyeLeft);

        const eyeRight = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.05), blockMaterials.animalEyes);
        eyeRight.position.set(0.15, 0.4, 0.76);
        animalGroup.add(eyeRight);

        // Legs
        [[-0.25, 0, 0.2], [0.25, 0, 0.2], [-0.25, 0, -0.2], [0.25, 0, -0.2]].forEach(([lx, ly, lz]) => {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.4, 0.2), blockMaterials.foxFur);
            leg.position.set(lx, ly, lz);
            leg.castShadow = true;
            animalGroup.add(leg);
        });

        // Tail
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.6), blockMaterials.foxFur);
        tail.position.set(0, 0.4, -0.6);
        tail.castShadow = true;
        animalGroup.add(tail);

        const tailTip = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.2), blockMaterials.foxWhite);
        tailTip.position.set(0, 0.4, -0.9);
        tailTip.castShadow = true;
        animalGroup.add(tailTip);

    } else if (type === 'bear') {
        // Bear - bigger and brown
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 1.0), blockMaterials.bearFur);
        body.position.set(0, 0.5, 0);
        body.castShadow = true;
        animalGroup.add(body);

        const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.7), blockMaterials.bearFur);
        head.position.set(0, 0.5, 0.7);
        head.castShadow = true;
        animalGroup.add(head);

        const snout = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.3), blockMaterials.bearFur);
        snout.position.set(0, 0.4, 1.05);
        animalGroup.add(snout);

        const nose = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.1), blockMaterials.nose);
        nose.position.set(0, 0.4, 1.2);
        animalGroup.add(nose);

        // Ears
        const earLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), blockMaterials.bearFur);
        earLeft.position.set(-0.35, 0.8, 0.7);
        earLeft.castShadow = true;
        animalGroup.add(earLeft);

        const earRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), blockMaterials.bearFur);
        earRight.position.set(0.35, 0.8, 0.7);
        earRight.castShadow = true;
        animalGroup.add(earRight);

        // Eyes
        const eyeLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.05), blockMaterials.animalEyes);
        eyeLeft.position.set(-0.2, 0.6, 1.06);
        animalGroup.add(eyeLeft);

        const eyeRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.05), blockMaterials.animalEyes);
        eyeRight.position.set(0.2, 0.6, 1.06);
        animalGroup.add(eyeRight);

        // Legs
        [[-0.4, 0, 0.3], [0.4, 0, 0.3], [-0.4, 0, -0.3], [0.4, 0, -0.3]].forEach(([lx, ly, lz]) => {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.3), blockMaterials.bearFur);
            leg.position.set(lx, ly, lz);
            leg.castShadow = true;
            animalGroup.add(leg);
        });
    }

    animalGroup.position.set(x + 0.5, y, z + 0.5);
    animalGroup.userData = { isAnimal: true, animalId, type };
    scene.add(animalGroup);

    return animalGroup;
}

// Update animal AI
function updateAnimals(deltaTime) {
    const currentTime = Date.now();

    for (const animal of gameState.animals) {
        // Calculate distance to player
        const dx = camera.position.x - animal.x;
        const dz = camera.position.z - animal.z;
        const distanceToPlayer = Math.sqrt(dx * dx + dz * dz);

        // Check if animal should attack player
        if (distanceToPlayer < ANIMAL_ATTACK_RANGE) {
            // Animal is in range to attack
            if (currentTime - animal.lastAttackTime >= ANIMAL_ATTACK_COOLDOWN &&
                currentTime - gameState.lastDamageTime >= DAMAGE_COOLDOWN) {
                // Attack player
                gameState.health -= 1;
                gameState.lastDamageTime = currentTime;
                animal.lastAttackTime = currentTime;
                updateHealthUI();

                // Flash red effect
                const originalFog = scene.fog.color.getHex();
                scene.fog.color.setHex(0xFF0000);
                setTimeout(() => {
                    scene.fog.color.setHex(originalFog);
                }, 100);

                if (gameState.health <= 0) {
                    alert('💀 Je bent verslagen door een wild dier! Game Over!');
                    location.reload();
                }
            }
        } else if (distanceToPlayer < ANIMAL_PLAYER_DETECT_RANGE) {
            // Chase player
            const moveX = (dx / distanceToPlayer) * ANIMAL_MOVE_SPEED;
            const moveZ = (dz / distanceToPlayer) * ANIMAL_MOVE_SPEED;

            animal.x += moveX;
            animal.z += moveZ;

            // Update mesh position
            animal.mesh.position.x = animal.x + 0.5;
            animal.mesh.position.z = animal.z + 0.5;

            // Rotate to face player
            const angle = Math.atan2(dx, dz);
            animal.mesh.rotation.y = angle;

            // Walking animation
            animal.walkAnimation += 0.15;
            const bobAmount = Math.sin(animal.walkAnimation) * 0.05;
            animal.mesh.position.y = animal.y + bobAmount;

        } else {
            // Wander around spawn point
            if (!animal.isMoving || currentTime - animal.lastWanderTime >= 3000) {
                // Pick new wander target
                const wanderAngle = Math.random() * Math.PI * 2;
                const wanderDist = Math.random() * ANIMAL_WANDER_RANGE;
                animal.targetX = animal.spawnX + Math.cos(wanderAngle) * wanderDist;
                animal.targetZ = animal.spawnZ + Math.sin(wanderAngle) * wanderDist;
                animal.isMoving = true;
                animal.lastWanderTime = currentTime;
            }

            // Move towards wander target
            const tdx = animal.targetX - animal.x;
            const tdz = animal.targetZ - animal.z;
            const targetDist = Math.sqrt(tdx * tdx + tdz * tdz);

            if (targetDist > 0.5) {
                const moveX = (tdx / targetDist) * ANIMAL_MOVE_SPEED;
                const moveZ = (tdz / targetDist) * ANIMAL_MOVE_SPEED;

                animal.x += moveX;
                animal.z += moveZ;

                animal.mesh.position.x = animal.x + 0.5;
                animal.mesh.position.z = animal.z + 0.5;

                // Rotate to face direction
                const angle = Math.atan2(tdx, tdz);
                animal.mesh.rotation.y = angle;

                // Walking animation
                animal.walkAnimation += 0.1;
                const bobAmount = Math.sin(animal.walkAnimation) * 0.05;
                animal.mesh.position.y = animal.y + bobAmount;
            } else {
                animal.isMoving = false;
                animal.mesh.position.y = animal.y;
            }
        }
    }
}

// Update health UI
function updateHealthUI() {
    const healthElement = document.getElementById('health-display');
    if (healthElement) {
        const heartsTotal = gameState.maxHealth;
        const heartsFull = gameState.health;
        let heartsHTML = '';

        for (let i = 0; i < heartsTotal; i++) {
            if (i < heartsFull) {
                heartsHTML += '❤️';
            } else {
                heartsHTML += '🖤';
            }
        }

        healthElement.innerHTML = heartsHTML + ` <span>${gameState.health}/${gameState.maxHealth}</span>`;
    }
}

// Animation loop
let lastTime = performance.now();

function animate() {
    requestAnimationFrame(animate);

    const currentTime = performance.now();
    const delta = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    updateCamera(delta);
    updateWorkers(delta);
    updateAnimals(delta);
    renderer.render(scene, camera);
}

// Initialize
console.log('Initializing 3D world...');
initWorld();
updateInventoryUI();
updateHealthUI();
animate();
console.log('3D world ready! Click to start, use WASD + mouse to move');
console.log('⚠️ Pas op voor wilde dieren! Ze bijten en nemen 1 leven af!');
