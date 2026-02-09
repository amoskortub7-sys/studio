/** @type {import('next').NextConfig} */
const nextConfig = {
    transpilePackages: ['undici', 'genkit', '@genkit-ai/google-genai'],
};

export default nextConfig;
