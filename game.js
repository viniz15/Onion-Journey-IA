
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const WORLD_WIDTH = 2700;

const restPost = {
    x: 850,
    y: 198,
    w: 16,
    h: 40,
    used: false
};

let swordSlash = 0;
let carrotWaves = [];
let swordPowerCooldown = 0; 

ctx.imageSmoothingEnabled = false;

const W = 480;
const H = 270;

const keys = {};

let player;
let enemies;
let shots;
let particles;

let camera = 0;
let score = 0;
let paused = false;
let ended = false;

let frame = 0;
let attack = 0;
let attackCd = 0;
let abilityCd = 0;
let invuln = 0;

const healthUI = document.getElementById("health");
const scoreUI = document.getElementById("score");
const messageUI = document.getElementById("message");
const pauseButton = document.getElementById("pause");

// Plataformas
const solids = [
    // Caverna e vila
    { x: 0, y: 238, w: 1260, h: 32 },

    // Terreno depois da abertura
    { x: 1390, y: 238, w: 210, h: 32 },

    // Plataformas da região profunda
    { x: 1420, y: 195, w: 65, h: 9 },
    { x: 1520, y: 165, w: 70, h: 9 },

    // Plataformas anteriores
    { x: 112, y: 193, w: 65, h: 9 },
    { x: 225, y: 158, w: 68, h: 9 },
    { x: 337, y: 194, w: 62, h: 9 },
    { x: 413, y: 215, w: 67, h: 23 },

        // Região profunda
    { x: 1600, y: 238, w: 400, h: 32 },
    { x: 2000, y: 238, w: 600, h: 32 },

    // Plataformas de exploração
    { x: 1650, y: 195, w: 75, h: 9 },
    { x: 1770, y: 165, w: 85, h: 9 },
    { x: 1900, y: 195, w: 65, h: 9 },

    // Arena da toupeira
    { x: 2070, y: 220, w: 500, h: 50 },
];

function reset() {

    player = {
        x: 35,
        y: 190,
        vx: 0,
        vy: 0,
        w: 16,
        h: 23,
        face: 1,
        hp: 3,
        ground: false,
        jumping: false
    };

    enemies = [
        { x: 160, y: 218, vx: 0, hp: 2, alive: true, phase: 0 },
        { x: 300, y: 218, vx: 0, hp: 2, alive: true, phase: 2 },
        { x: 405, y: 194, vx: 0, hp: 2, alive: true, phase: 1 }
    ];

    swordSlash = 0;
    carrotWaves = [];
    swordPowerCooldown = 0;

    shots = [];
    particles = [];

    camera = 0;
    score = 0;
    paused = false;
    ended = false;

    moleBoss.x = 2400;
    moleBoss.y = 172;
    moleBoss.hp = moleBoss.maxHp;
    moleBoss.alive = true;
    moleBoss.activated = false;
    moleBoss.timer = 0;
    moleBoss.vx = 0;
    moleBoss.attacking = false;
    moleBoss.attackCooldown = 100;

    // RESETAR A HISTÓRIA E O MAPA
    deepArea = false;
    swordObtained = false;
    collapseActive = false;
    collapseTimer = 0;
    screenShake = 0;

    frozenPillar.activated = false;

    dialogueIndex = -1;

    if (dialogueBox) {
        dialogueBox.classList.add("hidden");
    }

    restPost.used = false;

    frame = 0;
    attack = 0;
    attackCd = 0;
    abilityCd = 0;
    invuln = 0;

    messageUI.textContent =
        "Derrote as batatas podres e explore as cavernas!";

    updateHUD();

    pauseButton.textContent = "Ⅱ PAUSAR";
}

    

function updateHUD() {
    healthUI.textContent = Array.from(
        { length: 3 },
        (_, i) => i < player.hp ? "♥" : "♡"
    ).join(" ");

    scoreUI.textContent = "BATATAS: " + score;

    if (swordObtained) {
    scoreUI.textContent = "ESPADA CENOURA: ✓";
    }
}

function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function drawText(text, x, y, color = "#e8d9a9") {
    ctx.fillStyle = color;
    ctx.font = "8px monospace";
    ctx.fillText(text, x, y);
}

// ESPADA

function swordAttack() {
    if (!swordObtained || attackCd > 0) return;

    attack = 12;
    attackCd = 22;
    swordSlash = 12;

    // Área de ataque na direção que a cebola está olhando
    const hitbox = {
        x: player.face === 1
            ? player.x + player.w
            : player.x - 30,
        y: player.y + 3,
        w: 30,
        h: 23
    };

    enemies.forEach(enemy => {
        if (!enemy.alive) return;

        const hit =
            hitbox.x < enemy.x + 25 &&
            hitbox.x + hitbox.w > enemy.x &&
            hitbox.y < enemy.y + 25 &&
            hitbox.y + hitbox.h > enemy.y;

        if (hit) {
            enemy.hp -= 2;

            if (enemy.hp <= 0) {
                enemy.alive = false;
                score += 10;
            }

            particlesAt(
                enemy.x + 10,
                enemy.y + 10,
                "#ffb84d"
            );
        }

        updateHUD();

        messageUI.textContent = "Golpe da Espada Cenoura!";
    }
    
    
    );

    // Dano no boss
if (moleBoss.alive && moleBoss.activated) {
    const hit =
        hitbox.x < moleBoss.x + moleBoss.w &&
        hitbox.x + hitbox.w > moleBoss.x &&
        hitbox.y < moleBoss.y + moleBoss.h &&
        hitbox.y + hitbox.h > moleBoss.y;

    if (hit) {
        moleBoss.hp -= 2;

        particlesAt(
            moleBoss.x + 25,
            moleBoss.y + 20,
            "#ffb34f"
        );

        if (moleBoss.hp <= 0) {
            moleBoss.hp = 0;
            moleBoss.alive = false;

            messageUI.textContent =
                "A TOUPEIRA ANCIÃ FOI DERROTADA!";
        }
    }
}

updateHUD();
}


