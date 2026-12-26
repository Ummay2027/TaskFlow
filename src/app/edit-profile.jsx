import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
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
import { updateMyProfile, uploadAvatar } from "../services/userService";

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [avatarUri, setAvatarUri] = useState(user?.avatarUrl || null);
  const [selectedImageUri, setSelectedImageUri] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPicking, setIsPicking] = useState(false);

  async function handleChoosePhoto() {
    try {
      setIsPicking(true);

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow TaskFlow to access your photos.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setAvatarUri(result.assets[0].uri);
        setSelectedImageUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        "Photo Selection Failed",
        error.message || "Could not select your photo.",
      );
    } finally {
      setIsPicking(false);
    }
  }

  async function handleSave() {
    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      Alert.alert(
        "Invalid Name",
        "Your name must contain between 2 and 50 characters.",
      );
      return;
    }

    const nameChanged = trimmedName !== user?.name;
    const photoChanged = Boolean(selectedImageUri);

    if (!nameChanged && !photoChanged) {
      Alert.alert("No Changes", "You haven't changed your profile.");
      return;
    }

    try {
      setIsSaving(true);

      const updates = {};

      if (nameChanged) {
        updates.name = trimmedName;
      }

      if (photoChanged) {
        const uploadedAvatarUrl = await uploadAvatar(selectedImageUri);
        updates.avatarUrl = uploadedAvatarUrl;
      }

      await updateMyProfile(updates);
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

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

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
          <Text style={styles.sectionTitle}>Profile Photo</Text>

          <View style={styles.avatarSection}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitials}>{initials || "?"}</Text>
              </View>
            )}

            <Pressable
              style={[
                styles.photoButton,
                (isPicking || isSaving) && styles.disabledButton,
              ]}
              onPress={handleChoosePhoto}
              disabled={isPicking || isSaving}
            >
              {isPicking ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.photoButtonText}>Choose Photo</Text>
              )}
            </Pressable>

            <Text style={styles.helperText}>
              Select and crop a square photo for your profile.
            </Text>
          </View>

          <View style={styles.sectionDivider} />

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
          disabled={isSaving || isPicking}
        >
          {isSaving ? (
            <View style={styles.savingContent}>
              <ActivityIndicator color="#FFFFFF" />
              <Text style={styles.saveButtonText}>Saving Profile...</Text>
            </View>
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
  avatarSection: {
    alignItems: "center",
    marginBottom: Theme.spacing.md,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: Colors.border,
    marginBottom: Theme.spacing.md,
  },
  avatarPlaceholder: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Theme.spacing.md,
  },
  avatarInitials: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "700",
  },
  photoButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.lg,
    borderRadius: Theme.radius.md,
  },
  photoButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: Theme.fontSize.sm,
  },
  helperText: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Theme.spacing.xs,
    marginBottom: Theme.spacing.lg,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: Colors.border,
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
  savingContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.sm,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
  },
});
