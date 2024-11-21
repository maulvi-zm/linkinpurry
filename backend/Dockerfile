# Use the official Node.js image as the base
FROM node:18-alpine

# Set working directory in the container
WORKDIR /app

# Copy package.json and package-lock.json to install dependencies
COPY package*.json ./

# Install all dependencies, including devDependencies
RUN npm install --omit=optional

# Copy the rest of the application files
COPY . .

# Expose the port your application will run on
EXPOSE 3000

# Start the application in development mode
CMD ["npm", "run", "dev"]
