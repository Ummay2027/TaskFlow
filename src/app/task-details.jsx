import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Colors from "../constants/colors";
import Theme from "../constants/theme";
import { deleteTask, getTasks, updateTask } from "../services/taskService";

export default function TaskDetailsScreen() {
  const router = useRouter();
  const { taskId } = useLocalSearchParams();

  const [task, setTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const normalizedTaskId = Array.isArray(taskId) ? taskId[0] : taskId;

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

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

      setTask(foundTask);
    } catch (err) {
      console.error("Loading task details failed:", err);
      setError(err.message || "Unable to load task details.");
    } finally {
      setIsLoading(false);
    }
  }, [normalizedTaskId]);

  useFocusEffect(
    useCallback(() => {
      loadTask();
    }, [loadTask]),
  );

  function formatDate(date) {
    if (!date) return "No deadline";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return parsedDate.toLocaleDateString();
  }

  function getStatusLabel(status) {
    switch (status) {
      case "in-progress":
        return "In Progress";
      case "completed":
        return "Completed";
      default:
        return "To Do";
    }
  }

  function getPriorityColor(priority) {
    switch (priority) {
      case "high":
        return "#DC2626";
      case "low":
        return "#16A34A";
      default:
        return "#D97706";
    }
  }

  async function handleStatusChange(newStatus) {
    if (newStatus === task.status || isUpdatingStatus) return;

    try {
      setIsUpdatingStatus(true);

      await updateTask(normalizedTaskId, {
        status: newStatus,
      });

      setTask((previousTask) => ({
        ...previousTask,
        status: newStatus,
      }));

      Alert.alert("Success", "Task status updated successfully.");
    } catch (err) {
      Alert.alert(
        "Update failed",
        err.message || "Unable to update task status.",
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleStatusChange(newStatus) {
    if (newStatus === task.status || isUpdatingStatus) return;

    try {
      setIsUpdatingStatus(true);

      await updateTask(normalizedTaskId, {
        status: newStatus,
      });

      setTask((previousTask) => ({
        ...previousTask,
        status: newStatus,
      }));

      Alert.alert("Success", "Task status updated successfully.");
    } catch (err) {
      Alert.alert(
        "Update failed",
        err.message || "Unable to update task status.",
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  function confirmDelete() {
    Alert.alert(
      "Delete Task",
      `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: handleDelete,
        },
      ],
    );
  }

  async function handleDelete() {
    try {
      setIsDeleting(true);

      await deleteTask(normalizedTaskId);

      Alert.alert("Deleted", "Your task has been deleted.", [
        {
          text: "OK",
          onPress: () => router.replace("/tasks"),
        },
      ]);
    } catch (err) {
      console.error("Deleting task failed:", err);

      Alert.alert("Delete failed", err.message || "Unable to delete task.");
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading task details...</Text>
      </View>
    );
  }

  if (error || !task) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error || "Task not found."}</Text>

        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable style={styles.backLink} onPress={() => router.back()}>
        <Text style={styles.backLinkText}>← Back to Tasks</Text>
      </Pressable>

      <Text style={styles.heading}>Task Details</Text>

      <View style={styles.card}>
        <Text style={styles.taskTitle}>{task.title}</Text>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Priority</Text>
          <Text
            style={[styles.value, { color: getPriorityColor(task.priority) }]}
          >
            {task.priority?.toUpperCase() || "MEDIUM"}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Text style={styles.label}>Current Status</Text>
          <Text style={styles.value}>{getStatusLabel(task.status)}</Text>
        </View>

        <View style={styles.statusActions}>
          {[
            { label: "To Do", value: "todo" },
            { label: "In Progress", value: "in-progress" },
            { label: "Completed", value: "completed" },
          ].map((statusOption) => {
            const isSelected = task.status === statusOption.value;

            return (
              <Pressable
                key={statusOption.value}
                style={[
                  styles.statusButton,
                  isSelected && styles.selectedStatusButton,
                  isUpdatingStatus && styles.disabledButton,
                ]}
                onPress={() => handleStatusChange(statusOption.value)}
                disabled={isUpdatingStatus || isSelected}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    isSelected && styles.selectedStatusButtonText,
                  ]}
                >
                  {statusOption.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {isUpdatingStatus && (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: 10 }} />
        )}

        <View style={styles.statusActions}>
          {[
            { label: "To Do", value: "todo" },
            { label: "In Progress", value: "in-progress" },
            { label: "Completed", value: "completed" },
          ].map((statusOption) => {
            const isSelected = task.status === statusOption.value;

            return (
              <Pressable
                key={statusOption.value}
                style={[
                  styles.statusButton,
                  isSelected && styles.selectedStatusButton,
                  isUpdatingStatus && styles.disabledButton,
                ]}
                onPress={() => handleStatusChange(statusOption.value)}
                disabled={isUpdatingStatus || isSelected}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    isSelected && styles.selectedStatusButtonText,
                  ]}
                >
                  {statusOption.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {isUpdatingStatus && (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: 10 }} />
        )}

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Text style={styles.label}>Due Date</Text>
          <Text style={styles.value}>{formatDate(task.dueDate)}</Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.label}>Description</Text>
        <Text style={styles.description}>
          {task.description || "No description provided."}
        </Text>
      </View>

      <Pressable
        style={styles.editButton}
        onPress={() =>
          router.push({
            pathname: "/edit-task",
            params: { taskId: normalizedTaskId },
          })
        }
      >
        <Text style={styles.editButtonText}>Edit Task</Text>
      </Pressable>

      <Pressable
        style={[styles.deleteButton, isDeleting && styles.disabledButton]}
        onPress={confirmDelete}
        disabled={isDeleting}
      >
        {isDeleting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.deleteButtonText}>Delete Task</Text>
        )}
      </Pressable>
    </ScrollView>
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
    paddingBottom: 110,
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
    marginBottom: Theme.spacing.lg,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Theme.spacing.lg,
  },
  taskTitle: {
    fontSize: Theme.fontSize.xl,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Theme.spacing.lg,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Theme.spacing.sm,
  },
  label: {
    fontSize: Theme.fontSize.md,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  value: {
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
    color: Colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Theme.spacing.sm,
  },
  description: {
    color: Colors.text,
    fontSize: Theme.fontSize.md,
    lineHeight: 24,
    marginTop: Theme.spacing.sm,
  },
  editButton: {
    backgroundColor: Colors.primary,
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    marginTop: Theme.spacing.lg,
  },
  editButtonText: {
    color: "#FFFFFF",
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
  },
  deleteButton: {
    backgroundColor: "#DC2626",
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    marginTop: Theme.spacing.md,
  },
  deleteButtonText: {
    color: "#FFFFFF",
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
  },
  disabledButton: {
    opacity: 0.6,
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
  backButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
    borderRadius: Theme.radius.md,
    marginTop: Theme.spacing.lg,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  statusActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: Theme.spacing.md,
  },

  statusButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },

  selectedStatusButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  statusButtonText: {
    fontSize: Theme.fontSize.sm,
    fontWeight: "600",
    color: Colors.textSecondary,
  },

  selectedStatusButtonText: {
    color: "#FFFFFF",
  },
  statusActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: Theme.spacing.md,
  },

  statusButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },

  selectedStatusButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  statusButtonText: {
    fontSize: Theme.fontSize.sm,
    fontWeight: "600",
    color: Colors.textSecondary,
  },

  selectedStatusButtonText: {
    color: "#FFFFFF",
  },
});