function useSwordPower() {
    if (!swordObtained || swordPowerCooldown > 0) return;

    swordPowerCooldown = 100;

    // Animação do golpe
    swordSlash = 15;

    // Criar onda de energia
    carrotWaves.push({
        x: player.face === 1
            ? player.x + player.w
            : player.x - 24,

        y: player.y + 7,
        vx: player.face * 5,
        w: 24,
        h: 17,
        life: 100,
        hitEnemies: [],
        hitBoss: false
    });

    messageUI.textContent = "PODER DA ESPADA CENOURA!";
}


function updateCarrotWaves() {
    carrotWaves.forEach(wave => {
        wave.x += wave.vx;
        wave.life--;

        enemies.forEach((enemy, index) => {
            if (!enemy.alive) return;

            if (wave.hitEnemies.includes(index)) return;

            const hit =
                wave.x < enemy.x + 25 &&
                wave.x + wave.w > enemy.x &&
                wave.y < enemy.y + 25 &&
                wave.y + wave.h > enemy.y;

            if (hit) {
                enemy.hp -= 2;
                wave.hitEnemies.push(index);

                particlesAt(
                    enemy.x + 10,
                    enemy.y + 10,
                    "#ff9b32"
                );

                if (enemy.hp <= 0) {
                    enemy.alive = false;
                    score += 10;
                }
            }
        });

        // A onda de energia também atinge o boss
if (
    moleBoss.alive &&
    moleBoss.activated &&
    wave.x < moleBoss.x + moleBoss.w &&
    wave.x + wave.w > moleBoss.x &&
    wave.y < moleBoss.y + moleBoss.h &&
    wave.y + wave.h > moleBoss.y &&
    !wave.hitBoss
) {
    moleBoss.hp -= 2;
    wave.hitBoss = true;

    particlesAt(
        moleBoss.x + 25,
        moleBoss.y + 20,
        "#ff9b32"
    );

    if (moleBoss.hp <= 0) {
        moleBoss.hp = 0;
        moleBoss.alive = false;

        messageUI.textContent =
            "A TOUPEIRA ANCIÃ FOI DERROTADA!";
    }
}
    });

    carrotWaves = carrotWaves.filter(wave =>
        wave.life > 0 &&
        wave.x > camera - 50 &&
        wave.x < camera + W + 50
    );

    if (swordPowerCooldown > 0) {
        swordPowerCooldown--;
    }

    if (swordSlash > 0) {
        swordSlash--;
    }
}


// Cenário
function drawBackground() {
    if (deepArea) {
        drawDeepArea();
        return;
    }

    ctx.fillStyle = "#111a22";
    ctx.fillRect(0, 0, W, H);

    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, "#182d36");
    gradient.addColorStop(1, "#26332b");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 15; i++) {
        const x = ((i * 73 - camera * 0.2) % 550 + 550) % 550 - 30;
        rect(x, 0, 5, 16 + (i * 13 % 27), "#253b3c");
        rect(x + 2, 0, 2, 10, "#35504a");
    }

    for (let i = 0; i < 10; i++) {
        const x = ((i * 67 - camera * 0.38) % 550 + 550) % 550 - 20;
        rect(x, 190, 4, 30, "#394c39");
        rect(x - 6, 184, 16, 5, i % 2 ? "#a34f57" : "#b27650");
        rect(x - 3, 181, 4, 3, "#e5a66d");
    }

    for (let i = 0; i < 7; i++) {
        const x = ((i * 103 - camera * 0.65) % 510 + 510) % 510;
        rect(x, 80 + i % 3 * 18, 3, 8, "#53a9a0");
        rect(x - 2, 84 + i % 3 * 18, 7, 2, "#7ad8bd");
    }

    for (let i = 0; i < 25; i++) {
        const x = ((i * 39 - camera * 0.8) % 510 + 510) % 510 - 15;
        rect(x, 229, 2, 8, "#66734b");
        rect(x - 3, 226, 4, 3, "#82945a");
    }
}

function drawCarrotSword() {
    if (!swordObtained) return;

    const x = player.x - camera;
    const y = player.y;

    // Posição da espada
    const direction = player.face;

    const sx = direction === 1
        ? x + 13
        : x - 9;

    const sy = y + 10;

    // Cabo
    rect(sx, sy + 7, 4, 8, "#80502f");

    // Guarda
    rect(sx - 3, sy + 5, 10, 3, "#e5c16c");

    // Lâmina laranja
    rect(sx, sy - 8, 4, 14, "#e78b32");
    rect(sx + 1, sy - 12, 2, 5, "#ffc56b");

    // Brilho da lâmina
    rect(sx + 1, sy - 7, 1, 10, "#ffe1a0");

    // Ataque: arco de energia
    if (swordSlash > 0) {
        const slashX = direction === 1
            ? x + 19
            : x - 22;

        rect(slashX, y + 3, 4, 19, "#fff0a0");
        rect(slashX + direction * 4, y + 7, 3, 12, "#ffb34f");
    }
}

function drawCarrotWaves() {
    carrotWaves.forEach(wave => {
        const x = wave.x - camera;
        const y = wave.y;

        // Aura
        rect(x - 3, y + 3, wave.w + 6, 11, "#b94d22");

        // Energia principal
        rect(x, y + 2, wave.w, 11, "#f28b27");

        // Ponta da onda
        if (wave.vx > 0) {
            rect(x + wave.w - 2, y, 7, 15, "#ffc35a");
        } else {
            rect(x - 5, y, 7, 15, "#ffc35a");
        }

        // Brilho
        rect(x + 5, y + 4, wave.w - 10, 3, "#fff0a0");
        rect(x + 9, y, 4, 3, "#fff0a0");
    });
}


