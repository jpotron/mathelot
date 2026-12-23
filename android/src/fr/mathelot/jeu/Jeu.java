package fr.mathelot.jeu;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.net.http.SslError;
import android.os.*;
import android.speech.tts.TextToSpeech;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.*;

/**
 * Affiche le jeu en ligne, donc toujours à jour. S'il ne répond pas (pas de réseau, réseau lent), la copie contenue dans l'application
 * prend le relais à la même adresse : la progression enregistrée est donc la même dans les deux cas.
 */
public class Jeu extends Activity {
  static final String HOTE = "jpotron.github.io", RACINE = "/mathelot/", SITE = "https://" + HOTE + RACINE;
  static final int GARDER = 1, REPRENDRE = 2;
  static final Map<String, String> TYPES = new HashMap<>();
  static { String[] t = { "html", "text/html", "js", "text/javascript", "css", "text/css", "webmanifest", "application/manifest+json", "png", "image/png" }; for (int i = 0; i < t.length; i += 2) TYPES.put(t[i], t[i + 1]); }
  final Handler horloge = new Handler(Looper.getMainLooper());
  WebView vue; TextToSpeech voix; ValueCallback<Uri[]> choix; String copie;
  volatile boolean voixPrete, embarque, pret;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
    voix = new TextToSpeech(this, e -> voixPrete = e == TextToSpeech.SUCCESS);
    vue = new WebView(this); vue.setBackgroundColor(0xffa9dcd6); vue.setOverScrollMode(WebView.OVER_SCROLL_NEVER); setContentView(vue);
    WebSettings s = vue.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setTextZoom(100);
    vue.addJavascriptInterface(new Pont(), "MathelotAndroid");
    vue.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return embarque && duJeu(r.getUrl()) ? fichier(r.getUrl()) : null; }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (duJeu(r.getUrl())) return false;
        if (r.hasGesture()) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { /* pas de navigateur */ }
        else if (r.isForMainFrame()) secours();   // Wi-Fi public qui renvoie vers sa page d'accueil
        return true;
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (duJeu(r.getUrl())) secours(); }
      @Override public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse e) { if (duJeu(r.getUrl())) secours(); }
      @Override public void onReceivedSslError(WebView v, SslErrorHandler h, SslError e) { h.cancel(); secours(); }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    });
    vue.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> f, FileChooserParams p) {
        if (choix != null) choix.onReceiveValue(null);
        choix = f;
        try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), REPRENDRE); }
        catch (Exception e) { choix = null; f.onReceiveValue(null); }
        return true;
      }
    });
    vue.loadUrl(SITE);
    horloge.postDelayed(this::secours, 8000);
  }

  static boolean duJeu(Uri u) { return "https".equals(u.getScheme()) && HOTE.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(RACINE); }

  /** Passe à la copie contenue dans l'application, sauf si le jeu a déjà démarré. */
  void secours() { runOnUiThread(() -> { if (pret || embarque || isDestroyed()) return; embarque = true; vue.stopLoading(); vue.loadUrl(SITE); }); }

  WebResourceResponse fichier(Uri u) {
    Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "no-store");
    String c = u.getPath().substring(RACINE.length()); if (c.isEmpty()) c = "index.html";
    try {
      InputStream i = getAssets().open("jeu/" + c); String t = TYPES.get(c.substring(c.lastIndexOf('.') + 1));
      return new WebResourceResponse(t == null ? "application/octet-stream" : t, t != null && t.startsWith("text/") ? "utf-8" : null, 200, "OK", h, i);
    } catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Absent", h, new ByteArrayInputStream(new byte[0])); }
  }

  /** Ce que la page peut demander au téléphone. */
  class Pont {
    @JavascriptInterface public void pret() { pret = true; }
    @JavascriptInterface public boolean dire(String texte, float vitesse) {
      if (!voixPrete || voix.setLanguage(Locale.FRANCE) < 0) return false;
      voix.setSpeechRate(vitesse); return voix.speak(texte, TextToSpeech.QUEUE_FLUSH, null, "m") == TextToSpeech.SUCCESS;
    }
    @JavascriptInterface public void taire() { if (voixPrete) voix.stop(); }
    @JavascriptInterface public void garder(String nom, String contenu) {
      runOnUiThread(() -> {
        copie = contenu;
        try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, nom), GARDER); }
        catch (Exception e) { dit("Ce téléphone ne permet pas d’enregistrer la copie."); }
      });
    }
  }

  void dit(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }

  @Override protected void onActivityResult(int code, int res, Intent d) {
    super.onActivityResult(code, res, d);
    Uri u = res == RESULT_OK && d != null ? d.getData() : null;
    if (code == REPRENDRE && choix != null) { choix.onReceiveValue(u == null ? null : new Uri[] { u }); choix = null; }
    if (code == GARDER && u != null && copie != null) {
      try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(copie.getBytes("UTF-8")); dit("Copie enregistrée."); }
      catch (Exception e) { dit("La copie n’a pas pu être enregistrée."); }
      copie = null;
    }
  }

  // Touche retour : ferme ce qui est ouvert, puis revient à la carte, puis quitte.
  @Override public void onBackPressed() { vue.evaluateJavascript("!!(window.retour && window.retour())", v -> { if (!"true".equals(v)) moveTaskToBack(true); }); }
  @Override protected void onPause() { super.onPause(); if (voixPrete) voix.stop(); vue.onPause(); }
  @Override protected void onResume() { super.onResume(); vue.onResume(); }
  @Override protected void onDestroy() { horloge.removeCallbacksAndMessages(null); voix.shutdown(); vue.destroy(); super.onDestroy(); }
}
