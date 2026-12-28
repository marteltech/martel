package com.dokuyucu.oblonfutbol;

import android.app.Activity;
import android.content.pm.ApplicationInfo;
import android.os.Bundle;
import android.os.SystemClock;
import android.media.AudioAttributes;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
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
import java.util.Locale;

/** Oyunu tam ekran bir web görünümünde açar. Dosyalar uygulamanın içinden gelir, internet kullanılmaz. */
public class Oyun extends Activity {
  // Kariyer kaydı bu adrese bağlıdır; değiştirilirse eski kayıtlar görünmez
  private static final String KOK = "https://oyun.oblonfutbol.invalid/";
  // Geri tuşunu oyun yönetir (ayarlar.js, geriTus); oyun hazır değilse uygulama arka plana geçer
  private static final String GERI = "(function(){try{return geriTus()}catch(e){return 0}})()";
  private WebView web;
  private long sonCokme = -60000;
  // Spiker: telefonun kendi metin okuma motoru. İlk soruluşta açılır
  private TextToSpeech tts;
  private volatile int ttsDurum; // 0 açılıyor, 1 hazır, -1 yok
  private String ttsDil = "";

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
        if (r.getUrl().toString().equals(KOK)) try { return new WebResourceResponse("text/html", "utf-8", getAssets().open("oyun.html")); } catch (IOException e) { }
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
    /** 1: bu dilde ses var, 0: motor açılıyor, -1: ses yok */
    @JavascriptInterface public int konusHazir(String dil) { return dilSec(dil); }
    @JavascriptInterface public void konus(String metin, String dil, double hiz, double perde, double ses, int no) {
      if (dilSec(dil) < 1) { bitti(no); return; }
      tts.setSpeechRate((float) hiz); tts.setPitch((float) perde);
      Bundle b = new Bundle(); b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, (float) ses);
      if (tts.speak(metin, TextToSpeech.QUEUE_FLUSH, b, String.valueOf(no)) != TextToSpeech.SUCCESS) bitti(no);
    }
    @JavascriptInterface public void sus() { TextToSpeech t = tts; if (t != null) t.stop(); }
  }

  private void bitti(int no) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript("Spiker.bitti(" + no + ")", null); }); }

  private synchronized int dilSec(String dil) {
    if (tts == null) {
      tts = new TextToSpeech(getApplicationContext(), d -> ttsDurum = d == TextToSpeech.SUCCESS ? 1 : -1);
      tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
        @Override public void onStart(String id) { }
        @Override public void onDone(String id) { son(id); }
        @Override public void onError(String id) { son(id); }
        private void son(String id) { try { bitti(Integer.parseInt(id)); } catch (NumberFormatException e) { } }
      });
      tts.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
    }
    if (ttsDurum < 1) return ttsDurum;
    if (ttsDil.equals(dil)) return 1;
    try {
      if (tts.setLanguage("en".equals(dil) ? Locale.UK : new Locale("tr", "TR")) < TextToSpeech.LANG_AVAILABLE) return -1;
      // Seçilen ses internet istiyorsa aynı dilde cihazda duran bir sese geçilir
      Voice v = tts.getVoice();
      if (v != null && v.isNetworkConnectionRequired()) for (Voice x : tts.getVoices()) if (x.getLocale().getLanguage().equals(v.getLocale().getLanguage()) && !x.isNetworkConnectionRequired() && !x.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) { tts.setVoice(x); break; }
    } catch (RuntimeException e) { return -1; }
    ttsDil = dil;
    return 1;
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
  @Override protected void onPause() { if (tts != null) tts.stop(); if (web != null) web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }
  @Override protected void onDestroy() { if (tts != null) { tts.shutdown(); tts = null; } if (web != null) web.destroy(); super.onDestroy(); }
}
