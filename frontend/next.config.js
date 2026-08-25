/** @type {import('next').NextConfig} */
const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3333";

let backendHostname = "localhost";
try {
  backendHostname = new URL(backendUrl).hostname;
} catch {
  // mantém o padrão "localhost" se a URL não puder ser parseada
}

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "http", hostname: backendHostname },
      { protocol: "https", hostname: backendHostname },
    ],
  },
};

module.exports = nextConfig;
