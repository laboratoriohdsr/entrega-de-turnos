# LabTurno

GitHub Pages sirve la raíz de main. La app se conecta directamente a Firestore en labturno/directo/registros. El acceso es público y cualquiera puede consultar o modificar estos datos. No registrar información personal o clínica. El almacenamiento local anterior y la copia interna están separados.

Compila con npm instalando firebase y esbuild y ejecutando `npx esbuild sync.js --bundle --minify --format=esm --outfile=sync-bundle.js`.
