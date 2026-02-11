// Game constants
const TILE_SIZE = 32;
const WORLD_WIDTH = 200;
const WORLD_HEIGHT = 100;

// Game state
const gameState = {
    camera: { x: 0, y: 0, zoom: 1 },
    selectedType: 'grass',
    selectedCategory: 'block',
    selectedTool: 'hand',
    world: [],
    artifacts: [],
    inventory: {
        wood: 0
    },
    isDragging: false,
    lastMousePos: { x: 0, y: 0 },
    particles: []
};

// Block definitions
const BLOCKS = {
    grass: { color: '#7CB342', name: 'Gras' },
    dirt: { color: '#8D6E63', name: 'Aarde' },
    stone: { color: '#9E9E9E', name: 'Steen' },
    water: { color: '#2196F3', name: 'Water' },
    wood: { color: '#6D4C41', name: 'Hout' }
};

// Artifact definitions
const ARTIFACTS = {
    tree: { icon: '🌲', name: 'Boom', width: 2, height: 3, choppable: true, drops: { wood: 3 } },
    house: { icon: '🏠', name: 'Huis', width: 3, height: 3, choppable: false },
    chest: { icon: '📦', name: 'Kist', width: 1, height: 1, choppable: false },
    portal: { icon: '🌀', name: 'Portaal', width: 2, height: 3, choppable: false },
    torch: { icon: '🔥', name: 'Fakkel', width: 1, height: 2, choppable: false }
};

// Canvas setup
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (gameState.world.length > 0) {
        render();
    }
}

window.addEventListener('resize', resizeCanvas);
// Don't call resizeCanvas here yet - will be called after initWorld()

// Simple noise function for terrain generation
function smoothNoise(x, frequency, amplitude) {
    const value = Math.sin(x * frequency) * amplitude;
    const value2 = Math.sin(x * frequency * 2.3) * (amplitude * 0.5);
    const value3 = Math.sin(x * frequency * 0.8) * (amplitude * 0.3);
    return value + value2 + value3;
}

// Initialize world with flat terrain
function initWorld() {
    gameState.world = [];

    // Create flat world
    const surfaceHeight = WORLD_HEIGHT - 15;

    for (let y = 0; y < WORLD_HEIGHT; y++) {
        gameState.world[y] = [];
        for (let x = 0; x < WORLD_WIDTH; x++) {
            if (y === surfaceHeight) {
                // Surface layer
                gameState.world[y][x] = 'grass';
            } else if (y > surfaceHeight && y <= surfaceHeight + 3) {
                // Dirt layer
                gameState.world[y][x] = 'dirt';
            } else if (y > surfaceHeight + 3) {
                // Stone layer
                gameState.world[y][x] = 'stone';
            } else {
                // Air
                gameState.world[y][x] = null;
            }
        }
    }

    // Clear existing artifacts
    gameState.artifacts = [];

    // Place some trees randomly on the surface
    const numberOfTrees = 30; // More trees for bigger world
    for (let i = 0; i < numberOfTrees; i++) {
        const x = Math.floor(Math.random() * (WORLD_WIDTH - 2));
        const y = surfaceHeight - 3; // Place trees above the grass

        // Check if there's space (no overlapping trees)
        let hasSpace = true;
        for (const artifact of gameState.artifacts) {
            const artifactDef = ARTIFACTS[artifact.type];
            if (
                x < artifact.x + artifactDef.width &&
                x + 2 > artifact.x &&
                y < artifact.y + artifactDef.height &&
                y + 3 > artifact.y
            ) {
                hasSpace = false;
                break;
            }
        }

        if (hasSpace) {
            gameState.artifacts.push({
                type: 'tree',
                x: x,
                y: y
            });
        }
    }

    // Center camera on the middle of the terrain
    gameState.camera.x = -(WORLD_WIDTH * TILE_SIZE / 2 - canvas.width / 2);
    gameState.camera.y = -(WORLD_HEIGHT * TILE_SIZE / 2 - canvas.height / 2);
}

