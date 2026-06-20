/**
 * Lambda: coris-save-acceptance
 * Guarda la aceptación legal del convenio con firma digital
 * Input: { sessionToken, formData: {name, dni, email, area, project, place, signature}, metadata }
 * Output: { success, acceptanceId, credentialUrl }
 */

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { PutCommand, GetCommand, DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: 'us-east-1' }));
const s3 = new S3Client({ region: 'us-east-1' });
const ses = new SESv2Client({ region: 'us-east-1' });

const ACCEPTANCES_TABLE = 'coris-acceptances';
const SESSIONS_TABLE = 'coris-sessions';
const ACCESS_LOGS_TABLE = 'coris-access-logs';
const SIGNATURES_BUCKET = 'coris-legal-signatures';
const NOTIFY_EMAIL = 'comercial@agentiabox.com';
const RH_EMAIL = 'ximena.sanchez@assist1.com.co';

function generateAcceptanceId() {
  const prefix = 'CORIS-IA';
  const random = Math.random().toString(36).substr(2, 5).toUpperCase();
  return `${prefix}-${random}`;
}

async function saveSignatureToS3(acceptanceId, signatureBase64) {
  const buffer = Buffer.from(signatureBase64.replace(/^data:image\/\w+;base64,/, ''), 'base64');
  const key = `signatures/${acceptanceId}.png`;

  await s3.send(new PutObjectCommand({
    Bucket: SIGNATURES_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: 'image/png',
    ServerSideEncryption: 'AES256'
  }));

  return `s3://${SIGNATURES_BUCKET}/${key}`;
}

async function sendThankYouEmail(userEmail, userName, acceptanceId) {
  const html = `
<!DOCTYPE html>
<html>
<body style="font-family:system-ui,sans-serif;background:#04060A;padding:0;margin:0;">
  <div style="max-width:600px;margin:0 auto;background:#04060A;padding:40px 20px;">
    <div style="background:linear-gradient(135deg,#0B1118 0%,#0a0e14 100%);border-radius:12px;padding:40px 30px;border:1px solid #1a1f2e;">

      <div style="text-align:center;margin-bottom:30px;">
        <div style="width:60px;height:60px;background:linear-gradient(135deg,#BEEA1A 0%,#2BE3DE 100%);border-radius:50%;margin:0 auto 20px;display:flex;align-items:center;justify-content:center;font-size:32px;">
          ✓
        </div>
        <h1 style="color:#BEEA1A;margin:0;font-size:28px;font-weight:700;">¡Gracias por unirte!</h1>
        <p style="color:#8B92A7;margin:10px 0 0;font-size:16px;">Programa de Transformación IA — Coris LATAM</p>
      </div>

      <div style="background:#0a0e14;border-radius:8px;padding:25px;margin:25px 0;border-left:4px solid #2BE3DE;">
        <p style="color:#E2E8F0;margin:0 0 15px;line-height:1.6;font-size:15px;">
          <strong style="color:#2BE3DE;">Hola ${userName},</strong>
        </p>
        <p style="color:#8B92A7;margin:0 0 12px;line-height:1.6;font-size:14px;">
          Tu registro ha sido completado exitosamente. Ahora formas parte del programa de transformación con Inteligencia Artificial de Coris LATAM.
        </p>
        <p style="color:#8B92A7;margin:0;line-height:1.6;font-size:14px;">
          Próximamente recibirás información sobre las próximas capacitaciones y proyectos.
        </p>
      </div>

      <div style="background:#0f1419;border-radius:8px;padding:20px;margin:25px 0;">
        <div style="color:#BEEA1A;font-size:13px;font-weight:600;margin-bottom:8px;">📋 Tu credencial:</div>
        <div style="background:#04060A;border:1px solid #2BE3DE;border-radius:6px;padding:12px;text-align:center;">
          <code style="color:#2BE3DE;font-size:18px;font-weight:700;letter-spacing:1px;">${acceptanceId}</code>
        </div>
      </div>

      <div style="text-align:center;margin-top:35px;padding-top:25px;border-top:1px solid #1a1f2e;">
        <p style="color:#5A6477;font-size:13px;margin:0 0 8px;">
          <strong>Coris LATAM</strong> — Programa de Transformación IA
        </p>
        <p style="color:#5A6477;font-size:11px;margin:0;">
          Este email confirma tu participación en el programa.
        </p>
      </div>

    </div>
  </div>
</body>
</html>
  `;

  try {
    await ses.send(new SendEmailCommand({
      FromEmailAddress: 'Coris IA Programa <no-reply@agentiabox.com>',
      Destination: { ToAddresses: [userEmail] },
      Content: {
        Simple: {
          Subject: { Data: `✅ Bienvenido al Programa IA — Coris LATAM`, Charset: 'UTF-8' },
          Body: { Html: { Data: html, Charset: 'UTF-8' } }
        }
      }
    }));
    console.log(`✓ Email de agradecimiento enviado a ${userEmail}`);
  } catch (err) {
    console.error('Error enviando email de agradecimiento:', err);
  }
}

