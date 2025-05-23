// core/storage/storage.interface.js
export class StorageInterface {
    async upload(fileBuffer, path, mimetype) {
      throw new Error('upload() not implemented');
    }
  
    async delete(path) {
      throw new Error('delete() not implemented');
    }
  
    getPublicUrl(path) {
      throw new Error('getPublicUrl() not implemented');
    }
  }
  