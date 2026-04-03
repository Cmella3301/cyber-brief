FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY server.js .
COPY public/ ./public/
RUN mkdir -p /app/data
EXPOSE 4001
CMD ["npm", "start"]
