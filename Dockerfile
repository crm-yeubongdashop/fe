FROM node:22.6.0 AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json package-lock.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Copy all files
COPY . .

# Build the app
RUN yarn build

# Stage 2: Serve with Nginx
FROM node:22.6.0

# Set working directory
WORKDIR /app

# Set environment variables from build args (will be overridden at runtime)
ARG VITE_API_URL
ARG VITE_WS_URL
ARG VITE_BASE_URL
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_WS_URL=${VITE_WS_URL}
ENV VITE_BASE_URL=${VITE_BASE_URL}

RUN yarn global add serve

# Copy the built app to Nginx serve directory
COPY --from=builder /app/dist ./dist

# Expose port 80
EXPOSE 5000

# Start the app
CMD ["serve", "-s", "dist", "-l", "5000"]
