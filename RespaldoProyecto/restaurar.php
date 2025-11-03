<?php

function merge_sql_files($input_dir, $output_file) {
    // Leer el contenido de las tres partes
    $part1_path = $input_dir . DIRECTORY_SEPARATOR . "respaldito_part1.sql";
    $part2_path = $input_dir . DIRECTORY_SEPARATOR . "respaldito_part2.sql";
    $part3_path = $input_dir . DIRECTORY_SEPARATOR . "respaldito_part3.sql";

    $part1_content = file_get_contents($part1_path);
    $part2_content = file_get_contents($part2_path);
    $part3_content = file_get_contents($part3_path);

    if ($part1_content === false || $part2_content === false || $part3_content === false) {
        die("Error al leer una de las partes del archivo SQL.");
    }

    // Concatenar el contenido de las tres partes
    $merged_content = $part1_content . $part2_content . $part3_content;

    // Guardar el archivo unido en la carpeta de salida
    file_put_contents($output_file, $merged_content);

    // Calcular el tamaño total en bits del contenido
    $total_bits = strlen($merged_content) * 8;

    // Convertir el tamaño total a binario
    $binary_content = decbin($total_bits);

    // Obtener el negativo del binario sin sumarle 1
    $negative_binary_content = '';
    for ($i = 0; $i < strlen($binary_content); $i++) {
        $negative_binary_content .= $binary_content[$i] === '0' ? '1' : '0';
    }

    // Imprimir bits en binario y su negativo
    echo "Número total de bits:\n" . $total_bits . "\n";
    echo "Número total de bits en binario:\n" . $binary_content . "\n";
    echo "Negativo del binario:\n" . $negative_binary_content . "\n";

    echo "Archivo unido guardado en: " . $output_file . "\n";
}

// Definir la carpeta de entrada y el archivo de salida
$input_directory = 'C:\\Users\\eduar\\Desktop\\BaseYeye\\DIVISION';  // ruta de tu carpeta de entrada
$output_file = 'C:\\Users\\eduar\\Desktop\\BaseYeye\\RESTAURAR\\restauracion.sql';  // ruta por la ruta de tu archivo de salida

// Crear el directorio de salida si no existe
$output_directory = dirname($output_file);
if (!file_exists($output_directory)) {
    mkdir($output_directory, 0777, true);
}

// Llamar a la función para unir los archivos SQL
merge_sql_files($input_directory, $output_file);

?>
