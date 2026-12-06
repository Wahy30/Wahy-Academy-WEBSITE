import { auth } from '@/firebase/auth';

export interface IUploadService {
  uploadFile(file: File, folder?: string): Promise<string>;
}

interface SignResponse {
  timestamp: number;
  signature: string;
  apiKey: string;
  cloudName: string;
  folder?: string;
}

class CloudinaryUploadService implements IUploadService {
  async uploadFile(file: File, folder: string = 'general'): Promise<string> {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('Authentication required to upload files');
    }

    const idToken = await currentUser.getIdToken();

    const signResponse = await fetch('/api/cloudinary-sign', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ folder }),
    });

    if (!signResponse.ok) {
      throw new Error(`Failed to obtain upload signature (${signResponse.status})`);
    }

    const { timestamp, signature, apiKey, cloudName, folder: signedFolder } =
      (await signResponse.json()) as SignResponse;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', apiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('signature', signature);
    formData.append('folder', signedFolder || folder);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Cloudinary upload failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data.secure_url as string;
  }
}

export const uploadService = new CloudinaryUploadService();
