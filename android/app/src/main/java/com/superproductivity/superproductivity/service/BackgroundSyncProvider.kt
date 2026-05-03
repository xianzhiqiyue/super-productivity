package com.superproductivity.superproductivity.service

import android.content.Context
import android.util.Log

private const val TAG = "ReminderSyncHelper"
private const val DUE_DAY_SUFFIX = "_dueday"
private const val DEADLINE_SUFFIX = "_deadline"
const val REMINDER_TYPE_TASK = "TASK"
const val REMINDER_TYPE_TASK_DEADLINE = "TASK_DEADLINE"
const val REMINDER_TYPE_DUE_DATE = "DUE_DATE"

/**
 * A reminder identity detected from sync operations.
 */
data class ReminderKey(
    val taskId: String,
    val reminderType: String
)

/**
 * A reminder detected from sync operations that should be scheduled as an AlarmManager alarm.
 */
data class ReminderToSchedule(
    val taskId: String,
    val title: String,
    val remindAt: Long,
    val reminderType: String = REMINDER_TYPE_TASK
) {
    val isDueDate: Boolean
        get() = reminderType == REMINDER_TYPE_DUE_DATE
}

private fun reminderIdFor(taskId: String, reminderType: String): String = when (reminderType) {
    REMINDER_TYPE_DUE_DATE -> taskId + DUE_DAY_SUFFIX
    REMINDER_TYPE_TASK_DEADLINE -> taskId + DEADLINE_SUFFIX
    else -> taskId
}

/**
 * Cancel a specific reminder variant for a task.
 */
fun cancelReminderForKey(context: Context, key: ReminderKey) {
    try {
        val reminderId = reminderIdFor(key.taskId, key.reminderType)
        val notificationId = SuperSyncBackgroundProvider.generateNotificationId(reminderId)
        ReminderNotificationHelper.cancelReminder(context, notificationId)
        Log.d(TAG, "Cancelled ${key.reminderType} reminder for ${key.taskId} (id=$notificationId)")
    } catch (e: Exception) {
        Log.w(TAG, "Failed to cancel ${key.reminderType} reminder for ${key.taskId}", e)
    }
}

/**
 * Cancel all native reminder variants for a task.
 * Each cancellation is independent — one failure won't block the other.
 */
fun cancelRemindersForTask(context: Context, taskId: String) {
    cancelReminderForKey(context, ReminderKey(taskId, REMINDER_TYPE_TASK))
    cancelReminderForKey(context, ReminderKey(taskId, REMINDER_TYPE_DUE_DATE))
    cancelReminderForKey(context, ReminderKey(taskId, REMINDER_TYPE_TASK_DEADLINE))
}

/**
 * Schedule an AlarmManager alarm from a sync-detected reminder.
 * Uses conservative defaults (no alarm style, not ongoing) since user
 * preferences are not available in the background context.
 * No-op on failure — logs and continues.
 */
fun scheduleReminderFromSync(context: Context, reminder: ReminderToSchedule) {
    try {
        val reminderId = reminderIdFor(reminder.taskId, reminder.reminderType)
        val notificationId = SuperSyncBackgroundProvider.generateNotificationId(reminderId)
        ReminderNotificationHelper.scheduleReminder(
            context, notificationId, reminderId, reminder.taskId, reminder.title,
            reminder.reminderType, reminder.remindAt, useAlarmStyle = false, isOngoing = false
        )
    } catch (e: Exception) {
        Log.w(TAG, "Failed to schedule reminder for task=${reminder.taskId}", e)
    }
}

/**
 * Result from a background sync provider's reminder change detection.
 *
 * @param taskIdsToCancel Set of task IDs whose all reminder variants should be cancelled
 * @param reminderKeysToCancel Set of specific reminder variants that should be cancelled
 * @param remindersToSchedule List of reminders to schedule as AlarmManager alarms
 * @param latestSeq The latest server sequence number processed
 * @param hasMore Whether more operations are available (pagination)
 */
data class ReminderChangeResult(
    val taskIdsToCancel: Set<String>,
    val reminderKeysToCancel: Set<ReminderKey>,
    val remindersToSchedule: List<ReminderToSchedule>,
    val latestSeq: Long,
    val hasMore: Boolean
) {
    constructor(
        taskIdsToCancel: Set<String>,
        remindersToSchedule: List<ReminderToSchedule>,
        latestSeq: Long,
        hasMore: Boolean
    ) : this(taskIdsToCancel, emptySet(), remindersToSchedule, latestSeq, hasMore)
}

/**
 * Interface for background sync providers that can detect reminder-relevant changes.
 *
 * Currently implemented for SuperSync (lightweight operation-based API).
 * Could be extended to Dropbox/WebDAV in the future, though those would require
 * downloading the full sync file which is heavier.
 */
interface BackgroundSyncProvider {
    /**
     * Fetch task IDs that should have their reminders cancelled since lastSeq.
     *
     * @return ReminderChangeResult on success, null on error (caller should retry later)
     */
    suspend fun fetchReminderChanges(
        baseUrl: String,
        accessToken: String,
        lastSeq: Long,
        limit: Int = 100
    ): ReminderChangeResult?
}
