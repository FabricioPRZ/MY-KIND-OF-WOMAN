# My Kind of Woman

Álbum y libro en HTML, CSS y JavaScript, sin dependencias de ejecución.

## Vista previa

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Abre `http://127.0.0.1:4173`. El lector se muestra dentro de la sección del libro.

## Libro

- El original está en `content/manuscrito.md`. Para actualizar `book.js`, ejecuta `python3 scripts/build_book.py`.
- `reader.js` distribuye el texto según las dimensiones reales de las hojas y la tipografía. Los saltos pueden cambiar según el dispositivo; el contenido no se recorta.
- `reader.css` define la altura fija de las hojas: 660 px en escritorio, 570 px en móvil y 550 px en pantallas de hasta 360 px. Aumentar la letra crea más páginas sin aumentar esa altura.
- Los resaltados, separadores, notas y posición se vinculan a párrafos y posiciones de texto. Se conservan al redistribuir las páginas. Las marcas de la versión anterior se migran automáticamente sin borrar su copia original.
- Los datos se guardan en el navegador. El índice permite descargar y restaurar respaldos; no hay sincronización automática entre dispositivos.
- El giro utiliza Web Animations API durante 280 ms. Las pulsaciones rápidas cancelan el giro anterior. La navegación por teclado y la preferencia de movimiento reducido cambian la página directamente.

## Pruebas

```sh
npm ci
npx playwright install chromium
npm test
```

Las pruebas comprueban la integridad del manuscrito, la galería, la paginación sin pérdida de texto, alturas fijas, anchos de 320 a 1440 px, letra grande, resaltados entre hojas, respaldos, migración, guardado local y animación.

## Bienvenida y contrato

La entrada muestra los lirios y el botón «Abrir». Después aparece el contrato completo, con la firma original de Fabricio y un lienzo para firmar con dedo, ratón o lápiz. También se puede firmar escribiendo el nombre. Se puede entrar sin firmar y volver al contrato desde el pie de página.

- Fuente: `Nuestro_primer_contrato.md`. Firma de Fabricio: `draw-signature.png`. Ejecuta `npm run build:contract` al actualizarlos; genera `contract.js` con el texto y la imagen original incrustada.
- La firma de ella y su fecha se conservan en localStorage, asociadas a la versión del contrato. Cambiar el texto requiere una nueva firma. No se envía la firma a un servidor.
- «Descargar contrato firmado» crea un HTML autónomo con ambas firmas, que puede abrirse sin conexión e imprimirse o guardarse como PDF desde el navegador.
- Borrar los datos del navegador elimina la firma local. Si el almacenamiento está bloqueado, la página lo indica y permite descargar la copia durante esa visita.

## Música y nuevos recuerdos

La canción configurada es `cancion.mp3`. Para cambiarla, coloca el archivo de audio en la raíz y ejecuta `npm run build:music`. Si hay varios, selecciona uno con `python3 scripts/build_music.py 'nombre del archivo.mp3'`. Sin un archivo configurado, el reproductor permanece oculto. No se descarga música de servicios externos.

La reproducción comienza con el gesto de pulsar «Abrir», sujeto a los permisos del navegador. El reproductor permite pausar y ajustar el volumen, recuerda esa preferencia y pausa al abrir Spotify o reproducir el video. Algunos teléfonos controlan el volumen con sus botones físicos.

«Para cuando me extrañes» muestra frases extraídas del manuscrito y enlaza a sus capítulos. El álbum también permite abrir un recuerdo al azar entre las fotos del filtro actual.

Las pruebas adicionales cubren el contrato íntegro, firma táctil y giro de pantalla, guardado y recuperación, exportación autónoma, audio con un archivo de prueba y diseños de 320, 390, 768 y 1440 px. La emulación no sustituye una revisión en el teléfono real, especialmente para Safari, el teclado y el volumen.
