package com.kiai.coach;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.view.WindowInsets;
import android.webkit.*;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Locale;
import java.util.Set;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String ENTRY = "https://" + HOST + "/assets/index.html";
    private static final int CAMERA_CODE = 10;
    private WebView web;
    private TextToSpeech tts;
    private volatile boolean voiceReady;
    private boolean active;
    private PermissionRequest pendingCamera;

    private static boolean origin(Uri u) {
        return u != null && "https".equals(u.getScheme()) && HOST.equals(u.getHost())
                && u.getPort() == -1 && u.getUserInfo() == null;
    }
    private static boolean localAsset(Uri u) {
        if (!origin(u)) return false;
        String p = u.getEncodedPath();
        return p != null && p.startsWith("/assets/") && p.matches("/[A-Za-z0-9_./-]+")
                && !p.contains("//") && !p.contains("/../") && !p.endsWith("/..")
                && !p.contains("/./") && !p.endsWith("/.");
    }
    private boolean trustedPage() { return web != null && ENTRY.equals(web.getUrl()); }
    private static WebResourceResponse blocked() {
        return new WebResourceResponse("text/plain", "UTF-8", 403, "Blocked",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }
    private static boolean videoOnly(PermissionRequest r) {
        String[] a = r.getResources();
        return origin(r.getOrigin()) && a != null && a.length == 1
                && PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(a[0]);
    }
    private void denyPending() {
        if (pendingCamera != null) { pendingCamera.deny(); pendingCamera = null; }
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        tts = new TextToSpeech(this, status -> {
            if (status != TextToSpeech.SUCCESS || tts == null) return;
            try {
                Set<Voice> voices = tts.getVoices();
                if (voices == null) return;
                Voice selected = null;
                for (Voice v : voices) {
                    if (v.isNetworkConnectionRequired() || !"es".equals(v.getLocale().getLanguage())) continue;
                    if (selected == null || ("AR".equals(v.getLocale().getCountry()) && !"AR".equals(selected.getLocale().getCountry()))) selected = v;
                }
                voiceReady = selected != null && tts.setVoice(selected) == TextToSpeech.SUCCESS;
            } catch (RuntimeException ignored) { voiceReady = false; }
        });
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web = new WebView(this);
        setContentView(web);
        if (Build.VERSION.SDK_INT >= 35) {
            web.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return insets;
            });
            web.requestApplyInsets();
        }
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        web.addJavascriptInterface(new VoiceBridge(), "KiaiVoice");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!localAsset(u) || !"GET".equals(r.getMethod())) return blocked();
                String p = u.getPath();
                String mime = p.endsWith(".mjs") || p.endsWith(".js") ? "text/javascript"
                        : p.endsWith(".wasm") ? "application/wasm" : p.endsWith(".task") ? "application/octet-stream" : null;
                if (mime != null) {
                    try { return new WebResourceResponse(mime, mime.equals("text/javascript") ? "UTF-8" : null,
                            getAssets().open(p.substring("/assets/".length()))); }
                    catch (IOException ignored) { return blocked(); }
                }
                WebResourceResponse result = loader.shouldInterceptRequest(u);
                return result == null ? blocked() : result;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !r.isForMainFrame() || !ENTRY.equals(r.getUrl().toString());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest r) {
                runOnUiThread(() -> {
                    if (!active || !trustedPage() || !videoOnly(r)) { r.deny(); return; }
                    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                        r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); return;
                    }
                    if (pendingCamera != null) { r.deny(); return; }
                    pendingCamera = r;
                    requestPermissions(new String[]{Manifest.permission.CAMERA}, CAMERA_CODE);
                });
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest r) {
                if (pendingCamera == r) pendingCamera = null;
            }
        });
        web.loadUrl(ENTRY);
    }
    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] grants) {
        super.onRequestPermissionsResult(code, permissions, grants);
        if (code != CAMERA_CODE || pendingCamera == null) return;
        PermissionRequest r = pendingCamera; pendingCamera = null;
        if (active && trustedPage() && videoOnly(r) && grants.length == 1
                && grants[0] == PackageManager.PERMISSION_GRANTED
                && checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED)
            r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
        else r.deny();
    }
    private final class VoiceBridge {
        @JavascriptInterface public boolean available() { return voiceReady; }
        @JavascriptInterface public void speak(String msg) {
            if (msg == null || msg.length() > 200) return;
            runOnUiThread(() -> { if (active && trustedPage() && voiceReady && tts != null)
                tts.speak(msg, TextToSpeech.QUEUE_FLUSH, null, "kiai-feedback"); });
        }
        @JavascriptInterface public void stop() { runOnUiThread(() -> { if (tts != null) tts.stop(); }); }
    }
    @Override protected void onStart() { super.onStart(); active = true; if (web != null) web.onResume(); }
    @Override protected void onStop() {
        active = false; denyPending();
        if (web != null) { web.evaluateJavascript("document.getElementById('stop')?.click()", null); web.onPause(); }
        if (tts != null) tts.stop();
        super.onStop();
    }
    @Override protected void onDestroy() {
        active = false; denyPending(); voiceReady = false;
        if (tts != null) { tts.stop(); tts.shutdown(); tts = null; }
        if (web != null) { web.removeJavascriptInterface("KiaiVoice"); web.destroy(); web = null; }
        super.onDestroy();
    }
}
