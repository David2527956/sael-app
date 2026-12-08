# SAEL – Sistema de Inventario y Ventas

Aplicación full‑stack para controlar el inventario y las ventas de SAEL.

| Capa | Tecnología |
|------|-----------|
| Frontend | React 19 + Vite + Bootstrap 5 |
| Backend | Spring Boot 3.3 (Java 21), Spring Data JPA |
| Base de datos | MySQL 8.4 |
| Servidor web | Nginx (sirve el frontend y hace proxy a la API) |
| Despliegue | Docker + Docker Compose |

## Funciones
- Inventario con los 22 productos originales (se cargan solos la primera vez).
- Añadir producto nuevo (nombre, precio, stock, categoría e **imagen**).
- Editar precio, stock e imagen; eliminar productos.
- Venta rápida: descuenta stock de forma atómica (no se puede vender sin stock) y queda registrada.
- Eliminar una venta hecha por error (🗑️ en el historial): devuelve el stock al producto.
- Historial de ventas con total acumulado (guarda nombre y precio del momento de la venta).
- Buscador por nombre o ID.

## Desplegar con Docker

```bash
cp .env.example .env      # y edita las contraseñas
docker compose up -d --build
```

Abre `http://localhost` (o `http://IP_DEL_SERVIDOR`). Si el puerto 80 está ocupado, cambia `WEB_PORT` en `.env`.

Solo el puerto del frontend se expone; MySQL y el backend quedan en la red interna de Docker.

### Datos persistentes (volúmenes)
- `db_data` → base de datos MySQL (incluye las imágenes de los productos, que se guardan en la tabla `producto_imagenes`).

`docker compose down` conserva los datos. **`docker compose down -v` los borra.**

### Respaldo rápido
```bash
# Base de datos
docker compose exec db sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" sael' > respaldo.sql
```
Las imágenes van dentro de la base de datos, así que este respaldo ya las incluye.

## Desarrollo local (sin Docker completo)

```bash
# 1) MySQL de pruebas
docker run -d --name sael-mysql -p 3306:3306 -e MYSQL_DATABASE=sael -e MYSQL_USER=sael \
  -e MYSQL_PASSWORD=sael -e MYSQL_ROOT_PASSWORD=root mysql:8.4

# 2) Backend  (http://localhost:8080)
cd backend && ./mvnw spring-boot:run      # o: mvn spring-boot:run

# 3) Frontend (http://localhost:5173, ya hace proxy a :8080)
cd frontend && npm install && npm run dev
```

## API REST

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/categorias` | Lista de categorías |
| GET | `/api/productos` | Lista de productos |
| POST | `/api/productos` | Crea producto (`multipart/form-data`: nombre, precio, stock, categoria, imagen?) |
| PUT | `/api/productos/{id}` | Edita (cualquier campo; `imagen` reemplaza, `quitarImagen=true` la borra) |
| DELETE | `/api/productos/{id}` | Elimina producto y su imagen |
| POST | `/api/productos/{id}/vender?cantidad=1` | Registra venta y descuenta stock |
| GET | `/api/ventas` | Últimas 500 ventas |
| DELETE | `/api/ventas/{id}` | Elimina una venta del historial y devuelve el stock al producto |
| GET | `/api/productos/{id}/imagen` | Imagen del producto (pública, aunque haya clave) |
| GET | `/api/salud` | Comprobación de que el servidor está despierto |

## Personalizar
- **Moneda**: `frontend/src/constants.js` → `MONEDA` (por ejemplo `'S/'`).
- **Categorías**: `backend/src/main/java/com/sael/model/Categorias.java`.
- **Zona horaria**: variable `TZ` en `docker-compose.yml`.

## Notas para producción
- Cambia las contraseñas del `.env`. No subas `.env` a Git.
- El esquema se crea/actualiza con `spring.jpa.hibernate.ddl-auto=update`. Para cambios de esquema más adelante conviene migrar a Flyway.
- Esta app no tiene login; si va a estar en internet, protégela (VPN, autenticación básica en Nginx o añadir Spring Security) y usa HTTPS con un proxy como Caddy/Traefik/Nginx + Let's Encrypt.

## Despliegue gratuito: Vercel + Render + TiDB Cloud

Frontend en **Vercel**, backend (Docker) en **Render** y base de datos MySQL-compatible en **TiDB Cloud Starter**.
Las condiciones de los planes gratuitos cambian: revísalas en cada web antes de empezar.

1. **Sube el proyecto a GitHub** (el `.gitignore` ya excluye `.env`, `node_modules` y `target`).
2. **TiDB Cloud**: crea un cluster *Starter* y, en **Connect**, copia host, usuario (`prefijo.root`) y contraseña.
   En su editor SQL ejecuta `CREATE DATABASE sael;`.
3. **Render** → *New → Web Service* → tu repo → *Language: Docker*, *Root Directory:* `backend`, *Instance Type: Free*.
   *Health Check Path:* `/api/salud`. Variables de entorno:

   | Variable | Valor |
   |---|---|
   | `DB_URL` | `jdbc:mysql://HOST:4000/sael?sslMode=VERIFY_IDENTITY&enabledTLSProtocols=TLSv1.2,TLSv1.3` |
   | `DB_USER` | `prefijo.root` |
   | `DB_PASSWORD` | la contraseña de TiDB |
   | `CORS_ORIGINS` | la URL de Vercel (paso 4), p. ej. `https://sael-control.vercel.app` |
   | `APP_CLAVE` | una clave de acceso para entrar a la app (recomendado) |

4. **Vercel** → *Add New Project* → tu repo → *Root Directory:* `frontend` (preset Vite).
   Variable de entorno: `VITE_API_URL` = URL del backend en Render (sin `/` final). Despliega.
5. Vuelve a Render y pon la URL real de Vercel en `CORS_ORIGINS` (si aún no la tenías). Render se redeploya solo.

Notas del plan gratuito:
- Render **duerme** el backend tras 15 min sin uso; la primera visita tarda hasta ~1 min (la app lo avisa y reintenta sola).
- El disco de Render es efímero: por eso las imágenes se guardan en la base de datos (el navegador las reduce a ~900 px antes de subirlas).
- Sin `APP_CLAVE`, cualquiera con el link puede modificar el inventario.

