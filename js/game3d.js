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

    // Add some trees
    for (let i = 0; i < 20; i++) {
        const x = Math.floor(Math.random() * (WORLD_WIDTH - 10)) + 5;
        const z = Math.floor(Math.random() * (WORLD_DEPTH - 10)) + 5;
        createTree(x, surfaceY + 1, z);
    }

    // Add NPC guide near spawn
    gameState.npc = createNPC(WORLD_WIDTH / 2 + 3, surfaceY + 1, WORLD_DEPTH / 2 + 3);

    // Spawn forest animals (foxes and bears)
    const animalTypes = ['fox', 'fox', 'fox', 'bear', 'bear']; // More foxes than bears
    for (let i = 0; i < 10; i++) {
        const animalType = animalTypes[Math.floor(Math.random() * animalTypes.length)];
        const x = Math.floor(Math.random() * (WORLD_WIDTH - 20)) + 10;
        const z = Math.floor(Math.random() * (WORLD_DEPTH - 20)) + 10;

        // Avoid spawning too close to spawn point
        const dx = x - WORLD_WIDTH / 2;
        const dz = z - WORLD_DEPTH / 2;
        const distanceFromCenter = Math.sqrt(dx * dx + dz * dz);

        if (distanceFromCenter > 15) {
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
