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
