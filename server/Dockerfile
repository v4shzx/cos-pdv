FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install

# Crear el directorio de datos para SQLite
RUN mkdir -p data

COPY . .

EXPOSE 3001

CMD ["node", "server.js"]
