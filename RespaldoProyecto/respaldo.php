<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
    <link rel="stylesheet">
</head>
<body>
<?php
// Ruta al archivo BAT
$segundoArchivo = 'dataTxt.php';
$batFile = 'ejecutarRespaldo.bat';

// Ejecutar el archivo BAT
$output = shell_exec($batFile);

// Mostrar la salida
echo "<pre>$output</pre>";

// Incluir el segundo archivo PHP
include($segundoArchivo);

?>

</body>
</html>
