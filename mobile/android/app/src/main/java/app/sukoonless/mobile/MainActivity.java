package app.sukoonless.mobile;

import android.Manifest;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private volatile boolean playing = false;

    /** The page tells us when a song starts and stops, so we only keep the app awake while music plays. */
    private class PlayingBridge {
        @JavascriptInterface
        public void setPlaying(boolean on) {
            playing = on;
            Intent svc = new Intent(MainActivity.this, KeepPlayingService.class);
            try {
                if (on) {
                    if (Build.VERSION.SDK_INT >= 26) startForegroundService(svc);
                    else startService(svc);
                } else {
                    stopService(svc);
                }
            } catch (Exception ignored) {
            }
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (getBridge() != null) {
            getBridge().getWebView().addJavascriptInterface(new PlayingBridge(), "SukoonAndroid");
        }
        if (Build.VERSION.SDK_INT >= 33) {
            requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, 7);
        }
    }

    /** Android freezes a page when the app is left; while music plays, wake it back up. */
    private void keepPageAwake() {
        if (!playing || getBridge() == null) return;
        WebView w = getBridge().getWebView();
        w.onResume();
        w.resumeTimers();
    }

    @Override
    public void onPause() {
        super.onPause();
        keepPageAwake();
    }

    @Override
    public void onStop() {
        super.onStop();
        keepPageAwake();
    }

    /** Passes the remote's play, pause and skip buttons to the page, which owns the player. */
    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        String what = null;
        switch (event.getKeyCode()) {
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:
                what = "toggle";
                break;
            case KeyEvent.KEYCODE_MEDIA_PLAY:
                what = "play";
                break;
            case KeyEvent.KEYCODE_MEDIA_PAUSE:
            case KeyEvent.KEYCODE_MEDIA_STOP:
                what = "pause";
                break;
            case KeyEvent.KEYCODE_MEDIA_NEXT:
            case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD:
                what = "next";
                break;
            case KeyEvent.KEYCODE_MEDIA_PREVIOUS:
            case KeyEvent.KEYCODE_MEDIA_REWIND:
                what = "prev";
                break;
            default:
                break;
        }
        if (what == null || getBridge() == null) {
            return super.dispatchKeyEvent(event);
        }
        if (event.getAction() == KeyEvent.ACTION_DOWN && event.getRepeatCount() == 0) {
            getBridge()
                .getWebView()
                .evaluateJavascript("window.dispatchEvent(new CustomEvent('sukoon:media',{detail:'" + what + "'}))", null);
        }
        return true;
    }
}
