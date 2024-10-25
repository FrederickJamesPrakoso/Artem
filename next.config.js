/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    if (isServer) {
      const execSync = require("child_process").execSync;
      execSync("npx prisma generate");
    }
    return config;
  },
};

module.exports = nextConfig;

