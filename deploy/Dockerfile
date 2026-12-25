# Run from the root of the repository: docker build -f deploy/Dockerfile .
FROM node:24-alpine AS build
WORKDIR /site
COPY site .
RUN npm run build

FROM caddy:2-alpine
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /site/dist /srv
HEALTHCHECK --start-period=10s --start-interval=1s CMD wget -qO /dev/null http://127.0.0.1:8080/
