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
