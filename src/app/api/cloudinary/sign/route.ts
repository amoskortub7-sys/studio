import { v2 as cloudinary } from 'cloudinary';
import { NextResponse } from 'next/server';

// This configures the Cloudinary instance with your credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export async function POST(request: Request) {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const body = await request.json();
    const { folder } = body;

    try {
        const signature = cloudinary.utils.api_sign_request({
            timestamp,
            folder,
        }, process.env.CLOUDINARY_API_SECRET!);

        return NextResponse.json({ timestamp, signature });

    } catch (error) {
        console.error('Error signing Cloudinary request:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