// Plataformas

function drawPlatforms() {
    solids.forEach(s => {
        const x = s.x - camera;

        if (x + s.w < 0 || x > W) return;

        if (deepArea) {
            // Terreno das profundezas
            rect(x, s.y, s.w, s.h, "#493b32");
            rect(x, s.y, s.w, 4, "#806044");

            // Camadas de terra
            rect(x, s.y + 5, s.w, 5, "#594333");
            rect(x, s.y + 12, s.w, 4, "#382e2b");

            // Pedras na superfície
            for (let k = 8; k < s.w; k += 25) {
                rect(x + k, s.y - 3, 8, 3, "#a17a55");
                rect(x + k + 3, s.y + 7, 5, 3, "#76604c");
            }
        } else {
            // Terreno normal
            rect(x, s.y, s.w, s.h, "#55554a");
            rect(x, s.y, s.w, 3, "#9b946e");

            for (let k = 4; k < s.w; k += 12) {
                rect(x + k, s.y + 5, 4, 2, "#77705b");
            }
        }
    });
}


// DONA BATI
const dialogueBox = document.getElementById("dialogue");
const dialogueText = document.getElementById("dialogue-text");

const donaBati = {
    x: 735,
    y: 215,
    w: 20,
    h: 23
};

let dialogueIndex = -1;

const donaBatiDialogue = [
    "Ora, ora... Uma cebola perdida por aqui? Faz muito tempo que nao vejo alguem vindo das profundezas!",

    "Meu nome e Dona Bati. Vivo nesta vila ha muitos e muitos anos. Ja vi muitas coisas acontecerem neste subterraneo.",

    "Vejo que voce reparou naquela estatua. Ela representa um heroi de uma antiga profecia.",

    "Dizem que, ha muito tempo, existiu uma lendaria espada, forjada a partir de uma cenoura especial.",

    "A Espada Cenoura! Uma arma de poder extraordinario, capaz de enfrentar a escuridao que tomou conta destas terras.",

    "A lenda conta que um dia um heroi surgira das profundezas e encontrara a espada perdida.",

    "Esse heroi sera capaz de restaurar a esperanca do mundo subterraneo e abrir o caminho de volta a superficie.",

    "Mas ninguem sabe onde a espada esta escondida... Alguns dizem que ela esta protegida nas regioes mais profundas.",

    "Hmmm... Talvez voce tenha chegado aqui por algum motivo, pequena cebola.",

    "Se pretende voltar a superficie, talvez devesse descobrir mais sobre essa profecia. Boa sorte, jovem aventureiro!"
];

function drawDonaBati() {
    const x = donaBati.x - camera;
    const y = donaBati.y;

    if (x < -30 || x > W + 30) return;

    // Sombra
    rect(x + 3, y + 20, 16, 3, "#10151b");

    // Corpo da batata doce
    rect(x + 3, y + 5, 15, 15, "#89543f");
    rect(x + 1, y + 9, 19, 9, "#a76a4e");
    rect(x + 5, y + 2, 11, 8, "#bd8060");

    // Cabelos brancos
    rect(x + 3, y + 2, 14, 4, "#d7d1bd");
    rect(x + 1, y + 5, 5, 7, "#d7d1bd");
    rect(x + 14, y + 5, 5, 7, "#d7d1bd");

    // Olhos
    rect(x + 5, y + 9, 2, 3, "#30252a");
    rect(x + 14, y + 9, 2, 3, "#30252a");

    // Óculos
    rect(x + 3, y + 8, 6, 5, "#d6c18b");
    rect(x + 12, y + 8, 6, 5, "#d6c18b");
    rect(x + 9, y + 10, 3, 1, "#d6c18b");

    // Boca
    rect(x + 9, y + 15, 3, 2, "#54332f");

    // Roupa
    rect(x + 3, y + 17, 15, 5, "#786b91");

    // Bengala
    rect(x + 20, y + 12, 2, 10, "#a17b4c");
    rect(x + 19, y + 11, 4, 2, "#a17b4c");

    // Indicador de interação
    if (
        Math.abs(player.x - donaBati.x) < 55 &&
        dialogueIndex === -1
    ) {
        drawText("E", x + 7, y - 10, "#fff0a5");
    }
} 

function interactDonaBati() {
    const distance = Math.abs(
        player.x - donaBati.x
    );

    if (distance > 55) return;

    if (dialogueIndex === -1) {
        dialogueIndex = 0;
        dialogueBox.classList.remove("hidden");
    } else {
        dialogueIndex++;

        if (dialogueIndex >= donaBatiDialogue.length) {
            dialogueIndex = -1;
            dialogueBox.classList.add("hidden");

            messageUI.textContent =
                "Dona Bati: Que a sorte esteja com voce!";

            return;
        }
    }

    dialogueText.textContent =
        donaBatiDialogue[dialogueIndex];
}   

