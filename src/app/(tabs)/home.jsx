import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Colors from "../../constants/colors";
import Theme from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { getUnreadNotificationCount } from "../../services/notificationService";
import { getTasks } from "../../services/taskService";

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout, isAdmin, refreshUser } = useAuth();
  const isManager = user?.role === "manager";

  const [recentTasks, setRecentTasks] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await refreshUser();
      await loadStatistics();
    } catch (error) {
      console.error("Home refresh failed:", error);
    } finally {
      setRefreshing(false);
    }
  };

  const loadStatistics = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError("");

      const firstPage = await getTasks(1, 50);
      let allTasks = firstPage.tasks || [];
      const totalPages = firstPage.totalPages || 1;

      for (let page = 2; page <= totalPages; page++) {
        const pageData = await getTasks(page, 50);
        allTasks = allTasks.concat(pageData.tasks || []);
      }

      const latestTasks = [...allTasks]
        .sort((a, b) => {
          const dateA = new Date(a.createdAt || 0).getTime();
          const dateB = new Date(b.createdAt || 0).getTime();

          return dateB - dateA;
        })
        .slice(0, 3);

      setRecentTasks(latestTasks);

      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

      let todo = 0;
      let inProgress = 0;
      let completed = 0;
      let overdue = 0;

      allTasks.forEach((task) => {
        if (task.status === "completed") {
          completed++;
        } else if (task.status === "in-progress") {
          inProgress++;
        } else {
          todo++;
        }

        if (
          task.status !== "completed" &&
          task.dueDate &&
          String(task.dueDate).slice(0, 10) < today
        ) {
          overdue++;
        }
      });

      setStats({
        total: allTasks.length,
        todo,
        inProgress,
        completed,
        overdue,
      });
    } catch (err) {
      console.error("Loading dashboard statistics failed:", err);
      setError(err.message || "Unable to load task statistics.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshUser().catch((err) => {
        console.error("Profile refresh failed:", err);
      });

      getUnreadNotificationCount()
        .then(setUnreadCount)
        .catch((error) => {
          console.log("Failed to load unread notifications:", error);
        });

      loadStatistics();
    }, [loadStatistics]),
  );

  async function handleLogout() {
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  const completionPercentage =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const initials =
    user?.name
      ?.split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  function StatCard({ title, value, icon, color, backgroundColor }) {
    return (
      <View style={styles.statCard}>
        <View style={[styles.statIcon, { backgroundColor }]}>
          <Ionicons name={icon} size={21} color={color} />
        </View>

        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
    );
  }

  function getStatusInfo(status) {
    switch (status) {
      case "completed":
        return {
          label: "Completed",
          color: "#16A34A",
          background: "#DCFCE7",
        };
      case "in-progress":
        return {
          label: "In Progress",
          color: "#2563EB",
          background: "#DBEAFE",
        };
      default:
        return {
          label: "To Do",
          color: "#D97706",
          background: "#FEF3C7",
        };
    }
  }

  function formatTaskDate(date) {
    if (!date) return "No deadline";

    const value = String(date).slice(0, 10);
    const parts = value.split("-");

    if (parts.length !== 3) return "No deadline";

    return new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2]),
    ).toLocaleDateString();
  }

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={[Colors.primary]}
          tintColor={Colors.primary}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.brand}>
          <Image
            source={require("./../../../assets/images/taskflow-logo.png")}
            style={styles.brandLogo}
            resizeMode="contain"
          />
        </View>

        <View style={styles.headerActions}>
          <Pressable
            style={styles.notificationButton}
            onPress={() => router.push("/notifications")}
          >
            <Ionicons
              name="notifications-outline"
              size={23}
              color={Colors.text}
            />

            {unreadCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Text>
              </View>
            )}
          </Pressable>

          <Pressable
            style={styles.profileButton}
            onPress={() => router.push("/profile")}
          >
            {user?.avatarUrl ? (
              <Image
                source={{ uri: user.avatarUrl }}
                style={styles.profileAvatar}
              />
            ) : (
              <View style={styles.profileAvatarFallback}>
                <Text style={styles.profileInitials}>{initials}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      {/* Welcome */}
      <View style={styles.welcomeSection}>
        <Text style={styles.eyebrow}>
          {isAdmin
            ? "ADMIN WORKSPACE"
            : isManager
              ? "TEAM WORKSPACE"
              : "MY WORKSPACE"}
        </Text>

        <Text style={styles.title}>
          Hello, {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)} 👋
        </Text>

        <Text style={styles.subtitle}>
          {isAdmin
            ? "Here's what's happening across your workspace."
            : isManager
              ? "Keep your team organized and on track."
              : "Let's make today productive."}
        </Text>
      </View>

      {/* Statistics */}
      <View style={styles.statisticsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.sectionCaption}>Your task activity</Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Loading your dashboard...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Ionicons
              name="alert-circle-outline"
              size={30}
              color={Colors.error}
            />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => loadStatistics()}>
              <Text style={styles.retryText}>Try Again</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.statsGrid}>
              <StatCard
                title="Total Tasks"
                value={stats.total}
                icon="layers-outline"
                color="#4F46E5"
                backgroundColor="#EEF2FF"
              />

              <StatCard
                title="To Do"
                value={stats.todo}
                icon="clipboard-outline"
                color="#D97706"
                backgroundColor="#FFFBEB"
              />

              <StatCard
                title="In Progress"
                value={stats.inProgress}
                icon="time-outline"
                color="#2563EB"
                backgroundColor="#EFF6FF"
              />

              <StatCard
                title="Completed"
                value={stats.completed}
                icon="checkmark-circle-outline"
                color="#16A34A"
                backgroundColor="#F0FDF4"
              />
            </View>

            {/* Completion */}
            <View style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <View>
                  <Text style={styles.progressTitle}>Task completion</Text>
                  <Text style={styles.progressDescription}>
                    {stats.completed} of {stats.total} tasks completed
                  </Text>
                </View>

                <Text style={styles.progressPercentage}>
                  {completionPercentage}%
                </Text>
              </View>

              <View style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${completionPercentage}%` },
                  ]}
                />
              </View>
            </View>

            {/* Overdue */}
            <Pressable
              style={styles.overdueCard}
              onPress={() =>
                router.push({
                  pathname: "/tasks",
                  params: { filter: "overdue" },
                })
              }
            >
              <View style={styles.overdueIcon}>
                <Ionicons
                  name="alert-circle-outline"
                  size={23}
                  color="#DC2626"
                />
              </View>

              <View style={styles.overdueDetails}>
                <Text style={styles.overdueTitle}>Overdue tasks</Text>
                <Text style={styles.overdueSubtitle}>
                  Tap to review your overdue tasks
                </Text>
              </View>

              <Text style={styles.overdueValue}>{stats.overdue}</Text>
              <Ionicons name="chevron-forward" size={19} color="#DC2626" />
            </Pressable>
          </>
        )}
      </View>

      {/* Recent Tasks */}
      <View style={styles.recentSection}>
        <View style={styles.recentHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recent Tasks</Text>
            <Text style={styles.sectionCaption}>Your latest assigned work</Text>
          </View>

          <Pressable onPress={() => router.push("/tasks")}>
            <Text style={styles.viewAllText}>View All →</Text>
          </Pressable>
        </View>

        {recentTasks.length === 0 ? (
          <View style={styles.emptyRecent}>
            <Ionicons
              name="clipboard-outline"
              size={30}
              color={Colors.textSecondary}
            />
            <Text style={styles.emptyRecentText}>No tasks available yet.</Text>
          </View>
        ) : (
          recentTasks.map((task) => {
            const status = getStatusInfo(task.status);

            return (
              <Pressable
                key={String(task._id)}
                style={styles.recentTaskCard}
                onPress={() =>
                  router.push({
                    pathname: "/task-details",
                    params: { taskId: String(task._id) },
                  })
                }
              >
                <View style={styles.recentTaskTop}>
                  <Text style={styles.recentTaskTitle} numberOfLines={1}>
                    {task.title}
                  </Text>

                  <View
                    style={[
                      styles.recentStatusBadge,
                      { backgroundColor: status.background },
                    ]}
                  >
                    <Text
                      style={[styles.recentStatusText, { color: status.color }]}
                    >
                      {status.label}
                    </Text>
                  </View>
                </View>

                <View style={styles.recentTaskFooter}>
                  <View style={styles.recentPriority}>
                    <View
                      style={[
                        styles.priorityDot,
                        {
                          backgroundColor:
                            task.priority === "high"
                              ? "#DC2626"
                              : task.priority === "low"
                                ? "#16A34A"
                                : "#D97706",
                        },
                      ]}
                    />
                    <Text style={styles.recentMetaText}>
                      {(task.priority || "medium").toUpperCase()} PRIORITY
                    </Text>
                  </View>

                  <Text style={styles.recentMetaText}>
                    {formatTaskDate(task.dueDate)}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={17}
                  color={Colors.textSecondary}
                  style={styles.recentChevron}
                />
              </Pressable>
            );
          })
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push("/tasks")}
        >
          <Text style={styles.primaryButtonText}>View Tasks</Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Sign Out</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    width: "100%",
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: 55,
    paddingBottom: 125,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 34,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandLogo: {
    width: 44,
    height: 44,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  notificationButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  notificationBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: Colors.error,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: Colors.background,
  },
  notificationBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
  },
  profileButton: {
    borderWidth: 2,
    borderColor: "#E0E7FF",
    borderRadius: 24,
    padding: 2,
  },
  profileAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  profileAvatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInitials: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  welcomeSection: {
    marginBottom: 30,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "800",
    color: Colors.primary,
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  title: {
    fontSize: 29,
    fontWeight: "800",
    color: Colors.text,
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: Colors.textSecondary,
    marginTop: 9,
  },
  statisticsSection: {
    width: "100%",
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: Colors.text,
  },
  sectionCaption: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    width: "47%",
    flexGrow: 1,
    backgroundColor: Colors.surface,
    borderRadius: 17,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 135,
  },
  statIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 27,
    fontWeight: "800",
    color: Colors.text,
  },
  statTitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
    fontWeight: "600",
  },
  progressCard: {
    backgroundColor: Colors.surface,
    borderRadius: 17,
    padding: 17,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 14,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: Colors.text,
  },
  progressDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 5,
  },
  progressPercentage: {
    fontSize: 23,
    fontWeight: "800",
    color: Colors.primary,
  },
  progressBackground: {
    height: 9,
    backgroundColor: "#E2E8F0",
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 17,
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.secondary,
    borderRadius: 10,
  },
  overdueCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF7F7",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 17,
    padding: 15,
    marginTop: 14,
    gap: 11,
  },
  overdueIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  overdueDetails: {
    flex: 1,
  },
  overdueTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#991B1B",
  },
  overdueSubtitle: {
    fontSize: 11,
    color: "#B91C1C",
    marginTop: 4,
  },
  overdueValue: {
    fontSize: 23,
    fontWeight: "800",
    color: "#DC2626",
  },
  loadingContainer: {
    alignItems: "center",
    padding: 35,
    backgroundColor: Colors.surface,
    borderRadius: 17,
  },
  loadingText: {
    marginTop: 12,
    color: Colors.textSecondary,
    fontSize: 13,
  },
  errorContainer: {
    alignItems: "center",
    padding: 25,
    backgroundColor: Colors.surface,
    borderRadius: 17,
  },
  errorText: {
    color: Colors.error,
    textAlign: "center",
    marginTop: 10,
  },
  retryText: {
    color: Colors.primary,
    fontWeight: "800",
    marginTop: 12,
  },
  recentSection: {
    marginTop: 30,
  },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  viewAllText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: "700",
  },
  recentTaskCard: {
    backgroundColor: Colors.surface,
    borderRadius: 15,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  recentTaskTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  recentTaskTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
  },
  recentStatusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },
  recentStatusText: {
    fontSize: 10,
    fontWeight: "700",
  },
  recentTaskFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 13,
    paddingRight: 20,
  },
  recentPriority: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  priorityDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  recentMetaText: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  recentChevron: {
    position: "absolute",
    right: 12,
    bottom: 14,
  },
  emptyRecent: {
    alignItems: "center",
    padding: 25,
    backgroundColor: Colors.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyRecentText: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 9,
  },
  actionsSection: {
    marginTop: 30,
    gap: 12,
  },
  primaryButton: {
    minHeight: 54,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingHorizontal: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  secondaryButton: {
    minHeight: 54,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingHorizontal: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "700",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 28,
    paddingVertical: 15,
  },
  logoutButtonText: {
    color: Colors.error,
    fontSize: 14,
    fontWeight: "700",
  },
});
