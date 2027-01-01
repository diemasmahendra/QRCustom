# Stage 1: Build frontend (React + Vite + WASM bundle)
FROM node:22-slim AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Build Rust server (Axum + qr-core + resvg)
FROM rust:1.86-slim-bookworm AS rust-builder
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
COPY crates ./crates
RUN cargo build --release -p qr-server

# Stage 3: Minimal runtime image
FROM debian:bookworm-slim AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY --from=rust-builder /app/target/release/qr-server /usr/local/bin/qr-server
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist
COPY frontend/public/characters ./frontend/public/characters

ENV PORT=10000
EXPOSE 10000

CMD ["qr-server"]
