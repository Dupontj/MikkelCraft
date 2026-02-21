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
