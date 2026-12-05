package com.lucca.pesca;

import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;

import org.json.JSONArray;

/**
 * Cambia el ícono de la app según el pique.
 *
 * Cada combinación de estilo (corcho, salto, luna, plomada) y nivel (1 a 5)
 * es un activity-alias del manifest con su propio ícono; queda habilitado uno
 * solo. Primero se habilita el nuevo y después se apaga el anterior, para que
 * nunca quede la app sin ícono.
 */
public final class IconoPique {
    static final String PREFS = "icono_pique";
    static final String[] ESTILOS = { "Corcho", "Salto", "Luna", "Plomada" };
    static final String ESTILO_DEFECTO = "Corcho";
    /** Nivel que se muestra sin pronóstico o con el ícono fijo */
    static final int NIVEL_DEFECTO = 4;
    /** La app está en pantalla: no se toca el ícono (algunos teléfonos cierran la app). */
    static volatile boolean visible = false;

    private IconoPique() {}

    static String estilo(Context ctx) {
        String e = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("estilo", ESTILO_DEFECTO);
        for (String v : ESTILOS) if (v.equals(e)) return e;
        return ESTILO_DEFECTO;
    }

    /** Nivel que corresponde a este momento según la agenda guardada. */
    static int nivelActual(Context ctx) {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (!p.getBoolean("activo", true)) return NIVEL_DEFECTO;
        try {
            JSONArray agenda = new JSONArray(p.getString("agenda", "[]"));
            long ahora = System.currentTimeMillis();
            int nivel = NIVEL_DEFECTO;
            for (int i = 0; i < agenda.length(); i++) {
                JSONArray h = agenda.getJSONArray(i);
                long ts = h.getLong(0);
                if (ts > ahora) break;
                // Una hora de la agenda vale hasta 2 h; después, sin datos
                nivel = ahora - ts < 2 * 3_600_000L ? h.getInt(1) : NIVEL_DEFECTO;
            }
            return nivel >= 1 && nivel <= 5 ? nivel : NIVEL_DEFECTO;
        } catch (Exception e) {
            return NIVEL_DEFECTO;
        }
    }

    static String aliasActual(Context ctx) {
        return estilo(ctx) + nivelActual(ctx);
    }

    static void aplicar(Context ctx) {
        if (visible) return;
        String nuevo = aliasActual(ctx);
        PackageManager pm = ctx.getPackageManager();
        if (pm.getComponentEnabledSetting(componente(ctx, nuevo)) == PackageManager.COMPONENT_ENABLED_STATE_ENABLED
            && cantidadHabilitados(ctx) == 1) return;
        pm.setComponentEnabledSetting(componente(ctx, nuevo),
            PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
        for (String e : ESTILOS) {
            for (int n = 1; n <= 5; n++) {
                String a = e + n;
                if (a.equals(nuevo)) continue;
                if (estaHabilitado(pm, ctx, a)) {
                    pm.setComponentEnabledSetting(componente(ctx, a),
                        PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
                }
            }
        }
    }

    private static int cantidadHabilitados(Context ctx) {
        PackageManager pm = ctx.getPackageManager();
        int c = 0;
        for (String e : ESTILOS) for (int n = 1; n <= 5; n++) if (estaHabilitado(pm, ctx, e + n)) c++;
        return c;
    }

    private static boolean estaHabilitado(PackageManager pm, Context ctx, String alias) {
        int s = pm.getComponentEnabledSetting(componente(ctx, alias));
        if (s == PackageManager.COMPONENT_ENABLED_STATE_ENABLED) return true;
        // Sin cambios todavía: vale lo que dice el manifest (solo el de defecto)
        return s == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT && alias.equals(ESTILO_DEFECTO + NIVEL_DEFECTO);
    }

    private static ComponentName componente(Context ctx, String alias) {
        return new ComponentName(ctx.getPackageName(), "com.lucca.pesca.Icono" + alias);
    }
}
