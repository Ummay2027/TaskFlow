import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import Colors from "../../constants/colors";
import Theme from "../../constants/theme";
import {
    getNotifications,
    markAllNotificationsAsRead,
    markNotificationAsRead,
} from "../../services/notificationService";

export default function NotificationsScreen() {
  const router = useRouter();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError("");

      const data = await getNotifications(1, 50);

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error("Loading notifications failed:", err);
      setError(err.message || "Unable to load notifications.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [loadNotifications]),
  );

  async function handleMarkAsRead(notificationId) {
    try {
      await markNotificationAsRead(notificationId);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notificationId ? { ...item, isRead: true } : item,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      Alert.alert("Update failed", err.message);
    }
  }

  async function handleMarkAllAsRead() {
    try {
      setIsMarkingAll(true);

      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true })),
      );

      setUnreadCount(0);

      Alert.alert("Success", "All notifications marked as read.");
    } catch (err) {
      Alert.alert("Update failed", err.message);
    } finally {
      setIsMarkingAll(false);
    }
  }

  function formatDate(date) {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function getNotificationIcon(type) {
    switch (type) {
      case "task_assigned":
        return "📋";
      case "task_completed":
        return "✅";
      default:
        return "🔔";
    }
  }

  function handleNotificationPress(notification) {
    if (!notification.isRead) {
      handleMarkAsRead(notification._id);
    }

    if (notification.taskId) {
      router.push({
        pathname: "/task-details",
        params: { taskId: String(notification.taskId) },
      });
    }
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading notifications...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={() => loadNotifications(true)}
          tintColor={Colors.primary}
        />
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Notifications</Text>
          <Text style={styles.subtitle}>Stay updated on your tasks.</Text>
        </View>

        {unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unreadCount}</Text>
          </View>
        )}
      </View>

      {unreadCount > 0 && (
        <Pressable
          style={[styles.markAllButton, isMarkingAll && styles.disabled]}
          onPress={handleMarkAllAsRead}
          disabled={isMarkingAll}
        >
          {isMarkingAll ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.markAllText}>Mark All as Read</Text>
          )}
        </Pressable>
      )}

      {error ? (
        <View style={styles.emptyCard}>
          <Text style={styles.errorText}>{error}</Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => loadNotifications()}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🔔</Text>
          <Text style={styles.emptyTitle}>You're all caught up!</Text>
          <Text style={styles.emptyText}>
            New task updates and assignments will appear here.
          </Text>
        </View>
      ) : (
        notifications.map((notification) => (
          <Pressable
            key={notification._id}
            style={[
              styles.notificationCard,
              !notification.isRead && styles.unreadCard,
            ]}
            onPress={() => handleNotificationPress(notification)}
          >
            <View style={styles.iconContainer}>
              <Text style={styles.notificationIcon}>
                {getNotificationIcon(notification.type)}
              </Text>
            </View>

            <View style={styles.notificationContent}>
              <View style={styles.titleRow}>
                <Text style={styles.notificationTitle}>
                  {notification.title}
                </Text>

                {!notification.isRead && <View style={styles.unreadDot} />}
              </View>

              <Text style={styles.notificationMessage}>
                {notification.message}
              </Text>

              <Text style={styles.notificationDate}>
                {formatDate(notification.createdAt)}
              </Text>

              {!notification.isRead && (
                <Text style={styles.tapHint}>Tap to mark as read</Text>
              )}
            </View>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Theme.spacing.lg,
    paddingTop: 60,
    paddingBottom: 120,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  loadingText: {
    color: Colors.textSecondary,
    marginTop: Theme.spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.lg,
  },
  heading: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: "700",
    color: Colors.text,
  },
  subtitle: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    marginTop: 5,
  },
  badge: {
    minWidth: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.error,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  badgeText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  markAllButton: {
    backgroundColor: Colors.primary,
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    marginBottom: Theme.spacing.lg,
  },
  markAllText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  disabled: {
    opacity: 0.6,
  },
  notificationCard: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  unreadCard: {
    borderColor: Colors.primary,
    backgroundColor: "#EEF2FF",
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Theme.spacing.md,
  },
  notificationIcon: {
    fontSize: 21,
  },
  notificationContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  notificationTitle: {
    color: Colors.text,
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
    flex: 1,
  },
  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: Colors.primary,
    marginLeft: 8,
  },
  notificationMessage: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.md,
    lineHeight: 21,
    marginTop: 6,
  },
  notificationDate: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    marginTop: 9,
  },
  tapHint: {
    color: Colors.primary,
    fontSize: Theme.fontSize.sm,
    fontWeight: "600",
    marginTop: 6,
  },
  emptyCard: {
    backgroundColor: Colors.surface,
    padding: Theme.spacing.xl,
    borderRadius: Theme.radius.lg,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyIcon: {
    fontSize: 38,
    marginBottom: Theme.spacing.md,
  },
  emptyTitle: {
    color: Colors.text,
    fontSize: Theme.fontSize.lg,
    fontWeight: "700",
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.md,
    textAlign: "center",
    lineHeight: 22,
    marginTop: Theme.spacing.sm,
  },
  errorText: {
    color: Colors.error,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: Colors.primary,
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.md,
    marginTop: Theme.spacing.md,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
