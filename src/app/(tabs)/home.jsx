import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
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
import { getTasks } from "../../services/taskService";

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout, isAdmin, refreshUser } = useAuth();
  const isManager = user?.role === "manager";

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

  const loadStatistics = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError("");

      // Load every page so the statistics include all tasks.
      const firstPage = await getTasks(1, 50);
      let allTasks = firstPage.tasks || [];

      const totalPages = firstPage.totalPages || 1;

      for (let page = 2; page <= totalPages; page++) {
        const pageData = await getTasks(page, 50);
        allTasks = allTasks.concat(pageData.tasks || []);
      }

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

  function StatCard({ title, value, color, backgroundColor }) {
    return (
      <View style={styles.statCard}>
        <View style={[styles.statIndicator, { backgroundColor }]} />
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
        <View style={[styles.statAccent, { backgroundColor: color }]} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={() => loadStatistics(true)}
          colors={[Colors.primary]}
        />
      }
    >
      <View style={styles.logo}>
        <Text style={styles.logoText}>T</Text>
      </View>

      <Text style={styles.title}>
        {isAdmin
          ? "Admin Dashboard"
          : isManager
            ? "Manager Dashboard"
            : "Employee Dashboard"}
      </Text>

      <Text style={styles.subtitle}>Welcome, {user?.name || "there"}!</Text>

      <Text style={styles.description}>
        {isAdmin
          ? "Manage your tasks and coordinate your team with TaskFlow."
          : isManager
            ? "Manage your team, assign tasks, and track progress with TaskFlow."
            : "Stay organized, manage your tasks, and keep your work on track."}
      </Text>

      <View style={styles.dashboardCard}>
        <Text style={styles.cardTitle}>Your Account</Text>

        <Text style={styles.userInfo}>{user?.name}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>

        <View style={styles.roleBadge}>
          <Text style={styles.userRole}>
            {user?.role?.toUpperCase() || "EMPLOYEE"}
          </Text>
        </View>
      </View>

      <View style={styles.statisticsSection}>
        <Text style={styles.sectionTitle}>Task Statistics</Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Loading statistics...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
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
                color={Colors.primary}
                backgroundColor="#E0E7FF"
              />

              <StatCard
                title="To Do"
                value={stats.todo}
                color="#D97706"
                backgroundColor="#FEF3C7"
              />

              <StatCard
                title="In Progress"
                value={stats.inProgress}
                color="#2563EB"
                backgroundColor="#DBEAFE"
              />

              <StatCard
                title="Completed"
                value={stats.completed}
                color="#16A34A"
                backgroundColor="#DCFCE7"
              />
            </View>

            <Pressable
              style={styles.overdueCard}
              onPress={() =>
                router.push({
                  pathname: "/tasks",
                  params: { filter: "overdue" },
                })
              }
            >
              <View>
                <Text style={styles.overdueTitle}>Overdue Tasks</Text>
                <Text style={styles.overdueSubtitle}>
                  Tap to view your tasks
                </Text>
              </View>

              <View style={styles.overdueRight}>
                <Text style={styles.overdueValue}>{stats.overdue}</Text>
                <Text style={styles.overdueArrow}>›</Text>
              </View>
            </Pressable>

            <View style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressTitle}>Completion Progress</Text>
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

              <Text style={styles.progressDescription}>
                {stats.completed} of {stats.total} tasks completed
              </Text>
            </View>
          </>
        )}
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push("/tasks")}
        >
          <Text style={styles.primaryButtonText}>View Tasks</Text>
        </Pressable>

        {(isAdmin || user?.role === "manager") && (
          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.push("/add-task")}
          >
            <Text style={styles.secondaryButtonText}>+ Add New Task</Text>
          </Pressable>
        )}
      </View>

      <Pressable style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Sign Out</Text>
      </Pressable>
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
    alignItems: "center",
    padding: Theme.spacing.lg,
    paddingTop: 60,
    paddingBottom: 110,
  },
  logo: {
    width: 72,
    height: 72,
    backgroundColor: Colors.primary,
    borderRadius: Theme.radius.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  logoText: {
    color: "#FFFFFF",
    fontSize: 36,
    fontWeight: "bold",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: Colors.text,
    marginTop: Theme.spacing.md,
    textAlign: "center",
  },
  subtitle: {
    fontSize: Theme.fontSize.lg,
    color: Colors.textSecondary,
    marginTop: Theme.spacing.sm,
  },
  description: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 420,
    marginVertical: Theme.spacing.lg,
  },
  dashboardCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: Colors.surface,
    padding: Theme.spacing.lg,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: {
    fontSize: Theme.fontSize.lg,
    fontWeight: "bold",
    color: Colors.text,
    marginBottom: Theme.spacing.md,
  },
  userInfo: {
    fontSize: Theme.fontSize.md,
    fontWeight: "600",
    color: Colors.text,
  },
  userEmail: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
  roleBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(79,70,229,0.10)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Theme.radius.full,
    marginTop: Theme.spacing.md,
  },
  userRole: {
    fontSize: Theme.fontSize.sm,
    fontWeight: "700",
    color: Colors.primary,
  },
  statisticsSection: {
    width: "100%",
    maxWidth: 420,
    marginTop: Theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: Theme.fontSize.xl,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Theme.spacing.md,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Theme.spacing.sm,
  },
  statCard: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: Colors.surface,
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  statIndicator: {
    width: 30,
    height: 5,
    borderRadius: 5,
    marginBottom: Theme.spacing.sm,
  },
  statValue: {
    fontSize: 30,
    fontWeight: "800",
    color: Colors.text,
  },
  statTitle: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  statAccent: {
    height: 3,
    borderRadius: 3,
    marginTop: Theme.spacing.md,
  },
  overdueCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.md,
    marginTop: Theme.spacing.md,
  },
  overdueTitle: {
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
    color: "#B91C1C",
  },
  overdueSubtitle: {
    fontSize: Theme.fontSize.sm,
    color: "#991B1B",
    marginTop: 4,
  },
  overdueValue: {
    fontSize: 30,
    fontWeight: "800",
    color: "#DC2626",
  },
  progressCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.md,
    marginTop: Theme.spacing.md,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressTitle: {
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
    color: Colors.text,
  },
  progressPercentage: {
    fontSize: Theme.fontSize.lg,
    fontWeight: "800",
    color: Colors.primary,
  },
  progressBackground: {
    height: 10,
    backgroundColor: Colors.border,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: Theme.spacing.md,
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.secondary,
    borderRadius: 10,
  },
  progressDescription: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    marginTop: Theme.spacing.sm,
  },
  loadingContainer: {
    alignItems: "center",
    padding: Theme.spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.lg,
  },
  loadingText: {
    marginTop: Theme.spacing.sm,
    color: Colors.textSecondary,
  },
  errorContainer: {
    alignItems: "center",
    padding: Theme.spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.lg,
  },
  errorText: {
    color: Colors.error,
    textAlign: "center",
  },
  retryText: {
    color: Colors.primary,
    fontWeight: "700",
    marginTop: 12,
  },
  actions: {
    width: "100%",
    maxWidth: 360,
    marginTop: Theme.spacing.xl,
    gap: Theme.spacing.sm,
  },
  primaryButton: {
    height: 52,
    backgroundColor: Colors.primary,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
  },
  secondaryButton: {
    height: 52,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: Colors.primary,
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
  },
  logoutButton: {
    width: "100%",
    maxWidth: 360,
    height: 54,
    backgroundColor: Colors.error,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Theme.spacing.lg,
  },
  logoutButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  overdueRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  overdueArrow: {
    fontSize: 28,
    fontWeight: "700",
    color: "#DC2626",
  },
});
