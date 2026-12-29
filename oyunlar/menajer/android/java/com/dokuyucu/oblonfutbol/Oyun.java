package com.dokuyucu.oblonfutbol;

import android.app.Activity;
import android.content.pm.ApplicationInfo;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Oyunu tam ekran bir web görünümünde açar. Dosyalar uygulamanın içinden gelir, internet kullanılmaz. */
public class Oyun extends Activity {
  // Kariyer kaydı bu adrese bağlıdır; değiştirilirse eski kayıtlar görünmez
  private static final String KOK = "https://oyun.oblonfutbol.invalid/";
  // Geri tuşunu oyun yönetir (ayarlar.js, geriTus); oyun hazır değilse uygulama arka plana geçer
  private static final String GERI = "(function(){try{return geriTus()}catch(e){return 0}})()";
  private WebView web;
  private long sonCokme = -60000;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); // oyun öndeyken ekran kararmaz
    if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
    kur();
  }

  private void kur() {
    web = new WebView(this);
    web.setBackgroundColor(getColor(R.color.koyu));
    web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        String u = r.getUrl().toString();
        try {
          if (u.equals(KOK)) return new WebResourceResponse("text/html", "utf-8", getAssets().open("oyun.html"));
          // Büyük varlıklar (dokular, ileride ses ve video) sayfanın içine gömülmez, istendikçe uygulama paketinden akar
          if (u.startsWith(KOK + "varlik/") || u.startsWith(KOK + "oyuncu/")) {
            String yol = u.substring(KOK.length(), KOK.length() + 7), ad = u.substring(KOK.length() + 7), uz = ad.substring(ad.lastIndexOf('.') + 1);
            if (ad.matches("[A-Za-z0-9_-]+\\.(webp|jpg|png|mp3|webm|json)")) {
              WebResourceResponse y = new WebResourceResponse(uz.equals("mp3") ? "audio/mpeg" : uz.equals("webm") ? "video/webm" : uz.equals("json") ? "application/json" : "image/" + uz.replace("jpg", "jpeg"), null, getAssets().open(yol + ad));
              y.setResponseHeaders(java.util.Collections.singletonMap("Cache-Control", "no-store")); // zaten telefonda, ikinci kopyası tutulmasın
              return y;
            }
          }
        } catch (IOException e) { }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", null, new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
      // Sistem belleği boşaltmak için görünümü kapatırsa oyun son kayıttan yeniden açılır
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
        if (v != web) return true;
        long an = SystemClock.elapsedRealtime(); boolean ustuste = an - sonCokme < 60000; sonCokme = an;
        if (ustuste) uyar(); else kur();
        v.destroy();
        return true;
      }
    });
    web.addJavascriptInterface(new Kopru(), "OblonUygulama");
    setContentView(web);
    web.loadUrl(KOK);
  }

  /** Oyunun içindeki çıkış düğmesi */
  private final class Kopru {
    @JavascriptInterface public void cik() { runOnUiThread(() -> finishAndRemoveTask()); }
  }

  // Web motoru üst üste çökerse yeniden denemek yerine ne yapılacağını söyler
  private void uyar() {
    web = null;
    TextView y = new TextView(this);
    y.setText("Oyun açılamadı.\n\nPlay Store’dan “Android System WebView” ve “Chrome” uygulamalarını güncelleyip oyunu yeniden aç. Kariyerin silinmez.");
    y.setTextColor(0xFFFFFFFF); y.setTextSize(18); y.setGravity(Gravity.CENTER); y.setPadding(60, 60, 60, 60);
    setContentView(y);
  }

  @Override public void onBackPressed() { if (web == null) { finish(); return; } web.evaluateJavascript(GERI, r -> { if (!"1".equals(r)) moveTaskToBack(true); }); }
  @Override protected void onPause() { if (web != null) web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }
  @Override protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }
}
