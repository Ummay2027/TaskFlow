import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import {
  assignEmployeeToManager,
  getManagerTeam,
  getTeamMembers,
  updateUserRole,
} from "../../services/userService";

export default function TeamScreen() {
  const { user, isAdmin } = useAuth();
  const isManager = user?.role === "manager";

  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadMembers = useCallback(async () => {
    try {
      setError("");

      const data = isAdmin
        ? await getTeamMembers()
        : isManager
          ? await getManagerTeam()
          : [];

      setMembers(data);
    } catch (err) {
      setError(err.message || "Could not load team members.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isAdmin, isManager]);

  useFocusEffect(
    useCallback(() => {
      loadMembers();
    }, [loadMembers]),
  );

  async function handleRefresh() {
    setIsRefreshing(true);
    await loadMembers();
  }

  async function handleRoleChange(item) {
    const newRole = item.role === "manager" ? "employee" : "manager";

    Alert.alert(
      "Change User Role",
      `Change ${item.name}'s role to ${newRole.toUpperCase()}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: async () => {
            try {
              await updateUserRole(item.id, newRole);
              Alert.alert("Success", "User role updated.");
              await loadMembers();
            } catch (err) {
              Alert.alert("Error", err.message);
            }
          },
        },
      ],
    );
  }

  function handleManagerAssignment(employee) {
    const managers = members.filter((member) => member.role === "manager");

    if (managers.length === 0) {
      Alert.alert(
        "No Managers",
        "Promote an employee to manager before assigning employees.",
      );
      return;
    }

    const options = [
      ...managers.map((manager) => ({
        text: manager.name,
        onPress: async () => {
          try {
            await assignEmployeeToManager(employee.id, manager.id);
            await loadMembers();
          } catch (err) {
            Alert.alert("Error", err.message);
          }
        },
      })),
      {
        text: "Remove Manager",
        style: "destructive",
        onPress: async () => {
          try {
            await assignEmployeeToManager(employee.id, null);
            await loadMembers();
          } catch (err) {
            Alert.alert("Error", err.message);
          }
        },
      },
      { text: "Cancel", style: "cancel" },
    ];

    Alert.alert(
      "Assign Manager",
      `Choose a manager for ${employee.name}:`,
      options,
    );
  }

  function renderMember({ item }) {
    const isMemberAdmin = item.role === "admin";
    const isMemberManager = item.role === "manager";

    const assignedManager = members.find(
      (member) =>
        member.role === "manager" &&
        String(member.id) === String(item.managerId),
    );

    return (
      <View style={styles.memberCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.name?.charAt(0)?.toUpperCase() || "U"}
          </Text>
        </View>

        <View style={styles.memberInfo}>
          <Text style={styles.memberName}>{item.name}</Text>
          <Text style={styles.memberEmail}>{item.email}</Text>

          <View
            style={[
              styles.roleBadge,
              isMemberAdmin && styles.adminBadge,
              isMemberManager && styles.managerBadge,
            ]}
          >
            <Text
              style={[
                styles.roleText,
                isMemberAdmin && styles.adminRoleText,
                isMemberManager && styles.managerRoleText,
              ]}
            >
              {isMemberAdmin
                ? "ADMIN"
                : isMemberManager
                  ? "MANAGER"
                  : "EMPLOYEE"}
            </Text>
          </View>

          {isAdmin && item.role === "employee" && (
            <Text style={styles.managerLabel}>
              Manager: {assignedManager?.name || "Not assigned"}
            </Text>
          )}

          {isAdmin && !isMemberAdmin && (
            <View style={styles.actions}>
              <Pressable
                style={styles.actionButton}
                onPress={() => handleRoleChange(item)}
              >
                <Text style={styles.actionText}>
                  {isMemberManager ? "Make Employee" : "Make Manager"}
                </Text>
              </Pressable>

              {item.role === "employee" && (
                <Pressable
                  style={[styles.actionButton, styles.assignButton]}
                  onPress={() => handleManagerAssignment(item)}
                >
                  <Text style={styles.actionText}>Assign Manager</Text>
                </Pressable>
              )}
            </View>
          )}
        </View>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.message}>Loading team members...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {isAdmin ? "Team Management" : "My Team"}
      </Text>

      <Text style={styles.subtitle}>
        {isAdmin
          ? "Manage roles and employee assignments."
          : "View employees assigned to you."}
      </Text>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryNumber}>{members.length}</Text>
        <Text style={styles.summaryLabel}>
          {isAdmin ? "Total Team Members" : "My Team Members"}
        </Text>
      </View>

      {error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={loadMembers}>
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={members}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderMember}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[Colors.primary]}
            />
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {isAdmin
                ? "No team members found."
                : "No employees have been assigned to you yet."}
            </Text>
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
    padding: Theme.spacing.lg,
    paddingTop: 60,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Theme.spacing.lg,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: Colors.text,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.md,
    marginTop: Theme.spacing.xs,
  },
  summaryCard: {
    backgroundColor: Colors.primary,
    padding: Theme.spacing.lg,
    borderRadius: Theme.radius.lg,
    marginTop: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
  },
  summaryNumber: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "bold",
  },
  summaryLabel: {
    color: "#FFFFFF",
    fontSize: Theme.fontSize.md,
    marginTop: 4,
  },
  list: {
    paddingBottom: 110,
  },
  memberCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(79,70,229,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Theme.spacing.md,
  },
  avatarText: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: "bold",
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    color: Colors.text,
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
  },
  memberEmail: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    marginTop: 3,
  },
  roleBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(20,184,166,0.12)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Theme.radius.full,
    marginTop: 8,
  },
  adminBadge: {
    backgroundColor: "rgba(79,70,229,0.12)",
  },
  managerBadge: {
    backgroundColor: "rgba(245,158,11,0.12)",
  },
  roleText: {
    color: Colors.secondary,
    fontSize: 10,
    fontWeight: "bold",
  },
  adminRoleText: {
    color: Colors.primary,
  },
  managerRoleText: {
    color: "#D97706",
  },
  managerLabel: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    marginTop: 8,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  actionButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: Theme.radius.md,
  },
  assignButton: {
    backgroundColor: Colors.secondary,
  },
  actionText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  message: {
    color: Colors.textSecondary,
    marginTop: Theme.spacing.md,
  },
  errorText: {
    color: Colors.error,
    textAlign: "center",
  },
  retryButton: {
    marginTop: Theme.spacing.md,
    padding: Theme.spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: Theme.radius.md,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  emptyText: {
    textAlign: "center",
    color: Colors.textSecondary,
    marginTop: Theme.spacing.xl,
  },
});
