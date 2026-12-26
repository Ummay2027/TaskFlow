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
import { useAuth } from "../context/AuthContext";
import { getTaskActivities } from "../services/activityService";
import { deleteTask, getTasks } from "../services/taskService";
import { getTeamMembers } from "../services/userService";

export default function TaskDetailsScreen() {
  const router = useRouter();
  const { taskId } = useLocalSearchParams();
  const { isAdmin, user } = useAuth();

  const [task, setTask] = useState(null);
  const [assignedEmployeeName, setAssignedEmployeeName] =
    useState("Unassigned");
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [activityError, setActivityError] = useState("");
  const [error, setError] = useState("");

  const normalizedTaskId = Array.isArray(taskId) ? taskId[0] : taskId;

  const loadTask = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      setActivityError("");

      const data = await getTasks();

      const foundTask = (data.tasks || []).find(
        (item) => item._id === normalizedTaskId,
      );

      if (!foundTask) {
        setError("Task not found.");
        return;
      }

      setTask(foundTask);

      if (!foundTask.assignedTo) {
        setAssignedEmployeeName("Unassigned");
      } else if (foundTask.assignedTo === user?.id) {
        setAssignedEmployeeName(user.name || "You");
      } else if (isAdmin) {
        try {
          const members = await getTeamMembers();

          const employee = members.find(
            (member) => member.id === foundTask.assignedTo,
          );

          setAssignedEmployeeName(employee?.name || "Employee not found");
        } catch {
          setAssignedEmployeeName("Unable to load employee");
        }
      } else {
        setAssignedEmployeeName("Assigned employee");
      }

      // Load task activity history.
      try {
        const history = await getTaskActivities(normalizedTaskId);
        setActivities(history);
      } catch (activityErr) {
        console.error("Loading task activities failed:", activityErr);
        setActivityError("Unable to load activity history.");
        setActivities([]);
      }
    } catch (err) {
      console.error("Loading task details failed:", err);
      setError(err.message || "Unable to load task details.");
    } finally {
      setIsLoading(false);
    }
  }, [normalizedTaskId, isAdmin, user]);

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

  function formatActivityDate(date) {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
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

  function getActivityIcon(action) {
    switch (action) {
      case "created":
        return "＋";
      case "status_changed":
        return "↻";
      case "assignment_changed":
        return "👤";
      case "deadline_changed":
        return "◷";
      default:
        return "✎";
    }
  }

  function confirmDelete() {
    Alert.alert(
      "Delete Task",
      `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: handleDelete },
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
          <Text style={styles.label}>Status</Text>
          <Text style={styles.value}>{getStatusLabel(task.status)}</Text>
        </View>

        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.label}>Created By</Text>
          <Text style={styles.value}>
            {task.creator?.name || "Unknown user"}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Assigned To</Text>
          <Text style={styles.value}>{assignedEmployeeName}</Text>
        </View>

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

      {/* ACTIVITY TIMELINE */}
      <View style={styles.activityCard}>
        <View style={styles.activityHeader}>
          <Text style={styles.activityHeading}>Activity History</Text>

          <Text style={styles.activityCount}>
            {activities.length} {activities.length === 1 ? "event" : "events"}
          </Text>
        </View>

        {activityError ? (
          <Text style={styles.activityEmptyText}>{activityError}</Text>
        ) : activities.length === 0 ? (
          <Text style={styles.activityEmptyText}>
            No activity history available yet.
          </Text>
        ) : (
          activities.map((activity, index) => (
            <View
              key={activity._id || `${activity.action}-${index}`}
              style={styles.activityItem}
            >
              <View style={styles.timelineColumn}>
                <View style={styles.timelineIcon}>
                  <Text style={styles.timelineIconText}>
                    {getActivityIcon(activity.action)}
                  </Text>
                </View>

                {index !== activities.length - 1 && (
                  <View style={styles.timelineLine} />
                )}
              </View>

              <View style={styles.activityContent}>
                <Text style={styles.activityDescription}>
                  {activity.description}
                </Text>

                <Text style={styles.activityDate}>
                  {formatActivityDate(activity.performedAt)}
                </Text>
              </View>
            </View>
          ))
        )}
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

      {isAdmin && (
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
      )}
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
  activityCard: {
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Theme.spacing.lg,
    marginTop: Theme.spacing.lg,
  },
  activityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.lg,
  },
  activityHeading: {
    fontSize: Theme.fontSize.lg,
    fontWeight: "700",
    color: Colors.text,
  },
  activityCount: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
  },
  activityItem: {
    flexDirection: "row",
    minHeight: 75,
  },
  timelineColumn: {
    alignItems: "center",
    width: 38,
  },
  timelineIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#E0E7FF",
    alignItems: "center",
    justifyContent: "center",
  },
  timelineIconText: {
    color: Colors.primary,
    fontSize: 17,
    fontWeight: "700",
  },
  timelineLine: {
    width: 2,
    flex: 1,
    minHeight: 35,
    backgroundColor: Colors.border,
  },
  activityContent: {
    flex: 1,
    paddingLeft: Theme.spacing.sm,
    paddingBottom: Theme.spacing.lg,
  },
  activityDescription: {
    fontSize: Theme.fontSize.md,
    color: Colors.text,
    fontWeight: "600",
    lineHeight: 21,
  },
  activityDate: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 5,
  },
  activityEmptyText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.md,
    lineHeight: 22,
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
});
