# 1. Use the official Puppeteer image (comes with Chrome and Node.js pre-installed)
FROM ghcr.io/puppeteer/puppeteer:23.0.0

# 2. Switch to root to install any extra packages (if needed) for teh permission to avoid EACCES Error
USER root

# 3. Set the working directory
WORKDIR /backend

# 4. Copy package files and install dependencies
# Note: We use --omit=optional to keep the image slim
COPY package*.json ./
RUN npm install

# 5. Copy your backend source code
COPY . .

# 6. Expose the backend port
EXPOSE 3000

# 7. Start the app
CMD ["npm", "start"]
