package prep

import (
	"bytes"
	"image"
	"image/color"
	"image/png"
	"math"
	"testing"
)

func pngOf(w, h int, c color.Color) []byte {
	img := image.NewRGBA(image.Rect(0, 0, w, h))
	for y := 0; y < h; y++ {
		for x := 0; x < w; x++ {
			img.Set(x, y, c)
		}
	}
	var buf bytes.Buffer
	_ = png.Encode(&buf, img)
	return buf.Bytes()
}

func TestPixelsSizeAndNormalising(t *testing.T) {
	// a wide white photo: every red value is (1 - 0.485) / 0.229
	px, err := Pixels(pngOf(400, 300, color.White))
	if err != nil {
		t.Fatal(err)
	}
	if len(px) != 3*Size*Size {
		t.Fatalf("got %d numbers", len(px))
	}
	want := (1 - mean[0]) / std[0]
	if math.Abs(float64(px[0]-want)) > 1e-4 {
		t.Fatalf("red = %v, want %v", px[0], want)
	}
	// blue plane starts at 2 * 224 * 224
	wantB := (1 - mean[2]) / std[2]
	if math.Abs(float64(px[2*Size*Size]-wantB)) > 1e-4 {
		t.Fatalf("blue = %v, want %v", px[2*Size*Size], wantB)
	}
}

func TestPixelsTallPhoto(t *testing.T) {
	if _, err := Pixels(pngOf(100, 900, color.Black)); err != nil {
		t.Fatal(err)
	}
}

func TestPixelsRefusesNonPhoto(t *testing.T) {
	if _, err := Pixels([]byte("not a photo")); err == nil {
		t.Fatal("want an error")
	}
}

func TestFingerprintTakesFirstTokenAndScales(t *testing.T) {
	// [1, 2 tokens, dim 2]: first token (3, 4) becomes (0.6, 0.8)
	fp, err := Fingerprint([]int64{1, 2, 2}, []float32{3, 4, 9, 9}, 2)
	if err != nil {
		t.Fatal(err)
	}
	if math.Abs(float64(fp[0]-0.6)) > 1e-6 || math.Abs(float64(fp[1]-0.8)) > 1e-6 {
		t.Fatalf("got %v", fp)
	}
}

func TestFingerprintRefusesWrongSize(t *testing.T) {
	if _, err := Fingerprint([]int64{1, 768}, make([]float32, 768), 1024); err == nil {
		t.Fatal("want an error for a 768-number model")
	}
}
