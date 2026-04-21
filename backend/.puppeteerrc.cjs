const { join } = require('path');

/**
 * @type {import("puppeteer").Configuration}
 */
module.exports = {
  // Use a local cache for development
  cacheDirectory: join(__dirname, 'node_modules', '.cache', 'puppeteer'),
  
  // ONLY use the Linux path if we are actually inside a Linux environment (Docker)
  executablePath: process.platform === 'linux' 
    ? '/usr/bin/google-chrome' 
    : undefined, 
};
