import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import Colors from "../../constants/colors";
import Theme from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout, isAdmin } = useAuth();

  async function handleLogout() {
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <Text style={styles.logoText}>T</Text>
      </View>

      <Text style={styles.title}>
        {isAdmin ? "Admin Dashboard" : "Employee Dashboard"}
      </Text>

      <Text style={styles.subtitle}>Welcome, {user?.name || "there"}!</Text>

      <Text style={styles.description}>
        {isAdmin
          ? "Manage your tasks and get ready to coordinate your team with TaskFlow."
          : "Stay organized, manage your tasks, and keep your work on track."}
      </Text>

      <View style={styles.dashboardCard}>
        <Text style={styles.cardTitle}>Your Account</Text>

        <Text style={styles.userInfo}>{user?.name}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>

        <View style={styles.roleBadge}>
          <Text style={styles.userRole}>{isAdmin ? "ADMIN" : "EMPLOYEE"}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push("/tasks")}
        >
          <Text style={styles.primaryButtonText}>View Tasks</Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.push("/add-task")}
        >
          <Text style={styles.secondaryButtonText}>+ Add New Task</Text>
        </Pressable>
      </View>

      <Pressable style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Sign Out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: Theme.spacing.lg,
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
  actions: {
    width: "100%",
    maxWidth: 360,
    marginTop: Theme.spacing.lg,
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
});
