// core/storage/storage.factory.js
import { S3StorageAdapter } from "./s3.adapter.js";

let storageInstance;

export function getStorage() {
  if (!storageInstance) {
    // En el futuro puedes hacer un switch aquí por env: 'minio', 'gcp', etc.
    storageInstance = new S3StorageAdapter();
  }
  return storageInstance;
}
