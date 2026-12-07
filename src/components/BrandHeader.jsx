import { Image, StyleSheet, Text, View } from "react-native";

import Colors from "../constants/colors";
import Theme from "../constants/theme";

export default function BrandHeader() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/taskflow-logo-horizontal.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      <Text style={styles.subtitle}>Manage your work. Stay on track.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: Theme.spacing.xl,
  },
  logo: {
    width: 260,
    height: 90,
  },
  subtitle: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
});
