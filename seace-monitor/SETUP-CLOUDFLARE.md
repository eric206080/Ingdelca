# 🚀 Configuración del Cloudflare Worker - SEACE Monitor

Esta guía te permite conectar tu app web a Notion para datos en tiempo real.

## Tiempo estimado: 10 minutos

---

## Paso 1: Crear API Key de Notion (3 min)

1. Ve a [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Click en **"+ New integration"**
3. Configura:
   - **Name:** `SEACE Monitor`
   - **Associated workspace:** `Eric Cuellar's Notion`
   - **Capabilities:** ✅ Read content (solo lectura)
4. Click **Submit**
5. **Copia el "Internal Integration Secret"** (empieza con `secret_...`)

### Conectar las bases de datos a la integración:

1. Abre cada base de datos en Notion:
   - [🎯 Oportunidades](https://app.notion.com/p/42f8354e1c7881bc9a3eebfd1622d636)
   - [📊 Historial](https://app.notion.com/p/42f8354e1c7881f496abd9b70b851f02)

2. En cada una, click en **⋯** (menú) → **Connections** → **Connect to** → Busca **"SEACE Monitor"** → Click para conectar

---

## Paso 2: Crear Cloudflare Worker (5 min)

1. Ve a [dash.cloudflare.com](https://dash.cloudflare.com) (crea cuenta gratis si no tienes)
2. En el menú izquierdo: **Workers & Pages**
3. Click **Create Worker**
4. Nombre: `seace-monitor-api`
5. Click **Deploy** (despliega el template vacío)
6. Click **Edit Code**
7. **Borra todo** y pega el contenido del archivo `worker.js`
8. Click **Deploy**

---

## Paso 3: Configurar Variables de Entorno (2 min)

1. En el Worker, ve a **Settings** → **Variables**
2. Agrega estas 3 variables:

| Variable Name | Value |
|--------------|-------|
| `NOTION_API_KEY` | `secret_xxx...` (tu API key del Paso 1) |
| `NOTION_DB_OPORTUNIDADES` | `42f8354e1c7881bc9a3eebfd1622d636` |
| `NOTION_DB_HISTORIAL` | `42f8354e1c7881f496abd9b70b851f02` |

3. Click **Save and Deploy**

---

## Paso 4: Obtener tu URL del API

Tu Worker estará disponible en:
```
https://seace-monitor-api.<tu-usuario>.workers.dev
```

### Endpoints disponibles:

| Endpoint | Descripción |
|----------|-------------|
| `/api/oportunidades` | Lista todas las oportunidades activas |
| `/api/historial` | Lista el historial de postulaciones |
| `/api/stats` | Estadísticas consolidadas |

---

## Paso 5: Actualizar la App Web

Una vez tengas la URL, actualiza el archivo `index.html`:

Busca la línea:
```javascript
const WORKER_URL = 'https://seace-monitor-api.TU-USUARIO.workers.dev';
```

Reemplaza `TU-USUARIO` con tu usuario de Cloudflare.

Luego sube el cambio a GitHub:
```bash
git add index.html
git commit -m "Conectar app a Cloudflare Worker"
git push
```

---

## ✅ Verificación

1. Abre tu Worker URL en el navegador:
   ```
   https://seace-monitor-api.<tu-usuario>.workers.dev/api/stats
   ```

2. Deberías ver un JSON con estadísticas

3. Abre tu app:
   ```
   https://ingdelca.com/seace-monitor/
   ```

4. Los datos ahora vienen de Notion en tiempo real 🎉

---

## 🔧 Troubleshooting

### "Notion API error: 401"
- Verifica que el API key esté correcto
- Asegúrate de haber conectado la integración a las bases de datos

### "Notion API error: 404"
- Verifica los IDs de las bases de datos
- Asegúrate de que la integración tenga acceso

### Los datos no se actualizan
- Limpia la caché del navegador (Ctrl+Shift+R)
- Verifica que el Worker esté deployado

---

## 📊 Límites Gratuitos de Cloudflare

- **100,000 peticiones/día** - más que suficiente
- **10ms CPU time** - muy rápido
- **Sin límite de bandwidth**

¡Tu sistema SEACE Monitor está listo! 🎉
