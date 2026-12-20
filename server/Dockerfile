FROM keymetrics/pm2:26-alpine

WORKDIR '/app/server'

COPY ./package.json .
RUN npm install
RUN npm install tsx
COPY . .


# CMD ['npx', 'prisma', 'db', 'update', '&&', 'pm2', 'start', 'server.ts']
CMD ["pm2", "start", "server.ts"]