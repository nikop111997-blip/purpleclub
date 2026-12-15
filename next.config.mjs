/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  reactCompiler: true,
allowedDevOrigins: ['1a88-2405-201-5c05-9072-e581-ae6e-dd98-1abb.ngrok-free.app'],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.pexels.com",
        
      },
    ],
  },
};

export default nextConfig;