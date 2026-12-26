import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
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
  const { isAdmin, user } = useAuth();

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

  // Automatically search 500ms after typing stops.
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

  const [searchQuery, setSearchQuery] = useState("");

  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const loadTasks = useCallback(
    async (page = 1, refresh = false, filters = activeFilters) => {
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
    [isAdmin, activeFilters],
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

  function getAssignedEmployee(task) {
    if (!task.assignedTo) return "Unassigned";

    if (task.assignedTo === user?.id) {
      return user.name || "You";
    }

    const employee = employees.find((member) => member.id === task.assignedTo);

    return employee?.name || "Assigned employee";
  }

<<<<<<< Updated upstream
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
=======
  function getStatusCounts() {
    return {
      all: tasks.length,
      todo: tasks.filter((task) => !task.status || task.status === "todo")
        .length,
      inProgress: tasks.filter((task) => task.status === "in-progress").length,
      completed: tasks.filter((task) => task.status === "completed").length,
    };
  }
  function getSortedTasks() {
    let filtered = [...tasks];

    // Search by task title.
    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();

      filtered = filtered.filter((task) =>
        (task.title || "").toLowerCase().includes(query),
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(
        (task) => (task.status || "todo") === statusFilter,
      );
    }

    if (priorityFilter !== "all") {
      filtered = filtered.filter(
        (task) => (task.priority || "medium") === priorityFilter,
      );
    }

    if (sortOrder === "default") {
      return filtered;
    }

    return filtered.sort((a, b) => {
      const dateA = a.dueDate ? String(a.dueDate).slice(0, 10) : null;
      const dateB = b.dueDate ? String(b.dueDate).slice(0, 10) : null;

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
>>>>>>> Stashed changes
  }

  function clearAllFilters() {
    setSearchQuery("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setSortOrder("default");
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
<<<<<<< Updated upstream
            {totalTasks} {totalTasks === 1 ? "task" : "tasks"} found.
=======
            {getSortedTasks().length}{" "}
            {getSortedTasks().length === 1 ? "task" : "tasks"}
            {searchQuery.trim() ? " found" : " in total"}
>>>>>>> Stashed changes
          </Text>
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
        />

<<<<<<< Updated upstream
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
=======
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search tasks by title..."
          placeholderTextColor={Colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          returnKeyType="search"
        />

        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery("")}>
            <Text style={styles.clearSearch}>✕</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.filterContainer}>
        {[
          { label: "All", value: "all", count: getStatusCounts().all },
          { label: "To Do", value: "todo", count: getStatusCounts().todo },
          {
            label: "In Progress",
            value: "in-progress",
            count: getStatusCounts().inProgress,
          },
          {
            label: "Completed",
            value: "completed",
            count: getStatusCounts().completed,
          },
        ].map((option) => (
          <Pressable
            key={option.value}
            style={[
              styles.filterButton,
              statusFilter === option.value && styles.activeFilterButton,
            ]}
            onPress={() => setStatusFilter(option.value)}
          >
            <Text
              style={[
                styles.filterButtonText,
                statusFilter === option.value && styles.activeFilterButtonText,
              ]}
            >
              {option.label} ({option.count})
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.priorityFilterContainer}>
        <Text style={styles.priorityFilterLabel}>Priority:</Text>

        {[
          { label: "All", value: "all" },
          { label: "High", value: "high" },
          { label: "Medium", value: "medium" },
          { label: "Low", value: "low" },
        ].map((option) => (
          <Pressable
            key={option.value}
            style={[
              styles.priorityFilterButton,
              priorityFilter === option.value &&
                styles.activePriorityFilterButton,
            ]}
            onPress={() => setPriorityFilter(option.value)}
          >
            <Text
              style={[
                styles.priorityFilterText,
                priorityFilter === option.value &&
                  styles.activePriorityFilterText,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>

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
                {option.label} ({option.count})
              </Text>
            </Pressable>
          ))}
>>>>>>> Stashed changes
        </View>

        <Pressable style={styles.clearAllButton} onPress={clearAllFilters}>
          <Text style={styles.clearAllIcon}>↻</Text>
          <Text style={styles.clearAllButtonText}>Reset filters</Text>
        </Pressable>
      </View>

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
<<<<<<< Updated upstream
                <Text style={styles.emptyTitle}>No tasks found</Text>
                <Text style={styles.emptyText}>
                  Try changing your search or filters.
=======
                <View style={styles.emptyIconContainer}>
                  <Text style={styles.emptyIcon}>📋</Text>
                </View>

                <Text style={styles.emptyTitle}>
                  {searchQuery.trim()
                    ? "No matching tasks"
                    : statusFilter !== "all" || priorityFilter !== "all"
                      ? "No tasks found"
                      : overdueOnly
                        ? "You're all caught up!"
                        : "No tasks yet"}
                </Text>

                <Text style={styles.emptyText}>
                  {searchQuery.trim() ||
                  statusFilter !== "all" ||
                  priorityFilter !== "all"
                    ? "Try changing your search or filters to find what you're looking for."
                    : overdueOnly
                      ? "You have no overdue tasks. Keep up the great work!"
                      : "Tasks assigned to you will appear here."}
>>>>>>> Stashed changes
                </Text>

                {(searchQuery.trim() ||
                  statusFilter !== "all" ||
                  priorityFilter !== "all" ||
                  sortOrder !== "default") && (
                  <Pressable
                    style={styles.emptyResetButton}
                    onPress={clearAllFilters}
                  >
                    <Text style={styles.emptyResetButtonText}>
                      Reset filters
                    </Text>
                  </Pressable>
                )}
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
<<<<<<< Updated upstream
=======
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
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Theme.radius.md,
    paddingHorizontal: 14,
    marginBottom: Theme.spacing.md,
  },

  searchInput: {
    flex: 1,
    height: 48,
    color: Colors.text,
    fontSize: Theme.fontSize.md,
  },

  clearSearch: {
    color: Colors.textSecondary,
    fontSize: 18,
    fontWeight: "700",
    padding: 6,
  },
  filterContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: Theme.spacing.md,
  },

  filterButton: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },

  activeFilterButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  filterButtonText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontWeight: "600",
  },

  activeFilterButtonText: {
    color: "#FFFFFF",
  },

  priorityFilterContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: Theme.spacing.md,
  },

  priorityFilterLabel: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontWeight: "600",
  },

  priorityFilterButton: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },

  activePriorityFilterButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  priorityFilterText: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: "600",
  },

  activePriorityFilterText: {
    color: "#FFFFFF",
  },
  clearAllButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Theme.radius.full,
    marginBottom: Theme.spacing.md,
    gap: 6,
  },

  clearAllIcon: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: "700",
  },

  clearAllButtonText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
  emptyIconContainer: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },

  emptyIcon: {
    fontSize: 34,
  },

  emptyResetButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: Theme.radius.md,
    marginTop: 18,
  },

  emptyResetButtonText: {
    color: "#FFFFFF",
    fontSize: Theme.fontSize.sm,
    fontWeight: "700",
  },
>>>>>>> Stashed changes
});
