FROM node:26-alpine as builder

WORKDIR '/app/client'

COPY ./package.json .
RUN npm install
COPY . .
RUN npm run build

FROM nginx
EXPOSE 80
COPY --from=builder /app/client/dist /usr/share/nginx/html