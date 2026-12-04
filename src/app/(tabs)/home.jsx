import { Link } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Colors from "../../constants/colors";
import Theme from "../../constants/theme";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <Text style={styles.logoText}>T</Text>
      </View>

      <Text style={styles.title}>TaskFlow</Text>

      <Text style={styles.subtitle}>Manage your work. Stay on track.</Text>

      <Text style={styles.description}>
        Organize projects, manage tasks, collaborate with your team, and keep
        every deadline under control.
      </Text>

      <Link href="/login" asChild>
        <TouchableOpacity style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Sign In</Text>
        </TouchableOpacity>
      </Link>

      <Link href="/register" asChild>
        <TouchableOpacity style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Create Account</Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    color: Colors.surface,
    fontSize: 36,
    fontWeight: "bold",
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: Colors.text,
    marginTop: Theme.spacing.md,
  },
  subtitle: {
    fontSize: Theme.fontSize.lg,
    color: Colors.textSecondary,
    marginTop: Theme.spacing.sm,
    textAlign: "center",
  },
  description: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 420,
    marginVertical: Theme.spacing.xl,
  },
  primaryButton: {
    width: "100%",
    maxWidth: 360,
    padding: Theme.spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    marginBottom: Theme.spacing.md,
  },
  primaryButtonText: {
    color: Colors.surface,
    fontWeight: "bold",
    fontSize: Theme.fontSize.md,
  },
  secondaryButton: {
    width: "100%",
    maxWidth: 360,
    padding: Theme.spacing.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: Theme.radius.md,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: Colors.primary,
    fontWeight: "bold",
    fontSize: Theme.fontSize.md,
  },
});
