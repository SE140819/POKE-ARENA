/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'raw.githubusercontent.com', pathname: '/PokeAPI/sprites/**' },
      { protocol: 'https', hostname: 'assets.pokemon.com' },
    ],
    formats: ['image/webp'],
    dangerouslyAllowSVG: false,
  },
};

export default nextConfig;
