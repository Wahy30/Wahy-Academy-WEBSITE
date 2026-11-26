// Cloudinary upload service

/**
 * Interface for file upload services to allow easy migration
 * from direct-to-Cloudinary to Firebase Functions signed uploads later.
 */
export interface IUploadService {
  uploadFile(file: File, folder?: string): Promise<string>;
}

class CloudinaryUploadService implements IUploadService {
  private cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'ddrmfm2l3';
  private apiKey = import.meta.env.VITE_CLOUDINARY_API_KEY || '733188834717444';
  private apiSecret = import.meta.env.VITE_CLOUDINARY_API_SECRET || 'twk2lTkRiM54fPUTaBVcpWQDRh4';
  
  async uploadFile(file: File, folder: string = 'general'): Promise<string> {
    const timestamp = Math.round(new Date().getTime() / 1000).toString();
    
    // Create the signature string based on parameters we are sending
    const signatureString = `folder=${folder}&timestamp=${timestamp}${this.apiSecret}`;
    
    // Hash it with SHA-1
    const hashBuffer = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(signatureString));
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const signature = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', this.apiKey);
    formData.append('timestamp', timestamp);
    formData.append('signature', signature);
    formData.append('folder', folder);

    try {
      const response = await fetch(`https://api.cloudinary.com/v1_1/${this.cloudName}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Cloudinary upload failed: ${response.statusText}`);
      }

      const data = await response.json();
      return data.secure_url;
    } catch (error) {
      console.error('Error uploading file to Cloudinary:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const uploadService = new CloudinaryUploadService();
