package com.superproductivity.superproductivity.widget

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject

/**
 * SharedPreferences-backed queue for persisting "Done" task IDs from notification actions.
 * Accumulates task IDs (multiple done presses before app opens) as a JSON array.
 */
object ReminderDoneQueue {
    private const val PREFS_NAME = "SuperProductivityReminderDone"
    private const val KEY_DONE_TASKS = "DONE_TASK_IDS"

    private fun getPrefs(context: Context): SharedPreferences {
        return context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    }

    @Synchronized
    fun addTaskId(context: Context, taskId: String, reminderType: String = "TASK") {
        val prefs = getPrefs(context)
        val existing = prefs.getString(KEY_DONE_TASKS, null)
        val array = if (existing != null) JSONArray(existing) else JSONArray()
        array.put(JSONObject().apply {
            put("taskId", taskId)
            put("reminderKind", reminderKindForReminderType(reminderType))
        })
        prefs.edit().putString(KEY_DONE_TASKS, array.toString()).commit()
    }

    @Synchronized
    fun getAndClear(context: Context): String? {
        val prefs = getPrefs(context)
        val data = prefs.getString(KEY_DONE_TASKS, null)
        if (data != null) {
            prefs.edit().remove(KEY_DONE_TASKS).commit()
        }
        return data
    }

    private fun reminderKindForReminderType(reminderType: String): String = when (reminderType) {
        "TASK_DEADLINE" -> "TASK_DEADLINE"
        "DUE_DATE" -> "DUE_DATE_AUTO"
        else -> "TASK_TIME"
    }
}
