FROM node:22 AS builder

WORKDIR /app

# Copy dependency definitions
COPY package*.json ./

# Install dependencies and generate Prisma client
RUN npm install

# Copy source code
COPY . .

RUN npm run build



FROM nginx:alpine


COPY --from=builder /app/dist /usr/share/nginx/html

COPY ./default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80