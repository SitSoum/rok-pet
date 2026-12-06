# The photo likeness service. The model file is not in the image: mount it at /models
# (see README.md for how to make it).

# =========================
# BUILD
# =========================
FROM golang:1.27-bookworm AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=1 go build -trimpath -ldflags="-s -w" -o /similarity .

# =========================
# RUN
# =========================
# ONNX Runtime 1.31.0: the version the Go wrapper's headers are written for
FROM debian:bookworm-slim
ARG ORT_VERSION=1.31.0
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl \
 && curl -fsSL "https://github.com/microsoft/onnxruntime/releases/download/v${ORT_VERSION}/onnxruntime-linux-x64-${ORT_VERSION}.tgz" \
    | tar -xz -C /tmp \
 && cp /tmp/onnxruntime-linux-x64-${ORT_VERSION}/lib/libonnxruntime.so* /usr/lib/ \
 && ln -sf /usr/lib/libonnxruntime.so.${ORT_VERSION} /usr/lib/libonnxruntime.so \
 && rm -rf /tmp/onnxruntime-* \
 && apt-get purge -y curl && apt-get autoremove -y && rm -rf /var/lib/apt/lists/*
COPY --from=build /similarity /usr/local/bin/similarity
USER nobody
EXPOSE 8080
CMD ["similarity"]
