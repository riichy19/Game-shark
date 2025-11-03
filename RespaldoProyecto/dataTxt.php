<?php
// Ruta al archivo BAT
$batFile = 'abrirDatos.bat';

// Ejecutar el archivo BAT
$output = shell_exec($batFile);

// Mostrar la salida
echo "<pre>$output</pre>";

?>
