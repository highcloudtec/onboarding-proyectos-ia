# Guía de Personalización — Onboarding IA

Cómo adaptar este sistema para un nuevo cliente en **30 minutos**.

---

## 📋 Checklist Rápido

- [ ] Cambiar marca y colores
- [ ] Reemplazar contenido legal
- [ ] Configurar proyectos y áreas
- [ ] Actualizar emails y video
- [ ] Crear infraestructura AWS
- [ ] Deploy y pruebas

---

## 🎨 1. Brand y Diseño

### Logo
**Archivo:** `frontend/assets/{cliente}-logo.png`

```bash
# Reemplazar logo
cp nuevo-logo.png frontend/assets/acme-logo.png
```

**Referencia en código:**
```jsx
// frontend/app/screens1.jsx (línea ~20)
<img src="assets/acme-logo.png" alt="ACME Corp" />
```

### Colores

**Archivo:** `frontend/app/styles.css`

```css
:root {
  --primary: #BEEA1A;      /* Verde principal → cambiar por color corporativo */
  --secondary: #2BE3DE;    /* Cyan acento → color secundario */
  --dark: #04060A;         /* Fondo oscuro → ajustar si se usa tema claro */
  --text: #E2E8F0;         /* Texto claro */
  --gray: #8B92A7;         /* Texto secundario */
}
```

**Degradados:**
```css
.grad-lime { 
  background: linear-gradient(120deg, var(--primary), var(--secondary)); 
}
```

### Tipografía

```css
:root {
  --font-main: 'Inter', system-ui, sans-serif;  /* Cambiar fuente principal */
}
```

Si usas fuente custom:
```html
<!-- En index.html, antes de </head> -->
<link href="https://fonts.googleapis.com/css2?family=TuFuente:wght@400;600;700&display=swap" rel="stylesheet">
```

---

## 📄 2. Contenido Legal

### Convenio Complementario

**Archivo:** `frontend/app/legal.jsx`

```javascript
const CONVENIO = {
  title: "Convenio Complementario al Contrato de Trabajo",
  subtitle: "Programa de Capacitación en IA",
  
  header: {
    lugar: "Buenos Aires",                    // ← Ciudad
    fecha: "1 de enero de 2027",              // ← Fecha actualizada
    empresa: {
      razon: "ACME Corporation",              // ← Razón social
      domicilio: "Av. Principal 123...",      // ← Domicilio fiscal
      cuit: "30-12345678-9",                  // ← CUIT/RUT/NIT
      representante: "Juan Pérez",            // ← Representante legal
      cargo: "CEO"
    }
  },
  
  sections: [
    {
      id: "objeto",
      h: "OBJETO",
      items: [
        "Establecer términos...",             // ← Redactar cláusulas
        "..."
      ]
    },
    // ... más secciones
  ]
};
```

### Cláusulas Resumidas

**Archivo:** `frontend/app/screens3.jsx` (línea ~12)

```javascript
const CLAUSES = [
  { 
    t: "1 · Confidencialidad", 
    b: "Toda información del programa es confidencial..." 
  },
  { 
    t: "2 · Propiedad Intelectual", 
    b: "Los desarrollos son propiedad de ACME..." 
  },
  // ... 3, 4, 5
];
```

---

## 🏢 3. Proyectos y Áreas

### Lista de Proyectos

**Archivo:** `frontend/app/screens2.jsx` (línea ~40)

```javascript
const ALL_PROJECTS = [
  { 
    n: "01", 
    name: "Proyecto Alpha", 
    icon: "zap",                              // lucide-react icon
    color: "var(--primary)", 
    desc: "Descripción breve del proyecto.",
    team: [
      { name: "María López", role: "Líder" },
      { name: "Carlos Ruiz", role: "Gestor de Cambio" }
    ]
  },
  // ... más proyectos
];
```

**Iconos disponibles:** `zap`, `brain`, `users`, `shield`, `sparkles`, `heart`, `bar-chart`, `search`

### Áreas de Negocio

**Archivo:** `frontend/app/screens3.jsx` (línea ~6)

```javascript
const AREAS = [
  "Gestión Operativa",
  "Finanzas",
  "Comercial",
  "Tecnología / TI",
  "Recursos Humanos",
  "Legal",
  "Marketing",
  // ... agregar áreas del cliente
];
```

---

## 🎥 4. Multimedia

