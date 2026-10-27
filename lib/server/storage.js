import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'node:crypto';

const bucket = 'profiles';
const storage = new S3Client({
  region: process.env.AWS_REGION,
  endpoint: process.env.AWS_ENDPOINT_URL_S3,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

export function createPhotoKey(userId, contentType) {
  const extension = contentType.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'img';
  return `${userId}/${randomUUID()}.${extension}`;
}

export function uploadUrl(key, contentType) {
  return getSignedUrl(storage, new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  }), { expiresIn: 600 });
}

export function photoUrl(key) {
  return getSignedUrl(storage, new GetObjectCommand({ Bucket: bucket, Key: key }), { expiresIn: 3600 });
}

export function deletePhoto(key) {
  return storage.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}
