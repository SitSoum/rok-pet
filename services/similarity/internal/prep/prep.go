// Package prep turns a photo into the numbers DINOv2 reads, and its answer into a fingerprint.
// Pure Go, so it is tested without the model.
package prep

import (
	"bytes"
	"errors"
	"image"
	_ "image/jpeg" // decoders for image.Decode
	_ "image/png"
	"math"

	"golang.org/x/image/draw"
	_ "golang.org/x/image/webp"
)

// Size is the square the model sees: 224 x 224, cut from the middle after the short side
// is scaled to 256 (the same steps DINOv2 was trained with).
const (
	Size  = 224
	short = 256
)

// ImageNet colour averages and spreads, per channel (red, green, blue)
var (
	mean = [3]float32{0.485, 0.456, 0.406}
	std  = [3]float32{0.229, 0.224, 0.225}
)

// =========================
// PHOTO -> PIXELS
// =========================
// Pixels returns 3 x 224 x 224 numbers, channel by channel (the model's NCHW layout).
func Pixels(data []byte) ([]float32, error) {
	img, _, err := image.Decode(bytes.NewReader(data))
	if err != nil {
		return nil, errors.New("not a JPEG, PNG or WebP photo")
	}
	return fromImage(img), nil
}

func fromImage(img image.Image) []float32 {
	// 1. scale so the short side is 256
	b := img.Bounds()
	w, h := b.Dx(), b.Dy()
	var nw, nh int
	if w < h {
		nw, nh = short, int(math.Round(float64(h)*short/float64(w)))
	} else {
		nw, nh = int(math.Round(float64(w)*short/float64(h))), short
	}
	scaled := image.NewRGBA(image.Rect(0, 0, nw, nh))
	draw.CatmullRom.Scale(scaled, scaled.Bounds(), img, b, draw.Src, nil)

	// 2. cut the 224 x 224 middle  3. scale to 0..1 and normalise each channel
	x0, y0 := (nw-Size)/2, (nh-Size)/2
	out := make([]float32, 3*Size*Size)
	plane := Size * Size
	for y := 0; y < Size; y++ {
		for x := 0; x < Size; x++ {
			i := scaled.PixOffset(x0+x, y0+y)
			p := y*Size + x
			for c := 0; c < 3; c++ {
				v := float32(scaled.Pix[i+c]) / 255
				out[c*plane+p] = (v - mean[c]) / std[c]
			}
		}
	}
	return out
}

// =========================
// MODEL ANSWER -> FINGERPRINT
// =========================
// Fingerprint takes the model's answer, shaped [1, tokens, dim] (use the first, summary token)
// or [1, dim], and scales it to length 1, as cosine distance in the database expects.
func Fingerprint(shape []int64, data []float32, dim int) ([]float32, error) {
	var v []float32
	switch {
	case len(shape) == 3 && shape[0] == 1 && int(shape[2]) == dim:
		v = data[:dim]
	case len(shape) == 2 && shape[0] == 1 && int(shape[1]) == dim:
		v = data
	default:
		return nil, errors.New("the model answered with an unexpected shape")
	}
	var sum float64
	for _, x := range v {
		sum += float64(x) * float64(x)
	}
	length := math.Sqrt(sum)
	if length == 0 {
		return nil, errors.New("the model answered with all zeros")
	}
	out := make([]float32, dim)
	for i, x := range v {
		out[i] = float32(float64(x) / length)
	}
	return out, nil
}