// Rendering
function render() {
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const startX = Math.max(0, Math.floor(-gameState.camera.x / (TILE_SIZE * gameState.camera.zoom)));
    const endX = Math.min(WORLD_WIDTH, Math.ceil((canvas.width - gameState.camera.x) / (TILE_SIZE * gameState.camera.zoom)));
    const startY = Math.max(0, Math.floor(-gameState.camera.y / (TILE_SIZE * gameState.camera.zoom)));
    const endY = Math.min(WORLD_HEIGHT, Math.ceil((canvas.height - gameState.camera.y) / (TILE_SIZE * gameState.camera.zoom)));

    // Draw grid and blocks
    for (let y = startY; y < endY; y++) {
        for (let x = startX; x < endX; x++) {
            const screenX = x * TILE_SIZE * gameState.camera.zoom + gameState.camera.x;
            const screenY = y * TILE_SIZE * gameState.camera.zoom + gameState.camera.y;
            const size = TILE_SIZE * gameState.camera.zoom;

            // Draw block
            const blockType = gameState.world[y][x];
            if (blockType && BLOCKS[blockType]) {
                ctx.fillStyle = BLOCKS[blockType].color;
                ctx.fillRect(screenX, screenY, size, size);
            }

            // Draw grid
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.lineWidth = 1;
            ctx.strokeRect(screenX, screenY, size, size);
        }
    }

    // Draw artifacts
    ctx.font = `${TILE_SIZE * gameState.camera.zoom * 0.8}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const artifact of gameState.artifacts) {
        const screenX = artifact.x * TILE_SIZE * gameState.camera.zoom + gameState.camera.x;
        const screenY = artifact.y * TILE_SIZE * gameState.camera.zoom + gameState.camera.y;
        const artifactDef = ARTIFACTS[artifact.type];

        // Draw artifact background
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(
            screenX,
            screenY,
            artifactDef.width * TILE_SIZE * gameState.camera.zoom,
            artifactDef.height * TILE_SIZE * gameState.camera.zoom
        );

        // Draw artifact icon
        ctx.fillText(
            artifactDef.icon,
            screenX + (artifactDef.width * TILE_SIZE * gameState.camera.zoom) / 2,
            screenY + (artifactDef.height * TILE_SIZE * gameState.camera.zoom) / 2
        );
    }

    // Draw particles
    drawParticles();
}

// Animation loop
function gameLoop() {
    updateParticles();
    if (gameState.particles.length > 0) {
        render();
    }
    requestAnimationFrame(gameLoop);
}

// Start game loop
gameLoop();

// World interaction
function screenToWorld(screenX, screenY) {
    const worldX = Math.floor((screenX - gameState.camera.x) / (TILE_SIZE * gameState.camera.zoom));
    const worldY = Math.floor((screenY - gameState.camera.y) / (TILE_SIZE * gameState.camera.zoom));
    return { x: worldX, y: worldY };
}

function placeBlock(worldX, worldY) {
    if (worldX >= 0 && worldX < WORLD_WIDTH && worldY >= 0 && worldY < WORLD_HEIGHT) {
        gameState.world[worldY][worldX] = gameState.selectedType;
        render();
    }
}

function placeArtifact(worldX, worldY) {
    if (worldX >= 0 && worldX < WORLD_WIDTH && worldY >= 0 && worldY < WORLD_HEIGHT) {
        const artifactDef = ARTIFACTS[gameState.selectedType];

        // Check if space is available
        if (worldX + artifactDef.width <= WORLD_WIDTH && worldY + artifactDef.height <= WORLD_HEIGHT) {
            // Remove any overlapping artifacts
            gameState.artifacts = gameState.artifacts.filter(artifact => {
                const aDef = ARTIFACTS[artifact.type];
                return !(
                    worldX < artifact.x + aDef.width &&
                    worldX + artifactDef.width > artifact.x &&
                    worldY < artifact.y + aDef.height &&
                    worldY + artifactDef.height > artifact.y
                );
            });

            gameState.artifacts.push({
                type: gameState.selectedType,
                x: worldX,
                y: worldY
            });
            render();
        }
    }
}

function removeBlock(worldX, worldY) {
    if (worldX >= 0 && worldX < WORLD_WIDTH && worldY >= 0 && worldY < WORLD_HEIGHT) {
        gameState.world[worldY][worldX] = null;

        // Remove artifacts at this position
        gameState.artifacts = gameState.artifacts.filter(artifact => {
            const artifactDef = ARTIFACTS[artifact.type];
            return !(
                worldX >= artifact.x &&
                worldX < artifact.x + artifactDef.width &&
                worldY >= artifact.y &&
                worldY < artifact.y + artifactDef.height
            );
        });

        render();
    }
}

// Find artifact at position
function getArtifactAt(worldX, worldY) {
    return gameState.artifacts.find(artifact => {
        const artifactDef = ARTIFACTS[artifact.type];
        return (
            worldX >= artifact.x &&
            worldX < artifact.x + artifactDef.width &&
            worldY >= artifact.y &&
            worldY < artifact.y + artifactDef.height
        );
    });
}

// Chop tree or artifact
function chopArtifact(worldX, worldY) {
    const artifact = getArtifactAt(worldX, worldY);

    if (artifact) {
        const artifactDef = ARTIFACTS[artifact.type];

        // Check if it can be chopped
        if (artifactDef.choppable) {
            // Add drops to inventory
            if (artifactDef.drops) {
                for (const [resource, amount] of Object.entries(artifactDef.drops)) {
                    gameState.inventory[resource] = (gameState.inventory[resource] || 0) + amount;
                }
                updateInventoryUI();
            }

            // Create particles
            createParticles(
                artifact.x + artifactDef.width / 2,
                artifact.y + artifactDef.height / 2,
                artifactDef.icon
            );

            // Remove artifact
            gameState.artifacts = gameState.artifacts.filter(a => a !== artifact);
            render();
            return true;
        }
    }
    return false;
}

// Particle system
function createParticles(worldX, worldY, icon) {
    const centerX = worldX * TILE_SIZE * gameState.camera.zoom + gameState.camera.x;
    const centerY = worldY * TILE_SIZE * gameState.camera.zoom + gameState.camera.y;

    for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8;
        gameState.particles.push({
            x: centerX,
            y: centerY,
            vx: Math.cos(angle) * 3,
            vy: Math.sin(angle) * 3 - 2,
            life: 60,
            icon: icon,
            scale: 0.5
        });
    }
}

function updateParticles() {
    for (let i = gameState.particles.length - 1; i >= 0; i--) {
        const particle = gameState.particles[i];
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.2; // Gravity
        particle.life--;
        particle.scale *= 0.98;

        if (particle.life <= 0) {
            gameState.particles.splice(i, 1);
        }
    }
}

function drawParticles() {
    ctx.font = `${TILE_SIZE * gameState.camera.zoom * 0.5}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const particle of gameState.particles) {
        ctx.save();
        ctx.globalAlpha = particle.life / 60;
        ctx.translate(particle.x, particle.y);
        ctx.scale(particle.scale, particle.scale);
        ctx.fillText(particle.icon, 0, 0);
        ctx.restore();
    }
}

