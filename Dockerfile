FROM node:16-alpine as builder
ENV NODE_OPTIONS="--max-old-space-size=4028"
ENV NODE_ENV build

WORKDIR /home/node

COPY . /home/node

RUN apk add git --no-cache
RUN npm i --pure-lockfile --legacy-peer-deps
RUN npm run build

FROM node:16-alpine

ENV NODE_ENV production

WORKDIR /home/node

COPY --from=builder /home/node/package*.json /home/node/
COPY --from=builder /home/node/dist/ /home/node/dist/
COPY --from=builder /home/node/credential-analytic.json /home/node/
# COPY --from=builder /home/node/.npmrc /home/node/


RUN npm i --legacy-peer-deps --production
EXPOSE 3000

CMD ["node", "dist/src/main.js"]
