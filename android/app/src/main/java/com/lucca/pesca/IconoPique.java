package com.lucca.pesca;

import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;

import org.json.JSONArray;

/**
 * Cambia el ícono de la app según el pique.
 *
 * Cada estado es un activity-alias del manifest con su propio ícono; queda
 * habilitado uno solo. Primero se habilita el nuevo y después se apagan los
 * otros, para que nunca quede la app sin ícono.
 */
public final class IconoPique {
    static final String PREFS = "icono_pique";
    static final String[] ESTADOS = { "Marca", "Nivel1", "Nivel2", "Nivel3", "Nivel4", "Nivel5" };
    /** La app está en pantalla: no se toca el ícono (algunos teléfonos cierran la app). */
    static volatile boolean visible = false;

    private IconoPique() {}

    /** Estado que corresponde a este momento según la agenda guardada. */
    static String estadoActual(Context ctx) {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (!p.getBoolean("activo", true)) return "Marca";
        try {
            JSONArray agenda = new JSONArray(p.getString("agenda", "[]"));
            long ahora = System.currentTimeMillis();
            String estado = "Marca";
            for (int i = 0; i < agenda.length(); i++) {
                JSONArray h = agenda.getJSONArray(i);
                long ts = h.getLong(0);
                if (ts > ahora) break;
                // Una hora de la agenda vale hasta 2 h; después, sin datos
                estado = ahora - ts < 2 * 3_600_000L ? "Nivel" + h.getInt(1) : "Marca";
            }
            return estado;
        } catch (Exception e) {
            return "Marca";
        }
    }

    static String estadoHabilitado(Context ctx) {
        PackageManager pm = ctx.getPackageManager();
        for (String e : ESTADOS) {
            int s = pm.getComponentEnabledSetting(componente(ctx, e));
            boolean on = s == PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                || (s == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT && e.equals("Marca"));
            if (on) return e;
        }
        return "Marca";
    }

    static void aplicar(Context ctx) {
        if (visible) return;
        String nuevo = estadoActual(ctx);
        if (nuevo.equals(estadoHabilitado(ctx))) return;
        PackageManager pm = ctx.getPackageManager();
        pm.setComponentEnabledSetting(componente(ctx, nuevo),
            PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
        for (String e : ESTADOS) {
            if (e.equals(nuevo)) continue;
            pm.setComponentEnabledSetting(componente(ctx, e),
                PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
        }
    }

    private static ComponentName componente(Context ctx, String estado) {
        return new ComponentName(ctx.getPackageName(), "com.lucca.pesca.Icono" + estado);
    }
}
