# Onboarding Proyectos IA — AgentiaBox

Sistema completo de onboarding para programas de capacitación en Inteligencia Artificial, desarrollado por **AgentiaBox** (HighCloudTec SAS).

## 📋 Descripción

Portal web passwordless con registro legal, firma digital y gestión de participantes para programas de transformación con IA. Sistema reutilizable para múltiples clientes y proyectos.

**Cliente inicial:** Coris LATAM — Programa de Construcción IA (2026)

---

## 🏗️ Arquitectura

### Frontend
- **Stack:** HTML5 + React (JSX vía Babel browser) + CSS3
- **Hosting:** S3 + CloudFront
- **Autenticación:** Passwordless con códigos de 6 dígitos (válidos 7 días)
- **Características:**
  - 8 pantallas de flujo completo
  - Firma digital canvas HTML5
  - Video de bienvenida con subtítulos
  - Revelado progresivo de equipos
  - Certificado descargable
  - Diseño responsive (mobile-first)

### Backend (AWS Serverless)
- **4 Lambdas Node.js:**
  1. `send-code` — Genera y envía códigos de acceso vía SES
  2. `verify-code` — Valida códigos y crea sesión
  3. `log-access` — Registra eventos de acceso
  4. `save-acceptance` — Guarda convenio legal + firma digital en S3

- **3 Tablas DynamoDB:**
  - `coris-access-codes` — Códigos temporales con TTL
  - `coris-sessions` — Sesiones activas
  - `coris-acceptances` — Registros legales completos
  - `coris-access-logs` — Auditoría de accesos

- **S3 Buckets:**
  - `coris.agentiabox.com` — Frontend (público vía CloudFront)
  - `coris-legal-signatures` — Firmas digitales (privado, AES256)

- **API Gateway:** REST API con CORS habilitado

- **SES:** Emails transaccionales
  - Código de acceso (al participante)
  - Confirmación de registro (al participante)
  - Notificación RH (con firma digital incrustada)

---

## 📂 Estructura del Proyecto

```
onboarding-ia-agentiabox/
├── frontend/
│   ├── app/
│   │   ├── main.jsx              # Orquestador principal
│   │   ├── screens1.jsx          # Pantallas 1-3: Inicio, Video, Proyectos
│   │   ├── screens2.jsx          # Pantallas 4-5: Equipos, Confidencialidad
│   │   ├── screens3.jsx          # Pantallas 6-8: Legal, Formulario, Éxito
│   │   ├── legal.jsx             # Contenido del convenio legal
│   │   ├── ui.jsx                # Componentes UI reutilizables
│   │   ├── background.jsx        # Fondo animado
│   │   ├── styles.css            # Estilos desktop
│   │   └── mobile.css            # Estilos mobile
│   ├── assets/
│   │   ├── coris-latam-logo.png
│   │   └── video-bienvenida.mp4
│   ├── lib/
│   │   ├── react.production.min.js
│   │   └── babel-standalone.min.js
│   ├── index.html                # Landing completo (single-file)
│   └── deploy.sh                 # Script de deploy a S3+CloudFront
│
├── backend/
│   ├── send-code/
│   │   ├── index.mjs
│   │   └── package.json
│   ├── verify-code/
│   │   ├── index.mjs
│   │   └── package.json
│   ├── log-access/
│   │   ├── index.mjs
│   │   └── package.json
│   ├── save-acceptance/
│   │   ├── index.mjs
│   │   └── package.json
│   ├── deploy-all.sh             # Deploy todas las Lambdas
│   ├── create-iam-role.sh        # Crear rol IAM con permisos
│   └── README.md                 # Instrucciones backend
│
├── docs/
│   ├── SETUP.md                  # Guía de instalación completa
│   ├── CUSTOMIZATION.md          # Cómo adaptar para otro cliente
│   ├── ARCHITECTURE.md           # Diagramas y decisiones técnicas
│   └── MANUAL_USUARIO.md         # Manual para administradores
│
├── templates/
│   ├── email-codigo-acceso.html  # Template email código
│   ├── email-bienvenida.html     # Template email confirmación
│   └── email-notificacion-rh.html # Template notificación RH
│
└── README.md                     # Este archivo
```

---

## 🚀 Deploy Rápido

### Prerequisitos
- Cuenta AWS con permisos de administrador
- AWS CLI configurado
- Dominio verificado en SES
- Node.js 20+ (para Lambdas)

### 1. Frontend

```bash
cd frontend
bash deploy.sh
```

