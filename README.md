# LabTurno

Aplicación estática del laboratorio. Para publicarla desde GitHub Pages selecciona Settings → Pages → Deploy from a branch → main → / (root) y guarda.

La configuración pública de Firebase se encuentra en firebase-config.js. El módulo compilado firebase-init.js inicializa registros-hdsr. Los registros se guardan en el navegador y no se sincronizan entre equipos. Exporta los formatos antes de borrar los datos del sitio. No subas archivos diligenciados al repositorio.

Para desarrollo local, ejecuta `python -m http.server 3000` y abre http://localhost:3000/. Si cambia la configuración, instala firebase y esbuild con npm y ejecuta `npx esbuild firebase-config.js --bundle --minify --format=esm --outfile=firebase-init.js`.
