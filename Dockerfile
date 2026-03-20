FROM node:20-alpine AS build-stage
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# 2. Fáze: Produkce (použijeme lehký Nginx server pro servírování souborů)
FROM nginx:stable-alpine
# Zkopírujeme build z první fáze do Nginxu
COPY --from=build-stage /app/dist /usr/share/nginx/html
# Pokud používáš React Router, budeš možná potřebovat vlastní nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

# FROM node:20-alpine AS production-stage
# WORKDIR /app
# COPY --from=build-stage /app/dist ./dist
# COPY package*.json ./
# RUN npm install --only=production
# CMD ["node", "dist/index.js"]