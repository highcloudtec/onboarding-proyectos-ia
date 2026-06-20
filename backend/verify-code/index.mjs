/**
 * Lambda: coris-verify-access-code
 * Valida código de acceso y registra el acceso
 * Input: { codeId, code, metadata: { ip, userAgent, geo } }
 * Output: { success, sessionToken, user }
 */

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { GetCommand, UpdateCommand, PutCommand, QueryCommand, ScanCommand, DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import crypto from 'crypto';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: 'us-east-1' }));
const ses = new SESv2Client({ region: 'us-east-1' });

const CODES_TABLE = 'coris-access-codes';
const SESSIONS_TABLE = 'coris-sessions';
const ACCESS_LOGS_TABLE = 'coris-access-logs';
const ACCEPTANCES_TABLE = 'coris-acceptances';
const NOTIFY_EMAIL = 'comercial@agentiabox.com';

function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

async function notifyAccess(user, metadata) {
  const { ip, userAgent, geo, timestamp } = metadata;

  const html = `
<!DOCTYPE html>
<html>
<body style="font-family:system-ui,sans-serif;background:#f5f5f5;padding:20px;">
  <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;padding:30px;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
    <h2 style="color:#0B1118;margin:0 0 20px;">🔐 Nuevo acceso al Programa IA Coris</h2>

    <div style="background:#f8f9fa;padding:20px;border-radius:8px;margin-bottom:20px;">
      <h3 style="margin:0 0 12px;color:#333;font-size:16px;">Usuario</h3>
      <p style="margin:0;color:#666;"><strong>Nombre:</strong> ${user.name}</p>
      <p style="margin:4px 0 0;color:#666;"><strong>Email:</strong> ${user.email}</p>
    </div>

    <div style="background:#f8f9fa;padding:20px;border-radius:8px;margin-bottom:20px;">
      <h3 style="margin:0 0 12px;color:#333;font-size:16px;">Detalles de acceso</h3>
      <p style="margin:0;color:#666;"><strong>IP:</strong> ${ip || 'N/A'}</p>
      <p style="margin:4px 0 0;color:#666;"><strong>Ubicación:</strong> ${geo?.city || 'N/A'}, ${geo?.country || 'N/A'}</p>
      <p style="margin:4px 0 0;color:#666;"><strong>Timestamp:</strong> ${timestamp}</p>
      <p style="margin:4px 0 0;color:#666;font-size:13px;"><strong>User-Agent:</strong><br>${userAgent || 'N/A'}</p>
    </div>

    <div style="color:#6c757d;font-size:12px;text-align:center;margin-top:30px;padding-top:20px;border-top:1px solid #e9ecef;">
      Coris IA — Sistema de monitoreo de accesos<br>
      ${new Date().toLocaleString('es-ES', { timeZone: 'America/Bogota' })}
    </div>
  </div>
</body>
</html>
  `;

  try {
    await ses.send(new SendEmailCommand({
      FromEmailAddress: 'Coris IA Sistema <no-reply@agentiabox.com>',
      Destination: { ToAddresses: [NOTIFY_EMAIL] },
      Content: {
        Simple: {
          Subject: { Data: `🔐 Acceso: ${user.name} — Programa IA Coris`, Charset: 'UTF-8' },
          Body: { Html: { Data: html, Charset: 'UTF-8' } }
        }
      }
    }));
    console.log('✓ Notificación de acceso enviada');
  } catch (err) {
    console.error('Error notificando acceso:', err);
  }
}

export const handler = async (event) => {
  console.log('Event:', JSON.stringify(event, null, 2));

  try {
    const body = typeof event.body === 'string' ? JSON.parse(event.body) : event;
    const { code, metadata = {} } = body;

    // Capturar IP real desde headers de API Gateway
    const sourceIp = event.requestContext?.http?.sourceIp ||
                     event.requestContext?.identity?.sourceIp ||
                     event.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
                     null;

    console.log(`IP capturada: ${sourceIp}`);

    if (!code) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Código requerido' })
      };
    }

    // Buscar código en DynamoDB (scan simple - bajo volumen)
    const now = Date.now();
    console.log(`Buscando código: ${code}, now: ${now}`);

    const scanResult = await ddb.send(new ScanCommand({
      TableName: CODES_TABLE,
      FilterExpression: 'code = :code AND used = :false',
      ExpressionAttributeValues: {
        ':code': code,
        ':false': false
      }
    }));

    console.log(`Scan result count: ${scanResult.Items?.length || 0}`);

    if (!scanResult.Items || scanResult.Items.length === 0) {
      return {
        statusCode: 404,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Código no encontrado o ya usado' })
      };
    }

    const codeRecord = scanResult.Items[0];
    const { codeId, expiresAt, used, email, name } = codeRecord;

    console.log(`Code found: ${codeId}, expiresAt: ${expiresAt}, now: ${now}`);

    // Validar expiración
    if (now > expiresAt) {
      console.log('Código expirado');
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Código expirado' })
      };
    }

    // Marcar código como usado
    await ddb.send(new UpdateCommand({
      TableName: CODES_TABLE,
      Key: { codeId },
      UpdateExpression: 'SET used = :true, usedAt = :now',
      ExpressionAttributeValues: {
        ':true': true,
        ':now': new Date().toISOString()
      }
    }));

    // Crear sesión
    const sessionToken = generateSessionToken();
    const sessionExpiresAt = Date.now() + (24 * 60 * 60 * 1000); // 24 horas

    await ddb.send(new PutCommand({
      TableName: SESSIONS_TABLE,
      Item: {
        sessionToken,
        email,
        name,
        createdAt: new Date().toISOString(),
        expiresAt: sessionExpiresAt,
        ttl: Math.floor(sessionExpiresAt / 1000),
        active: true
      }
    }));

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

    // Registrar log de acceso
    const timestamp = new Date().toISOString();
    const logId = `${email}_${Date.now()}`;

    await ddb.send(new PutCommand({
      TableName: ACCESS_LOGS_TABLE,
      Item: {
        logId,
        email,
        name,
        timestamp,
        ip: sourceIp,
        userAgent: metadata.userAgent || null,
        geo: geo,
        sessionToken,
        eventType: 'LOGIN'
      }
    }));

    // Verificar si el usuario ya completó el programa (aceptó términos)
    const acceptanceQuery = await ddb.send(new ScanCommand({
      TableName: ACCEPTANCES_TABLE,
      FilterExpression: 'email = :email',
      ExpressionAttributeValues: { ':email': email },
      Limit: 1
    }));

    const hasAccepted = acceptanceQuery.Items && acceptanceQuery.Items.length > 0;
    const acceptanceData = hasAccepted ? acceptanceQuery.Items[0] : null;

    // Notificar acceso por email
    await notifyAccess({ email, name }, {
      ip: sourceIp,
      userAgent: metadata.userAgent,
      geo: geo,
      timestamp
    });

    console.log(`✓ Acceso exitoso: ${email} | Ya completó: ${hasAccepted}`);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: true,
        sessionToken,
        user: { email, name },
        expiresAt: sessionExpiresAt,
        hasCompletedProgram: hasAccepted,
        acceptance: hasAccepted ? {
          credentialId: acceptanceData.credentialId,
          completedAt: acceptanceData.timestamp,
          formData: acceptanceData.formData
        } : null
      })
    };

  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'Error al verificar código',
        details: error.message
      })
    };
  }
};
