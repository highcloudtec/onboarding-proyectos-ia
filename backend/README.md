# Backend Coris IA Program

Sistema completo de autenticación passwordless, logging y registro legal para el Programa de Construcción IA de Coris LATAM.

## Arquitectura

```
Usuario → Frontend (Next.js) → API Routes → Lambdas → DynamoDB/SES/S3
```

### Flujo de autenticación (passwordless)

1. **Usuario ingresa email** → Frontend llama `coris-send-access-code`
2. **Lambda genera código 6 dígitos** → Guarda en DynamoDB con TTL 10 min → Envía email vía SES
3. **Usuario ingresa código** → Frontend llama `coris-verify-access-code`
4. **Lambda valida código** → Crea sesión (24h TTL) → Registra log de acceso → Notifica a comercial@agentiabox.com
5. **Frontend recibe sessionToken** → Lo usa en todas las llamadas siguientes

### Lambdas

| Función | Propósito | Input | Output |
|---------|-----------|-------|--------|
| **coris-send-access-code** | Envía código de acceso por email | `{email, name}` | `{codeId, expiresAt}` |
| **coris-verify-access-code** | Valida código y crea sesión | `{codeId, code, metadata}` | `{sessionToken, user}` |
| **coris-log-access** | Registra eventos de navegación | `{sessionToken, eventType, data, metadata}` | `{logId}` |
| **coris-save-acceptance** | Guarda aceptación legal + firma | `{sessionToken, formData, metadata}` | `{acceptanceId}` |

### Tablas DynamoDB

| Tabla | Key | TTL | Propósito |
|-------|-----|-----|-----------|
| **coris-access-codes** | codeId | 10 min | Códigos de acceso temporales |
| **coris-sessions** | sessionToken | 24h | Sesiones activas |
| **coris-access-logs** | logId | No | Logs de acceso y eventos |
| **coris-acceptances** | acceptanceId | No | Aceptaciones legales |

### S3 Bucket

- **coris-legal-signatures** — Firmas digitales encriptadas (AES256), versionado habilitado

---

## Deploy

### Paso 1: Crear IAM Role

```bash
cd backend
./create-iam-role.sh
```

Crea:
- Role: `lambda-coris-backend`
- Policy: `coris-lambda-policy` (DynamoDB, SES, S3, CloudWatch Logs)

### Paso 2: Crear infraestructura y deployar Lambdas

```bash
./deploy-all.sh
```

Ejecuta:
1. CloudFormation stack → crea 4 tablas DynamoDB + bucket S3
2. Deploy de 4 Lambdas (Node.js 22.x)
3. Configuración de permisos

**Tiempo estimado:** 3-5 minutos

### Paso 3: Verificar email en SES

```bash
aws sesv2 create-email-identity \
  --email-identity no-reply@agentiabox.com \
  --profile agentiabox
```

Si SES está en sandbox, verificar también emails de destino:
```bash
aws sesv2 create-email-identity \
  --email-identity comercial@agentiabox.com \
  --profile agentiabox
```

---

## Testing

### Enviar código de acceso

```bash
aws lambda invoke \
  --function-name coris-send-access-code \
  --payload '{"email":"test@example.com","name":"Test User"}' \
  --profile agentiabox \
  --cli-binary-format raw-in-base64-out \
  /tmp/response.json && cat /tmp/response.json
```

### Verificar código

```bash
# Usar codeId de la respuesta anterior
aws lambda invoke \
  --function-name coris-verify-access-code \
  --payload '{"codeId":"abc123","code":"123456","metadata":{"ip":"1.2.3.4","userAgent":"Test"}}' \
  --profile agentiabox \
  --cli-binary-format raw-in-base64-out \
  /tmp/response.json && cat /tmp/response.json
```

### Registrar evento

```bash
aws lambda invoke \
  --function-name coris-log-access \
  --payload '{"sessionToken":"TOKEN_AQUI","eventType":"PAGE_VIEW","data":{"screen":"roadmap"},"metadata":{"ip":"1.2.3.4"}}' \
  --profile agentiabox \
  --cli-binary-format raw-in-base64-out \
  /tmp/response.json && cat /tmp/response.json
```

---

## Integración con Next.js

### API Routes a crear en Next.js

```typescript
// app/api/auth/send-code/route.ts
export async function POST(req: Request) {
  const { email, name } = await req.json();
  
  const lambda = new LambdaClient({ region: 'us-east-1' });
  const response = await lambda.send(new InvokeCommand({
    FunctionName: 'coris-send-access-code',
    Payload: JSON.stringify({ email, name })
  }));
  
  return Response.json(JSON.parse(Buffer.from(response.Payload).toString()));
}
```