El script:
1. Hace sync de archivos a S3
2. Marca JSX con `no-cache` para hot-reload
3. Invalida caché de CloudFront

### 2. Backend

```bash
cd backend
bash create-iam-role.sh      # Solo primera vez
bash deploy-all.sh
```

Crea:
- Tablas DynamoDB con TTL
- 4 Lambdas con SDK v3
- API Gateway con CORS
- Bucket S3 para firmas

### 3. Configuración

Editar variables en cada Lambda:
- `TABLE_NAME` → Nombre de las tablas DynamoDB
- `FROM_EMAIL` → Email verificado en SES
- `NOTIFY_EMAIL` → Email para notificaciones
- `RH_EMAIL` → Email del área de RH

---

## 🎨 Personalización para Nuevo Cliente

Ver `docs/CUSTOMIZATION.md` para guía completa. Resumen:

1. **Brand:**
   - Logo → `assets/`
   - Colores → Variables CSS en `styles.css`
   - Nombre empresa → `legal.jsx`

2. **Contenido:**
   - Video → `assets/video-bienvenida.mp4`
   - Proyectos → `screens2.jsx` (array `ALL_PROJECTS`)
   - Áreas → `screens3.jsx` (array `AREAS`)
   - Convenio legal → `legal.jsx` (objeto `CONVENIO`)

3. **Infraestructura:**
   - Bucket S3 → `{cliente}.agentiabox.com`
   - Lambdas → `{cliente}-{funcion}`
   - Tablas → `{cliente}-{tabla}`

---

## 📊 Métricas y Monitoreo

### DynamoDB
- `coris-access-codes` — Códigos activos (auto-eliminación por TTL)
- `coris-acceptances` — Registros completados

### CloudWatch
- Logs de cada Lambda
- Métricas de invocaciones, errores, duración

### S3
- Firmas digitales encriptadas (AES256)
- Backup automático con versionado

---

## 🔐 Seguridad

- ✅ Códigos de acceso con TTL de 7 días
- ✅ Firmas digitales almacenadas en S3 privado con encriptación
- ✅ Validación de sesión en cada endpoint
- ✅ CORS configurado solo para dominios autorizados
- ✅ Emails normalizados a minúsculas (previene duplicados)
- ✅ Geolocalización de IP para auditoría
- ✅ Logs completos de acceso y eventos

---

## 📧 Flujo de Emails

### 1. Código de Acceso
**Trigger:** Lambda `send-code`  
**Para:** Participante  
**Contenido:** Código 6 dígitos + link directo con auto-fill  
**Validez:** 7 días

### 2. Confirmación de Registro
**Trigger:** Lambda `save-acceptance`  
**Para:** Participante  
**Contenido:** ID de registro + mensaje de bienvenida

### 3. Notificación RH
**Trigger:** Lambda `save-acceptance`  
**Para:** RH + Admin  
**Contenido:** Datos completos + firma digital (imagen incrustada)

---

## 📈 Estadísticas Coris LATAM (Jun 2026)

- **Total participantes:** 16
- **Completados:** 15/16 (94%)
- **Proyectos:** 8 (ARIA, AuditorIA, Coris Mind, Coris Match, Doctor IA, Claudio, GAPP, Coris Smart Flow 360°)
- **Firmas digitales:** 15 almacenadas en S3
- **Emails enviados:** 51 (códigos + confirmaciones + notificaciones)

---

## 🛠️ Stack Tecnológico

**Frontend:**
- React 18 (sin build, Babel browser)
- CSS3 custom properties
- Canvas API (firma digital)
- HTML5 video con subtítulos VTT

**Backend:**
- Node.js 20.x
- AWS SDK v3 (@aws-sdk/*)
- Lambda con async/await
- DynamoDB con expresiones condicionales

**DevOps:**
- AWS S3 + CloudFront
- API Gateway REST
- SES con templates HTML
- IAM roles con permisos mínimos

---

## 📝 Licencia

Propiedad de **AgentiaBox** (HighCloudTec SAS).  
Uso exclusivo para clientes de AgentiaBox bajo contrato de servicios.

---

## 👤 Autor

**Oscar Ocampo**  
Director de Consultoría — HighCloudTec SAS  
Email: comercial@highcloudtec.com  
Proyecto: AgentiaBox

---

## 🔗 Referencias

- Portal Coris: https://coris.agentiabox.com
- Documentación AWS Lambda: https://docs.aws.amazon.com/lambda/
- React sin build: https://react.dev/reference/react-dom/client/createRoot
- Canvas API: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API