### Video de Bienvenida

**Paso 1:** Grabar video (MP4, max 100MB, 1080p recomendado)

**Paso 2:** Generar subtítulos VTT
```vtt
WEBVTT

00:00.000 --> 00:05.000
Bienvenidos al Programa de IA de ACME.

00:05.000 --> 00:10.000
En este programa aprenderán...
```

**Paso 3:** Subir archivos
```bash
aws s3 cp video-acme.mp4 s3://acme.agentiabox.com/assets/ --profile agentiabox
aws s3 cp subtitles-es.vtt s3://acme.agentiabox.com/assets/ --profile agentiabox
```

**Paso 4:** Referenciar en código
```jsx
// frontend/app/screens1.jsx (línea ~80)
<video controls>
  <source src="assets/video-acme.mp4" type="video/mp4" />
  <track kind="subtitles" src="assets/subtitles-es.vtt" srclang="es" label="Español" default />
</video>
```

---

## 📧 5. Emails

### Configuración Base

**Archivos:**
- `backend/send-code/index.mjs` (línea 17-18)
- `backend/save-acceptance/index.mjs` (línea 21-22)

```javascript
const FROM_EMAIL = 'ACME IA <no-reply@acme.com>';    // ← Email remitente (verificado en SES)
const NOTIFY_EMAIL = 'admin@acme.com';                // ← Email admin
const RH_EMAIL = 'rrhh@acme.com';                     // ← Email RH
```

### Plantillas HTML

**Email Código de Acceso:**
`backend/send-code/index.mjs` (línea 66-156)

```javascript
const htmlBody = `
<!DOCTYPE html>
<html>
<body style="background:#FFFFFF;">  <!-- ← Cambiar fondo si cliente usa tema claro -->
  <img src="https://acme.com/logo.png" alt="ACME" style="height:50px;" />
  <h1 style="color:#0066CC;">Tu código de acceso</h1>  <!-- ← Color corporativo -->
  <div style="font-size:48px; color:#0066CC;">${code}</div>
  ...
</body>
</html>
`;
```

**Email Bienvenida + Notificación RH:** Similar en `save-acceptance/index.mjs`

---

## ☁️ 6. Infraestructura AWS

### Nombres de Recursos

**Patrón:** `{cliente}-{recurso}`

```bash
# Variables de entorno para scripts
export CLIENT_NAME="acme"
export REGION="us-east-1"
export DOMAIN="acme.agentiabox.com"
```

### S3 Buckets

```bash
# Frontend
aws s3 mb s3://${DOMAIN} --profile agentiabox --region ${REGION}

# Firmas digitales
aws s3 mb s3://${CLIENT_NAME}-legal-signatures --profile agentiabox --region ${REGION}
```

### DynamoDB Tables

**Archivo:** `backend/create-tables.sh` (crear este archivo)

```bash
#!/bin/bash
CLIENT="acme"

# Códigos de acceso
aws dynamodb create-table \
  --table-name ${CLIENT}-access-codes \
  --attribute-definitions AttributeName=codeId,AttributeType=S \
  --key-schema AttributeName=codeId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --profile agentiabox

# Configurar TTL
aws dynamodb update-time-to-live \
  --table-name ${CLIENT}-access-codes \
  --time-to-live-specification "Enabled=true, AttributeName=ttl" \
  --profile agentiabox

# Sesiones
aws dynamodb create-table \
  --table-name ${CLIENT}-sessions \
  --attribute-definitions AttributeName=sessionToken,AttributeType=S \
  --key-schema AttributeName=sessionToken,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --profile agentiabox

# Aceptaciones
aws dynamodb create-table \
  --table-name ${CLIENT}-acceptances \
  --attribute-definitions AttributeName=acceptanceId,AttributeType=S \
  --key-schema AttributeName=acceptanceId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --profile agentiabox

# Logs
aws dynamodb create-table \
  --table-name ${CLIENT}-access-logs \
  --attribute-definitions AttributeName=logId,AttributeType=S \
  --key-schema AttributeName=logId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --profile agentiabox
```

### Lambdas

**Actualizar nombres de tabla en cada Lambda:**

```javascript
// backend/*/index.mjs
const TABLE_NAME = 'acme-access-codes';      // ← Cambiar "coris" por "acme"
const SESSIONS_TABLE = 'acme-sessions';
const ACCEPTANCES_TABLE = 'acme-acceptances';
const ACCESS_LOGS_TABLE = 'acme-access-logs';
const SIGNATURES_BUCKET = 'acme-legal-signatures';
```

