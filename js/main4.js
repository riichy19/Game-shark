document.addEventListener("DOMContentLoaded", function() {
    let cantidadMedusas = 0;
    let intervaloGeneracion;
    let colisionInterval; // Variable para el intervalo de colisión
    const contadorElemento = document.getElementById('contadorEsquivadas');
    const puntajeElemento = document.getElementById('puntaje'); // Elemento HTML para mostrar el puntaje
    let puntaje = 380; // Variable para llevar el puntaje

    // Función para detectar la colisión entre dos elementos
    function detectarColision(elemento1, elemento2) {
        const rect1 = elemento1.getBoundingClientRect();
        const rect2 = elemento2.getBoundingClientRect();

        return !(rect1.right < rect2.left ||
                 rect1.left > rect2.right ||
                 rect1.bottom < rect2.top ||
                 rect1.top > rect2.bottom);
    }

    colisionInterval = setInterval(() => {
        const pescado = document.getElementById('pescado');
        const medusas = document.querySelectorAll('.medusas');

        medusas.forEach(medusa => {
            if (detectarColision(pescado, medusa)) {
                alert('¡Perdiste! La medusa te ha atrapado.');
                detenerTodo(); // Detener todo al detectar la colisión
                eliminarMedusas(); // Eliminar todas las medusas
                window.location.href = `PantallaFin.html?nombre=${nombre}&puntaje=${puntaje}`;
                setTimeout(reiniciarPrograma, 1250); // Reiniciar el programa después de 1 segundo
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

        if (cantidadMedusas > 10) {
            clearInterval(intervaloGeneracion);
            clearInterval(colisionInterval);
            alert("¡Ganaste!");
            detenerTodo();
            eliminarMedusas();
            setTimeout(reiniciarPrograma, 1000);
            return;
        }

        const medusa = document.createElement("img");
        medusa.src = "img/meduza.png";
        medusa.classList.add("medusas");

        const posX = Math.random() * (dimensionesPecera.width - 90);
        medusa.style.left = posX + "px";
        medusa.style.top = "0px";

        let tamano = 30;
        medusa.style.width = tamano + "px";
        medusa.style.height = tamano + "px";

        const pecera = document.querySelector(".pecera");
        pecera.appendChild(medusa);

        cantidadMedusas++;
        contadorElemento.textContent = ` ${cantidadMedusas}`;

        // Incrementar el puntaje al esquivar una nueva medusa
        puntaje += 10;
        puntajeElemento.textContent = `Puntaje: ${puntaje}`;

        const intervalo = setInterval(() => {
            const posY = parseInt(medusa.style.top);

            if (posY < dimensionesPecera.height) {
                medusa.style.top = (posY + 4) + "px";
            } else {
                clearInterval(intervalo);
                medusa.parentNode.removeChild(medusa);
                cantidadMedusas--;
                contadorElemento.textContent = ` ${cantidadMedusas}`;
            }

            tamano += Math.sin(new Date().getTime() / 165) * 2;
            medusa.style.width = tamano + "px";
            medusa.style.height = tamano + "px";
        }, 30);
    }

    function generarMedusasAutomaticamente() {
        intervaloGeneracion = setInterval(() => {
            crearMedusa();
        }, 445);
    }

    function moverPez() {
        const image = document.getElementById('pescado');
        const container = document.querySelector('.pecera');
        const containerRect = container.getBoundingClientRect();
        let posX = containerRect.width / 2 - image.offsetWidth / 2;
        let posY = containerRect.height / 2 - image.offsetHeight / 2;
        const moveStep = 60;
        let scaleX = 1;
    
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
    
        window.addEventListener('keydown', moveImage);
        window.addEventListener('touchstart', handleTouch);
        window.addEventListener('touchmove', handleTouch);
    
        // Almacenar la referencia a moveImage para que se pueda eliminar
        return moveImage;
    }
    
    document.addEventListener('DOMContentLoaded', moverPez);
    

    let moveImage = moverPez();

    function iniciarTodo() {
        generarMedusasAutomaticamente();
        moveImage = moverPez();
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
            window.location.href = `PantallaFin.html?nombre=${nombre}&puntaje=${puntaje}`;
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

    function eliminarMedusas() {
        const medusas = document.querySelectorAll('.medusas');
        medusas.forEach(medusa => {
            medusa.parentNode.removeChild(medusa);
        });
        cantidadMedusas = 0;
        contadorElemento.textContent = ` ${cantidadMedusas}`;

        // Reiniciar el puntaje al eliminar todas las medusas
        puntaje = 0;
        puntajeElemento.textContent = `Puntaje: ${puntaje}`;
    }

    function reiniciarPrograma() {
        location.reload();
    }

    document.getElementById('boton_rojo').addEventListener('click', detenerTodo);
    document.getElementById('boton_verde').addEventListener('click', iniciarTodo);
});