// Poste de Regen
function drawRestPost() {
    const x = restPost.x - camera;
    const y = restPost.y;

    if (x < -40 || x > W + 40) return;

    // Luz no ambiente
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#8cffaa";
    ctx.beginPath();
    ctx.arc(x + 8, y + 3, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Base
    rect(x + 2, y + 34, 13, 5, "#555b54");
    rect(x + 5, y + 29, 7, 7, "#777d6b");

    // Poste
    rect(x + 6, y + 9, 5, 25, "#66513b");
    rect(x + 4, y + 12, 9, 3, "#94734c");

    // Suporte da lâmpada
    rect(x - 2, y + 7, 21, 4, "#8c7956");
    rect(x, y + 3, 17, 7, "#a99a70");

    // Lâmpada
    rect(x + 3, y - 5, 11, 10, "#9ce5a0");
    rect(x + 5, y - 3, 7, 6, "#d6ffae");

    // Brilho central
    rect(x + 7, y - 2, 3, 3, "#ffffff");

    // Indicador de interação
    if (Math.abs(player.x - restPost.x) < 55) {
        drawText("E", x + 5, y - 14, "#baffb9");
    }
}

function useRestPost() {
    const distance = Math.abs(
        player.x - restPost.x
    );

    if (distance > 55) return;

    if (player.hp === 3) {
        messageUI.textContent =
            "Sua vida ja esta completamente restaurada!";
        return;
    }

    player.hp = 3;

    messageUI.textContent =
        "Voce descansou. Sua vida foi restaurada!";

    updateHUD();
}



// Vila
function drawVillage() {
    // A vila começa depois da caverna
    const start = 520 - camera;

    if (start > W || start < -500) return;

    // Caminho da vila
    rect(start, 230, 500, 8, "#8b7958");
    rect(start, 236, 500, 3, "#574b3c");

    // Casinha de cebolas
    let x = 575 - camera;

    rect(x, 181, 65, 57, "#795b43");
    rect(x - 5, 174, 75, 12, "#a66d50");
    rect(x + 8, 191, 15, 15, "#d9b66f");
    rect(x + 40, 191, 15, 15, "#d9b66f");
    rect(x + 27, 210, 17, 28, "#49382f");
    rect(x + 32, 224, 3, 3, "#e9c878");

    // Telhado
    rect(x + 5, 174, 65, 5, "#bb8050");
    rect(x + 12, 169, 50, 5, "#a96b4c");

    // Segunda casa
    x = 925 - camera;

    rect(x, 185, 62, 53, "#6c6947");
    rect(x - 5, 178, 72, 10, "#8c9b63");
    rect(x + 10, 195, 13, 13, "#e2c47e");
    rect(x + 39, 195, 13, 13, "#e2c47e");
    rect(x + 25, 212, 14, 26, "#44382e");

    // Chaminé
    rect(x + 42, 162, 9, 17, "#725c4b");

    // Praça central
    rect(700 - camera, 225, 150, 13, "#a28c69");
    rect(700 - camera, 225, 150, 3, "#d1b88a");

    // Base da estátua
    const sx = 775 - camera;

    rect(sx - 23, 210, 47, 17, "#777b72");
    rect(sx - 19, 204, 39, 7, "#aaa58a");
    rect(sx - 15, 198, 31, 7, "#8d9382");

    // Estátua de cenoura
    // Corpo
    rect(sx - 9, 167, 18, 31, "#dc8738");
    rect(sx - 7, 161, 14, 9, "#f3a64e");
    rect(sx - 5, 172, 10, 16, "#e99642");

    // Ponta da cenoura
    rect(sx - 5, 190, 10, 5, "#db7930");
    rect(sx - 3, 195, 6, 4, "#cb672a");

    // Folhas
    rect(sx - 3, 153, 5, 11, "#6c9c52");
    rect(sx - 10, 155, 8, 6, "#7eae5c");
    rect(sx + 3, 155, 8, 6, "#7eae5c");
    rect(sx + 1, 150, 5, 10, "#91b966");

    // Rosto da estátua
    rect(sx - 5, 173, 3, 3, "#513d30");
    rect(sx + 3, 173, 3, 3, "#513d30");
    rect(sx - 3, 182, 7, 2, "#a95335");

    // Detalhes da praça
    rect(720 - camera, 215, 3, 10, "#567b46");
    rect(714 - camera, 211, 9, 5, "#8eb66a");

    rect(850 - camera, 215, 3, 10, "#567b46");
    rect(845 - camera, 211, 9, 5, "#8eb66a");

    // Placa da vila
    rect(690 - camera, 185, 35, 15, "#684d37");
    rect(693 - camera, 188, 29, 9, "#b99b68");
    drawText("VILA", 699 - camera, 195, "#443a2a");

    // Nome da estátua
    drawText("O HERÓI", sx - 17, 143, "#f0d99a");
    drawText("DA PROFECIA", sx - 27, 151, "#f0d99a");
}

// LAGOA

const frozenPillar = {
    x: 1190,
    y: 155,
    w: 40,
    h: 83,
    activated: false
};

let swordObtained = false;
let collapseActive = false;
let collapseTimer = 0;
let screenShake = 0;
let deepArea = false;

function drawLake() {
    const x = 1020 - camera;

    // Margens rochosas
    rect(x, 225, 370, 13, "#53665b");
    rect(x, 225, 370, 4, "#8b9b80");

    // Água
    rect(x + 5, 228, 360, 10, "#286d7a");
    rect(x + 5, 232, 360, 6, "#194b63");

    // Reflexos
    for (let i = 0; i < 12; i++) {
        const wx = x + 15 + i * 29;

        rect(wx, 230 + i % 2 * 3, 12, 2, "#6dc6bd");
    }

    // Plantas luminosas nas margens
    for (let i = 0; i < 7; i++) {
        const px = x + i * 52;

        rect(px, 207, 3, 20, "#416d4b");
        rect(px - 4, 204, 7, 5, "#8dbb6b");
        rect(px + 3, 211, 7, 4, "#7ab58b");
    }

    // Pedras
    rect(x + 35, 215, 19, 10, "#66776c");
    rect(x + 290, 216, 25, 9, "#697a70");

    // Brilhos mágicos
    for (let i = 0; i < 5; i++) {
        const px = x + 60 + i * 65;
        rect(px, 190 + (i % 2) * 15, 2, 2, "#a5f1dc");
    }
}

function drawFrozenPillar() {
    const x = frozenPillar.x - camera;
    const y = frozenPillar.y;

    if (x < -80 || x > W + 80) return;

    // Brilho azulado
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = "#65d9ef";
    ctx.beginPath();
    ctx.arc(x + 20, y + 35, 65, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Base de pedra
    rect(x - 8, 225, 56, 13, "#555b5d");
    rect(x - 5, 222, 50, 5, "#858c88");

    // Pilar congelado
    rect(x + 4, y + 12, 32, 64, "#83cbd5");
    rect(x + 8, y + 5, 24, 10, "#b4e9ed");
    rect(x + 10, y + 18, 19, 48, "#a8e7ed");

    // Cristais
    rect(x, y + 23, 7, 23, "#4b9eae");
    rect(x + 33, y + 17, 8, 29, "#65b8c9");

    // Reflexos do gelo
    rect(x + 12, y + 20, 4, 31, "#e2ffff");
    rect(x + 25, y + 30, 3, 20, "#d3faff");

    // Raízes envolvendo o pilar
    if (!frozenPillar.activated) {
        rect(x - 5, y + 37, 16, 5, "#704a32");
        rect(x + 26, y + 51, 19, 5, "#704a32");
        rect(x + 2, y + 61, 38, 5, "#86583a");
        rect(x + 7, y + 12, 5, 29, "#704a32");
        rect(x + 29, y + 8, 5, 31, "#704a32");

        // Pontas das raízes
        rect(x - 8, y + 34, 5, 9, "#98704b");
        rect(x + 38, y + 48, 5, 9, "#98704b");
    }

    // Espada revelada
    if (swordObtained) {
        const sx = x + 15;

        rect(sx, y + 20, 8, 34, "#e99a3e");
        rect(sx + 2, y + 8, 4, 15, "#f5c56b");
        rect(sx - 4, y + 22, 16, 4, "#a9c5bc");
        rect(sx + 2, y + 52, 4, 12, "#805438");
        rect(sx, y + 62, 8, 4, "#d8b36d");
        rect(sx + 2, y + 3, 4, 7, "#ffdb83");
    }

    if (!frozenPillar.activated &&
        Math.abs(player.x - frozenPillar.x) < 65) {
        drawText("E", x + 17, y - 12, "#e5ffff");
    }
}


function interactFrozenPillar() {
    if (swordObtained || collapseActive) return;

    const distance = Math.abs(
        player.x - frozenPillar.x
    );

    if (distance > 65) return;

    frozenPillar.activated = true;
    swordObtained = true;
    collapseActive = true;
    collapseTimer = 0;

    // Revelação da espada
    messageUI.textContent =
        "A LENDA ERA VERDADEIRA! A ESPADA CENOURA FOI REVELADA!";

    player.vx = 0;
    player.vy = 0;

    updateHUD();
}

function interactWorld() {
    // Primeiro, verifica se existe uma conversa em andamento.
    if (dialogueIndex !== -1) {
        interactDonaBati();
        return;
    }

    // NPC
    if (Math.abs(player.x - donaBati.x) < 55) {
        interactDonaBati();
        return;
    }

    // Poste de descanso
    if (Math.abs(player.x - restPost.x) < 55) {
        useRestPost();
        return;
    }

    // Pilar congelado
    interactFrozenPillar();
}


// Personagem
function drawPlayer() {
    const p = player;
    const x = p.x - camera;
    const y = p.y;

    rect(x + 3, y + 21, 12, 3, "#10151b");

    if (invuln % 8 < 4) {
        // Corpo
        rect(x + 3, y + 2, 11, 14, "#cba9a1");
        rect(x + 2, y + 5, 13, 9, "#e5c6b8");
        rect(x + 5, y, 8, 6, "#f3d9c9");

        // Folhas
        rect(x + 5, y - 3, 2, 5, "#8cbd76");
        rect(x + 9, y - 5, 2, 7, "#80a968");
        rect(x + 12, y - 2, 2, 5, "#a5c67c");

        // Olhos
        rect(x + 5, y + 10, 3, 3, "#f5e7d3");
        rect(x + 12, y + 10, 2, 3, "#f5e7d3");

        rect(
            x + (p.face > 0 ? 11 : 4),
            y + 11,
            2,
            2,
            "#24232b"
        );

        // Pernas
        rect(x + 3, y + 16, 5, 6, "#7e566b");
        rect(x + 10, y + 16, 5, 6, "#7e566b");
    }

    // Espada
    if (attack > 0) {
        const sx = x + (p.face > 0 ? 14 : -23);

        rect(sx, y + 8, 10, 3, "#e9e3b7");
        rect(sx + (p.face > 0 ? 5 : 1), y + 4, 4, 3, "#fff0be");
        rect(sx + (p.face > 0 ? 7 : 0), y + 12, 3, 2, "#b8e3d1");
    }
}

// Inimigos
function drawEnemies() {
    enemies.forEach(e => {
        if (!e.alive) return;

        const x = e.x - camera;

        // Batata
        rect(x + 2, e.y + 7, 17, 12, "#754e36");
        rect(x + 4, e.y + 3, 13, 13, "#a96c43");
        rect(x + 7, e.y + 1, 8, 5, "#6b7940");

        // Olhos
        rect(x + 6, e.y + 8, 3, 3, "#f3e6b7");
        rect(x + 14, e.y + 8, 3, 3, "#f3e6b7");

        rect(x + 7, e.y + 9, 1, 2, "#20232a");
        rect(x + 15, e.y + 9, 1, 2, "#20232a");

        // Pés
        rect(x + 5, e.y + 16, 3, 3, "#473b32");
        rect(x + 15, e.y + 16, 3, 3, "#473b32");
    });
}

// Projéteis
function drawShots() {
    shots.forEach(s => {
        const x = s.x - camera;

        rect(x, s.y, 9, 5, "#7de4b4");
        rect(x + 2, s.y - 2, 4, 9, "#c2f4a2");
    });
}

function drawGoal() {
    const gx = 450 - camera;

    if (gx > 0 && gx < W) {
        rect(gx, 205, 3, 33, "#c8b57c");
        rect(gx - 12, 194, 28, 12, "#8c9b63");

        drawText("VILA", gx - 7, 185);
    }
}

function drawParticles() {
    particles.forEach(p => {
        rect(p.x - camera, p.y, 3, 3, p.color);
    });
}

function drawEndScreen() {
    rect(80, 92, 320, 78, "#151f24");
    rect(83, 95, 314, 72, "#33443b");

    drawText("FIM DE DEMONSTRAÇÃO", 169, 119);
    drawText("A PRIMEIRA CAVERNA FOI EXPLORADA!", 136, 135);
    drawText("REINICIE PARA JOGAR NOVAMENTE", 153, 151);
}



function drawDeepArea() {
    if (!deepArea) return;

    // Céu subterrâneo
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, "#101522");
    gradient.addColorStop(1, "#202d38");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // Rochas no fundo
    for (let i = 0; i < 22; i++) {
        const x = ((i * 67 - camera * 0.25) % 550 + 550) % 550;

        rect(x, 35 + i % 4 * 30, 30, 5, "#293b48");
        rect(x + 7, 40 + i % 4 * 30, 17, 3, "#40505a");
    }

    // Raízes penduradas
    for (let i = 0; i < 12; i++) {
        const x = ((i * 53 - camera * 0.4) % 520 + 520) % 520;

        rect(x, 0, 4, 30 + i % 3 * 15, "#594431");
        rect(x - 3, 30 + i % 3 * 15, 10, 4, "#77543a");
    }

    // Cristais luminosos
    for (let i = 0; i < 9; i++) {
        const x = ((i * 91 - camera * 0.65) % 520 + 520) % 520;

        rect(x, 190, 7, 25, "#276c91");
        rect(x + 2, 180, 4, 13, "#73d9ed");
        rect(x - 3, 208, 13, 5, "#3b91a5");
    }

    // Cogumelos luminosos
    for (let i = 0; i < 7; i++) {
        const x = ((i * 83 - camera * 0.85) % 520 + 520) % 520;

        rect(x + 5, 214, 3, 13, "#a3b77b");
        rect(x, 208, 13, 7, "#a75eaa");
        rect(x + 3, 210, 3, 2, "#e6a9e8");
    }

    
    // Pedras espalhadas pelo chão
    for (let i = 0; i < 18; i++) {
        const x = ((i * 79 - camera * 0.9) % 550 + 550) % 550;

        rect(x, 218, 9, 7, "#655343");
        rect(x + 3, 215, 5, 4, "#927052");
    }

    // Raízes saindo do chão
    for (let i = 0; i < 10; i++) {
        const x = ((i * 97 - camera * 0.75) % 550 + 550) % 550;

        rect(x, 222, 4, 12, "#765039");
        rect(x - 5, 220, 8, 4, "#8d6140");
    }

    // Pequenos cristais pelo caminho
    for (let i = 0; i < 6; i++) {
        const x = ((i * 113 - camera * 0.8) % 550 + 550) % 550;

        rect(x, 211, 5, 10, "#367f9b");
        rect(x + 1, 207, 3, 5, "#83e4ee");
    }


    // Nome da região
    drawText(
        "PROFUNDEZAS ESQUECIDAS",
        145,
        35,
        "#8ed5d8"
    );

    // Identificação da arena
    if (camera > 1700) {
        drawText("TERRITORIO DA TOUPEIRA", 145, 55, "#e7b57b");
    }
}

// BOSS Topeira
const moleBoss = {
    x: 2400,
    y: 172,
    w: 56,
    h: 48,

    hp: 20,
    maxHp: 20,

    alive: true,
    activated: false,

    timer: 0,
    vx: 0,
    attacking: false,
    attackCooldown: 100
};


function drawMoleBoss() {
    if (!deepArea || !moleBoss.alive) return;

    const x = moleBoss.x - camera;
    const y = moleBoss.y;

    if (x < -100 || x > W + 100) return;

    // Sombra
    rect(x + 8, y + 43, 43, 5, "#0a1017");

    // Terra levantando antes da toupeira aparecer
if (!moleBoss.activated) {
    rect(x + 5, y + 39, 48, 8, "#806044");
    rect(x + 12, y + 35, 35, 5, "#a17a55");
}

    // Corpo
    rect(x + 8, y + 17, 42, 25, "#694333");
    rect(x + 13, y + 10, 34, 25, "#966044");

    // Cabeça
    rect(x + 18, y + 4, 27, 22, "#a87550");

    // Focinho
    rect(x + 35, y + 19, 15, 11, "#d49b78");
    rect(x + 44, y + 23, 5, 4, "#49312d");

    // Olhos
    rect(x + 22, y + 13, 4, 5, "#f5dfad");
    rect(x + 36, y + 13, 4, 5, "#f5dfad");
    rect(x + 23, y + 14, 2, 3, "#211b20");
    rect(x + 37, y + 14, 2, 3, "#211b20");

    // Orelhas
    rect(x + 13, y + 3, 10, 10, "#75452f");
    rect(x + 16, y + 6, 4, 4, "#c58b75");

    // Patas
    rect(x + 7, y + 35, 13, 10, "#54382d");
    rect(x + 38, y + 35, 15, 10, "#54382d");

    // Garras
    rect(x + 4, y + 42, 6, 3, "#d1c4a1");
    rect(x + 44, y + 42, 7, 3, "#d1c4a1");

    // Barra de vida
    if (moleBoss.activated) {
        rect(135, 18, 210, 12, "#24232b");
        rect(138, 21, 204, 6, "#743b3b");

        rect(
            138,
            21,
            204 * Math.max(0, moleBoss.hp) / moleBoss.maxHp,
            6,
            "#d75c50"
        );

        drawText("TOUPEIRA ANCIÃ", 185, 14, "#f3d5a1");
    }
}


function updateMoleBoss() {
    if (!deepArea || !moleBoss.alive) return;

    const distance = Math.abs(player.x - moleBoss.x);

    // O chefe desperta quando a cebola se aproxima
    if (!moleBoss.activated && distance < 180) {
        moleBoss.activated = true;

        messageUI.textContent =
            "CUIDADO! A TERRA ESTA TREMENDO...";
    }

    if (!moleBoss.activated) return;

    moleBoss.timer++;

    const direction = Math.sign(player.x - moleBoss.x);

    // Movimento normal
    if (!moleBoss.attacking) {
        moleBoss.vx = direction * 0.5;
    }

    // Preparação para a investida
    if (moleBoss.attackCooldown > 0) {
        moleBoss.attackCooldown--;
    }

    if (moleBoss.attackCooldown === 0 && !moleBoss.attacking) {
        moleBoss.attacking = true;
        moleBoss.vx = direction * 3;

        messageUI.textContent =
            "CUIDADO! A TOUPEIRA VAI INVESTIR!";
    }

    if (moleBoss.attacking) {
        moleBoss.x += moleBoss.vx;

        if (
            Math.abs(player.x - moleBoss.x) < 35 &&
            Math.abs(player.y - moleBoss.y) < 55 &&
            invuln === 0
        ) {
            player.hp--;
            invuln = 65;
            player.vy = -4;
            updateHUD();
        }

        // Termina a investida
        if (Math.abs(moleBoss.x - player.x) > 170) {
            moleBoss.attacking = false;
            moleBoss.vx = 0;
            moleBoss.attackCooldown = 120;
        }
    } else {
        moleBoss.x += moleBoss.vx;
    }

    // Limites da arena
    moleBoss.x = Math.max(
        2110,
        Math.min(2530, moleBoss.x)
    );
}



// Renderização
function draw() {
    drawBackground();
    drawPlatforms();

    if (!deepArea) {
        drawVillage();
        drawDonaBati();
        drawRestPost();

        // Lagoa e pilar
        drawLake();
        drawFrozenPillar();
    }

    drawCarrotWaves();

    drawEnemies();
    drawMoleBoss();
    drawShots();

    drawPlayer();
    drawCarrotSword();

    drawParticles();

    // Efeito do desabamento
    if (collapseActive) {
        if (screenShake > 0) {
            ctx.fillStyle = "rgba(180, 235, 255, 0.08)";
            ctx.fillRect(0, 0, W, H);
        }

        if (collapseTimer > 40) {
            ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
            ctx.fillRect(0, 0, W, H);
        }
    }

    if (ended) {
        drawEndScreen();
    }
}

// Partículas
function particlesAt(x, y, color) {
    for (let i = 0; i < 7; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 3,
            vy: -Math.random() * 3,
            color,
            life: 20
        });
    }
}

