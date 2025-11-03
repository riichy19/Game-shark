const express = require('express');
const mysql = require('mysql');
const bodyParser = require('body-parser');
const cors = require('cors');
const WebSocket = require('ws');
const app = express();

app.use(bodyParser.json());
app.use(cors());
app.use(express.static('public'));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '12345',
    database: 'guillen5',
    port: 3307
});

db.connect(err => {
    if (err) {
        console.error('Error al conectar a la base de datos:', err);
        return;
    }
    console.log('Conectado a la base de datos');
});

const wss = new WebSocket.Server({ noServer: true });

wss.on('connection', (ws) => {
    ws.on('message', (message) => {
        console.log('Received:', message);
    });

    // Enviar las puntuaciones iniciales al cliente conectado
    db.query('SELECT * FROM partidas ORDER BY puntaje DESC', (err, results) => {
        if (err) {
            console.error('Error al seleccionar las puntuaciones:', err);
        } else {
            ws.send(JSON.stringify(results));
        }
    });

    ws.send(JSON.stringify({ message: 'Connected to WebSocket server' }));
});

const server = app.listen(3000, () => {
    console.log(`Servidor corriendo en http://localhost:3000`);
});

server.on('upgrade', (request, socket, head) => {
    wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
    });
});

// Nueva ruta para validar usuario
app.post('/validar-usuario', (req, res) => {
    const { nombre } = req.body;

    const querySelect = 'SELECT * FROM partidas WHERE Nombre = ? ORDER BY puntaje DESC LIMIT 1';

    db.query(querySelect, [nombre], (err, results) => {
        if (err) {
            console.error('Error al seleccionar el usuario:', err);
            res.status(500).send('Error al validar el usuario');
            return;
        }

        if (results.length > 0) {
            const puntaje = results[0].puntaje;
            const nivel = determinarNivel(puntaje);
            res.json({ nivel });
        } else {
            res.json({ nivel: 1 });
        }
    });
});

// Ruta para guardar la puntuación
app.post('/guardar-puntuacion', (req, res) => {
    const { nombre, puntaje } = req.body;
    const partida = determinarPartida(puntaje);
    const nivel = determinarNivel(puntaje);

    const querySelect = 'SELECT * FROM partidas WHERE Nombre = ?';
    const queryUpdate = 'UPDATE partidas SET puntaje = ?, partida = ?, nivel = ? WHERE Nombre = ?';
    const queryInsert = 'INSERT INTO partidas (Nombre, partida, puntaje, nivel) VALUES (?, ?, ?, ?)';

    db.query(querySelect, [nombre], (err, results) => {
        if (err) {
            console.error('Error al seleccionar la puntuación:', err);
            res.status(500).send('Error al guardar la puntuación');
            return;
        }

        if (results.length > 0) {
            // El nombre ya existe, actualizar el puntaje si el nuevo es mayor
            if (results[0].puntaje < puntaje) {
                db.query(queryUpdate, [puntaje, partida, nivel, nombre], (err, result) => {
                    if (err) {
                        console.error('Error al actualizar la puntuación:', err);
                        res.status(500).send('Error al guardar la puntuación');
                        return;
                    }
                    res.json({ actualizado: true });
                });
            } else {
                res.json({ actualizado: false });
            }
        } else {
            // El nombre no existe, insertar nueva puntuación
            db.query(queryInsert, [nombre, partida, puntaje, nivel], (err, result) => {
                if (err) {
                    console.error('Error al insertar la puntuación:', err);
                    res.status(500).send('Error al guardar la puntuación');
                    return;
                }
                res.json({ actualizado: false });
            });
        }
    });
});


app.get('/obtener-puntuaciones', (req, res) => {
    const querySelect = 'SELECT * FROM partidas ORDER BY puntaje DESC';

    db.query(querySelect, (err, results) => {
        if (err) {
            console.error('Error al seleccionar las puntuaciones:', err);
            res.status(500).send('Error al obtener las puntuaciones');
            return;
        }
        res.json(results);
    });
});

function determinarNivel(puntaje) {
    if (puntaje <= 100) {
        return 1;
    } else if (puntaje <= 180) {
        return 2;
    } else if(puntaje <= 280){
        return 3;
    } else if(puntaje <= 800){
        return 4;
    } else {
        return 4;
    }
}

function determinarPartida(puntaje) {
    if (puntaje <= 100) {
        return 'Comer peces';
    } else if (puntaje <= 180) {
        return 'Matar sharks';
    } else if (puntaje <= 280) {
        return 'SUBMARINO';
    }else if (puntaje <= 800) {
        return 'Esquivar medusas';
    }else {
        return 'Esquivar medusas';
    }
}
