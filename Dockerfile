FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# vite.config.js sets base: '/church-calendar/' for the GitHub Pages deploy
# (served at a subpath); this image is served from the domain root instead.
# These are public site IDs/tokens, not credentials. Blank disables the provider.
ARG VITE_UMAMI_CALENDAR_ID
ARG VITE_UMAMI_BIBLE_ID
ARG VITE_CF_CALENDAR_TOKEN
ARG VITE_CF_BIBLE_TOKEN
ENV VITE_UMAMI_CALENDAR_ID=$VITE_UMAMI_CALENDAR_ID VITE_UMAMI_BIBLE_ID=$VITE_UMAMI_BIBLE_ID VITE_CF_CALENDAR_TOKEN=$VITE_CF_CALENDAR_TOKEN VITE_CF_BIBLE_TOKEN=$VITE_CF_BIBLE_TOKEN
RUN npx vite build --base=/

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN nginx -t
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
