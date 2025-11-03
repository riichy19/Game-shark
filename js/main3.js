document.addEventListener("DOMContentLoaded", function() {
    var submarine = document.getElementById('submarine');
    var fish = document.getElementById('fish');
    var scoreBoard = document.getElementById('scoreBoard');
    var startButton = document.getElementById('startButton');
    var stopButton = document.getElementById('stopButton');
    var gameArea = document.getElementById('gameArea');

    var score = 280; // Inicializa el puntaje en 280
    var gameInterval;
    var direction = 1; // 1 para derecha, -1 para izquierda
    var dropIntervals = []; // Almacena los intervalos de caída de los círculos amarillos
    var gameRunning = false; // Indica si el juego está en marcha

    scoreBoard.innerText = score; // Mostrar el puntaje inicial

    // Mover el pez con las flechas
    document.addEventListener('keydown', function(event) {
        var fishLeft = parseInt(window.getComputedStyle(fish).getPropertyValue('left'));
        if (event.key == 'ArrowLeft' && fishLeft > 0) {
            fish.style.left = fishLeft - 10 + 'px';
        } else if (event.key == 'ArrowRight' && fishLeft < 1100) {
            fish.style.left = fishLeft + 10 + 'px';
        }
    });

    // Mover el pez con toque
    gameArea.addEventListener('touchstart', function(event) {
        var touchX = event.touches[0].clientX;
        var gameAreaRect = gameArea.getBoundingClientRect();
        var fishLeft = parseInt(window.getComputedStyle(fish).getPropertyValue('left'));

        if (touchX < gameAreaRect.width / 2 && fishLeft > 0) {
            fish.style.left = fishLeft - 10 + 'px'; // Mover a la izquierda
        } else if (touchX >= gameAreaRect.width / 2 && fishLeft < 1100) {
            fish.style.left = fishLeft + 10 + 'px'; // Mover a la derecha
        }
    });

    startButton.addEventListener('click', function() {
        iniciarTodo();
    });

    stopButton.addEventListener('click', function() {
        detenerTodo();
    });

    function iniciarTodo() {
        if (!gameRunning) {
            // Iniciar el juego
            gameInterval = setInterval(gameLoop, 50); // Aumenta la velocidad del juego
            var dropInterval = setInterval(dropYellowCircle, 1000); // Soltar un círculo amarillo cada segundo
            dropIntervals.push(dropInterval); // Almacenar el intervalo de caída para poder detenerlo más tarde
            gameRunning = true; // El juego está en marcha
        }
    }

    function detenerTodo() {
        if (gameRunning) {
            // Detener el juego
            clearInterval(gameInterval);
            dropIntervals.forEach(clearInterval); // Detener la caída de todos los círculos amarillos
            dropIntervals = []; // Limpiar la lista de intervalos de caída
            gameRunning = false; // El juego no está en marcha

            // Eliminar todos los círculos amarillos
            var yellowCircles = document.querySelectorAll('div');
            yellowCircles.forEach(function(yellowCircle) {
                if (yellowCircle.style.backgroundColor == 'yellow') {
                    gameArea.removeChild(yellowCircle);
                }
            });

            // Redirigir según el puntaje
            if (score >= 380) {
                window.location.href = 'nivel4.html';
            } else {
                // Obtener el nombre del usuario de alguna forma (puede ser mediante un prompt o un input en la página)
                var nombre = prompt("Ingresa tu nombre:");
                if (nombre) {
                    guardarPuntuacion(nombre, score);
                } else {
                    alert('Debes ingresar un nombre válido.');
                }
            }
        }
    }

    function gameLoop() {
        // Mover el submarino de izquierda a derecha y viceversa
        var submarineLeft = parseInt(window.getComputedStyle(submarine).getPropertyValue('left'));
        if (submarineLeft > 1050) {
            direction = -1;
        } else if (submarineLeft < 0) {
            direction = 1;
        }
        submarine.style.left = submarineLeft + 10 * direction + 'px'; // Aumenta la velocidad del submarino
    }

    function dropYellowCircle() {
        // Crear un nuevo círculo amarillo
        var yellowCircle = document.createElement('div');
        yellowCircle.style.position = 'absolute';
        yellowCircle.style.width = '20px';
        yellowCircle.style.height = '20px';
        yellowCircle.style.backgroundColor = 'yellow';
        yellowCircle.style.borderRadius = '50%';
        yellowCircle.style.top = '0px';
        yellowCircle.style.left = window.getComputedStyle(submarine).getPropertyValue('left'); // El círculo amarillo cae desde donde está el submarino
        gameArea.appendChild(yellowCircle);

        // Mover el círculo amarillo hacia abajo
        var dropInterval = setInterval(function() {
            var yellowCircleTop = parseInt(window.getComputedStyle(yellowCircle).getPropertyValue('top'));
            if (yellowCircleTop < 600) {
                yellowCircle.style.top = yellowCircleTop + 10 + 'px'; // Aumenta la velocidad de caída del círculo amarillo
            } else {
                yellowCircle.style.top = '0px';
                yellowCircle.style.left = Math.random() * 1150 + 'px'; // El círculo amarillo cae desde una posición aleatoria
                // Aumentar la puntuación cuando el círculo amarillo llega al fondo
                score += 10; // Incrementar la puntuación en 10
                scoreBoard.innerText = score;
                gameArea.removeChild(yellowCircle); // Eliminar el círculo amarillo del área del juego
                clearInterval(dropInterval); // Detener la caída del círculo amarillo

                // Verificar si el puntaje alcanza 380
                if (score >= 380) {
                    detenerTodo();
                    alert('¡Has ganado el juego!');
                }
            }

            // Si el pez choca con el círculo amarillo, terminar el juego
            var fishLeft = parseInt(window.getComputedStyle(fish).getPropertyValue('left'));
            var yellowCircleLeft = parseInt(window.getComputedStyle(yellowCircle).getPropertyValue('left'));
            if (yellowCircleTop > 550 && Math.abs(fishLeft - yellowCircleLeft) < 50) {
                detenerTodo();
                alert('Has perdido el juego!');
            }
        }, 50); // Aumenta la velocidad de caída del círculo amarillo

        dropIntervals.push(dropInterval); // Almacenar el intervalo de caída para poder detenerlo más tarde
    }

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
});
