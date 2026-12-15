package main

import (
	"bytes"
	"crypto/sha256"
	"embed"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"time"
)

//go:embed app/*
var assets embed.FS

const version = "0.3.1"
const address = "127.0.0.1:18743"
const health = "KIAI_DESKTOP_0.3.1"

func handler(w http.ResponseWriter, r *http.Request) {
	if r.Host != address {
		http.Error(w, "Invalid host", 403)
		return
	}
	if r.Method != "GET" && r.Method != "HEAD" {
		w.Header().Set("Allow", "GET, HEAD")
		http.Error(w, "Method not allowed", 405)
		return
	}
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Referrer-Policy", "no-referrer")
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("X-Frame-Options", "DENY")
	w.Header().Set("Permissions-Policy", "camera=(self), microphone=(), geolocation=()")
	w.Header().Set("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-eval'; connect-src 'self'; worker-src 'self' blob:; media-src 'self' blob:; img-src 'self' data: blob:; style-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
	if r.URL.Path == "/health" {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		fmt.Fprint(w, health)
		return
	}
	name := r.URL.Path
	if name == "/" { name = "/index.html" }
	types := map[string]string{
		"/index.html":                                  "text/html; charset=utf-8",
		"/app.js":                                      "text/javascript; charset=utf-8",
		"/engine.js":                                   "text/javascript; charset=utf-8",
		"/motion.js":                                   "text/javascript; charset=utf-8",
		"/motion-ui.js":                                "text/javascript; charset=utf-8",
		"/style.css":                                   "text/css; charset=utf-8",
		"/boxing-techniques.js":                        "text/javascript; charset=utf-8",
		"/normalization.js":                            "text/javascript; charset=utf-8",
		"/feedback.js":                                 "text/javascript; charset=utf-8",
		"/reference-db.js":                             "text/javascript; charset=utf-8",
		"/reference-samples.json":                      "application/json; charset=utf-8",
		"/vendor/pose.js":                              "text/javascript; charset=utf-8",
		"/vendor/pose_landmark_full.tflite":            "application/octet-stream",
		"/vendor/pose_solution_packed_assets_loader.js": "text/javascript; charset=utf-8",
		"/vendor/pose_solution_packed_assets.data":     "application/octet-stream",
		"/vendor/pose_solution_wasm_bin.js":            "text/javascript; charset=utf-8",
		"/vendor/pose_solution_wasm_bin.wasm":          "application/wasm",
		"/vendor/pose_solution_simd_wasm_bin.js":       "text/javascript; charset=utf-8",
		"/vendor/pose_solution_simd_wasm_bin.wasm":     "application/wasm",
		"/vendor/pose_web.binarypb":                    "application/octet-stream",
	}
	t, ok := types[name]
	if !ok { http.NotFound(w, r); return }
	b, e := assets.ReadFile("app" + name)
	if e != nil { http.Error(w, "Missing embedded asset", 500); return }
	w.Header().Set("Content-Type", t)
	http.ServeContent(w, r, name, time.Time{}, bytes.NewReader(b))
}
func openBrowser() error {
	u := "http://" + address + "/"
	if runtime.GOOS == "windows" { return exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", u).Start() }
	return exec.Command("xdg-open", u).Start()
}
func existing() bool {
	c := http.Client{Timeout: 2 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	r, e := c.Get("http://" + address + "/health")
	if e != nil { return false }
	defer r.Body.Close()
	b, e := io.ReadAll(io.LimitReader(r.Body, 128))
	return e == nil && r.StatusCode == 200 && string(b) == health
}
func run(noBrowser bool) error {
	l, e := net.Listen("tcp4", address)
	if e != nil {
		if existing() && !noBrowser { return openBrowser() }
		return fmt.Errorf("Puerto ocupado. Cierra KiAi anterior u otra aplicacion en %s: %w", address, e)
	}
	defer l.Close()
	s := &http.Server{Handler: http.HandlerFunc(handler), ReadHeaderTimeout: 3*time.Second, ReadTimeout: 5*time.Second, WriteTimeout: 30*time.Second, IdleTimeout: 15*time.Second, MaxHeaderBytes: 8192}
	if !noBrowser { if e = openBrowser(); e != nil { fmt.Println("Abri manualmente http://" + address + "/") } }
	fmt.Println("KiAi Desktop", version, "http://"+address+"/ - Cerrar esta ventana detiene el servidor.")
	return s.Serve(l)
}
func copyVerified(src, dst string) error {
	b, e := os.ReadFile(src)
	if e != nil { return e }
	if old, e := os.ReadFile(dst); e == nil {
		if sha256.Sum256(old) == sha256.Sum256(b) { return nil }
		return errors.New("Ya existe un ejecutable diferente; no se sobrescribio")
	} else if !os.IsNotExist(e) { return e }
	f, e := os.CreateTemp(filepath.Dir(dst), "kiai-*.tmp")
	if e != nil { return e }
	tmp := f.Name()
	defer os.Remove(tmp)
	if _, e = f.Write(b); e != nil { f.Close(); return e }
	if e = f.Close(); e != nil { return e }
	return os.Rename(tmp, dst)
}
func install() error {
	if runtime.GOOS != "windows" { return errors.New("Instalador para Windows") }
	base := os.Getenv("LOCALAPPDATA")
	if base == "" { return errors.New("LOCALAPPDATA no disponible") }
	dir := filepath.Join(base, "KiAiDesktop", version)
	if e := os.MkdirAll(dir, 0755); e != nil { return e }
	src, e := os.Executable()
	if e != nil { return e }
	dst := filepath.Join(dir, "KiAi.exe")
	if e = copyVerified(src, dst); e != nil { return e }
	cmd := exec.Command("powershell.exe", "-NoProfile", "-NonInteractive", "-Command", `$ErrorActionPreference='Stop'; $desktop=[Environment]::GetFolderPath('DesktopDirectory'); if(-not $desktop){throw 'Desktop unavailable'}; $s=(New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $desktop 'KiAi Desktop 0.3.1.lnk')); $s.TargetPath=$env:KIAI_INSTALL_TARGET; $s.WorkingDirectory=Split-Path $env:KIAI_INSTALL_TARGET; $s.Description='KiAi Desktop 0.3.1'; $s.Save()`)
	cmd.Env = append(os.Environ(), "KIAI_INSTALL_TARGET="+dst)
	if b, e := cmd.CombinedOutput(); e != nil { return fmt.Errorf("Aplicacion copiada en %s, pero fallo el acceso directo: %s %w", dst, b, e) }
	fmt.Println("Instalado correctamente:", dst, "\nAcceso directo: KiAi Desktop 0.3.1")
	return nil
}
func main() {
	mode := strings.ToLower(filepath.Base(os.Args[0]))
	isInstall := strings.HasPrefix(mode, "instalar")
	noBrowser := false
	for _, a := range os.Args[1:] {
		if a == "--install" { isInstall = true }
		if a == "--no-browser" { noBrowser = true }
	}
	var e error
	if isInstall { e = install() } else { e = run(noBrowser) }
	if e != nil { fmt.Fprintln(os.Stderr, e) }
	if (isInstall || e != nil) && !noBrowser { fmt.Println("Presiona Enter para cerrar."); fmt.Scanln() }
	if e != nil { os.Exit(1) }
}
