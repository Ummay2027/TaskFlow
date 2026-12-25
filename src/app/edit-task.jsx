import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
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
import { getTasks, updateTask } from "../services/taskService";
import { getTeamMembers } from "../services/userService";

const priorities = ["low", "medium", "high"];

const statuses = [
  { label: "To Do", value: "todo" },
  { label: "In Progress", value: "in-progress" },
  { label: "Completed", value: "completed" },
];

export default function EditTaskScreen() {
  const router = useRouter();
  const { isAdmin } = useAuth();

  const [employees, setEmployees] = useState([]);
  const [assignedTo, setAssignedTo] = useState(null);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(false);
  const { taskId } = useLocalSearchParams();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [status, setStatus] = useState("todo");
  const [dueDate, setDueDate] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const normalizedTaskId = Array.isArray(taskId) ? taskId[0] : taskId;

  const loadTask = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getTasks();

      const foundTask = (data.tasks || []).find(
        (item) => item._id === normalizedTaskId,
      );

      if (!foundTask) {
        setError("Task not found.");
        return;
      }

      setAssignedTo(foundTask.assignedTo || null);

      if (isAdmin) {
        try {
          setIsLoadingEmployees(true);
          const teamMembers = await getTeamMembers();

          setEmployees(
            teamMembers.filter((member) => member.role === "employee"),
          );
        } catch (err) {
          console.error("Loading employees failed:", err);
        } finally {
          setIsLoadingEmployees(false);
        }
      }

      setTitle(foundTask.title || "");
      setDescription(foundTask.description || "");
      setPriority(foundTask.priority || "medium");
      setStatus(foundTask.status || "todo");

      if (foundTask.dueDate) {
        const parsedDate = new Date(foundTask.dueDate);

        setDueDate(
          Number.isNaN(parsedDate.getTime())
            ? ""
            : parsedDate.toISOString().slice(0, 10),
        );
      } else {
        setDueDate("");
      }
    } catch (err) {
      console.error("Loading task for editing failed:", err);
      setError(err.message || "Unable to load task.");
    } finally {
      setIsLoading(false);
    }
  }, [normalizedTaskId, isAdmin]);

  useFocusEffect(
    useCallback(() => {
      loadTask();
    }, [loadTask]),
  );

  async function handleSave() {
    if (!title.trim()) {
      Alert.alert("Missing title", "Please enter a task title.");
      return;
    }

    if (dueDate.trim() && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate.trim())) {
      Alert.alert(
        "Invalid date",
        "Please enter the date in YYYY-MM-DD format.",
      );
      return;
    }

    if (dueDate.trim() && Number.isNaN(Date.parse(dueDate.trim()))) {
      Alert.alert("Invalid date", "Please enter a valid due date.");
      return;
    }

    try {
      setIsSaving(true);

      await updateTask(normalizedTaskId, {
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        dueDate: dueDate.trim() || null,
        ...(isAdmin && { assignedTo }),
      });

      Alert.alert("Success", "Your task has been updated!", [
        {
          text: "OK",
          onPress: () =>
            router.replace({
              pathname: "/task-details",
              params: { taskId: normalizedTaskId },
            }),
        },
      ]);
    } catch (err) {
      console.error("Updating task failed:", err);
      Alert.alert("Update failed", err.message || "Unable to update task.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading task...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>

        <Pressable style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Go Back</Text>
        </Pressable>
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
      >
        <Pressable style={styles.backLink} onPress={() => router.back()}>
          <Text style={styles.backLinkText}>← Back to Task Details</Text>
        </Pressable>

        <Text style={styles.heading}>Edit Task</Text>
        <Text style={styles.subtitle}>Update your task information.</Text>

        <View style={styles.form}>
          <Text style={styles.label}>Task Title *</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter task title"
            placeholderTextColor={Colors.textSecondary}
            value={title}
            onChangeText={setTitle}
            maxLength={120}
          />

          <Text style={styles.label}>Description</Text>

          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe your task..."
            placeholderTextColor={Colors.textSecondary}
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
          />

          <Text style={styles.label}>Priority</Text>

          <View style={styles.optionsRow}>
            {priorities.map((item) => (
              <Pressable
                key={item}
                style={[
                  styles.option,
                  priority === item && styles.selectedOption,
                ]}
                onPress={() => setPriority(item)}
              >
                <Text
                  style={[
                    styles.optionText,
                    priority === item && styles.selectedOptionText,
                  ]}
                >
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Status</Text>

          <View style={styles.statusOptions}>
            {statuses.map((item) => (
              <Pressable
                key={item.value}
                style={[
                  styles.statusOption,
                  status === item.value && styles.selectedOption,
                ]}
                onPress={() => setStatus(item.value)}
              >
                <Text
                  style={[
                    styles.optionText,
                    status === item.value && styles.selectedOptionText,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {isAdmin && (
            <>
              <Text style={styles.label}>Assigned To</Text>

              {isLoadingEmployees ? (
                <ActivityIndicator color={Colors.primary} />
              ) : (
                <View style={styles.statusOptions}>
                  <Pressable
                    style={[
                      styles.statusOption,
                      assignedTo === null && styles.selectedOption,
                    ]}
                    onPress={() => setAssignedTo(null)}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        assignedTo === null && styles.selectedOptionText,
                      ]}
                    >
                      Leave Unassigned
                    </Text>
                  </Pressable>

                  {employees.map((employee) => (
                    <Pressable
                      key={employee._id || employee.id}
                      style={[
                        styles.statusOption,
                        assignedTo === (employee._id || employee.id) &&
                          styles.selectedOption,
                      ]}
                      onPress={() => setAssignedTo(employee._id || employee.id)}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          assignedTo === (employee._id || employee.id) &&
                            styles.selectedOptionText,
                        ]}
                      >
                        {employee.name} ({employee.email})
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </>
          )}

          <Text style={styles.label}>Due Date</Text>

          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={Colors.textSecondary}
            value={dueDate}
            onChangeText={setDueDate}
            keyboardType="numbers-and-punctuation"
          />

          <Text style={styles.helperText}>
            Leave empty if this task has no deadline.
          </Text>

          <Pressable
            style={[styles.button, isSaving && styles.disabledButton]}
            onPress={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Save Changes</Text>
            )}
          </Pressable>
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
    padding: Theme.spacing.lg,
    paddingTop: 60,
    paddingBottom: 120,
  },
  backLink: {
    marginBottom: Theme.spacing.lg,
  },
  backLinkText: {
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
    marginTop: 6,
    marginBottom: Theme.spacing.lg,
  },
  form: {
    backgroundColor: Colors.surface,
    padding: Theme.spacing.lg,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  label: {
    fontSize: Theme.fontSize.md,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: Theme.spacing.sm,
    marginTop: Theme.spacing.md,
  },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    fontSize: Theme.fontSize.md,
    color: Colors.text,
  },
  textArea: {
    height: 110,
  },
  optionsRow: {
    flexDirection: "row",
    gap: Theme.spacing.sm,
  },
  option: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Theme.radius.md,
    backgroundColor: Colors.background,
  },
  selectedOption: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  optionText: {
    color: Colors.text,
    fontSize: Theme.fontSize.sm,
    fontWeight: "600",
  },
  selectedOptionText: {
    color: "#FFFFFF",
  },
  statusOptions: {
    gap: Theme.spacing.sm,
  },
  statusOption: {
    padding: Theme.spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Theme.radius.md,
    backgroundColor: Colors.background,
  },
  helperText: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 6,
  },
  button: {
    backgroundColor: Colors.primary,
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    marginTop: Theme.spacing.xl,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
    padding: Theme.spacing.lg,
  },
  loadingText: {
    color: Colors.textSecondary,
    marginTop: Theme.spacing.md,
  },
  errorText: {
    color: Colors.error,
    fontSize: Theme.fontSize.md,
    textAlign: "center",
  },
});
