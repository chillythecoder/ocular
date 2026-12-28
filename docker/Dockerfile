FROM node:24-slim
WORKDIR /app
COPY . .
RUN mkdir /data && chown node /data
ENV HOST=0.0.0.0 OCULAR_DB=/data/ocular.db
USER node
EXPOSE 3000
CMD ["node","apps/server/src/index.mjs"]
