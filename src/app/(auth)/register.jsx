import { StyleSheet, Text, View } from "react-native";
import Colors from "../../constants/colors";
import Theme from "../../constants/theme";

export default function RegisterScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create your account</Text>
      <Text style={styles.subtitle}>TaskFlow registration screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: Theme.spacing.lg,
  },
  title: {
    color: Colors.text,
    fontSize: Theme.fontSize.xxl,
    fontWeight: "bold",
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.md,
    marginTop: Theme.spacing.sm,
  },
});
