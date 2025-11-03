@echo off
set password=12345
set /p "input=Introduce la contraseña: "

if "%input%"=="%password%" (
    echo Contraseña correcta.
    start "" "abrirDatos.txt"
) else (
    echo Contraseña incorrecta.
    pause
)