async function notifyRH(acceptance, metadata) {
  const { acceptanceId, formData, timestamp } = acceptance;
  const { ip, userAgent, geo } = metadata;

  const html = `
<!DOCTYPE html>
<html>
<body style="font-family:system-ui,sans-serif;background:#04060A;padding:0;margin:0;">
  <div style="max-width:700px;margin:0 auto;background:#04060A;padding:30px 20px;">
    <div style="background:#0B1118;border-radius:12px;padding:30px;border:1px solid #1a1f2e;">

      <h2 style="color:#BEEA1A;margin:0 0 10px;font-size:22px;">Nuevo Registro — Programa IA Coris</h2>
      <div style="background:#1a3a1f;color:#4ade80;padding:12px;border-radius:6px;margin-bottom:25px;border-left:4px solid #22c55e;font-size:14px;">
        <strong>ID:</strong> ${acceptanceId}
      </div>

      <div style="background:#0a0e14;padding:20px;border-radius:8px;margin-bottom:20px;border:1px solid #1a1f2e;">
        <h3 style="margin:0 0 15px;color:#2BE3DE;font-size:16px;border-bottom:2px solid #2BE3DE;padding-bottom:8px;">👤 Datos del Participante</h3>
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:8px 0;color:#8B92A7;width:120px;"><strong>Nombre:</strong></td><td style="padding:8px 0;color:#E2E8F0;">${formData.name}</td></tr>
          <tr><td style="padding:8px 0;color:#8B92A7;"><strong>DNI:</strong></td><td style="padding:8px 0;color:#E2E8F0;">${formData.dni}</td></tr>
          <tr><td style="padding:8px 0;color:#8B92A7;"><strong>Email:</strong></td><td style="padding:8px 0;color:#E2E8F0;">${formData.email}</td></tr>
          <tr><td style="padding:8px 0;color:#8B92A7;"><strong>Área:</strong></td><td style="padding:8px 0;color:#E2E8F0;">${formData.area}</td></tr>
          <tr><td style="padding:8px 0;color:#8B92A7;"><strong>Proyecto:</strong></td><td style="padding:8px 0;color:#E2E8F0;">${formData.project}</td></tr>
          <tr><td style="padding:8px 0;color:#8B92A7;"><strong>Lugar:</strong></td><td style="padding:8px 0;color:#E2E8F0;">${formData.place}</td></tr>
          <tr><td style="padding:8px 0;color:#8B92A7;"><strong>Fecha:</strong></td><td style="padding:8px 0;color:#E2E8F0;">${formData.date}</td></tr>
        </table>
      </div>

      <div style="background:#0a0e14;padding:20px;border-radius:8px;margin-bottom:20px;border:1px solid #1a1f2e;">
        <h3 style="margin:0 0 15px;color:#BEEA1A;font-size:16px;border-bottom:2px solid #BEEA1A;padding-bottom:8px;">🔐 Metadata</h3>
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:6px 0;color:#8B92A7;width:120px;"><strong>Timestamp:</strong></td><td style="padding:6px 0;color:#E2E8F0;font-family:monospace;font-size:13px;">${timestamp}</td></tr>
          <tr><td style="padding:6px 0;color:#8B92A7;"><strong>IP:</strong></td><td style="padding:6px 0;color:#E2E8F0;font-family:monospace;">${ip || 'N/A'}</td></tr>
          <tr><td style="padding:6px 0;color:#8B92A7;"><strong>Ubicación:</strong></td><td style="padding:6px 0;color:#E2E8F0;">${geo?.city || 'N/A'}, ${geo?.region || ''} ${geo?.country || 'N/A'}</td></tr>
        </table>
      </div>

      <div style="background:#0a0e14;padding:20px;border-radius:8px;margin-bottom:20px;border:1px solid #1a1f2e;">
        <h3 style="margin:0 0 15px;color:#2BE3DE;font-size:16px;border-bottom:2px solid #2BE3DE;padding-bottom:8px;">✍️ Firma Digital</h3>
        <div style="background:#fff;padding:15px;border-radius:6px;text-align:center;">
          <img src="https://coris-legal-signatures.s3.us-east-1.amazonaws.com/signatures/${acceptanceId}.png"
               alt="Firma de ${formData.name}"
               style="max-width:100%;height:auto;max-height:150px;border:1px solid #ddd;border-radius:4px;">
        </div>
        <div style="margin-top:10px;font-size:12px;color:#8B92A7;text-align:center;">
          Almacenada en S3 con encriptación AES256
        </div>
      </div>

      <div style="text-align:center;margin-top:30px;padding-top:20px;border-top:1px solid #1a1f2e;">
        <p style="color:#5A6477;font-size:12px;margin:0;">
          <strong>Coris IA</strong> — Sistema de Registro Legal<br>
          ${new Date().toLocaleString('es-ES', { timeZone: 'America/Bogota' })}
        </p>
      </div>

    </div>
  </div>
</body>
</html>
  `;

  try {
    await ses.send(new SendEmailCommand({
      FromEmailAddress: 'Coris IA Sistema <no-reply@agentiabox.com>',
      Destination: { ToAddresses: [RH_EMAIL, NOTIFY_EMAIL] },
      Content: {
        Simple: {
          Subject: { Data: `✅ Nuevo Registro: ${formData.name} — ${acceptanceId}`, Charset: 'UTF-8' },
          Body: { Html: { Data: html, Charset: 'UTF-8' } }
        }
      }
    }));
    console.log(`✓ Notificación enviada a RH (${RH_EMAIL})`);
  } catch (err) {
    console.error('Error enviando notificación a RH:', err);
  }
}

