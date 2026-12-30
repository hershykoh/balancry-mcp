FROM node:22-alpine
WORKDIR /app
COPY package.json LICENSE README.md ./
COPY bin ./bin
RUN chmod +x /app/bin/balancry-mcp.js
ENV BALANCRY_MCP_URL=https://balancry.com/mcp
ENV BALANCRY_MCP_TOKEN=bcr_demo_readonly_sandbox_v1
ENTRYPOINT ["node", "/app/bin/balancry-mcp.js"]
