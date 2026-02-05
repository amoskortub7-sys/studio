
'use server';

export async function uploadFile(file: File, folder: 'images' | 'videos' | 'avatars' | 'covers' | 'audio'): Promise<string> {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;

    if (!cloudName || !apiKey) {
        throw new Error("Cloudinary public environment variables are not set.");
    }
    
    // In a real app, the signing endpoint should be protected and not publicly accessible without authentication.
    // For this prototype, we assume it's available.
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const { signature, timestamp } = await fetch(`${baseUrl}/api/cloudinary/sign`, {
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

    // Cloudinary treats audio files under the 'video' resource type for storage and transformations.
    const resourceType = file.type.startsWith('video/') ? 'video' : (file.type.startsWith('audio/') ? 'video' : 'image');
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