// Ataque
function attackNow() {
    if (attackCd > 0 || ended) return;

    attack = 10;
    attackCd = 23;

    enemies.forEach(e => {
        if (
            e.alive &&
            Math.abs(e.x - player.x) < 33 &&
            Math.abs(e.y - player.y) < 36 &&
            Math.sign(e.x - player.x) === player.face
        ) {
            e.hp--;

            particlesAt(e.x, e.y, "#d9a46a");

            if (e.hp <= 0) {
                e.alive = false;
                score++;

                messageUI.textContent =
                    "Batata derrotada! Continue explorando.";

                updateHUD();
            }
        }
    });
}

// Habilidade especial
function power() {
    if (abilityCd > 0 || ended) return;

    abilityCd = 85;

    shots.push({
        x: player.x + player.face * 17,
        y: player.y + 10,
        vx: player.face * 5,
        life: 65
    });

    messageUI.textContent = "Onda de energia lançada!";
}

// Atualização da física
function update() {
    if (paused || ended) return;

    if (collapseActive) {
    updateCollapse();
    updateCarrotWaves();
    return;
}

    frame++;

    updateCarrotWaves();

    updateMoleBoss();

    const p = player;

    const dir =
        (keys.d || keys.arrowright ? 1 : 0) -
        (keys.a || keys.arrowleft ? 1 : 0);

    // Movimentação
    if (dir) {
        p.vx = dir * (keys.shift ? 3.3 : 2.25);
        p.face = dir;
    } else {
        p.vx *= 0.76;
    }

    // Pulo
    if (keys.z && p.ground && !p.jumping) {
    p.vy = -8;
    p.ground = false;
    p.jumping = true;
    }

    // Gravidade
    p.vy = Math.min(9, p.vy + 0.34);

    p.x = Math.max(
    0,
    Math.min(WORLD_WIDTH - p.w, p.x + p.vx)
    );

    // Colisão com plataformas
    const oldY = p.y;

    p.y += p.vy;
    p.ground = false;

    solids.forEach(s => {
    if (
        p.x + p.w > s.x &&
        p.x < s.x + s.w &&
        oldY + p.h <= s.y + 4 &&
        p.y + p.h >= s.y &&
        p.vy >= 0
    ) {
        p.y = s.y - p.h;
        p.vy = 0;
        p.ground = true;
        p.jumping = false;
    }
});

    // Queda
    if (p.y > 290) {
        p.y = 185;
        p.vy = 0;
        p.hp--;
    }

    // Inteligência artificial das batatas
    enemies.forEach(e => {
        if (!e.alive) return;

        e.phase += 0.03;

        const dx = p.x - e.x;

        if (Math.abs(dx) < 100) {
            e.vx = Math.sign(dx) * 0.65;
        } else {
            e.vx = Math.sin(e.phase) * 0.4;
        }

        e.x += e.vx;

        e.x = Math.max(0, Math.min(463, e.x));

        // Dano de contato
        if (
            Math.abs(p.x - e.x) < 19 &&
            Math.abs(p.y - e.y) < 20 &&
            invuln === 0
        ) {
            p.hp--;
            invuln = 65;
            p.vy = -3;

            messageUI.textContent =
                "Cuidado! Você recebeu dano.";

            updateHUD();
        }
    });

    // Projéteis
    shots.forEach(s => {
        s.x += s.vx;
        s.life--;

        enemies.forEach(e => {
            if (
                e.alive &&
                Math.abs(s.x - e.x) < 15 &&
                Math.abs(s.y - e.y) < 17
            ) {
                e.hp -= 2;
                s.life = 0;

                particlesAt(e.x, e.y, "#7de4b4");

                if (e.hp <= 0) {
                    e.alive = false;
                    score++;
                    updateHUD();
                }
            }
        });
    });

    shots = shots.filter(s => s.life > 0);

    // Partículas
    particles.forEach(a => {
        a.x += a.vx;
        a.y += a.vy;
        a.vy += 0.15;
        a.life--;
    });

    particles = particles.filter(a => a.life > 0);

    // Recargas
    if (attack > 0) attack--;
    if (attackCd > 0) attackCd--;
    if (abilityCd > 0) abilityCd--;
    if (invuln > 0) invuln--;

    // Câmera
    camera = Math.max(
    0,
    Math.min(WORLD_WIDTH - W, p.x - 170)
    );

    // Morte
    if (p.hp <= 0) {
        p.hp = 0;
        ended = true;

        messageUI.textContent =
            "A cebola foi derrotada. Tente novamente!";
    }

    // Chegada à vila
    if (p.x > 950) {
    messageUI.textContent =
        "Você chegou à vila subterrânea!";
}

    updateHUD();
}

