// The photo likeness service: POST /v1/embed with a photo's bytes, get back its DINOv2
// fingerprint (1,024 numbers of length 1). Pets that look alike get fingerprints close together.
//
// Settings (environment):
//
//	MODEL_PATH    the DINOv2 ONNX file          default /models/dinov2-large.onnx
//	ORT_LIB       the ONNX Runtime library      default /usr/lib/libonnxruntime.so
//	MODEL_NAME    stored beside each vector     default dinov2-large
//	MODEL_INPUT   the model's input name        default pixel_values
//	MODEL_OUTPUT  the model's output name       default last_hidden_state
//	PORT          default 8080
package main

import (
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"os"
	"runtime"

	"github.com/SitSoum/rok-pet/services/similarity/internal/prep"
	ort "github.com/yalue/onnxruntime_go"
)

// Dim matches photo_embeddings.embedding (vector(1024)) in the database
const Dim = 1024

const maxPhotoBytes = 10 << 20

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

// =========================
// MODEL
// =========================
type model struct {
	session *ort.DynamicAdvancedSession
	name    string
	slots   chan struct{} // at most this many photos at once, to cap memory
}

func loadModel() (*model, error) {
	ort.SetSharedLibraryPath(env("ORT_LIB", "/usr/lib/libonnxruntime.so"))
	if err := ort.InitializeEnvironment(); err != nil {
		return nil, err
	}
	opts, err := ort.NewSessionOptions()
	if err != nil {
		return nil, err
	}
	defer opts.Destroy()
	if err := opts.SetIntraOpNumThreads(runtime.NumCPU()); err != nil {
		return nil, err
	}
	s, err := ort.NewDynamicAdvancedSession(env("MODEL_PATH", "/models/dinov2-large.onnx"),
		[]string{env("MODEL_INPUT", "pixel_values")}, []string{env("MODEL_OUTPUT", "last_hidden_state")}, opts)
	if err != nil {
		return nil, err
	}
	return &model{session: s, name: env("MODEL_NAME", "dinov2-large"), slots: make(chan struct{}, 2)}, nil
}

func (m *model) embed(photo []byte) ([]float32, error) {
	pixels, err := prep.Pixels(photo)
	if err != nil {
		return nil, err
	}
	m.slots <- struct{}{}
	defer func() { <-m.slots }()

	input, err := ort.NewTensor(ort.NewShape(1, 3, prep.Size, prep.Size), pixels)
	if err != nil {
		return nil, err
	}
	defer input.Destroy()
	outputs := []ort.Value{nil} // the runtime sizes the answer itself
	if err := m.session.Run([]ort.Value{input}, outputs); err != nil {
		return nil, err
	}
	defer outputs[0].Destroy()
	answer, ok := outputs[0].(*ort.Tensor[float32])
	if !ok {
		return nil, errors.New("the model did not answer with float32 numbers")
	}
	return prep.Fingerprint(answer.GetShape(), answer.GetData(), Dim)
}

// =========================
// HTTP
// =========================
func main() {
	m, err := loadModel()
	if err != nil {
		log.Fatalf("could not load the model: %v", err)
	}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Write([]byte("ok"))
	})
	mux.HandleFunc("POST /v1/embed", func(w http.ResponseWriter, r *http.Request) {
		photo, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxPhotoBytes))
		if err != nil {
			http.Error(w, "photo too big", http.StatusRequestEntityTooLarge)
			return
		}
		vector, err := m.embed(photo)
		if err != nil {
			log.Printf("embed: %v", err)
			http.Error(w, err.Error(), http.StatusUnprocessableEntity)
			return
		}
		w.Header().Set("content-type", "application/json")
		json.NewEncoder(w).Encode(map[string]any{"embedding": vector, "model": m.name})
	})

	addr := ":" + env("PORT", "8080")
	log.Printf("similarity service on %s, model %s", addr, m.name)
	log.Fatal(http.ListenAndServe(addr, mux))
}
