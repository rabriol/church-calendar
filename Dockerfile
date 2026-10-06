FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# vite.config.js sets base: '/church-calendar/' for the GitHub Pages deploy
# (served at a subpath); this image is served from the domain root instead.
RUN npx vite build --base=/

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
