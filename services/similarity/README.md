# Photo likeness service

A small Go server that turns a pet photo into a DINOv2 fingerprint (1,024 numbers).
The worker sends every new photo here, and photo search sends the searched photo.
Photos whose fingerprints sit close together look alike.

Without it, development uses a rough stand-in (a 32 x 32 grey thumbnail). Fingerprints from the
two never mix: each one is stored with its model name.

## 1. Make the model file (once)

The model is DINOv2 large, exported to ONNX. It is about 1.2 GB, so it is not in the repo.

If you have the packed model (`dist/models/similarity-models.tar`, checked by `SHA256SUMS`
beside it), take `model.onnx` out of it, save it as `dinov2-large.onnx` in the models folder,
and set `SIMILARITY_MODEL_OUTPUT=output` in `.env`: that export answers one 1,024-number row
named `output`. Its `manifest.json` gives the model file's SHA-256.

Otherwise, on a machine with Python:

```
pip install "optimum[exporters]"
optimum-cli export onnx --model facebook/dinov2-large dinov2-large-onnx/
```

Copy `dinov2-large-onnx/model.onnx` to a models folder outside the project, named
`dinov2-large.onnx`. Its input is `pixel_values` and its output `last_hidden_state`,
which are the service's defaults.

## 2. Run it

```
docker compose up -d --wait similarity
```

Compose mounts the folder named by `MODELS_DIR` (in `.env`) at `/models`. Then set
`SIMILARITY_URL=http://127.0.0.1:8090` in `.env` and `apps/web/.env.local`, and restart the
worker and the website.

## Settings

| Name | Default | What |
|---|---|---|
| `MODEL_PATH` | `/models/dinov2-large.onnx` | the model file |
| `ORT_LIB` | `/usr/lib/libonnxruntime.so` | ONNX Runtime library (in the image) |
| `MODEL_NAME` | `dinov2-large` | stored beside each fingerprint |
| `MODEL_INPUT` / `MODEL_OUTPUT` | `pixel_values` / `last_hidden_state` | names inside the model |
| `PORT` | `8080` | |

## API

- `POST /v1/embed`: body is the photo (JPEG, PNG or WebP, up to 10 MB). Answers
  `{"embedding": [1024 numbers], "model": "dinov2-large"}`.
- `GET /healthz`: `ok`.

## Tests

`go test ./...` checks the photo preparation (resize, middle cut, colour scaling) and the
fingerprint step without the model.
