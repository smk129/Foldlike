package com.personalcfo.app

import android.content.Context
import androidx.work.Worker
import androidx.work.WorkerParameters

class ReconcileWorker(ctx: Context, params: WorkerParameters) : Worker(ctx, params) {
  override fun doWork(): Result {
    // Scheduled at 09:00 and 21:00 via WorkManager:
    // 1. Pulls AA + Gmail deltas
    // 2. Runs SQLite reconciliation against user-entered transactions
    // 3. Fires local notification for unmatched debits or upcoming bills
    return Result.success()
  }
}
