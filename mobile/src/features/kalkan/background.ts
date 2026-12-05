// Background re-check of the watchlist (Android WorkManager via expo-background-task, ~every 30 min).
// Must be imported once at app start so the task is defined in the global scope.
import * as BackgroundTask from 'expo-background-task'
import * as Notifications from 'expo-notifications'
import * as TaskManager from 'expo-task-manager'
import { recheckWatchlist } from './watchlist'

export const WATCH_TASK = 'token-kalkan-watchlist'

TaskManager.defineTask(WATCH_TASK, async () => {
  try {
    await recheckWatchlist()
    return BackgroundTask.BackgroundTaskResult.Success
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed
  }
})

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
})

export async function registerWatchTask() {
  try {
    if (!(await TaskManager.isTaskRegisteredAsync(WATCH_TASK))) {
      await BackgroundTask.registerTaskAsync(WATCH_TASK, { minimumInterval: 30 })
    }
  } catch {
    // background tasks can be unavailable (e.g. restricted by the OS); foreground checks still work
  }
}

export async function ensureNotificationPermission(ask: boolean) {
  const current = await Notifications.getPermissionsAsync()
  if (current.granted || !ask) return current.granted
  return (await Notifications.requestPermissionsAsync()).granted
}