// Entrada de teclado


function setKey(k, value) {
    const wasPressed = keys[k];

    keys[k] = value;

    // Só executar uma vez por pressionamento
    if (value && !wasPressed && !paused && !ended) {

        if (k === "j") {
            if (swordObtained) {
                swordAttack();
            } else {
                attackNow();
            }
        }

        if (k === "k") {
            if (swordObtained) {
                useSwordPower();
            } else {
                power();
            }
        }
    }
}




window.addEventListener("keydown", e => {
    const k = e.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
        e.preventDefault();
    }

    if (k === "e" && !e.repeat) {
        if (!paused && !ended && !collapseActive) {
            interactWorld();
        }
    }

    if (!keys[k]) {
        setKey(k, true);
    }
});

window.addEventListener("keyup", e => {
    setKey(e.key.toLowerCase(), false);
});


window.addEventListener("keyup", e => {
    setKey(e.key.toLowerCase(), false);
});

// Controles para celular
document.querySelectorAll("[data-key]").forEach(button => {
    const k = button.dataset.key;

    button.addEventListener("pointerdown", e => {
        e.preventDefault();
        button.setPointerCapture(e.pointerId);
        setKey(k, true);
    });

    ["pointerup", "pointercancel", "lostpointercapture"].forEach(event => {
        button.addEventListener(event, () => {
            setKey(k, false);
        });
    });
});

