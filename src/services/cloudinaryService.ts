export async function uploadFile(file: File, folder: 'images' | 'videos' | 'avatars' | 'covers'): Promise<string> {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;

    if (!cloudName || !apiKey) {
        throw new Error("Cloudinary public environment variables are not set.");
    }

    const { signature, timestamp } = await fetch('/api/cloudinary/sign', {
        method: 'POST',
        body: JSON.stringify({ folder }),
        headers: { 'Content-Type': 'application/json' },
    }).then(r => r.json());

    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', apiKey);
    formData.append('signature', signature);
    formData.append('timestamp', timestamp);
    formData.append('folder', folder);

    const resourceType = file.type.startsWith('video/') ? 'video' : 'image';
    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;

    const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
    }).then(r => r.json());

    if (response.error) {
        throw new Error(response.error.message);
    }
    
    return response.secure_url;
}
