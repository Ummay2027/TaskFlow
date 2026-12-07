import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import BrandHeader from "../../components/BrandHeader";
import Colors from "../../constants/colors";
import Theme from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export default function RegisterScreen() {
  const router = useRouter();
  const { login } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = "Full name is required.";
    } else if (name.trim().length < 2) {
      newErrors.name = "Name must contain at least 2 characters.";
    }

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      newErrors.password = "Password is required.";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setErrors({});
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrors({
          server: data.message || "Registration failed. Please try again.",
        });
        return;
      }

      if (!data.token || !data.user) {
        setErrors({
          server: "The server returned an invalid registration response.",
        });
        return;
      }

      // Save the new user's authentication session
      await login(data.token, data.user);

      router.replace("/home");
    } catch (error) {
      console.error("Registration request failed:", error);

      setErrors({
        server: "Unable to connect or save your session. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value, setter) => {
    setter(value);

    if (errors[field] || errors.server) {
      setErrors((previous) => ({
        ...previous,
        [field]: "",
        server: "",
      }));
    }

    if (
      (field === "password" || field === "confirmPassword") &&
      confirmPassword
    ) {
      setErrors((previous) => ({
        ...previous,
        confirmPassword:
          (field === "password" ? value : password) ===
          (field === "confirmPassword" ? value : confirmPassword)
            ? ""
            : "Passwords do not match.",
      }));
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <BrandHeader />

        <View style={styles.form}>
          <Text style={styles.heading}>Create your account</Text>

          <Text style={styles.description}>
            Join TaskFlow and start organizing your work.
          </Text>

          {errors.server ? (
            <Text style={styles.errorText}>{errors.server}</Text>
          ) : null}

          <Text style={styles.label}>Full name</Text>

          <TextInput
            style={[styles.input, errors.name && styles.inputError]}
            placeholder="Enter your full name"
            placeholderTextColor={Colors.textSecondary}
            value={name}
            onChangeText={(value) => updateField("name", value, setName)}
            autoCapitalize="words"
            autoComplete="name"
          />

          {errors.name ? (
            <Text style={styles.errorText}>{errors.name}</Text>
          ) : null}

          <Text style={styles.label}>Email address</Text>

          <TextInput
            style={[styles.input, errors.email && styles.inputError]}
            placeholder="Enter your email"
            placeholderTextColor={Colors.textSecondary}
            value={email}
            onChangeText={(value) => updateField("email", value, setEmail)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          {errors.email ? (
            <Text style={styles.errorText}>{errors.email}</Text>
          ) : null}

          <Text style={styles.label}>Password</Text>

          <TextInput
            style={[styles.input, errors.password && styles.inputError]}
            placeholder="Create a password"
            placeholderTextColor={Colors.textSecondary}
            value={password}
            onChangeText={(value) =>
              updateField("password", value, setPassword)
            }
            secureTextEntry
            autoComplete="new-password"
          />

          {errors.password ? (
            <Text style={styles.errorText}>{errors.password}</Text>
          ) : null}

          <Text style={styles.label}>Confirm password</Text>

          <TextInput
            style={[styles.input, errors.confirmPassword && styles.inputError]}
            placeholder="Re-enter your password"
            placeholderTextColor={Colors.textSecondary}
            value={confirmPassword}
            onChangeText={(value) =>
              updateField("confirmPassword", value, setConfirmPassword)
            }
            secureTextEntry
            autoComplete="new-password"
          />

          {errors.confirmPassword ? (
            <Text style={styles.errorText}>{errors.confirmPassword}</Text>
          ) : null}

          <View style={styles.roleContainer}>
            <Text style={styles.roleLabel}>Account type</Text>

            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>Employee</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? "Creating Account..." : "Create Account"}
            </Text>
          </TouchableOpacity>

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account? </Text>

            <Link href="/login" style={styles.link}>
              Sign in
            </Link>
          </View>
        </View>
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
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Theme.spacing.lg,
  },
  form: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: Colors.surface,
    padding: Theme.spacing.lg,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  heading: {
    fontSize: Theme.fontSize.xl,
    fontWeight: "bold",
    color: Colors.text,
  },
  description: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    marginTop: Theme.spacing.xs,
    marginBottom: Theme.spacing.lg,
  },
  label: {
    fontSize: Theme.fontSize.md,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: Theme.spacing.xs,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Theme.radius.md,
    paddingHorizontal: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  inputError: {
    borderColor: Colors.error,
  },
  errorText: {
    color: Colors.error,
    fontSize: Theme.fontSize.sm,
    marginTop: -Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
  },
  roleContainer: {
    marginTop: Theme.spacing.xs,
    marginBottom: Theme.spacing.sm,
  },
  roleLabel: {
    fontSize: Theme.fontSize.md,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: Theme.spacing.sm,
  },
  roleBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#EEF2FF",
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.radius.full,
  },
  roleText: {
    color: Colors.primary,
    fontSize: Theme.fontSize.sm,
    fontWeight: "700",
  },
  button: {
    height: 48,
    backgroundColor: Colors.primary,
    borderRadius: Theme.radius.md,
    justifyContent: "center",
    alignItems: "center",
    marginTop: Theme.spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: Colors.surface,
    fontSize: Theme.fontSize.md,
    fontWeight: "bold",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    marginTop: Theme.spacing.lg,
  },
  loginText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
  },
  link: {
    color: Colors.primary,
    fontSize: Theme.fontSize.sm,
    fontWeight: "600",
  },
});
