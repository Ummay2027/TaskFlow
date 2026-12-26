import DateTimePicker from "@react-native-community/datetimepicker";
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
import { getManagerTeam, getTeamMembers } from "../services/userService";

const priorities = ["low", "medium", "high"];

const statuses = [
  { label: "To Do", value: "todo" },
  { label: "In Progress", value: "in-progress" },
  { label: "Completed", value: "completed" },
];

export default function EditTaskScreen() {
  const router = useRouter();
  const { taskId } = useLocalSearchParams();
  const { isAdmin, user } = useAuth();

  const isManager = user?.role === "manager";
  const canEditTask = isAdmin || isManager;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [status, setStatus] = useState("todo");

  const [assignedTo, setAssignedTo] = useState("");
  const [employees, setEmployees] = useState([]);

  const [dueDate, setDueDate] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const normalizedTaskId = Array.isArray(taskId) ? taskId[0] : taskId;

  const loadTask = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      let foundTask = null;
      let page = 1;
      let totalPages = 1;

      do {
        const data = await getTasks(page, 50);

        foundTask = (data.tasks || []).find(
          (item) => String(item._id) === String(normalizedTaskId),
        );

        totalPages = data.totalPages || 1;
        page += 1;
      } while (!foundTask && page <= totalPages);

      if (!foundTask) {
        setError("Task not found.");
        return;
      }

      setTitle(foundTask.title || "");
      setDescription(foundTask.description || "");
      setPriority(foundTask.priority || "medium");
      setStatus(foundTask.status || "todo");
      setAssignedTo(foundTask.assignedTo || "");

      if (foundTask.dueDate) {
        const parsedDate = new Date(foundTask.dueDate);

        if (!Number.isNaN(parsedDate.getTime())) {
          setSelectedDate(parsedDate);
          setDueDate(parsedDate.toISOString().slice(0, 10));
        } else {
          setDueDate("");
          setSelectedDate(new Date());
        }
      } else {
        setDueDate("");
        setSelectedDate(new Date());
      }

      if (canEditTask) {
        const members = isAdmin
          ? await getTeamMembers()
          : await getManagerTeam();

        setEmployees(members.filter((member) => member.role === "employee"));
      }
    } catch (err) {
      console.error("Loading task for editing failed:", err);
      setError(err.message || "Unable to load task.");
    } finally {
      setIsLoading(false);
    }
  }, [normalizedTaskId, isAdmin, canEditTask]);

  useFocusEffect(
    useCallback(() => {
      loadTask();
    }, [loadTask]),
  );

  async function handleSave() {
<<<<<<< Updated upstream
    if (!title.trim()) {
=======
    if (canEditTask && !title.trim()) {
>>>>>>> Stashed changes
      Alert.alert("Missing title", "Please enter a task title.");
      return;
    }

    try {
      setIsSaving(true);

<<<<<<< Updated upstream
      const updates = {
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        dueDate: dueDate || null,
      };

      if (isAdmin) {
        updates.assignedTo = assignedTo || null;
      }

      await updateTask(normalizedTaskId, updates);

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
=======
      // Employees can only update the task status.
      const updates = canEditTask
        ? {
            title: title.trim(),
            description: description.trim(),
            priority,
            status,
            dueDate: dueDate || null,
            assignedTo: assignedTo || null,
          }
        : { status };

      await updateTask(normalizedTaskId, updates);

      Alert.alert(
        "Success",
        canEditTask
          ? "Task updated successfully!"
          : "Task status updated successfully!",
        [
          {
            text: "OK",
            onPress: () =>
              router.replace({
                pathname: "/task-details",
                params: { taskId: normalizedTaskId },
              }),
          },
        ],
      );
>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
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

          {isAdmin && (
=======
        <Text style={styles.heading}>
          {canEditTask ? "Edit Task" : "Update Task Status"}
        </Text>

        <Text style={styles.subtitle}>
          {canEditTask
            ? "Update task information and assignment."
            : "Choose the current progress of your task."}
        </Text>

        <View style={styles.form}>
          {canEditTask ? (
>>>>>>> Stashed changes
            <>
              <Text style={styles.label}>Assign Employee</Text>

              <Pressable
                style={[
                  styles.assignmentOption,
                  assignedTo === "" && styles.selectedOption,
                ]}
                onPress={() => setAssignedTo("")}
              >
                <Text
                  style={[
                    styles.optionText,
                    assignedTo === "" && styles.selectedOptionText,
                  ]}
                >
                  Leave Unassigned
                </Text>
              </Pressable>

              {employees.map((employee) => (
                <Pressable
                  key={employee.id}
                  style={[
                    styles.assignmentOption,
                    assignedTo === employee.id && styles.selectedOption,
                  ]}
                  onPress={() => setAssignedTo(employee.id)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      assignedTo === employee.id && styles.selectedOptionText,
                    ]}
                  >
                    {employee.name}
                  </Text>
                </Pressable>
              ))}
            </>
          )}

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

          <Text style={styles.label}>Due Date</Text>

          <Pressable
            style={styles.input}
            onPress={() => setShowDatePicker(true)}
          >
            <Text
              style={{ color: dueDate ? Colors.text : Colors.textSecondary }}
            >
              {dueDate || "Select a due date"}
            </Text>
          </Pressable>

          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, date) => {
                setShowDatePicker(false);

                if (event.type === "set" && date) {
                  setSelectedDate(date);

                  const year = date.getFullYear();
                  const month = String(date.getMonth() + 1).padStart(2, "0");
                  const day = String(date.getDate()).padStart(2, "0");

                  setDueDate(`${year}-${month}-${day}`);
                }
              }}
            />
          )}

          <Pressable
            onPress={() => {
              setDueDate("");
              setSelectedDate(new Date());
              setShowDatePicker(false);
            }}
          >
            <Text style={styles.helperText}>
              Clear deadline (leave task without a due date).
            </Text>
          </Pressable>

          <Pressable
            style={[styles.button, isSaving && styles.disabledButton]}
            onPress={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
<<<<<<< Updated upstream
              <Text style={styles.buttonText}>Save Changes</Text>
=======
              <Text style={styles.buttonText}>
                {canEditTask ? "Save Changes" : "Update Status"}
              </Text>
>>>>>>> Stashed changes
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
    justifyContent: "center",
    minHeight: 48,
  },
  textArea: {
    height: 110,
    textAlignVertical: "top",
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
  assignmentOption: {
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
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
    marginTop: 8,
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
