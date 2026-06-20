/**
 * Lambda: coris-log-access
 * Registra eventos de acceso y navegación con metadata completa
 * Input: { sessionToken, eventType, data, metadata }
 * Output: { success, logId }
 */

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { PutCommand, GetCommand, DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: 'us-east-1' }));

const ACCESS_LOGS_TABLE = 'coris-access-logs';
const SESSIONS_TABLE = 'coris-sessions';

export const handler = async (event) => {
  console.log('Event:', JSON.stringify(event, null, 2));

  try {
    const body = typeof event.body === 'string' ? JSON.parse(event.body) : event;
    const { sessionToken, eventType, data = {}, metadata = {} } = body;

    if (!sessionToken || !eventType) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'sessionToken y eventType requeridos' })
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

    const { email, name, expiresAt, active } = session.Item;

    if (!active) {
      return {
        statusCode: 401,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Sesión inactiva' })
      };
    }

    if (Date.now() > expiresAt) {
      return {
        statusCode: 401,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Sesión expirada' })
      };
    }

    // Crear registro de log
    const timestamp = new Date().toISOString();
    const logId = `${email}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const logEntry = {
      logId,
      email,
      name,
      sessionToken,
      timestamp,
      eventType, // LOGIN, PAGE_VIEW, VIDEO_PLAY, TEAM_REVEAL, AGREEMENT_VIEW, FORM_SUBMIT, CREDENTIAL_DOWNLOAD, etc.
      data,
      metadata: {
        ip: metadata.ip || null,
        userAgent: metadata.userAgent || null,
        geo: metadata.geo || null,
        screen: metadata.screen || null, // Pantalla/step actual
        referrer: metadata.referrer || null,
        language: metadata.language || null,
        timezone: metadata.timezone || null,
        ...metadata
      }
    };

    await ddb.send(new PutCommand({
      TableName: ACCESS_LOGS_TABLE,
      Item: logEntry
    }));

    console.log(`✓ Log registrado: ${eventType} — ${email} (${logId})`);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: true,
        logId,
        timestamp
      })
    };

  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'Error al registrar log',
        details: error.message
      })
    };
  }
};
