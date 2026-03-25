/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["edge-tts", "three", "@react-three/fiber", "@remotion/three"],
  webpack: (config) => {
    config.externals = [...(config.externals || []), "puppeteer-core", "@remotion/renderer", "@remotion/bundler"];
    return config;
  },
  experimental: {
    serverComponentsExternalPackages: ["@remotion/renderer", "@remotion/bundler", "remotion", "google-translate-api-x"],
  },
};

export default nextConfig;
