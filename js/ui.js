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
