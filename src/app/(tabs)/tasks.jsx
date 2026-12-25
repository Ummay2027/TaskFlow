import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
<<<<<<< Updated upstream
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    View,
=======
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
>>>>>>> Stashed changes
} from "react-native";

import Colors from "../../constants/colors";
import Theme from "../../constants/theme";
import { getTasks } from "../../services/taskService";

const STATUS_OPTIONS = [
  { label: "All", value: "" },
  { label: "To Do", value: "todo" },
  { label: "In Progress", value: "in-progress" },
  { label: "Completed", value: "completed" },
];

const PRIORITY_OPTIONS = [
  { label: "All", value: "" },
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
];

export default function TasksScreen() {
  const router = useRouter();

  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");

<<<<<<< Updated upstream
  const loadTasks = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError("");

      const data = await getTasks();
      setTasks(data.tasks || []);
    } catch (err) {
      console.error("Loading tasks failed:", err);
      setError(err.message || "Unable to load tasks.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [loadTasks]),
=======
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("");

  const [activeFilters, setActiveFilters] = useState({
    search: "",
    status: "",
    priority: "",
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const filters = {
        search: searchInput.trim(),
        status: selectedStatus,
        priority: selectedPriority,
      };

      setActiveFilters(filters);
      setCurrentPage(1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadTasks = useCallback(
    async (
      page = 1,
      refresh = false,
      filters = { search: "", status: "", priority: "" },
    ) => {
      try {
        if (refresh) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }

        setError("");

        const data = await getTasks(page, PAGE_SIZE, filters);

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
    [isAdmin],
  );

  useFocusEffect(
    useCallback(() => {
      loadTasks(currentPage, false, activeFilters);
    }, [loadTasks, currentPage, activeFilters]),
>>>>>>> Stashed changes
  );

  async function handleApplyFilters() {
    const filters = {
      search: searchInput.trim(),
      status: selectedStatus,
      priority: selectedPriority,
    };

    setActiveFilters(filters);
    setCurrentPage(1);
  }

  async function handleClearFilters() {
    const filters = {
      search: "",
      status: "",
      priority: "",
    };

    setSearchInput("");
    setSelectedStatus("");
    setSelectedPriority("");
    setActiveFilters(filters);
    setCurrentPage(1);
  }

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

<<<<<<< Updated upstream
=======
  function getAssignedEmployee(task) {
    if (!task.assignedTo) return "Unassigned";

    if (task.assignedTo === user?.id) {
      return user.name || "You";
    }

    const employee = employees.find((member) => member.id === task.assignedTo);

    return employee?.name || "Assigned employee";
  }

  function renderFilterOptions(options, selectedValue, onSelect) {
    return (
      <View style={styles.filterOptions}>
        {options.map((option) => {
          const isSelected = selectedValue === option.value;

          return (
            <Pressable
              key={option.value || "all"}
              style={[
                styles.filterOption,
                isSelected && styles.selectedFilterOption,
              ]}
              onPress={() => onSelect(option.value)}
            >
              <Text
                style={[
                  styles.filterOptionText,
                  isSelected && styles.selectedFilterOptionText,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
          <Text style={styles.heading}>My Tasks</Text>
          <Text style={styles.subtitle}>Keep track of your work.</Text>
=======
          <Text style={styles.heading}>
            {isAdmin ? "All Tasks" : "My Tasks"}
          </Text>
          <Text style={styles.subtitle}>
            {totalTasks} {totalTasks === 1 ? "task" : "tasks"} found.
          </Text>
>>>>>>> Stashed changes
        </View>

        <Pressable
          style={styles.addButton}
          onPress={() => router.push("/add-task")}
        >
          <Text style={styles.addButtonText}>+ Add Task</Text>
        </Pressable>
      </View>

      <View style={styles.filtersContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search tasks by title..."
          placeholderTextColor={Colors.textSecondary}
          value={searchInput}
          onChangeText={setSearchInput}
          returnKeyType="search"
          onSubmitEditing={handleApplyFilters}
        />

        <Text style={styles.filterLabel}>Status</Text>
        {renderFilterOptions(STATUS_OPTIONS, selectedStatus, setSelectedStatus)}

        <Text style={styles.filterLabel}>Priority</Text>
        {renderFilterOptions(
          PRIORITY_OPTIONS,
          selectedPriority,
          setSelectedPriority,
        )}

        <View style={styles.filterActions}>
          <Pressable style={styles.applyButton} onPress={handleApplyFilters}>
            <Text style={styles.applyButtonText}>Apply Filters</Text>
          </Pressable>

          <Pressable style={styles.clearButton} onPress={handleClearFilters}>
            <Text style={styles.clearButtonText}>Clear</Text>
          </Pressable>
        </View>
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
<<<<<<< Updated upstream
          <Pressable onPress={() => loadTasks()}>
=======
          <Pressable
            onPress={() => loadTasks(currentPage, false, activeFilters)}
          >
>>>>>>> Stashed changes
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : (
<<<<<<< Updated upstream
        <FlatList
          data={tasks}
          keyExtractor={(item) => item._id}
          renderItem={renderTask}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => loadTasks(true)}
              colors={[Colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>No tasks yet</Text>
              <Text style={styles.emptyText}>
                Create your first task to get started.
              </Text>
=======
        <>
          <FlatList
            data={tasks}
            keyExtractor={(item) => String(item._id)}
            renderItem={renderTask}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={() => loadTasks(currentPage, true, activeFilters)}
                colors={[Colors.primary]}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>No tasks found</Text>
                <Text style={styles.emptyText}>
                  Try changing your search or filters.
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
                onPress={() => loadTasks(currentPage - 1, false, activeFilters)}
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
                onPress={() => loadTasks(currentPage + 1, false, activeFilters)}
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
>>>>>>> Stashed changes
            </View>
          }
        />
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
    marginBottom: Theme.spacing.md,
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
  filtersContainer: {
    backgroundColor: Colors.surface,
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Theme.spacing.md,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Theme.radius.md,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: 12,
    fontSize: Theme.fontSize.md,
    color: Colors.text,
    marginBottom: Theme.spacing.md,
  },
  filterLabel: {
    fontSize: Theme.fontSize.sm,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Theme.spacing.sm,
  },
  filterOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: Theme.spacing.md,
  },
  filterOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  selectedFilterOption: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterOptionText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontWeight: "600",
  },
  selectedFilterOptionText: {
    color: "#FFFFFF",
  },
  filterActions: {
    flexDirection: "row",
    gap: 10,
  },
  applyButton: {
    flex: 1,
    alignItems: "center",
    backgroundColor: Colors.success,
    paddingVertical: 11,
    borderRadius: Theme.radius.md,
  },
  applyButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  clearButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  clearButtonText: {
    color: Colors.textSecondary,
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
    marginTop: 40,
  },
  emptyTitle: {
    fontSize: Theme.fontSize.xl,
    fontWeight: "700",
    color: Colors.text,
  },
  emptyText: {
    color: Colors.textSecondary,
    marginTop: 8,
    textAlign: "center",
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
});
