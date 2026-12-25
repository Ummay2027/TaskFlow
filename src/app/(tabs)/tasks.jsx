import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Colors from "../../constants/colors";
import Theme from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { getTasks } from "../../services/taskService";
import { getTeamMembers } from "../../services/userService";

const PAGE_SIZE = 10;

export default function TasksScreen() {
  const router = useRouter();
  const { isAdmin, user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);

  const loadTasks = useCallback(
    async (page = currentPage, refresh = false) => {
      try {
        if (refresh) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }

        setError("");

        const data = await getTasks(page, PAGE_SIZE);

        setTasks(data.tasks || []);
        setCurrentPage(data.currentPage || page);
        setTotalPages(data.totalPages || 1);
        setTotalTasks(data.totalTasks || 0);

        if (isAdmin) {
          try {
            const members = await getTeamMembers();
            setEmployees(
              members.filter((member) => member.role === "employee"),
            );
          } catch (employeeError) {
            console.error("Loading employees failed:", employeeError);
          }
        }
      } catch (err) {
        console.error("Loading tasks failed:", err);
        setError(err.message || "Unable to load tasks.");
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [isAdmin, currentPage],
  );

  useFocusEffect(
    useCallback(() => {
      loadTasks(currentPage);
    }, [loadTasks, currentPage]),
  );

  function formatDate(date) {
    if (!date) return "No deadline";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return parsedDate.toLocaleDateString();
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

  function getAssignedEmployee(task) {
    if (!task.assignedTo) return "Unassigned";

    if (task.assignedTo === user?.id) {
      return user.name || "You";
    }

    const employee = employees.find((member) => member.id === task.assignedTo);

    return employee?.name || "Assigned employee";
  }

  function renderTask({ item }) {
    return (
      <Pressable
        style={styles.taskCard}
        onPress={() =>
          router.push({
            pathname: "/task-details",
            params: { taskId: String(item._id) },
          })
        }
      >
        <View style={styles.taskHeader}>
          <Text style={styles.taskTitle}>{item.title}</Text>

          <Text
            style={[
              styles.priority,
              { color: getPriorityColor(item.priority) },
            ]}
          >
            {item.priority?.toUpperCase() || "MEDIUM"}
          </Text>
        </View>

        {item.description ? (
          <Text style={styles.description}>{item.description}</Text>
        ) : null}

        {isAdmin && (
          <View style={styles.assignmentRow}>
            <Text style={styles.assignmentLabel}>Assigned to:</Text>
            <Text style={styles.assignmentName}>
              {getAssignedEmployee(item)}
            </Text>
          </View>
        )}

        <View style={styles.taskFooter}>
          <Text style={styles.status}>{getStatusLabel(item.status)}</Text>
          <Text style={styles.deadline}>{formatDate(item.dueDate)}</Text>
        </View>

        <Text style={styles.tapHint}>Tap to view details →</Text>
      </Pressable>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading your tasks...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>
            {isAdmin ? "All Tasks" : "My Tasks"}
          </Text>
          <Text style={styles.subtitle}>
            {totalTasks} {totalTasks === 1 ? "task" : "tasks"} in total.
          </Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={() => router.push("/add-task")}
        >
          <Text style={styles.addButtonText}>+ Add Task</Text>
        </Pressable>
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => loadTasks(currentPage)}>
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <FlatList
            data={tasks}
            keyExtractor={(item) => String(item._id)}
            renderItem={renderTask}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={() => loadTasks(currentPage, true)}
                colors={[Colors.primary]}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>No tasks yet</Text>
                <Text style={styles.emptyText}>
                  Create your first task to get started.
                </Text>
              </View>
            }
          />

          {totalPages > 1 && (
            <View style={styles.pagination}>
              <Pressable
                style={[
                  styles.pageButton,
                  currentPage === 1 && styles.disabledButton,
                ]}
                disabled={currentPage === 1}
                onPress={() => loadTasks(currentPage - 1)}
              >
                <Text
                  style={[
                    styles.pageButtonText,
                    currentPage === 1 && styles.disabledText,
                  ]}
                >
                  Previous
                </Text>
              </Pressable>

              <Text style={styles.pageInfo}>
                Page {currentPage} of {totalPages}
              </Text>

              <Pressable
                style={[
                  styles.pageButton,
                  currentPage === totalPages && styles.disabledButton,
                ]}
                disabled={currentPage === totalPages}
                onPress={() => loadTasks(currentPage + 1)}
              >
                <Text
                  style={[
                    styles.pageButtonText,
                    currentPage === totalPages && styles.disabledText,
                  ]}
                >
                  Next
                </Text>
              </Pressable>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 60,
    paddingHorizontal: Theme.spacing.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Theme.spacing.lg,
  },
  heading: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: "700",
    color: Colors.text,
  },
  subtitle: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  addButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: Theme.radius.md,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  list: {
    paddingBottom: 110,
    flexGrow: 1,
  },
  taskCard: {
    backgroundColor: Colors.surface,
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.lg,
    marginBottom: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  taskTitle: {
    flex: 1,
    fontSize: Theme.fontSize.lg,
    fontWeight: "700",
    color: Colors.text,
  },
  priority: {
    fontSize: 11,
    fontWeight: "700",
  },
  description: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    marginTop: 10,
    lineHeight: 21,
  },
  assignmentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Theme.spacing.md,
    paddingTop: Theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  assignmentLabel: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
  },
  assignmentName: {
    fontSize: Theme.fontSize.sm,
    fontWeight: "700",
    color: Colors.primary,
  },
  taskFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Theme.spacing.md,
    paddingTop: Theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  status: {
    color: Colors.primary,
    fontSize: Theme.fontSize.sm,
    fontWeight: "600",
  },
  deadline: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
  },
  tapHint: {
    color: Colors.primary,
    fontSize: Theme.fontSize.sm,
    fontWeight: "600",
    marginTop: 12,
    textAlign: "right",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 12,
    color: Colors.textSecondary,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 80,
  },
  emptyTitle: {
    fontSize: Theme.fontSize.xl,
    fontWeight: "700",
    color: Colors.text,
  },
  emptyText: {
    color: Colors.textSecondary,
    marginTop: 8,
  },
  errorContainer: {
    alignItems: "center",
    marginTop: 50,
  },
  errorText: {
    color: Colors.error,
    textAlign: "center",
  },
  retryText: {
    color: Colors.primary,
    fontWeight: "700",
    marginTop: 14,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Theme.spacing.md,
    paddingBottom: 100,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  pageButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Theme.radius.md,
  },
  pageButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  disabledButton: {
    backgroundColor: Colors.border,
  },
  disabledText: {
    color: Colors.textSecondary,
  },
  pageInfo: {
    color: Colors.text,
    fontSize: Theme.fontSize.md,
    fontWeight: "600",
  },
});
