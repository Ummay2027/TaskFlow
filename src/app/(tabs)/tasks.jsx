import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import Colors from "../../constants/colors";
import Theme from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { getTasks } from "../../services/taskService";
import { getTeamMembers } from "../../services/userService";

const PAGE_SIZE = 10;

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
  const { filter } = useLocalSearchParams();
  const overdueOnly = filter === "overdue";

  const { isAdmin, user } = useAuth();
  const isManager = user?.role === "manager";

  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");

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

  const [sortOrder, setSortOrder] = useState("default");

  // Automatically apply title search after typing stops.
  useEffect(() => {
    const timer = setTimeout(() => {
      setActiveFilters((previous) => ({
        ...previous,
        search: searchInput.trim(),
      }));
      setCurrentPage(1);
    }, 1500);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadTasks = useCallback(
    async (page = 1, refresh = false, filters = activeFilters) => {
      try {
        if (refresh) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }

        setError("");

        if (overdueOnly) {
          // Load every matching page so no overdue tasks are missed.
          let allTasks = [];
          const firstPage = await getTasks(1, 50, filters);

          allTasks = firstPage.tasks || [];

          const pagesToLoad = firstPage.totalPages || 1;

          for (let nextPage = 2; nextPage <= pagesToLoad; nextPage++) {
            const nextData = await getTasks(nextPage, 50, filters);
            allTasks = allTasks.concat(nextData.tasks || []);
          }

          const now = new Date();
          const today = `${now.getFullYear()}-${String(
            now.getMonth() + 1,
          ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

          const overdueTasks = allTasks.filter(
            (task) =>
              task.status !== "completed" &&
              task.dueDate &&
              String(task.dueDate).slice(0, 10) < today,
          );

          setTotalTasks(overdueTasks.length);
          setTotalPages(
            Math.max(1, Math.ceil(overdueTasks.length / PAGE_SIZE)),
          );
          setCurrentPage(page);

          const startIndex = (page - 1) * PAGE_SIZE;
          setTasks(overdueTasks.slice(startIndex, startIndex + PAGE_SIZE));
        } else {
          const data = await getTasks(page, PAGE_SIZE, filters);

          setTasks(data.tasks || []);
          setCurrentPage(data.currentPage || page);
          setTotalPages(data.totalPages || 1);
          setTotalTasks(data.totalTasks || 0);
        }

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
    [isAdmin, activeFilters, overdueOnly],
  );

  useFocusEffect(
    useCallback(() => {
      loadTasks(currentPage, false, activeFilters);
    }, [loadTasks, currentPage, activeFilters]),
  );

  function handleApplyFilters() {
    setActiveFilters({
      search: searchInput.trim(),
      status: selectedStatus,
      priority: selectedPriority,
    });
    setCurrentPage(1);
  }

  function handleClearFilters() {
    setSearchInput("");
    setSelectedStatus("");
    setSelectedPriority("");

    setActiveFilters({
      search: "",
      status: "",
      priority: "",
    });

    setCurrentPage(1);
    setSortOrder("default");
  }

  function formatDate(date) {
    if (!date) return "No deadline";

    const dateString = String(date).slice(0, 10);
    const parts = dateString.split("-");

    if (parts.length !== 3) return "Invalid date";

    const parsedDate = new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2]),
    );

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return parsedDate.toLocaleDateString();
  }

  function getDeadlineInfo(date, status) {
    if (!date) {
      return {
        label: "No deadline",
        color: Colors.textSecondary,
        backgroundColor: Colors.border,
      };
    }

    if (status === "completed") {
      return {
        label: "Completed",
        color: "#16A34A",
        backgroundColor: "#DCFCE7",
      };
    }

    const dueDate = String(date).slice(0, 10);

    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0",
    )}-${String(now.getDate()).padStart(2, "0")}`;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      return {
        label: "Invalid date",
        color: Colors.textSecondary,
        backgroundColor: Colors.border,
      };
    }

    if (dueDate < today) {
      return {
        label: "Overdue",
        color: "#DC2626",
        backgroundColor: "#FEE2E2",
      };
    }

    if (dueDate === today) {
      return {
        label: "Due today",
        color: "#D97706",
        backgroundColor: "#FEF3C7",
      };
    }

    return {
      label: "Upcoming",
      color: "#16A34A",
      backgroundColor: "#DCFCE7",
    };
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

  function getSortedTasks() {
    const sorted = [...tasks];

    if (sortOrder === "default") {
      return sorted;
    }

    return sorted.sort((a, b) => {
      const dateA = a.dueDate ? String(a.dueDate).slice(0, 10) : null;
      const dateB = b.dueDate ? String(b.dueDate).slice(0, 10) : null;

      // Tasks without deadlines always appear last.
      if (!dateA && !dateB) return 0;
      if (!dateA) return 1;
      if (!dateB) return -1;

      if (sortOrder === "earliest") {
        return dateA.localeCompare(dateB);
      }

      if (sortOrder === "latest") {
        return dateB.localeCompare(dateA);
      }

      return 0;
    });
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

  function renderTask({ item }) {
    const deadlineInfo = getDeadlineInfo(item.dueDate, item.status);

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

        <View style={styles.deadlineBadgeContainer}>
          <View
            style={[
              styles.deadlineBadge,
              { backgroundColor: deadlineInfo.backgroundColor },
            ]}
          >
            <Text
              style={[styles.deadlineBadgeText, { color: deadlineInfo.color }]}
            >
              {deadlineInfo.label}
            </Text>
          </View>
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
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={() => loadTasks(currentPage, true, activeFilters)}
          colors={[Colors.primary]}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>
            {overdueOnly ? "Overdue Tasks" : isAdmin ? "All Tasks" : "My Tasks"}
          </Text>

          <Text style={styles.subtitle}>
            {totalTasks} {totalTasks === 1 ? "task" : "tasks"} found.
          </Text>
        </View>

        {(isAdmin || isManager) && (
          <Pressable
            style={styles.addButton}
            onPress={() => router.push("/add-task")}
          >
            <Text style={styles.addButtonText}>+ Add Task</Text>
          </Pressable>
        )}
      </View>

      {overdueOnly && (
        <Pressable
          style={styles.clearFilterButton}
          onPress={() => router.replace("/tasks")}
        >
          <Text style={styles.clearFilterText}>← Show All Tasks</Text>
        </Pressable>
      )}

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search tasks by title..."
          placeholderTextColor={Colors.textSecondary}
          value={searchInput}
          onChangeText={setSearchInput}
          returnKeyType="search"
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

      {/* Sorting */}
      <View style={styles.sortContainer}>
        <Text style={styles.sortLabel}>Sort by deadline:</Text>

        <View style={styles.sortOptions}>
          {[
            { label: "Default", value: "default" },
            { label: "Earliest", value: "earliest" },
            { label: "Latest", value: "latest" },
          ].map((option) => (
            <Pressable
              key={option.value}
              style={[
                styles.sortButton,
                sortOrder === option.value && styles.activeSortButton,
              ]}
              onPress={() => setSortOrder(option.value)}
            >
              <Text
                style={[
                  styles.sortButtonText,
                  sortOrder === option.value && styles.activeSortButtonText,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Tasks */}
      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>

          <Pressable
            onPress={() => loadTasks(currentPage, false, activeFilters)}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.list}>
            {getSortedTasks().length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>
                  {overdueOnly ? "No overdue tasks!" : "No tasks found"}
                </Text>

                <Text style={styles.emptyText}>
                  {overdueOnly
                    ? "You're all caught up. Keep up the good work!"
                    : "Try changing your search or filters."}
                </Text>
              </View>
            ) : (
              getSortedTasks().map((task) => (
                <View key={String(task._id)}>{renderTask({ item: task })}</View>
              ))
            )}
          </View>

          {/* Pagination */}
          {totalPages > 1 && (
            <View style={styles.pagination}>
              <Pressable
                style={[
                  styles.pageButton,
                  currentPage === 1 && styles.disabledButton,
                ]}
                disabled={currentPage === 1}
                onPress={() => setCurrentPage((page) => page - 1)}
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
                onPress={() => setCurrentPage((page) => page + 1)}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 60,
    paddingHorizontal: Theme.spacing.lg,
  },
  scrollContent: {
    paddingBottom: 150,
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
  sortContainer: {
    marginBottom: Theme.spacing.md,
  },
  sortLabel: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontWeight: "600",
    marginBottom: Theme.spacing.sm,
  },
  sortOptions: {
    flexDirection: "row",
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  activeSortButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  sortButtonText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontWeight: "600",
  },
  activeSortButtonText: {
    color: "#FFFFFF",
  },
  list: {
    paddingBottom: 10,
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
  deadlineBadgeContainer: {
    flexDirection: "row",
    marginTop: Theme.spacing.sm,
  },
  deadlineBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Theme.radius.full,
  },
  deadlineBadgeText: {
    fontSize: Theme.fontSize.sm,
    fontWeight: "700",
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
  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Theme.spacing.md,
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
  clearFilterButton: {
    alignSelf: "flex-start",
    marginBottom: Theme.spacing.md,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: Theme.radius.md,
    backgroundColor: "#E0E7FF",
  },
  clearFilterText: {
    color: Colors.primary,
    fontWeight: "700",
    fontSize: Theme.fontSize.sm,
  },
});
