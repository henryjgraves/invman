FROM node:26-alpine

WORKDIR '/app/server'

COPY ./package.json .
RUN npm install
COPY . .

CMD ["npm", "run", "dev"]