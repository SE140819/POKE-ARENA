/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'raw.githubusercontent.com', pathname: '/PokeAPI/sprites/**' },
      { protocol: 'https', hostname: 'assets.pokemon.com' },
      { protocol: 'https', hostname: 'play.pokemonshowdown.com', pathname: '/sprites/**' },
    ],
    formats: ['image/webp'],
    dangerouslyAllowSVG: false,
  },
};

export default nextConfig;
