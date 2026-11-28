FROM docker.io/library/node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0
COPY --chown=node:node web/ web/
COPY --chown=node:node extension/video-link.mjs extension/video-link.mjs
USER node
EXPOSE 3000
CMD ["node", "web/server.mjs"]
