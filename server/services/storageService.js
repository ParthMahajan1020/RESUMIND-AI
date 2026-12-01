import fs from 'fs';
import crypto from 'crypto';
import mongoose from 'mongoose';

/**
 * Resolve active storage provider:
 * - Explicit STORAGE_PROVIDER ('local' | 'gridfs' | 's3') takes precedence.
 * - Otherwise, if S3_BUCKET + S3_ACCESS_KEY_ID + S3_SECRET_ACCESS_KEY are set -> 's3'.
 * - Otherwise, in production -> 'gridfs' (survives Render ephemeral filesystem restarts).
 * - Otherwise (development/test) -> 'local'.
 */
export const getActiveStorageProvider = () => {
  const explicit = (process.env.STORAGE_PROVIDER || '').trim().toLowerCase();
  if (['local', 'gridfs', 's3'].includes(explicit)) {
    return explicit;
  }
  if (
    process.env.S3_BUCKET &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY
  ) {
    return 's3';
  }
  if (process.env.NODE_ENV === 'production') {
    return 'gridfs';
  }
  return 'local';
};

// ==========================================
// AWS Signature v4 Helpers (S3 / R2 / B2)
// ==========================================
const sha256Hex = (data) => crypto.createHash('sha256').update(data).digest('hex');
const hmacSha256 = (key, data) => crypto.createHmac('sha256', key).update(data).digest();

const buildS3Request = ({ method, key, body = Buffer.alloc(0), contentType = '' }) => {
  const bucket = process.env.S3_BUCKET;
  const region = process.env.S3_REGION || 'us-east-1';
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  const customEndpoint = (process.env.S3_ENDPOINT || '').replace(/\/+$/, '');

  if (!bucket || !accessKeyId || !secretAccessKey) {
    throw new Error('S3 storage credentials are not fully configured');
  }

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);

  const encodedKey = key
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');

  const url = customEndpoint
    ? new URL(`${customEndpoint}/${bucket}/${encodedKey}`)
    : new URL(`https://${bucket}.s3.${region}.amazonaws.com/${encodedKey}`);

  const payloadHash = sha256Hex(body);
  const headers = {
    host: url.host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate
  };
  if (contentType) {
    headers['content-type'] = contentType;
  }

  const sortedHeaderKeys = Object.keys(headers).sort();
  const canonicalHeaders = sortedHeaderKeys.map((k) => `${k}:${headers[k]}\n`).join('');
  const signedHeaders = sortedHeaderKeys.join(';');

  const canonicalRequest = [
    method,
    url.pathname,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest)
  ].join('\n');

  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, 's3');
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = crypto
    .createHmac('sha256', kSigning)
    .update(stringToSign)
    .digest('hex');

  headers.Authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return { url: url.toString(), headers };
};

const getGridFSBucket = () => {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    throw new Error('MongoDB connection is not active for GridFS storage');
  }
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'resumes'
  });
};

/**
 * Persist an uploaded file to the configured storage provider
 */
export const storeUploadedFile = async ({ localPath, fileName, userId, mimetype }) => {
  const provider = getActiveStorageProvider();

  if (provider === 'local') {
    return {
      storageProvider: 'local',
      storageKey: fileName,
      filePath: localPath
    };
  }

  const fileBuffer = fs.readFileSync(localPath);

  try {
    if (provider === 's3') {
      const key = `resumes/${String(userId)}/${fileName}`;
      const { url, headers } = buildS3Request({
        method: 'PUT',
        key,
        body: fileBuffer,
        contentType: mimetype || 'application/octet-stream'
      });

      const response = await fetch(url, {
        method: 'PUT',
        headers,
        body: fileBuffer
      });

      if (!response.ok) {
        throw new Error(`S3 upload failed with HTTP ${response.status}`);
      }

      return {
        storageProvider: 's3',
        storageKey: key,
        filePath: `s3://${process.env.S3_BUCKET}/${key}`
      };
    }

    // GridFS private storage in MongoDB Atlas
    const bucket = getGridFSBucket();
    const uploadStream = bucket.openUploadStream(fileName, {
      contentType: mimetype || 'application/octet-stream',
      metadata: {
        userId: String(userId)
      }
    });

    await new Promise((resolve, reject) => {
      uploadStream.on('finish', resolve);
      uploadStream.on('error', reject);
      uploadStream.end(fileBuffer);
    });

    const gridfsId = String(uploadStream.id);
    return {
      storageProvider: 'gridfs',
      storageKey: gridfsId,
      filePath: `gridfs://${gridfsId}`
    };
  } finally {
    // Clean up temporary local file after external persistence
    if (fs.existsSync(localPath)) {
      try {
        fs.unlinkSync(localPath);
      } catch {
        // ignore temp file cleanup error
      }
    }
  }
};

/**
 * Stream a stored resume file directly to an authenticated Express response
 */
export const sendStoredFile = async ({ resume, res }) => {
  const provider = resume.storageProvider || 'local';

  if (provider === 's3') {
    const { url, headers } = buildS3Request({
      method: 'GET',
      key: resume.storageKey
    });
    const response = await fetch(url, { method: 'GET', headers });
    if (!response.ok) {
      return res.status(404).json({
        success: false,
        message: 'File not found in object storage'
      });
    }
    const arrayBuffer = await response.arrayBuffer();
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(resume.originalName)}"`
    );
    res.setHeader('Content-Type', resume.fileType || 'application/octet-stream');
    return res.status(200).send(Buffer.from(arrayBuffer));
  }

  if (provider === 'gridfs') {
    const bucket = getGridFSBucket();
    const fileId = new mongoose.Types.ObjectId(resume.storageKey);
    const files = await bucket.find({ _id: fileId }).toArray();
    if (!files.length) {
      return res.status(404).json({
        success: false,
        message: 'File not found in GridFS storage'
      });
    }
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(resume.originalName)}"`
    );
    res.setHeader('Content-Type', resume.fileType || 'application/octet-stream');
    const downloadStream = bucket.openDownloadStream(fileId);
    downloadStream.on('error', () => {
      if (!res.headersSent) {
        res.status(404).json({ success: false, message: 'Error reading stored file' });
      }
    });
    return downloadStream.pipe(res);
  }

  // Local disk fallback
  if (!resume.filePath || !fs.existsSync(resume.filePath)) {
    return res.status(404).json({
      success: false,
      message: 'File not found on storage server'
    });
  }
  return res.download(resume.filePath, resume.originalName);
};

/**
 * Safely delete a stored resume file from its provider
 */
export const deleteStoredFile = async (resume) => {
  const provider = resume.storageProvider || 'local';

  try {
    if (provider === 's3' && resume.storageKey) {
      const { url, headers } = buildS3Request({
        method: 'DELETE',
        key: resume.storageKey
      });
      await fetch(url, { method: 'DELETE', headers });
      return;
    }

    if (provider === 'gridfs' && resume.storageKey) {
      const bucket = getGridFSBucket();
      await bucket.delete(new mongoose.Types.ObjectId(resume.storageKey));
      return;
    }

    if (resume.filePath && fs.existsSync(resume.filePath)) {
      fs.unlinkSync(resume.filePath);
    }
  } catch {
    // Do not block metadata cleanup if remote file was already removed
  }
};
