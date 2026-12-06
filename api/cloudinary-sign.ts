import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

type ApiRequest = IncomingMessage & {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
};

type ApiResponse = ServerResponse & {
  status?: (code: number) => ApiResponse;
  json?: (data: unknown) => void;
};

const ALLOWED_ROLES = new Set(['admin', 'super_admin', 'teacher']);

function sendJson(res: ApiResponse, statusCode: number, payload: unknown) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(statusCode).json(payload);
    return;
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function getFirebaseAdminApp() {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  const projectId =
    process.env.FIREBASE_SERVICE_ACCOUNT_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_SERVICE_ACCOUNT_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error('Missing Firebase Admin service account environment variables');
  }

  return initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey,
    }),
  });
}

async function readJsonBody(req: ApiRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }

  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk: Buffer) => {
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw) as Record<string, unknown>);
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const authHeader = req.headers.authorization;
  const bearer = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (!bearer || !bearer.startsWith('Bearer ')) {
    sendJson(res, 401, { error: 'Missing Authorization bearer token' });
    return;
  }

  const idToken = bearer.slice('Bearer '.length).trim();
  if (!idToken) {
    sendJson(res, 401, { error: 'Empty bearer token' });
    return;
  }

  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME;

  if (!apiKey || !apiSecret || !cloudName) {
    sendJson(res, 500, { error: 'Cloudinary server configuration is incomplete' });
    return;
  }

  try {
    const app = getFirebaseAdminApp();
    const decoded = await getAuth(app).verifyIdToken(idToken);
    const db = getFirestore(app);

    let role: string | undefined;
    const adminSnap = await db.collection('admins').doc(decoded.uid).get();
    if (adminSnap.exists) {
      role = (adminSnap.data()?.role as string | undefined) || 'admin';
    } else {
      const userSnap = await db.collection('users').doc(decoded.uid).get();
      if (userSnap.exists) {
        role = userSnap.data()?.role as string | undefined;
      }
    }

    if (!role || !ALLOWED_ROLES.has(role)) {
      sendJson(res, 403, { error: 'Forbidden: insufficient role' });
      return;
    }

    const body = await readJsonBody(req);
    const rawFolder = typeof body.folder === 'string' && body.folder.trim() ? body.folder.trim() : 'general';
    const folder = rawFolder.replace(/[^a-zA-Z0-9/_-]/g, '');
    const timestamp = Math.round(Date.now() / 1000);

    const paramsToSign = folder ? `folder=${folder}&timestamp=${timestamp}` : `timestamp=${timestamp}`;
    const signature = crypto
      .createHash('sha1')
      .update(`${paramsToSign}${apiSecret}`)
      .digest('hex');

    sendJson(res, 200, {
      timestamp,
      signature,
      apiKey,
      cloudName,
      folder,
    });
  } catch (error) {
    console.error('Cloudinary sign error:', error);
    sendJson(res, 401, { error: 'Invalid or expired authentication token' });
  }
}