// Pausar
pauseButton.addEventListener("click", () => {
    paused = !paused;

    pauseButton.textContent = paused
        ? "▶ CONTINUAR"
        : "Ⅱ PAUSAR";
});

// Reiniciar
document.getElementById("restart").addEventListener("click", reset);

// Loop principal
function gameLoop() {
    update();
    draw();

    requestAnimationFrame(gameLoop);
}


function updateCollapse() {
    if (!collapseActive) return;

    collapseTimer++;

    // Tremor inicial
    if (collapseTimer < 45) {
        screenShake = 3;
        player.vx = 0;

        // Partículas de gelo e pedra
        if (collapseTimer % 5 === 0) {
            particlesAt(
                frozenPillar.x + Math.random() * 40,
                220,
                "#8de7ef"
            );
        }
    }

    // O chão começa a desabar
    if (collapseTimer >= 45 && collapseTimer < 100) {
        screenShake = 5;

        player.vy += 0.35;
        player.y += player.vy;

        // Pedras caindo
        if (collapseTimer % 4 === 0) {
            particlesAt(
                player.x + Math.random() * 30,
                player.y + 20,
                "#817c6d"
            );
        }
    }

    // Transição para a região profunda
    if (collapseTimer >= 100) {
        collapseActive = false;
        screenShake = 0;
        deepArea = true;

        player.x = 1450;
        player.y = 170;
        player.vx = 0;
        player.vy = 0;
        player.hp = Math.max(1, player.hp);

        camera = Math.max(0, player.x - 170);

        messageUI.textContent =
            "Você caiu nas profundezas... A Espada Cenoura agora é sua!";

        updateHUD();
    }
}


reset();
gameLoop();
