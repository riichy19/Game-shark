<?php

function divide_sql_file($file_path, $output_dir) {
    // Leer el contenido del archivo SQL
    $sql_content = file_get_contents($file_path);
    if ($sql_content === false) {
        die("Error al leer el archivo SQL.");
    }

    // Calcular el tamaño total en bits del contenido
    $total_bits = strlen($sql_content) * 8;

    // Convertir el tamaño total a binario
    $binary_content = decbin($total_bits);

    // Obtener el negativo del binario sin sumarle 1
    $negative_binary_content = '';
    for ($i = 0; $i < strlen($binary_content); $i++) {
        $negative_binary_content .= $binary_content[$i] === '0' ? '1' : '0';
    }

    // Calcular el tamaño de cada parte
    $file_size = strlen($sql_content);
    $part_size = ceil($file_size / 3);

    // Crear las partes
    $part1 = substr($sql_content, 0, $part_size);
    $part2 = substr($sql_content, $part_size, $part_size);
    $part3 = substr($sql_content, 2 * $part_size);

    // Guardar las partes 
    $base_name = basename($file_path, ".sql");
    $output_files = [
        $output_dir . DIRECTORY_SEPARATOR . $base_name . "_part1.sql",
        $output_dir . DIRECTORY_SEPARATOR . $base_name . "_part2.sql",
        $output_dir . DIRECTORY_SEPARATOR . $base_name . "_part3.sql",
    ];

    file_put_contents($output_files[0], $part1);
    file_put_contents($output_files[1], $part2);
    file_put_contents($output_files[2], $part3);

    // Imprimir  bits en binario y su negativo
    echo "Número total de bits:\n" . $total_bits . "\n";
    echo "Número total de bits en binario:\n" . $binary_content . "\n";
    echo "Negativo del binario:\n" . $negative_binary_content . "\n";

    echo "Archivo dividido en 3 partes:\n";
    echo "Parte 1: " . $output_files[0] . "\n";
    echo "Parte 2: " . $output_files[1] . "\n";
    echo "Parte 3: " . $output_files[2] . "\n";
}

// Definir la ruta del archivo SQL y el directorio de salida
$sql_file = 'C:\\Users\\eduar\\Desktop\\BaseYeye\\respaldito.sql';  //  ruta de archivo SQL
$output_directory = 'C:\\Users\\eduar\\Desktop\\BaseYeye\\DIVISION\\';  // ruta  de salida

// Crear el directorio de salida si no existe
if (!file_exists($output_directory)) {
    mkdir($output_directory, 0777, true);
}

// Llamar a la función para dividir 
divide_sql_file($sql_file, $output_directory);

?>
