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
# ONNX Runtime 1.31.0: the version the Go wrapper's headers are written for. Taken from
# Microsoft's NuGet package: the GitHub repo that held the release files answers 404.
FROM debian:bookworm-slim
ARG ORT_VERSION=1.31.0
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl unzip \
 && curl -fsSL -o /tmp/ort.nupkg \
    "https://api.nuget.org/v3-flatcontainer/microsoft.ml.onnxruntime/${ORT_VERSION}/microsoft.ml.onnxruntime.${ORT_VERSION}.nupkg" \
 && unzip -j /tmp/ort.nupkg "runtimes/linux-x64/native/libonnxruntime.so" -d /usr/lib/ \
 && rm -f /tmp/ort.nupkg \
 && apt-get purge -y curl unzip && apt-get autoremove -y && rm -rf /var/lib/apt/lists/*
COPY --from=build /similarity /usr/local/bin/similarity
USER nobody
EXPOSE 8080
CMD ["similarity"]
