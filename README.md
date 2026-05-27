# MangaShelf Backend

API REST con json-server para guardar colecciones de manga por usuario.

## Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/auth/register` | Crear cuenta |
| POST | `/auth/login` | Iniciar sesión |
| GET | `/collection/:userId` | Obtener colección |
| PUT | `/collection/:userId` | Guardar colección |

## Correr localmente

```bash
npm install
npm start
# API en http://localhost:3001
```

## Desplegar en Render.com

1. Sube esta carpeta a un repo de GitHub
2. Ve a [render.com](https://render.com) → New → Web Service
3. Conecta el repo
4. Configuración:
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Plan**: Free
5. Deploy

## Datos

Todo se guarda en `db.json`:
```json
{
  "users": [{ "id": "...", "username": "...", "password": "sha256..." }],
  "collections": [{ "userId": "...", "series": [...] }]
}
```