export const handler = async (event) => {
  console.log('Event:', JSON.stringify(event, null, 2));

  try {
    const body = typeof event.body === 'string' ? JSON.parse(event.body) : event;
    const { sessionToken, formData, metadata = {} } = body;

    // Capturar IP real desde headers de API Gateway
    const sourceIp = event.requestContext?.http?.sourceIp ||
                     event.requestContext?.identity?.sourceIp ||
                     event.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
                     null;

    console.log(`IP capturada: ${sourceIp}`);

    if (!sessionToken || !formData) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'sessionToken y formData requeridos' })
      };
    }

    // Validar sesión
    const session = await ddb.send(new GetCommand({
      TableName: SESSIONS_TABLE,
      Key: { sessionToken }
    }));

    if (!session.Item) {
      return {
        statusCode: 401,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Sesión inválida' })
      };
    }

    const { email, name } = session.Item;

    // Validar campos requeridos
    const required = ['name', 'dni', 'email', 'area', 'project', 'place', 'date', 'signature'];
    const missing = required.filter(f => !formData[f]);
    if (missing.length > 0) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: `Campos faltantes: ${missing.join(', ')}` })
      };
    }

    // Generar ID de aceptación
    const acceptanceId = generateAcceptanceId();
    const timestamp = new Date().toISOString();

    // Obtener geolocalización de la IP
    let geo = null;
    if (sourceIp && sourceIp !== '127.0.0.1' && !sourceIp.startsWith('192.168.')) {
      try {
        const geoResponse = await fetch(`http://ip-api.com/json/${sourceIp}?fields=status,country,countryCode,region,city`);
        const geoData = await geoResponse.json();
        if (geoData.status === 'success') {
          geo = {
            country: geoData.countryCode,
            country_name: geoData.country,
            region: geoData.region,
            city: geoData.city
          };
          console.log('Geolocalización:', geo);
        }
      } catch (geoError) {
        console.error('Error obteniendo geolocalización:', geoError);
      }
    }

    // Guardar firma en S3
    const signatureS3Path = await saveSignatureToS3(acceptanceId, formData.signature);

    // Crear registro de aceptación
    const acceptance = {
      acceptanceId,
      email,
      sessionToken,
      timestamp,
      formData: {
        ...formData,
        signature: '[STORED_IN_S3]' // No guardar base64 en DDB
      },
      signatureS3Path,
      metadata: {
        ip: sourceIp,
        userAgent: metadata.userAgent || null,
        geo: geo,
        screen: metadata.screen || 'form',
        ...metadata
      },
      status: 'ACCEPTED',
      createdAt: timestamp
    };

    // Guardar en DynamoDB
    await ddb.send(new PutCommand({
      TableName: ACCEPTANCES_TABLE,
      Item: acceptance
    }));

    // Registrar evento en logs
    await ddb.send(new PutCommand({
      TableName: ACCESS_LOGS_TABLE,
      Item: {
        logId: `${email}_${Date.now()}_ACCEPTANCE`,
        email,
        name,
        sessionToken,
        timestamp,
        eventType: 'LEGAL_ACCEPTANCE',
        data: {
          acceptanceId,
          project: formData.project,
          area: formData.area
        },
        metadata
      }
    }));

    // Enviar emails en paralelo
    await Promise.all([
      sendThankYouEmail(formData.email, formData.name, acceptanceId),
      notifyRH(acceptance, acceptance.metadata)
    ]);

    console.log(`✓ Aceptación guardada: ${acceptanceId} — ${formData.name}`);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: true,
        acceptanceId,
        timestamp,
        signatureStored: true
      })
    };

  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'Error al guardar aceptación',
        details: error.message
      })
    };
  }
};
