// core/storage/storage.interface.js


// StorageLocation.ts
export enum StorageLocation {
  USERS = 'users/',
  PRODUCTS = 'products/',
  REPORTS = 'reports/',
}

export class StorageInterface {


  async upload(
    fileBuffer: Buffer,
    originalName: string,
    contentType: string,
    location: StorageLocation
  ) {
    throw new Error('upload() not implemented');
  }

  async delete(path: string) {
    throw new Error('delete() not implemented');
  }

  getPublicUrl(path: string) {
    throw new Error('getPublicUrl() not implemented');
  }
}


