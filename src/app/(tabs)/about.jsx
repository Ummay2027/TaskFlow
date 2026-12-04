import { StyleSheet, Text, View } from "react-native";
import Colors from "../../constants/colors";

export default function AboutScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>About TaskFlow</Text>
      <Text style={styles.description}>
        TaskFlow helps teams organize projects, assign responsibilities, track
        progress, and collaborate efficiently.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: Colors.text,
  },
  description: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    marginTop: 12,
  },
});
