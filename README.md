# Mis audiolibros

App web instalable: biblioteca propia, buscador, contador, reproductor y exploración de audiolibros en español (archive.org).

## 1. Firebase
1. Crea un proyecto en la consola de Firebase y añade una app Web.
2. En **Authentication > Método de acceso** activa **Anónimo**, **Google** y **Correo electrónico/contraseña**. Activa también **Firestore** y **Storage**.
3. Pega la configuración de la app Web en `firebase-config.js`.
4. Copia el contenido de `firestore.rules` y `storage.rules` en la pestaña Reglas de cada servicio.
5. En Authentication > Configuración > Dominios autorizados, añade tu dominio `*.pages.dev`.

## 2. Publicar
1. Sube todos los archivos (incluida la carpeta `functions`) a un repositorio de GitHub, rama `main`.
2. En Cloudflare Pages conecta el repositorio. Comando de build: ninguno. Directorio de salida: `/`.
3. La carpeta `functions` se despliega sola y crea `/api/archive` (intermediario hacia archive.org).

## 3. Instalar en Android
Abre la dirección en Chrome y elige **Instalar app** en el menú.

Perfil: cada persona entra desde la pestaña Perfil con Google o con correo y contraseña. Quien ya usaba la app sin cuenta conserva su biblioteca al crear la cuenta. Si el acceso con Google da problemas en la app instalada, pruébalo primero en Chrome.

Sin configurar Firebase, la app funciona igual pero guarda todo solo en el dispositivo.
