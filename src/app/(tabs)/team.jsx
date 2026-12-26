import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    RefreshControl,
    ScrollView,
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
  const [updatingId, setUpdatingId] = useState(null);

  const loadTeam = useCallback(
    async (refresh = false) => {
      try {
        if (refresh) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }

        setError("");

        const users = isAdmin ? await getTeamMembers() : await getManagerTeam();

        setMembers(Array.isArray(users) ? users : []);
      } catch (err) {
        console.error("Loading team failed:", err);
        setError(err.message || "Unable to load team members.");
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [isAdmin],
  );

  useFocusEffect(
    useCallback(() => {
      loadTeam();
    }, [loadTeam]),
  );

  const getId = (id) => {
    if (!id) return "";
    return String(id);
  };

  const managers = members.filter((member) => member.role === "manager");
  const employees = members.filter((member) => member.role === "employee");

  const getManagerName = (managerId) => {
    if (!managerId) return "Unassigned";

    const manager = managers.find(
      (member) => getId(member.id) === getId(managerId),
    );

    return manager?.name || "Unassigned";
  };

  const handleRoleChange = (member) => {
    const newRole = member.role === "employee" ? "manager" : "employee";

    Alert.alert(
      "Change User Role",
      `Change ${member.name}'s role to ${newRole}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: async () => {
            try {
              setUpdatingId(getId(member.id));

              await updateUserRole(getId(member.id), newRole);
              await loadTeam();

              Alert.alert("Success", "User role updated successfully.");
            } catch (err) {
              Alert.alert("Update Failed", err.message);
            } finally {
              setUpdatingId(null);
            }
          },
        },
      ],
    );
  };

  const handleAssignment = (employee) => {
    const availableManagers = managers.filter(
      (manager) => getId(manager.id) !== getId(user?.id),
    );

    if (availableManagers.length === 0) {
      Alert.alert(
        "No Managers Available",
        "There are no managers available to assign this employee to.",
      );
      return;
    }

    const currentManagerId = getId(employee.managerId);

    const options = availableManagers.map((manager) => ({
      text: manager.name,
      onPress: () => assignToManager(employee, getId(manager.id)),
    }));

    Alert.alert("Assign Employee", `Choose a manager for ${employee.name}:`, [
      ...options,
      ...(currentManagerId
        ? [
            {
              text: "Remove Assignment",
              style: "destructive",
              onPress: () => assignToManager(employee, null),
            },
          ]
        : []),
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const assignToManager = async (employee, managerId) => {
    try {
      setUpdatingId(getId(employee.id));

      await assignEmployeeToManager(getId(employee.id), managerId);
      await loadTeam();

      Alert.alert("Success", "Employee assignment updated.");
    } catch (err) {
      Alert.alert("Assignment Failed", err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const renderMember = (member) => {
    const isUpdating = updatingId === getId(member.id);

    return (
      <View key={getId(member.id)} style={styles.memberCard}>
        <View style={styles.memberTop}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {member.name?.charAt(0)?.toUpperCase() || "?"}
            </Text>
          </View>

          <View style={styles.memberInfo}>
            <Text style={styles.memberName}>
              {member.name || "Unnamed User"}
            </Text>
            <Text style={styles.memberEmail}>{member.email}</Text>
          </View>

          <View
            style={[
              styles.roleBadge,
              member.role === "manager"
                ? styles.managerBadge
                : styles.employeeBadge,
            ]}
          >
            <Text
              style={[
                styles.roleText,
                member.role === "manager"
                  ? styles.managerText
                  : styles.employeeText,
              ]}
            >
              {member.role}
            </Text>
          </View>
        </View>

        {member.role === "employee" && isAdmin && (
          <View style={styles.assignmentInfo}>
            <Ionicons
              name="person-outline"
              size={16}
              color={Colors.textSecondary}
            />
            <Text style={styles.assignmentText}>
              Manager: {getManagerName(member.managerId)}
            </Text>
          </View>
        )}

        {isAdmin && (
          <View style={styles.actionRow}>
            <Pressable
              style={styles.actionButton}
              disabled={isUpdating}
              onPress={() => handleRoleChange(member)}
            >
              <Ionicons
                name="swap-horizontal-outline"
                size={17}
                color={Colors.primary}
              />
              <Text style={styles.actionText}>
                {member.role === "employee" ? "Make Manager" : "Make Employee"}
              </Text>
            </Pressable>

            {member.role === "employee" && (
              <Pressable
                style={styles.actionButton}
                disabled={isUpdating}
                onPress={() => handleAssignment(member)}
              >
                <Ionicons
                  name="people-outline"
                  size={17}
                  color={Colors.primary}
                />
                <Text style={styles.actionText}>Assign Manager</Text>
              </Pressable>
            )}

            {isUpdating && (
              <ActivityIndicator size="small" color={Colors.primary} />
            )}
          </View>
        )}

        {isManager && (
          <View style={styles.assignmentInfo}>
            <Ionicons
              name="checkmark-circle-outline"
              size={16}
              color={Colors.success}
            />
            <Text style={styles.assignmentText}>Assigned to your team</Text>
          </View>
        )}
      </View>
    );
  };

  if (!isAdmin && !isManager) {
    return (
      <View style={styles.center}>
        <Ionicons
          name="lock-closed-outline"
          size={42}
          color={Colors.textSecondary}
        />
        <Text style={styles.emptyTitle}>Access Restricted</Text>
        <Text style={styles.emptyText}>
          Only administrators and managers can view the team.
        </Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading team members...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={() => loadTeam(true)}
          colors={[Colors.primary]}
        />
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Team</Text>
          <Text style={styles.subtitle}>
            {isAdmin
              ? "Manage your organization's members"
              : "Employees assigned to you"}
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="people" size={25} color={Colors.primary} />
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{members.length}</Text>
          <Text style={styles.statLabel}>Total Members</Text>
        </View>

        {isAdmin && (
          <>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{managers.length}</Text>
              <Text style={styles.statLabel}>Managers</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{employees.length}</Text>
              <Text style={styles.statLabel}>Employees</Text>
            </View>
          </>
        )}
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={36}
            color={Colors.error}
          />
          <Text style={styles.errorText}>{error}</Text>

          <Pressable style={styles.retryButton} onPress={() => loadTeam()}>
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : members.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="people-outline"
            size={48}
            color={Colors.textSecondary}
          />
          <Text style={styles.emptyTitle}>No Team Members Yet</Text>
          <Text style={styles.emptyText}>
            {isAdmin
              ? "Registered users will appear here."
              : "No employees have been assigned to you yet."}
          </Text>
        </View>
      ) : (
        <>
          {isAdmin && managers.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Managers</Text>
              {managers.map(renderMember)}
            </>
          )}

          <Text style={styles.sectionTitle}>
            {isAdmin ? "Employees" : "Your Team"}
          </Text>

          {(isAdmin ? employees : members).map(renderMember)}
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
    paddingBottom: 190,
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
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 5,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "rgba(79,70,229,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: Theme.spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
  },
  statNumber: {
    fontSize: Theme.fontSize.xl,
    fontWeight: "700",
    color: Colors.primary,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 5,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: Theme.fontSize.lg,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Theme.spacing.md,
    marginTop: Theme.spacing.sm,
  },
  memberCard: {
    backgroundColor: Colors.surface,
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  memberTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(79,70,229,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.primary,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: Theme.fontSize.md,
    fontWeight: "700",
    color: Colors.text,
  },
  memberEmail: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 3,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Theme.radius.full,
  },
  managerBadge: {
    backgroundColor: "rgba(79,70,229,0.12)",
  },
  employeeBadge: {
    backgroundColor: "rgba(16,185,129,0.12)",
  },
  roleText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  managerText: {
    color: Colors.primary,
  },
  employeeText: {
    color: Colors.success,
  },
  assignmentInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: Theme.spacing.md,
  },
  assignmentText: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
    marginTop: Theme.spacing.md,
    paddingTop: Theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: Theme.radius.md,
    backgroundColor: "rgba(79,70,229,0.08)",
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.primary,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Theme.spacing.lg,
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 12,
    color: Colors.textSecondary,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 55,
    paddingHorizontal: Theme.spacing.lg,
  },
  emptyTitle: {
    fontSize: Theme.fontSize.xl,
    fontWeight: "700",
    color: Colors.text,
    marginTop: Theme.spacing.md,
  },
  emptyText: {
    color: Colors.textSecondary,
    marginTop: 8,
    textAlign: "center",
    lineHeight: 21,
  },
  errorContainer: {
    alignItems: "center",
    marginTop: 50,
    paddingHorizontal: Theme.spacing.md,
  },
  errorText: {
    color: Colors.error,
    textAlign: "center",
    marginTop: 12,
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: Theme.radius.md,
    backgroundColor: Colors.primary,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
