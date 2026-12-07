import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import Colors from "../../constants/colors";
import Theme from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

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

      <Text style={styles.title}>Welcome to TaskFlow!</Text>

      <Text style={styles.subtitle}>Hello, {user?.name || "there"}.</Text>

      <Text style={styles.description}>
        Manage your work. Stay on track. Organize projects, manage tasks,
        collaborate with your team, and keep every deadline under control.
      </Text>

      <View style={styles.dashboardCard}>
        <Text style={styles.cardTitle}>Your Account</Text>
        <Text style={styles.userInfo}>{user?.name}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
        <Text style={styles.userRole}>Role: {user?.role || "Employee"}</Text>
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
    fontSize: 30,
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
  userRole: {
    fontSize: Theme.fontSize.sm,
    color: Colors.primary,
    marginTop: Theme.spacing.md,
    textTransform: "capitalize",
  },
  logoutButton: {
    width: "100%",
    maxWidth: 360,
    height: 54,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Theme.spacing.xl,
  },
  logoutButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
