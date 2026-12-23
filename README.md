# LabTurno
GitHub Pages sirve la raíz de main. Abre el acceso privado en cada navegador una vez. También se puede seleccionar la copia interna desde la página inicial. La aplicación recuerda el acceso y escucha los cambios de Firestore en tiempo real. Los datos locales anteriores no se suben automáticamente.

Mantén el acceso privado fuera del repositorio. Cualquiera con el archivo puede leer y modificar registros. Usa equipos de confianza y no incluyas datos identificables de pacientes.

Compila con npm instalando firebase y esbuild y ejecutando `npx esbuild sync.js --bundle --minify --format=esm --outfile=sync-bundle.js`.
