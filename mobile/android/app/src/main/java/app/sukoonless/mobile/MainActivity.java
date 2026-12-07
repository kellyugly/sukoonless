package app.sukoonless.mobile;

import android.view.KeyEvent;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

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
