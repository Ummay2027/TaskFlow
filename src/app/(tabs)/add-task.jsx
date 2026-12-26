import DateTimePicker from "@react-native-community/datetimepicker";
import { Redirect, useRouter } from "expo-router";
import { useEffect, useState } from "react";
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

import Colors from "../../constants/colors";
import Theme from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { createTask } from "../../services/taskService";
import { getManagerTeam, getTeamMembers } from "../../services/userService";

export default function AddTaskScreen() {
  const router = useRouter();
  const { isAdmin, user } = useAuth();
  const isManager = user?.role === "manager";
  const canCreateTasks = isAdmin || isManager;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(false);

  useEffect(() => {
    if (!canCreateTasks) return;

    async function loadEmployees() {
      try {
        setIsLoadingEmployees(true);

        const members = isAdmin
          ? await getTeamMembers()
          : await getManagerTeam();

        setEmployees(members.filter((member) => member.role === "employee"));
      } catch (error) {
        Alert.alert("Error", error.message);
      } finally {
        setIsLoadingEmployees(false);
      }
    }

    loadEmployees();
  }, [canCreateTasks, isAdmin]);

  async function handleCreateTask() {
    if (!title.trim()) {
      Alert.alert("Missing title", "Please enter a task title.");
      return;
    }

    try {
      setIsSaving(true);

      await createTask({
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: dueDate.trim() || null,
        ...(canCreateTasks && selectedEmployee
          ? { assignedTo: selectedEmployee.id }
          : {}),
      });

      Alert.alert("Success", "Your task has been created!", [
        {
          text: "OK",
          onPress: () => router.replace("/tasks"),
        },
      ]);
    } catch (error) {
      Alert.alert("Error", error.message || "Unable to create task.");
    } finally {
      setIsSaving(false);
    }
  }

  if (!canCreateTasks) {
    return <Redirect href="/home" />;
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
        <Text style={styles.heading}>Create Task</Text>
        <Text style={styles.subtitle}>Add a new task to your workspace.</Text>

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
            maxLength={2000}
          />

          {canCreateTasks && (
            <>
              <Text style={styles.label}>Assign To</Text>

              {isLoadingEmployees ? (
                <ActivityIndicator
                  color={Colors.primary}
                  style={styles.loader}
                />
              ) : employees.length === 0 ? (
                <Text style={styles.helperText}>No employees available.</Text>
              ) : (
                <View style={styles.employeeContainer}>
                  <Pressable
                    style={[
                      styles.employeeOption,
                      selectedEmployee === null && styles.selectedEmployee,
                    ]}
                    onPress={() => setSelectedEmployee(null)}
                  >
                    <Text
                      style={[
                        styles.employeeText,
                        selectedEmployee === null &&
                          styles.selectedEmployeeText,
                      ]}
                    >
                      Leave Unassigned
                    </Text>
                  </Pressable>

                  {employees.map((employee) => {
                    const isSelected = selectedEmployee?.id === employee.id;

                    return (
                      <Pressable
                        key={employee.id}
                        style={[
                          styles.employeeOption,
                          isSelected && styles.selectedEmployee,
                        ]}
                        onPress={() => setSelectedEmployee(employee)}
                      >
                        <View>
                          <Text
                            style={[
                              styles.employeeText,
                              isSelected && styles.selectedEmployeeText,
                            ]}
                          >
                            {employee.name}
                          </Text>
                          <Text
                            style={[
                              styles.employeeEmail,
                              isSelected && styles.selectedEmployeeText,
                            ]}
                          >
                            {employee.email}
                          </Text>
                        </View>

                        {isSelected && <Text style={styles.checkmark}>✓</Text>}
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </>
          )}

          <Text style={styles.label}>Priority</Text>

          <View style={styles.priorityContainer}>
            {["low", "medium", "high"].map((item) => (
              <Pressable
                key={item}
                onPress={() => setPriority(item)}
                style={[
                  styles.priorityButton,
                  priority === item && styles.selectedPriority,
                ]}
              >
                <Text
                  style={[
                    styles.priorityText,
                    priority === item && styles.selectedPriorityText,
                  ]}
                >
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Due Date (Optional)</Text>

          <Pressable
            style={styles.input}
            onPress={() => setShowDatePicker(true)}
          >
            <Text
              style={{
                color: dueDate ? Colors.text : Colors.textSecondary,
              }}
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
            style={[styles.createButton, isSaving && styles.disabledButton]}
            onPress={handleCreateTask}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.createButtonText}>Create Task</Text>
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
    flexGrow: 1,
    padding: Theme.spacing.lg,
    paddingTop: Theme.spacing.xl,
    paddingBottom: 120,
  },
  heading: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: "bold",
    color: Colors.text,
  },
  subtitle: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    marginTop: Theme.spacing.xs,
    marginBottom: Theme.spacing.xl,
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
    minHeight: 52,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Theme.radius.md,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.md,
    fontSize: Theme.fontSize.md,
    color: Colors.text,
    backgroundColor: Colors.background,
  },
  textArea: {
    height: 110,
    textAlignVertical: "top",
  },
  employeeContainer: {
    gap: Theme.spacing.sm,
  },
  employeeOption: {
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Theme.radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectedEmployee: {
    borderColor: Colors.primary,
    backgroundColor: "#EEF2FF",
  },
  employeeText: {
    color: Colors.text,
    fontSize: Theme.fontSize.md,
    fontWeight: "600",
  },
  employeeEmail: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    marginTop: 3,
  },
  selectedEmployeeText: {
    color: Colors.primary,
  },
  checkmark: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: "bold",
  },
  helperText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
  },
  loader: {
    marginVertical: Theme.spacing.md,
  },
  priorityContainer: {
    flexDirection: "row",
    gap: Theme.spacing.sm,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Theme.radius.md,
    alignItems: "center",
  },
  selectedPriority: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  priorityText: {
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  selectedPriorityText: {
    color: "#FFFFFF",
  },
  helperText: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Theme.spacing.sm,
  },
  createButton: {
    height: 54,
    backgroundColor: Colors.primary,
    borderRadius: Theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Theme.spacing.xl,
  },
  disabledButton: {
    opacity: 0.6,
  },
  createButtonText: {
    color: "#FFFFFF",
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
  },
});
