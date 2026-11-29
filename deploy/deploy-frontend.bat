@echo off
REM Ejecutar en cmd dentro de la carpeta del frontend.
set IP_EC2=34.202.82.66
set KEY=C:\Users\axelw\Downloads\ensayo.pem

call npm install
call npm run build
ssh -i %KEY% ubuntu@%IP_EC2% "rm -rf /home/ubuntu/dist"
scp -i %KEY% -r dist ubuntu@%IP_EC2%:/home/ubuntu/dist
ssh -i %KEY% ubuntu@%IP_EC2% "sudo rm -rf /var/www/html/* && sudo cp -r /home/ubuntu/dist/* /var/www/html/ && sudo chown -R www-data:www-data /var/www/html && sudo chmod -R 755 /var/www/html"
echo Listo. Abre http://%IP_EC2%
