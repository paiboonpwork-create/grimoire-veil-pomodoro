package com.grimoireveil.pomodoro;

import android.app.Activity;
import android.view.View;
import android.view.WindowManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Native Android Keep-Screen-On plugin using FLAG_KEEP_SCREEN_ON on both
 * the Activity Window and WebView so Android never dims/locks the screen
 * while Grimoire Veil is active in the foreground.
 */
@CapacitorPlugin(name = "KeepAwake")
public class KeepAwakePlugin extends Plugin {

    @PluginMethod
    public void keepAwake(PluginCall call) {
        final Activity activity = getActivity();
        if (activity == null) {
            call.reject("Activity not available");
            return;
        }
        activity.runOnUiThread(() -> {
            activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            if (getBridge() != null && getBridge().getWebView() != null) {
                View webView = getBridge().getWebView();
                webView.setKeepScreenOn(true);
            }
            JSObject ret = new JSObject();
            ret.put("keptAwake", true);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void allowSleep(PluginCall call) {
        final Activity activity = getActivity();
        if (activity == null) {
            call.reject("Activity not available");
            return;
        }
        activity.runOnUiThread(() -> {
            activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            if (getBridge() != null && getBridge().getWebView() != null) {
                View webView = getBridge().getWebView();
                webView.setKeepScreenOn(false);
            }
            JSObject ret = new JSObject();
            ret.put("keptAwake", false);
            call.resolve(ret);
        });
    }
}
