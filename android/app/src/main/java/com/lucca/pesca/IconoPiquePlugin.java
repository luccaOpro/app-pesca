package com.lucca.pesca;

import android.content.Context;

import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.concurrent.TimeUnit;

@CapacitorPlugin(name = "IconoPique")
public class IconoPiquePlugin extends Plugin {
    private static final String TRABAJO = "icono-pique";

    @PluginMethod
    public void programar(PluginCall call) {
        Context ctx = getContext();
        boolean activo = call.getBoolean("activo", true);
        String estilo = call.getString("estilo", IconoPique.ESTILO_DEFECTO);
        JSArray agenda = call.getArray("agenda", new JSArray());
        JSONArray compacta = new JSONArray();
        try {
            for (int i = 0; i < agenda.length(); i++) {
                JSONObject h = agenda.getJSONObject(i);
                int nivel = h.getInt("nivel");
                if (nivel < 1 || nivel > 5) continue;
                compacta.put(new JSONArray().put(h.getLong("ts")).put(nivel));
            }
        } catch (Exception e) {
            call.reject("Agenda inválida");
            return;
        }
        ctx.getSharedPreferences(IconoPique.PREFS, Context.MODE_PRIVATE).edit()
            .putBoolean("activo", activo)
            .putString("estilo", estilo)
            .putString("agenda", compacta.toString())
            .apply();

        WorkManager wm = WorkManager.getInstance(ctx);
        // El trabajo periódico solo hace falta si el ícono cambia con el pique;
        // el estilo elegido se aplica igual al salir de la app.
        if (activo) {
            PeriodicWorkRequest req = new PeriodicWorkRequest.Builder(IconoPiqueWorker.class, 30, TimeUnit.MINUTES).build();
            wm.enqueueUniquePeriodicWork(TRABAJO, ExistingPeriodicWorkPolicy.KEEP, req);
        } else {
            wm.cancelUniqueWork(TRABAJO);
        }
        JSObject r = new JSObject();
        r.put("alias", IconoPique.aliasActual(ctx));
        call.resolve(r);
    }
}
