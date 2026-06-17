FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
COPY shared/package.json ./shared/package.json
COPY server/package.json ./server/package.json
COPY client/portal-operador/package.json ./client/portal-operador/package.json
COPY client/portal-receptor/package.json ./client/portal-receptor/package.json

RUN npm install

COPY . .
RUN npm run build

FROM node:22-alpine AS runtime

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000

COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/shared ./shared
COPY --from=build /app/server ./server
COPY --from=build /app/client/portal-operador/dist ./client/portal-operador/dist
COPY --from=build /app/client/portal-receptor/dist ./client/portal-receptor/dist

EXPOSE 4000

CMD ["npm", "run", "start", "--workspace", "@school-door/server"]
