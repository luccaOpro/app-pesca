package com.lucca.pesca;

import android.content.Context;

import androidx.annotation.NonNull;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

/** Corre cada media hora, aunque la app esté cerrada, y pone el ícono que toca. */
public class IconoPiqueWorker extends Worker {
    public IconoPiqueWorker(@NonNull Context ctx, @NonNull WorkerParameters params) {
        super(ctx, params);
    }

    @NonNull
    @Override
    public Result doWork() {
        try {
            IconoPique.aplicar(getApplicationContext());
        } catch (Exception ignored) {
            // Nunca reintentar en bucle por el ícono
        }
        return Result.success();
    }
}
