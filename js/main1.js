document.addEventListener("DOMContentLoaded", function() {
    let intervaloGeneracion;
    let contadorComidos = 0;
    let puntaje = 0;
    const puntosPorMedusa = 10;
    const medusasComidasMaximo = 10;

    function detectarColision(elemento1, elemento2) {
        const rect1 = elemento1.getBoundingClientRect();
        const rect2 = elemento2.getBoundingClientRect();

        return !(rect1.right < rect2.left ||
                 rect1.left > rect2.right ||
                 rect1.bottom < rect2.top ||
                 rect1.top > rect2.bottom);
    }

    const colisionInterval = setInterval(() => {
        const pescado = document.getElementById('pescado');
        const medusas = document.querySelectorAll('.medusas:not(.comida)');

        medusas.forEach(medusa => {
            if (detectarColision(pescado, medusa)) {
                pescado.style.transform = "scale(1.5)";
                setTimeout(() => {
                    pescado.style.transform = "scale(1)";
                }, 1000);
                medusa.classList.add('comida');
                medusa.style.display = "none";
                contadorComidos++;
                puntaje += puntosPorMedusa;
                document.getElementById('contadorComidos').textContent = contadorComidos;
                document.getElementById('puntaje').textContent = puntaje;

                if (contadorComidos >= medusasComidasMaximo) {
                    clearInterval(intervaloGeneracion);
                    clearInterval(colisionInterval);
                    localStorage.setItem('puntaje', puntaje);
                    alert("¡Has completado las 10 medusas!");
                    window.location.href = "nivel2.html";
                }
            }
        });
    }, 1);

    function obtenerDimensionesPecera() {
        const pecera = document.querySelector(".pecera");
        const dimensiones = pecera.getBoundingClientRect();
        return dimensiones;
    }

    function crearMedusa() {
        const dimensionesPecera = obtenerDimensionesPecera();

        const medusa = document.createElement("img");
        medusa.src = "img/pez2x.png";
        medusa.classList.add("medusas");

        const posY = Math.random() * (dimensionesPecera.height - 90);
        medusa.style.top = posY + "px";
        medusa.style.left = "0px";

        let tamano = 60;
        medusa.style.width = tamano + "px";
        medusa.style.height = tamano + "px";

        const pecera = document.querySelector(".pecera");
        pecera.appendChild(medusa);

        const intervalo = setInterval(() => {
            const posX = parseInt(medusa.style.left);

            if (posX < dimensionesPecera.width) {
                medusa.style.left = (posX + 4) + "px";
            } else {
                clearInterval(intervalo);
                if (medusa && medusa.parentNode) {
                    medusa.parentNode.removeChild(medusa);
                }
            }

            tamano += Math.sin(new Date().getTime() / 250) * 2;
            medusa.style.width = tamano + "px";
            medusa.style.height = tamano + "px";
        }, 35);
    }

    function generarMedusasAutomaticamente() {
        intervaloGeneracion = setInterval(() => {
            crearMedusa();
        }, 1200);
    }
    let posX, posY, containerRect, moveStep, scaleX;
    const image = document.getElementById('pescado');
    const container = document.querySelector('.pecera');
    
    function moveImage(event) {
        switch (event.key) {
            case 'ArrowUp':
            case 'w':
                if (posY - moveStep >= 0) {
                    posY -= moveStep;
                }
                break;
            case 'ArrowDown':
            case 's':
                if (posY + moveStep + image.offsetHeight <= containerRect.height) {
                    posY += moveStep;
                }
                break;
            case 'ArrowLeft':
            case 'a':
                if (posX - moveStep >= 0) {
                    posX -= moveStep;
                    scaleX = 1;
                }
                break;
            case 'ArrowRight':
            case 'd':
                if (posX + moveStep + image.offsetWidth <= containerRect.width) {
                    posX += moveStep;
                    scaleX = -1;
                }
                break;
        }
        image.style.left = posX + "px";
        image.style.top = posY + "px";
        image.style.transform = `scaleX(${scaleX})`;
    }
    
    function handleTouch(event) {
        const touch = event.touches[0];
        const touchX = touch.clientX;
        const touchY = touch.clientY;
    
        if (touchY < containerRect.top + containerRect.height / 4) {
            // Top quarter of the screen
            if (posY - moveStep >= 0) {
                posY -= moveStep;
            }
        } else if (touchY > containerRect.bottom - containerRect.height / 4) {
            // Bottom quarter of the screen
            if (posY + moveStep + image.offsetHeight <= containerRect.height) {
                posY += moveStep;
            }
        } else if (touchX < containerRect.left + containerRect.width / 4) {
            // Left quarter of the screen
            if (posX - moveStep >= 0) {
                posX -= moveStep;
                scaleX = 1;
            }
        } else if (touchX > containerRect.right - containerRect.width / 4) {
            // Right quarter of the screen
            if (posX + moveStep + image.offsetWidth <= containerRect.width) {
                posX += moveStep;
                scaleX = -1;
            }
        }
        image.style.left = posX + "px";
        image.style.top = posY + "px";
        image.style.transform = `scaleX(${scaleX})`;
    }
    
    function moverPez() {
        containerRect = container.getBoundingClientRect();
        posX = containerRect.width / 2 - image.offsetWidth / 2;
        posY = containerRect.height / 2 - image.offsetHeight / 2;
        moveStep = 50;
        scaleX = 1;
    
        window.addEventListener('keydown', moveImage);
        window.addEventListener('touchstart', handleTouch);
        window.addEventListener('touchmove', handleTouch);
    }
    
    document.addEventListener('DOMContentLoaded', moverPez);

    function iniciarTodo() {
        contadorComidos = 0;
        puntaje = 0;
        document.getElementById('contadorComidos').textContent = contadorComidos;
        document.getElementById('puntaje').textContent = puntaje;
        generarMedusasAutomaticamente();
        moverPez();
    }

    function detenerTodo() {
        clearInterval(intervaloGeneracion);
        clearInterval(colisionInterval);
        window.removeEventListener('keydown', moveImage);
        alert('Juego Terminado');

        let nombre = localStorage.getItem('nombre');
        if (!nombre) {
            nombre = prompt("Por favor, ingresa tu nombre:");
            if (nombre) {
                localStorage.setItem('nombre', nombre);
            } else {
                alert('Nombre no ingresado. No se guardará la puntuación.');
                return;
            }
        }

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
            window.location.href = `PantallaFin.html?nombre=${nombre}&puntaje=${puntaje}`;
        })
        .catch(error => console.error('Error al enviar la puntuación:', error));
    }

    document.getElementById('boton_rojo').addEventListener('click', detenerTodo);
    document.getElementById('boton_verde').addEventListener('click', iniciarTodo);
});
