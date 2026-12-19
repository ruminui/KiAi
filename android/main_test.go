package main

import (
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
)

func TestHTTP(t *testing.T) {
	for _, c := range []struct { host, method, path string; code int }{
		{address,"GET","/",200},{address,"GET","/style.css",200},{address,"GET","/sw.js",200},{address,"GET","/manifest.json",200},{address,"GET","/src/app.mjs",200},{address,"GET","/src/coach-ia.mjs",200},{address,"GET","/health",200},{address,"HEAD","/",200},{address,"GET","/secret",404},{address,"POST","/",405},{"evil.test","GET","/",403},
		{address,"GET","/vendor/pose.js",200},
		{address,"GET","/vendor/pose_landmark_full.tflite",200},
		{address,"GET","/vendor/pose_solution_packed_assets_loader.js",200},
		{address,"GET","/vendor/pose_solution_packed_assets.data",200},
		{address,"GET","/vendor/pose_solution_wasm_bin.js",200},
		{address,"GET","/vendor/pose_solution_wasm_bin.wasm",200},
		{address,"GET","/vendor/pose_solution_simd_wasm_bin.js",200},
		{address,"GET","/vendor/pose_solution_simd_wasm_bin.wasm",200},
		{address,"GET","/vendor/pose_web.binarypb",200}} {
		r := httptest.NewRequest(c.method,"http://"+c.host+c.path,nil)
		w := httptest.NewRecorder()
		handler(w,r)
		if w.Code != c.code { t.Errorf("%v: %d",c,w.Code) }
		if c.code == 200 && w.Header().Get("Content-Security-Policy") == "" { t.Error("missing CSP") }
	}
}
func TestCopy(t *testing.T) {
	d:=t.TempDir()
	src:=filepath.Join(d,"src")
	dst:=filepath.Join(d,"dst")
	os.WriteFile(src,[]byte("one"),0600)
	if e:=copyVerified(src,dst); e!=nil {t.Fatal(e)}
	if e:=copyVerified(src,dst); e!=nil {t.Fatal(e)}
	os.WriteFile(src,[]byte("two"),0600)
	if e:=copyVerified(src,dst);e==nil{t.Fatal("overwrote")}
	b,_:=os.ReadFile(dst)
	if string(b)!="one"{t.Fatal("changed")}
}