/**
 * Lambda: coris-send-access-code
 * Genera código de 6 dígitos y lo envía por email vía SES
 * Input: { email, name }
 * Output: { success, codeId, expiresAt }
 */

import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { PutCommand, DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import crypto from 'crypto';

const ses = new SESv2Client({ region: 'us-east-1' });
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: 'us-east-1' }));

const TABLE_NAME = 'coris-access-codes';
const FROM_EMAIL = 'Coris IA Programa <no-reply@agentiabox.com>';
const CODE_TTL_MINUTES = 10080; // 7 días

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateCodeId() {
  return crypto.randomBytes(16).toString('hex');
}

export const handler = async (event) => {
  console.log('Event:', JSON.stringify(event, null, 2));

  try {
    const body = typeof event.body === 'string' ? JSON.parse(event.body) : event;
    const { email, name, metadata } = body;

    if (!email) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Email requerido' })
      };
    }

    // Generar código y ID
    const code = generateCode();
    const codeId = generateCodeId();
    const expiresAt = Date.now() + (CODE_TTL_MINUTES * 60 * 1000);
    const normalizedEmail = email.toLowerCase().trim();

    // Guardar en DynamoDB con TTL
    await ddb.send(new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        codeId,
        email: normalizedEmail,
        code,
        name: name || 'Participante',
        createdAt: new Date().toISOString(),
        expiresAt,
        ttl: Math.floor(expiresAt / 1000), // DynamoDB TTL en segundos
        used: false,
        metadata: metadata || {}
      }
    }));

    // HTML del email
    const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tu código de acceso — Coris IA</title>
</head>
<body style="margin:0;padding:0;background:#04060A;font-family:-apple-system,system-ui,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#04060A;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.035));border:1px solid rgba(255,255,255,0.1);border-radius:20px;overflow:hidden;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(90deg,#0B1118,#04060A);padding:30px;text-align:center;border-bottom:1px solid rgba(190,234,26,0.2);">
              <img src="https://coris.agentiabox.com/assets/coris-latam-logo.png" alt="Coris LATAM" style="height:50px;width:auto;margin-bottom:15px;" />
              <div style="font-size:11px;letter-spacing:0.3em;color:#6B756C;text-transform:uppercase;margin-top:8px;">
                Programa de Construcción IA
              </div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 40px 30px;">
              <div style="color:#A7B2A6;font-size:14px;line-height:1.6;margin-bottom:30px;">
                Hola <strong style="color:#EEF4EA;">${name || 'Participante'}</strong>,
              </div>

              <div style="color:#A7B2A6;font-size:14px;line-height:1.6;margin-bottom:30px;">
                Has sido <strong style="color:#BEEA1A;">seleccionado</strong> para participar en el Programa de Construcción IA de Coris LATAM.
              </div>

              <div style="color:#A7B2A6;font-size:14px;line-height:1.6;margin-bottom:20px;">
                Usa el siguiente código para acceder a tu experiencia exclusiva:
              </div>

              <!-- Código -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin:30px 0;">
                <tr>
                  <td align="center">
                    <div style="background:rgba(190,234,26,0.08);border:2px solid #BEEA1A;border-radius:16px;padding:30px;display:inline-block;box-shadow:0 0 30px rgba(190,234,26,0.2);">
                      <div style="font-family:'Courier New',monospace;font-size:48px;font-weight:700;color:#D8FF45;letter-spacing:0.15em;text-shadow:0 0 20px rgba(190,234,26,0.6);">
                        ${code}
                      </div>
                      <div style="font-size:11px;color:#8FB80E;text-transform:uppercase;letter-spacing:0.2em;margin-top:12px;">
                        Código de acceso
                      </div>
                    </div>
                  </td>
                </tr>
              </table>

              <div style="color:#6B756C;font-size:13px;line-height:1.6;margin-top:30px;padding:20px;background:rgba(255,255,255,0.02);border-left:3px solid #BEEA1A;border-radius:8px;">
                <strong style="color:#A7B2A6;">⏱ Validez:</strong> ${CODE_TTL_MINUTES} minutos<br>
                <strong style="color:#A7B2A6;">🔒 Confidencial:</strong> No compartas este código<br>
                <strong style="color:#A7B2A6;">📧 Email asociado:</strong> ${normalizedEmail}
              </div>

              <div style="margin-top:30px;text-align:center;">
                <a href="https://coris.agentiabox.com?code=${code}" style="display:inline-block;background:linear-gradient(100deg,#BEEA1A,#8FB80E);color:#08110A;font-weight:600;font-size:14px;text-transform:uppercase;letter-spacing:0.04em;padding:14px 32px;border-radius:13px;text-decoration:none;box-shadow:0 0 30px rgba(190,234,26,0.4);">
                  Ingresar al Programa →
                </a>
              </div>

              <div style="margin-top:20px;text-align:center;color:#6B756C;font-size:12px;">
                Haz clic en el botón para ingresar automáticamente con tu código.
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:30px;background:#070B10;border-top:1px solid rgba(255,255,255,0.05);text-align:center;">
              <div style="color:#6B756C;font-size:12px;line-height:1.6;">
                <strong style="color:#A7B2A6;">Coris LATAM</strong> — Grupo Empresarial<br>
                Programa de Construcción IA · ${new Date().getFullYear()}<br>
                <span style="font-size:10px;">Este es un mensaje automático. Por favor no responder.</span>
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    const textBody = `
Hola ${name || 'Participante'},

Has sido seleccionado para participar en el Programa de Construcción IA de Coris LATAM.

Tu código de acceso es: ${code}

Validez: ${CODE_TTL_MINUTES} minutos
Email asociado: ${normalizedEmail}

Ingresa en: https://coris.agentiabox.com

Este código es confidencial. No lo compartas.

---
Coris LATAM — Programa de Construcción IA
    `.trim();

    // Enviar email
    await ses.send(new SendEmailCommand({
      FromEmailAddress: FROM_EMAIL,
      Destination: { ToAddresses: [normalizedEmail] },
      Content: {
        Simple: {
          Subject: { Data: `Tu código de acceso — Programa IA Coris`, Charset: 'UTF-8' },
          Body: {
            Html: { Data: htmlBody, Charset: 'UTF-8' },
            Text: { Data: textBody, Charset: 'UTF-8' }
          }
        }
      }
    }));

    console.log(`✓ Código ${code} enviado a ${normalizedEmail} (ID: ${codeId})`);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: true,
        codeId,
        email: normalizedEmail,
        expiresAt,
        message: 'Código enviado correctamente'
      })
    };

  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'Error al enviar código',
        details: error.message
      })
    };
  }
};