**Deploy:**
```bash
cd backend/send-code
zip -r lambda.zip index.mjs node_modules
aws lambda create-function \
  --function-name acme-send-access-code \
  --runtime nodejs20.x \
  --role arn:aws:iam::123456789:role/lambda-dynamodb-ses \
  --handler index.handler \
  --zip-file fileb://lambda.zip \
  --timeout 10 \
  --profile agentiabox

# Repetir para verify-code, log-access, save-acceptance
```

### API Gateway

```bash
aws apigateway create-rest-api --name acme-onboarding-api --profile agentiabox
# ... configurar recursos, métodos, CORS, deploy
```

**URLs de ejemplo:**
- `POST /api/send-code`
- `POST /api/verify-code`
- `POST /api/log-access`
- `POST /api/save-acceptance`

---

## 🧪 7. Pruebas

### 1. Generar código de prueba

```bash
aws lambda invoke \
  --function-name acme-send-access-code \
  --payload '{"email":"test@acme.com","name":"Test User"}' \
  --profile agentiabox \
  /tmp/response.json

cat /tmp/response.json
```

### 2. Verificar email

Revisar bandeja de `test@acme.com` → debe llegar email con código de 6 dígitos.

### 3. Probar flujo completo

1. Abrir `https://acme.agentiabox.com`
2. Ingresar email + código
3. Ver video de bienvenida
4. Explorar proyectos
5. Aceptar convenio
6. Completar formulario
7. Firmar digitalmente
8. Verificar email de confirmación
9. Verificar notificación a RH

### 4. Validar base de datos

```bash
# Ver códigos generados
aws dynamodb scan --table-name acme-access-codes --profile agentiabox

# Ver registros completados
aws dynamodb scan --table-name acme-acceptances --profile agentiabox

# Ver firma en S3
aws s3 ls s3://acme-legal-signatures/signatures/ --profile agentiabox
```

---

## 📊 8. Envío Masivo de Códigos

### Crear lista de participantes

**Archivo:** `participantes-acme.json`

```json
[
  {"name": "María López", "email": "maria.lopez@acme.com", "proyecto": "Alpha"},
  {"name": "Carlos Ruiz", "email": "carlos.ruiz@acme.com", "proyecto": "Beta"},
  ...
]
```

### Script de envío

```python
import json
import subprocess
import time

with open('participantes-acme.json', 'r') as f:
    participantes = json.load(f)

for p in participantes:
    payload = json.dumps({'email': p['email'], 'name': p['name']})
    
    subprocess.run([
        'aws', 'lambda', 'invoke',
        '--function-name', 'acme-send-access-code',
        '--payload', payload,
        '--profile', 'agentiabox',
        '--cli-binary-format', 'raw-in-base64-out',
        '/tmp/response.json'
    ])
    
    print(f"✓ {p['name']} ({p['email']})")
    time.sleep(0.5)  # Evitar rate limit SES

print(f"\n✅ {len(participantes)} códigos enviados")
```

---

## 🔄 9. Actualización de Contenido

### Deploy rápido (solo frontend)

```bash
cd frontend
bash deploy.sh
```

### Deploy backend (después de cambios en Lambdas)

```bash
cd backend
bash deploy-all.sh
```

### Invalidar caché CloudFront

```bash
aws cloudfront create-invalidation \
  --distribution-id E123EXAMPLE \
  --paths "/*" \
  --profile agentiabox
```

---

## ✅ Checklist Final

- [ ] Logo y colores actualizados
- [ ] Convenio legal revisado por Legal del cliente
- [ ] Proyectos y áreas configurados
- [ ] Video de bienvenida subido con subtítulos
- [ ] Emails verificados en SES
- [ ] Infraestructura AWS creada
- [ ] Lambdas deployadas y funcionando
- [ ] API Gateway configurado con CORS
- [ ] Frontend deployado en S3+CloudFront
- [ ] Prueba completa de flujo end-to-end
- [ ] Script de envío masivo probado con 2-3 usuarios
- [ ] Documentación interna actualizada

---

**Tiempo estimado:** 30-45 minutos (asumiendo infraestructura AWS base ya configurada)

**Contacto soporte:** comercial@highcloudtec.com
