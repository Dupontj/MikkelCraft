// World key helper
function worldKey(x, y, z) {
    return `${Math.floor(x)},${Math.floor(y)},${Math.floor(z)}`;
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
