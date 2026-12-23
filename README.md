# LabTurno

GitHub Pages sirve la raíz de main. La pantalla inicial conserva los registros locales en el navegador. El botón Sincronizar abre el espacio independiente de Firestore con Google. No importa el historial local. Para volver a los datos locales, pulsa Salir o regresa al enlace principal.

Se requiere activar Google en Firebase Authentication, autorizar laboratoriohdsr.github.io y configurar permisos de Firestore para la colección labturno. Los datos se organizan por mes y se verifica la versión de configuración en cada transacción. Un borrador abierto requiere revisión cuando llegan cambios.

Para probar, ejecuta `python -m http.server 3000`. Instala firebase y esbuild mediante npm y ejecuta `npx esbuild sync.js --bundle --minify --format=esm --outfile=sync-bundle.js` después de cambiar sync.js o firebase-config.js. No subas archivos diligenciados al repositorio.
