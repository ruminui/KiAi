package com.kiai.motion;
import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.webkit.*;
import android.view.View;
import android.view.WindowInsets;
import android.os.Build;
import androidx.webkit.WebViewAssetLoader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Arrays;

public class MainActivity extends Activity {
 private static final String HOST="appassets.androidplatform.net";
 private WebView web; private TextToSpeech tts; private boolean voiceReady=false;
 private PermissionRequest pendingCamera; private ValueCallback<Uri[]> chooser; private String pendingExport;
 private boolean local(Uri u){return u!=null&&"https".equals(u.getScheme())&&HOST.equals(u.getHost())&&u.getPort()==-1&&u.getPath()!=null&&u.getPath().startsWith("/assets/");}
 @Override public void onCreate(Bundle b){super.onCreate(b);
  tts=new TextToSpeech(this,status->{if(status==TextToSpeech.SUCCESS&&tts!=null){int r=tts.setLanguage(new Locale("es","AR"));if(r<0)r=tts.setLanguage(new Locale("es"));voiceReady=r>=0;}});
  WebViewAssetLoader loader=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
  web=new WebView(this);setContentView(web);
  if(Build.VERSION.SDK_INT>=35)web.setOnApplyWindowInsetsListener((v,insets)->{android.graphics.Insets i=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());v.setPadding(i.left,i.top,i.right,i.bottom);return insets;});
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setSupportMultipleWindows(false);
  web.addJavascriptInterface(new VoiceBridge(),"KiaiVoice");
  web.setWebViewClient(new WebViewClient(){
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){Uri u=req.getUrl();if(!local(u))return new WebResourceResponse("text/plain","UTF-8",403,"Blocked",java.util.Collections.emptyMap(),new java.io.ByteArrayInputStream(new byte[0]));
    String path=u.getPath();if(path.endsWith(".mjs")||path.endsWith(".wasm")||path.endsWith(".task")){try{return new WebResourceResponse(path.endsWith(".mjs")?"text/javascript":path.endsWith(".wasm")?"application/wasm":"application/octet-stream",null,getAssets().open(path.substring("/assets/".length())));}catch(Exception e){return null;}}
    return loader.shouldInterceptRequest(u);}
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){Uri u=req.getUrl();if(local(u))return false;if(req.isForMainFrame()&&"https".equals(u.getScheme())){try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception ignored){}}return true;}
  });
  web.setWebChromeClient(new WebChromeClient(){
   @Override public void onPermissionRequest(PermissionRequest req){runOnUiThread(()->{Uri o=req.getOrigin();boolean ok=o!=null&&"https".equals(o.getScheme())&&HOST.equals(o.getHost())&&o.getPort()==-1&&Arrays.asList(req.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE);if(!ok){req.deny();return;}if(checkSelfPermission(Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED){req.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});}else{if(pendingCamera!=null)pendingCamera.deny();pendingCamera=req;requestPermissions(new String[]{Manifest.permission.CAMERA},10);}});}
   @Override public void onPermissionRequestCanceled(PermissionRequest req){if(pendingCamera==req)pendingCamera=null;}
   @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){if(chooser!=null)chooser.onReceiveValue(null);chooser=cb;try{Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.setType("*/*");i.addCategory(Intent.CATEGORY_OPENABLE);startActivityForResult(i,11);return true;}catch(Exception e){chooser.onReceiveValue(null);chooser=null;return true;}}
  });
  web.loadUrl("https://"+HOST+"/assets/index.html");
 }
 @Override public void onRequestPermissionsResult(int code,String[] p,int[] g){super.onRequestPermissionsResult(code,p,g);if(code==10&&pendingCamera!=null){PermissionRequest r=pendingCamera;pendingCamera=null;if(g.length>0&&g[0]==PackageManager.PERMISSION_GRANTED)r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});else r.deny();}}
 class VoiceBridge {
  @JavascriptInterface public void speak(String msg){if(msg==null||msg.length()>200)return;runOnUiThread(()->{if(voiceReady)tts.speak(msg,TextToSpeech.QUEUE_FLUSH,null,"kiai-feedback");});}
  @JavascriptInterface public void stop(){runOnUiThread(()->{if(tts!=null)tts.stop();});}
  @JavascriptInterface public void exportJson(String json){if(json==null||json.length()>1000000)return;runOnUiThread(()->{if(pendingExport!=null)return;pendingExport=json;Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);i.setType("application/json");i.addCategory(Intent.CATEGORY_OPENABLE);i.putExtra(Intent.EXTRA_TITLE,"kiai-reference.json");try{startActivityForResult(i,12);}catch(Exception e){pendingExport=null;}});}
 }
 @Override protected void onActivityResult(int code,int result,Intent data){super.onActivityResult(code,result,data);if(code==11&&chooser!=null){chooser.onReceiveValue(result==RESULT_OK&&data!=null&&data.getData()!=null?new Uri[]{data.getData()}:null);chooser=null;}if(code==12){if(result==RESULT_OK&&data!=null&&pendingExport!=null){try(OutputStream out=getContentResolver().openOutputStream(data.getData())){if(out!=null)out.write(pendingExport.getBytes(StandardCharsets.UTF_8));}catch(Exception e){android.widget.Toast.makeText(this,"No se pudo exportar",android.widget.Toast.LENGTH_LONG).show();}}pendingExport=null;}}
 @Override protected void onPause(){if(web!=null){web.evaluateJavascript("document.getElementById('stop')?.click()",null);web.onPause();}if(tts!=null)tts.stop();super.onPause();}
 @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
 @Override protected void onDestroy(){if(pendingCamera!=null){pendingCamera.deny();pendingCamera=null;}if(tts!=null){tts.stop();tts.shutdown();}if(web!=null){web.removeJavascriptInterface("KiaiVoice");web.destroy();}super.onDestroy();}
}
