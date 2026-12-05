package com.lucca.pesca;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable aplicarIcono = () -> {
        try { IconoPique.aplicar(getApplicationContext()); } catch (Exception ignored) { }
    };

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(IconoPiquePlugin.class);
        super.onCreate(savedInstanceState);
    }

    @Override
    public void onResume() {
        super.onResume();
        IconoPique.visible = true;
        handler.removeCallbacks(aplicarIcono);
    }

    @Override
    public void onStop() {
        super.onStop();
        IconoPique.visible = false;
        // Al salir de la app se pone el ícono del momento. Con una pausa, para
        // no cambiarlo mientras se abre un selector de archivos o compartir.
        handler.postDelayed(aplicarIcono, 4000);
    }
}
