# อ่านได้ · ศูนย์เรียนรู้นักอ่าน ป.1
# image เล็ก เพราะ CSS/JS ถูกคอมไพล์เก็บไว้แล้ว ไม่ต้อง npm install ตอนรัน
FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000 \
    HOST=0.0.0.0 \
    TZ=Asia/Bangkok \
    CACHE_DIR=/app/.cache

COPY package.json ./
COPY server.js index.html README.md ./
COPY assets ./assets

RUN mkdir -p /app/.cache && chown -R node:node /app
USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
