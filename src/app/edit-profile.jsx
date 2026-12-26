import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import Colors from "../constants/colors";
import Theme from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { updateMyProfile } from "../services/userService";

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      Alert.alert(
        "Invalid Name",
        "Your name must contain between 2 and 50 characters.",
      );
      return;
    }

    if (trimmedName === user?.name) {
      Alert.alert("No Changes", "Your name has not been changed.");
      return;
    }

    try {
      setIsSaving(true);

      await updateMyProfile({ name: trimmedName });
      await refreshUser();

      Alert.alert("Success", "Your profile has been updated.", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Update Failed",
        error.message || "Could not update your profile.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.emptyText}>Unable to load profile.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>‹ Back to Profile</Text>
        </Pressable>

        <Text style={styles.heading}>Edit Profile</Text>
        <Text style={styles.subtitle}>Update your personal information.</Text>

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Personal Information</Text>

          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your full name"
            placeholderTextColor={Colors.textSecondary}
            autoCapitalize="words"
            maxLength={50}
          />

          <Text style={styles.inputLabel}>Email Address</Text>
          <View style={styles.readOnlyInput}>
            <Text style={styles.readOnlyText}>{user.email}</Text>
          </View>
          <Text style={styles.helperText}>
            Email address cannot be changed here.
          </Text>

          <Text style={styles.inputLabel}>Account Role</Text>
          <View style={styles.readOnlyInput}>
            <Text style={styles.readOnlyText}>
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </Text>
          </View>
        </View>

        <Pressable
          style={[styles.saveButton, isSaving && styles.disabledButton]}
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>Save Changes</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Theme.spacing.lg,
    paddingBottom: 50,
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.md,
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: Theme.spacing.lg,
    paddingVertical: Theme.spacing.xs,
  },
  backButtonText: {
    color: Colors.primary,
    fontSize: Theme.fontSize.md,
    fontWeight: "600",
  },
  heading: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: "700",
    color: Colors.text,
  },
  subtitle: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    marginTop: Theme.spacing.xs,
    marginBottom: Theme.spacing.lg,
  },
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    fontSize: Theme.fontSize.lg,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Theme.spacing.lg,
  },
  inputLabel: {
    fontSize: Theme.fontSize.sm,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: Theme.spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    fontSize: Theme.fontSize.md,
    color: Colors.text,
    backgroundColor: Colors.surface,
    marginBottom: Theme.spacing.lg,
  },
  readOnlyInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    backgroundColor: Colors.background,
  },
  readOnlyText: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
  },
  helperText: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Theme.spacing.xs,
    marginBottom: Theme.spacing.lg,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    marginTop: Theme.spacing.lg,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
  },
});
