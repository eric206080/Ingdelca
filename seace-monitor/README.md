# SEACE Monitor - INGDELCA & IMECTEC

Sistema de monitoreo de licitaciones del SEACE para las empresas INGDELCA e IMECTEC.

## 🌐 Acceso

**App Web:** [https://eric206080.github.io/seace-monitor](https://eric206080.github.io/seace-monitor)

## 📊 Componentes del Sistema

| Componente | Ubicación | Función |
|------------|-----------|---------|
| **App Web** | GitHub Pages | Dashboard visual público |
| **Base Oportunidades** | [Notion](https://app.notion.com/p/42f8354e1c7881bc9a3eebfd1622d636) | Gestión de oportunidades |
| **Historial** | [Notion](https://app.notion.com/p/42f8354e1c7881f496abd9b70b851f02) | Registro de postulaciones |
| **Alertas** | Claude AI | Monitoreo diario automatizado |

## 🔔 Alertas Automáticas

- **Frecuencia:** Lunes a Viernes, 7:37 AM (Lima)
- **Canales:** Push notification + Email
- **Emails:** 
  - eric.cuellar@ingdelca.com
  - comercial@imectec.com

## 🏢 Empresas

### INGDELCA Ingeniería & Consultoría SAC
- RUC: 20601839513
- Especialidad: Mantenimiento electromecánico, sistemas hidráulicos

### IMECTEC Ingeniería & Proyectos SAC
- RUC: 20614996391
- Especialidad: Instalaciones eléctricas, tableros de distribución

## 📁 Estructura

```
seace-monitor/
├── index.html          # App web principal
├── data/
│   └── oportunidades.json  # Datos actualizados (futuro)
└── README.md
```

## 🔄 Flujo de Trabajo

1. **Claude AI** busca en SEACE diariamente
2. Guarda oportunidades en **Notion**
3. Envía **alertas** por push/email
4. Usuario revisa en **App Web** o **Notion**
5. Decide postular → Registra en Historial

---

**Proyecto OSCE** | Desarrollado con Claude AI
