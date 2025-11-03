<?php
// Ruta al archivo BAT
$batFile = 'ejecutarRespaldo.bat';

// Ejecutar el archivo BAT
$output = shell_exec($batFile);

// Mostrar la salida
echo "<pre>$output</pre>";

?>