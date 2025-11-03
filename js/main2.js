const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = 800;
canvas.height = 600;

let score = 100;
let gameOver = false;
let gameRunning = false;
let sharkInterval;
let lastTouchTime = 0; // Variable para registrar el tiempo del último toque

const fish = {
    x: 50,
    y: 250,
    width: 30,
    height: 30,
    speed: 20,
    image: new Image(),
};

fish.image.src = 'img/LinternaIz.png';

const sharks = [];
const bullets = [];

// Función para guardar una puntuación en el almacenamiento local y redirigir al usuario a la página de fin
function guardarPuntuacion(nombre, puntaje) {
    fetch('http://192.168.1.9:3000/guardar-puntuacion', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ nombre: nombre, puntaje: puntaje })
    })
    .then(response => response.json())
    .then(data => {
        console.log(data);
        if (data.actualizado) {
            alert(`Puntuación actualizada para ${nombre}`);
        } else {
            alert(`Nueva puntuación registrada para ${nombre}`);
        }
        // Redirigir al usuario a la página de fin con los parámetros en la URL
        window.location.href = `PantallaFin.html?nombre=${nombre}&puntaje=${puntaje}`;
    })
    .catch(error => console.error('Error al enviar la puntuación:', error));
}

function createShark() {
    if (gameRunning) {
        const shark = {
            x: canvas.width,
            y: Math.random() * (canvas.height - 100),
            width: 200,
            height: 100,
            speed: 1 + Math.random(),
            image: new Image(),
            hits: 0,
        };
        shark.image.src = 'img/Tiburon.png';
        sharks.push(shark);
    }
}

function drawFish() {
    ctx.drawImage(fish.image, fish.x, fish.y, fish.width, fish.height);
}

function drawSharks() {
    sharks.forEach(shark => {
        ctx.drawImage(shark.image, shark.x, shark.y, shark.width, shark.height);
    });
}

function drawBullets() {
    bullets.forEach(bullet => {
        ctx.fillStyle = 'yellow';
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
        ctx.fill();
    });
}

function moveFish() {
    document.addEventListener('keydown', event => {
        if (!gameRunning) return;
        if (event.key === 'ArrowUp' && fish.y > 0) fish.y -= fish.speed;
        if (event.key === 'ArrowDown' && fish.y < canvas.height - fish.height) fish.y += fish.speed;
        if (event.key === 'ArrowLeft' && fish.x > 0) fish.x -= fish.speed;
        if (event.key === 'ArrowRight' && fish.x < canvas.width - fish.width) fish.x += fish.speed;
        if (event.key === 'h') shootBullet();
    });

    // Añadir eventos táctiles
    document.addEventListener('touchstart', handleTouch);
    document.addEventListener('touchmove', handleTouch);
}

function handleTouch(event) {
    if (!gameRunning) return;
    const touch = event.touches[0];
    const touchX = touch.clientX;
    const touchY = touch.clientY;

    const rect = canvas.getBoundingClientRect();
    const canvasX = touchX - rect.left;
    const canvasY = touchY - rect.top;

    if (canvasY < fish.y && fish.y > 0) {
        fish.y -= fish.speed;
    } else if (canvasY > fish.y + fish.height && fish.y < canvas.height - fish.height) {
        fish.y += fish.speed;
    }
    if (canvasX < fish.x && fish.x > 0) {
        fish.x -= fish.speed;
    } else if (canvasX > fish.x + fish.width && fish.x < canvas.width - fish.width) {
        fish.x += fish.speed;
    }

    // Doble toque para disparar
    const currentTime = new Date().getTime();
    const timeSinceLastTouch = currentTime - lastTouchTime;
    if (timeSinceLastTouch < 300 && timeSinceLastTouch > 0) {
        shootBullet();
    }
    lastTouchTime = currentTime;
}

function shootBullet() {
    const bullet = {
        x: fish.x + fish.width,
        y: fish.y + fish.height / 2,
        radius: 10,
        speed: 10,
    };
    bullets.push(bullet);
}

function moveSharks() {
    sharks.forEach(shark => {
        shark.x -= shark.speed;
    });
}

function moveBullets() {
    bullets.forEach(bullet => {
        bullet.x += bullet.speed;
    });
}

function circleRectCollision(circle, rect) {
    const circleDistanceX = Math.abs(circle.x - rect.x - rect.width / 2);
    const circleDistanceY = Math.abs(circle.y - rect.y - rect.height / 2);

    if (circleDistanceX > (rect.width / 2 + circle.radius)) return false;
    if (circleDistanceY > (rect.height / 2 + circle.radius)) return false;

    if (circleDistanceX <= (rect.width / 2)) return true;
    if (circleDistanceY <= (rect.height / 2)) return true;

    const cornerDistance_sq = Math.pow(circleDistanceX - rect.width / 2, 2) +
                              Math.pow(circleDistanceY - rect.height / 2, 2);

    return (cornerDistance_sq <= Math.pow(circle.radius, 2));
}

function checkCollisions() {
    sharks.forEach((shark, sIndex) => {
        bullets.forEach((bullet, bIndex) => {
            if (circleRectCollision(bullet, shark)) {
                bullets.splice(bIndex, 1);
                shark.hits += 1;
                if (shark.hits >= 2) {
                    sharks.splice(sIndex, 1);
                    if (score < 180) {
                        score += 10;
                    }
                    if (score === 180) {
                        gameRunning = false;
                        alert('Juego Terminado');
                        window.location.href = 'nivel3.html';
                    }
                }
            }
        });

        if (
            fish.x < shark.x + shark.width &&
            fish.x + fish.width > shark.x &&
            fish.y < shark.y + shark.height &&
            fish.y + fish.height > shark.y
        ) {
            gameRunning = false;
            gameOver = true;
            clearInterval(sharkInterval);
            const nombre = prompt("Ingresa tu nombre:"); // Pedir al jugador que ingrese su nombre
            if (nombre !== null && nombre !== "") {
                // Si el jugador ingresa un nombre válido
                guardarPuntuacion(nombre, score); // Llamar a la función para guardar la puntuación con el nombre proporcionado
            } else {
                // Si el jugador cancela la entrada o ingresa un nombre vacío
                alert('Debes ingresar un nombre válido.');
            }
            window.location.href = 'PantallaFin.html';
        }
    });
}

function updateScore() {
    document.getElementById('score').textContent = score;
}

function resetGame() {
    score = 100;
    gameOver = false;
    fish.x = 50;
    fish.y = 250;
    sharks.length = 0;
    bullets.length = 0;
    updateScore();
    clearInterval(sharkInterval);
    sharkInterval = setInterval(createShark, 2000);
}

function gameLoop() {
    if (!gameRunning) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawFish();
    drawSharks();
    drawBullets();
    moveSharks();
    moveBullets();
    checkCollisions();
    updateScore();
    requestAnimationFrame(gameLoop);
}

moveFish();

document.getElementById('start-button').addEventListener('click', () => {
    if (gameOver || !gameRunning) {
        resetGame();
    }
    gameRunning = true;
    gameLoop();
});

document.getElementById('end-button').addEventListener('click', () => {
    gameRunning = false;
    clearInterval(sharkInterval);
    const nombre = prompt("Ingresa tu nombre:"); // Pedir al usuario que ingrese su nombre
    if (nombre !== null && nombre !== "") {
        // Si el usuario ingresa un nombre válido
        alert('Juego Terminado');
        guardarPuntuacion(nombre, score); // Llamar a la función para guardar la puntuación al detener el juego
    } else {
        // Si el usuario cancela o ingresa un nombre vacío
        alert('Debes ingresar un nombre válido.');
    }
});
