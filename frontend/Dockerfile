# Use the official Node.js image as the base image
FROM node:18-alpine

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the node_modules
COPY node_modules ./node_modules

# Expose the port Vite runs on
EXPOSE 5173

# Command to run the Vite development server
CMD ["npm", "run", "dev"]
