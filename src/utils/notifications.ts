import { Alert, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface TaskNotificationPayload {
  title: string;
  course: string;
  deadlineDate: string;
  deadlineTime: string;
  priority: string;
}

export async function notifyTaskAdded(payload: TaskNotificationPayload): Promise<void> {
  const bodyText = `${payload.course} • ${payload.deadlineDate} - ${payload.deadlineTime} (${payload.priority})`;

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('remindly-tasks', {
        name: 'Pengingat Tugas Remindly',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#007AFF',
      });
    }

    const permission = await Notifications.getPermissionsAsync();
    let finalStatus = permission.status;

    if (finalStatus !== 'granted') {
      const requested = await Notifications.requestPermissionsAsync();
      finalStatus = requested.status;
    }

    if (finalStatus !== 'granted') {
      Alert.alert('Tugas Ditambahkan', `"${payload.title}" — ${bodyText}`);
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Tugas Baru: ${payload.title}`,
        body: bodyText,
        sound: true,
        ...(Platform.OS === 'android' ? { channelId: 'remindly-tasks' } : {}),
      },
      trigger: null,
    });
  } catch {
    Alert.alert('Tugas Ditambahkan', `"${payload.title}" — ${bodyText}`);
  }
}