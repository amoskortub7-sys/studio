/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['undici', '@genkit-ai/google-genai'],
  typescript: {
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
