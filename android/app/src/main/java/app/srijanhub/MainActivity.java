package app.srijanhub;
import android.app.Activity; import android.content.Intent; import android.net.Uri; import android.os.Bundle;
import android.view.WindowInsets; import android.webkit.*; import java.io.*; import java.util.*;

/** Shows the bundled tools offline. The app asks for no permissions, including internet. */
public class MainActivity extends Activity {
  private static final String HOST = "app.srijanhub.local";
  private static final int PICK = 1, SAVE = 2;
  private WebView web; private ValueCallback<Uri[]> picker; private byte[] pending;
  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    web = new WebView(this);
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setDomStorageEnabled(true);
    web.getSettings().setAllowFileAccess(false);
    web.addJavascriptInterface(new Bridge(), "HubApp");
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (picker != null) picker.onReceiveValue(null);
        picker = cb;
        try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE), PICK); return true; }
        catch (android.content.ActivityNotFoundException e) { picker = null; return false; }
      }
    });
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        if (!HOST.equals(r.getUrl().getHost())) return null;
        String p = r.getUrl().getPath();
        if (p == null || p.endsWith("/")) p = (p == null ? "/" : p) + "index.html";
        try { return new WebResourceResponse(type(p), "utf-8", getAssets().open("www" + p)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), new ByteArrayInputStream(new byte[0])); }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (HOST.equals(u.getHost())) return false;
        if ("https".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (android.content.ActivityNotFoundException ignored) {}
        return true;
      }
    });
    web.setOnApplyWindowInsetsListener((v, in) -> {
      if (android.os.Build.VERSION.SDK_INT >= 30) { android.graphics.Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime()); ((android.view.View) v.getParent()).setPadding(b.left, b.top, b.right, b.bottom); }
      return in;
    });
    setContentView(web);
    if (state == null) web.loadUrl("https://" + HOST + "/"); else web.restoreState(state);
    if (android.os.Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::back);
  }
  /** Saving and printing go through the system's own screens, so no permission is needed. */
  private class Bridge {
    @JavascriptInterface public void save(String name, String mime, String b64) {
      byte[] data = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
      runOnUiThread(() -> { pending = data; try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE, name), SAVE); } catch (android.content.ActivityNotFoundException e) { toast("No app here can save files"); } });
    }
    @JavascriptInterface public void print() {
      runOnUiThread(() -> { android.print.PrintManager m = getSystemService(android.print.PrintManager.class); if (m != null) m.print("Srijan Hub", web.createPrintDocumentAdapter("Srijan Hub"), null); });
    }
  }
  private static Uri[] picked(int result, Intent d) {
    if (result != RESULT_OK || d == null) return null;
    android.content.ClipData c = d.getClipData();
    if (c == null) return d.getData() == null ? null : new Uri[]{d.getData()};
    Uri[] out = new Uri[c.getItemCount()]; for (int i = 0; i < out.length; i++) out[i] = c.getItemAt(i).getUri(); return out;
  }
  private void toast(String t) { android.widget.Toast.makeText(this, t, android.widget.Toast.LENGTH_LONG).show(); }
  @Override protected void onActivityResult(int code, int result, Intent d) {
    super.onActivityResult(code, result, d);
    Uri u = result == RESULT_OK && d != null ? d.getData() : null;
    if (code == PICK && picker != null) { picker.onReceiveValue(picked(result, d)); picker = null; }
    if (code == SAVE) {
      if (u != null && pending != null) try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(pending); toast("Saved"); } catch (IOException | NullPointerException e) { toast("The file could not be saved"); }
      pending = null;
    }
  }
  private void back() { if (web.canGoBack()) web.goBack(); else finish(); }
  @Override public void onBackPressed() { back(); }
  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
  private static String type(String p) { return p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".svg") ? "image/svg+xml" : "application/octet-stream"; }
}
