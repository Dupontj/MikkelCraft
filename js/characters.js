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