function updateInventoryUI() {
    document.querySelector('#wood-count span').textContent = gameState.inventory.wood;
    updateShopUI();
}

function updateShopUI() {
    document.querySelectorAll('.shop-item').forEach(item => {
        const cost = parseInt(item.dataset.cost);
        const resource = item.dataset.resource;
        const buyBtn = item.querySelector('.buy-btn');

        const canAfford = gameState.inventory[resource] >= cost;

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

function buyItem(itemType, cost, resource) {
    if (gameState.inventory[resource] >= cost) {
        gameState.inventory[resource] -= cost;

        // Select the item for placing
        gameState.selectedType = itemType;
        gameState.selectedCategory = 'artifact';
        gameState.selectedTool = 'hand';

        // Update UI
        document.querySelectorAll('.block-btn, .artifact-btn, .tool-btn').forEach(b => b.classList.remove('active'));
        document.querySelector(`.artifact-btn[data-type="${itemType}"]`).classList.add('active');
        document.querySelector('.tool-btn[data-tool="hand"]').classList.add('active');

        updateInventoryUI();

        // Show feedback
        console.log(`${ARTIFACTS[itemType].name} gekocht! Plaats het nu op de kaart.`);
    }
}

// Event handlers
canvas.addEventListener('mousedown', (e) => {
    if (e.button === 0) {
        const worldPos = screenToWorld(e.clientX, e.clientY);

        if (e.shiftKey) {
            removeBlock(worldPos.x, worldPos.y);
        } else if (gameState.selectedTool === 'axe') {
            // Use axe to chop
            if (!chopArtifact(worldPos.x, worldPos.y)) {
                // If nothing to chop, show feedback
                console.log('Niets om te kappen op deze locatie');
            }
        } else if (gameState.selectedTool === 'hand') {
            // Use hand to place
            if (gameState.selectedCategory === 'block') {
                placeBlock(worldPos.x, worldPos.y);
            } else {
                placeArtifact(worldPos.x, worldPos.y);
            }
        }
    } else if (e.button === 1 || e.button === 2) {
        gameState.isDragging = true;
        gameState.lastMousePos = { x: e.clientX, y: e.clientY };
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (gameState.isDragging) {
        const dx = e.clientX - gameState.lastMousePos.x;
        const dy = e.clientY - gameState.lastMousePos.y;
        gameState.camera.x += dx;
        gameState.camera.y += dy;
        gameState.lastMousePos = { x: e.clientX, y: e.clientY };
        render();
    }
});

canvas.addEventListener('mouseup', () => {
    gameState.isDragging = false;
});

canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.25, Math.min(3, gameState.camera.zoom * zoomFactor));

    // Zoom towards mouse position
    const worldPos = screenToWorld(e.clientX, e.clientY);
    gameState.camera.zoom = newZoom;
    const newScreenPos = {
        x: worldPos.x * TILE_SIZE * gameState.camera.zoom + gameState.camera.x,
        y: worldPos.y * TILE_SIZE * gameState.camera.zoom + gameState.camera.y
    };
    gameState.camera.x += e.clientX - newScreenPos.x;
    gameState.camera.y += e.clientY - newScreenPos.y;

    render();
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

document.getElementById('clear-btn').addEventListener('click', () => {
    if (confirm('Weet je zeker dat je alles wilt wissen?')) {
        initWorld();
        gameState.artifacts = [];
        gameState.inventory.wood = 0;
        updateInventoryUI();
        render();
    }
});

// Tool selection
document.querySelectorAll('.tool-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        gameState.selectedTool = btn.dataset.tool;
    });
});

// Shop item purchase
document.querySelectorAll('.buy-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const shopItem = e.target.closest('.shop-item');
        const itemType = shopItem.dataset.item;
        const cost = parseInt(shopItem.dataset.cost);
        const resource = shopItem.dataset.resource;

        buyItem(itemType, cost, resource);
    });
});

// Initialize
initWorld();
updateInventoryUI();
resizeCanvas(); // Now safe to call resizeCanvas after world is initialized
render();
