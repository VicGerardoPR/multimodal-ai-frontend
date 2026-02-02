FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Dev mode for flexibility in demo
EXPOSE 3000
CMD ["npm", "run", "dev"]