```typescript
// app/api/auth/verify-code/route.ts
export async function POST(req: Request) {
  const { codeId, code } = await req.json();
  
  // Obtener metadata de headers
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip');
  const userAgent = req.headers.get('user-agent');
  
  // Geolocalización (opcional, usar API ipapi.co)
  const geoRes = await fetch(`https://ipapi.co/${ip}/json/`);
  const geo = await geoRes.json();
  
  const lambda = new LambdaClient({ region: 'us-east-1' });
  const response = await lambda.send(new InvokeCommand({
    FunctionName: 'coris-verify-access-code',
    Payload: JSON.stringify({ codeId, code, metadata: { ip, userAgent, geo } })
  }));
  
  return Response.json(JSON.parse(Buffer.from(response.Payload).toString()));
}
```

Similar para `/api/log` y `/api/acceptance/submit`.

---

## Template de Email (SES)

El email de código usa diseño HTML responsive con:
- **Header:** Logo Coris IA + título del programa
- **Código:** Número de 6 dígitos con font monospace, tamaño grande, color lima neón con glow
- **Metadata:** Validez 10 min, email asociado, confidencialidad
- **CTA:** Botón "Ingresar al Programa →" link a coris.agentiabox.com
- **Footer:** Branding Coris LATAM

Diseño compatible con Gmail, Outlook, Apple Mail, mobile.

---

## Logging Extensivo

Cada evento registra:

```javascript
{
  logId: "email_timestamp_random",
  email: "user@domain.com",
  name: "Nombre Apellido",
  sessionToken: "...",
  timestamp: "2026-06-03T06:00:00.000Z",
  eventType: "LOGIN" | "PAGE_VIEW" | "VIDEO_PLAY" | "TEAM_REVEAL" | 
             "AGREEMENT_VIEW" | "FORM_SUBMIT" | "CREDENTIAL_DOWNLOAD",
  data: {
    // Datos específicos del evento
    screen: "roadmap",
    project: "ARIA",
    // etc.
  },
  metadata: {
    ip: "186.x.x.x",
    userAgent: "Mozilla/5.0...",
    geo: {
      city: "Bogotá",
      region: "Cundinamarca",
      country: "CO",
      country_name: "Colombia"
    },
    screen: "roadmap",
    referrer: null,
    language: "es-ES",
    timezone: "America/Bogota"
  }
}
```

**Query de ejemplo (DynamoDB):**

```bash
# Listar todos los accesos de un usuario
aws dynamodb query \
  --table-name coris-access-logs \
  --index-name email-timestamp-index \
  --key-condition-expression "email = :email" \
  --expression-attribute-values '{":email":{"S":"user@domain.com"}}' \
  --profile agentiabox
```

---

## Aceptación Legal

Al enviar el formulario de aceptación (pantalla 7):

1. **Validar sesión** activa
2. **Capturar datos del formulario:**
   - Nombre completo
   - DNI
   - Email corporativo
   - Área de negocio
   - Proyecto asignado
   - Lugar de aceptación
   - Fecha de aceptación
   - Firma digital (canvas → PNG base64)
3. **Guardar firma en S3** (`coris-legal-signatures/signatures/{acceptanceId}.png`)
4. **Guardar registro en DynamoDB** (`coris-acceptances`)
5. **Registrar evento** en `coris-access-logs`
6. **Notificar por email** a `comercial@agentiabox.com` con todos los datos

**ID de credencial generado:** `CORIS-IA-XXXXX` (5 chars aleatorios uppercase)

---

## Monitoreo

### CloudWatch Logs

Cada Lambda escribe logs en:
- `/aws/lambda/coris-send-access-code`
- `/aws/lambda/coris-verify-access-code`
- `/aws/lambda/coris-log-access`
- `/aws/lambda/coris-save-acceptance`

### Métricas importantes

```bash
# Ver logs recientes
aws logs tail /aws/lambda/coris-verify-access-code --follow --profile agentiabox

# Contar logins por día
aws dynamodb query \
  --table-name coris-access-logs \
  --index-name email-timestamp-index \
  --filter-expression "eventType = :login" \
  --expression-attribute-values '{":login":{"S":"LOGIN"}}' \
  --profile agentiabox \
  --query 'Count'
```

---

## Seguridad

- ✅ **Códigos de acceso:** TTL 10 minutos, uso único
- ✅ **Sesiones:** TTL 24 horas, token criptográficamente seguro (32 bytes hex)
- ✅ **Firmas digitales:** Bucket S3 encriptado (AES256), no público, versionado
- ✅ **Emails normalizados:** `.toLowerCase().trim()` antes de guardar
- ✅ **Logging completo:** IP, geolocalización, user-agent de cada acceso
- ✅ **Notificaciones:** Email automático a admin en cada login y aceptación legal

---

## Costos estimados

| Servicio | Costo mensual (100 usuarios/mes) |
|----------|----------------------------------|
| Lambda (4 funciones, ~500 invocaciones) | ~$0.10 |
| DynamoDB (on-demand, 4 tablas) | ~$2.00 |
| S3 (100 firmas @ 50KB c/u) | ~$0.01 |
| SES (200 emails) | ~$0.02 |
| CloudWatch Logs | ~$0.50 |
| **Total** | **~$2.63/mes** |

---

## Troubleshooting

**Email no llega:**
- Verificar identidad en SES: `aws sesv2 list-email-identities --profile agentiabox`
- Si SES en sandbox, verificar email destino
- Revisar logs: `aws logs tail /aws/lambda/coris-send-access-code --follow --profile agentiabox`

**Código expirado:**
- TTL es 10 minutos desde generación
- Usuario debe solicitar nuevo código

**Sesión inválida:**
- TTL es 24 horas
- Usuario debe volver a autenticarse

**Firma no se guarda:**
- Revisar permisos IAM del role `lambda-coris-backend`
- Verificar bucket existe: `aws s3 ls s3://coris-legal-signatures/ --profile agentiabox`

---

## Próximos pasos

1. ✅ Infraestructura AWS creada
2. ✅ Lambdas deployadas
3. ⏳ Integrar con Next.js (agente trabajando en paralelo)
4. ⏳ Testing end-to-end
5. ⏳ Deploy a producción (coris.agentiabox.com)

---

**Creado:** 03 Jun 2026  
**Stack:** AWS Lambda (Node.js 22.x) + DynamoDB + SES + S3  
**Región:** us-east-1  
**Account:** 010436990493  
**Profile:** agentiabox
