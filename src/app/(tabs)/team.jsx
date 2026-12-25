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
import { getTeamMembers } from "../../services/userService";

export default function TeamScreen() {
  const router = useRouter();

  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadMembers = useCallback(async () => {
    try {
      setError("");
      const data = await getTeamMembers();
      setMembers(data);
    } catch (err) {
      setError(err.message || "Could not load team members.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMembers();
    }, [loadMembers]),
  );

  async function handleRefresh() {
    setIsRefreshing(true);
    await loadMembers();
  }

  function renderMember({ item }) {
    const isAdmin = item.role === "admin";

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

          <View style={[styles.roleBadge, isAdmin && styles.adminBadge]}>
            <Text style={[styles.roleText, isAdmin && styles.adminRoleText]}>
              {isAdmin ? "ADMIN" : "EMPLOYEE"}
            </Text>
          </View>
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
      <Text style={styles.title}>Team Management</Text>
      <Text style={styles.subtitle}>View everyone registered in TaskFlow.</Text>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryNumber}>{members.length}</Text>
        <Text style={styles.summaryLabel}>Total Team Members</Text>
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
            <Text style={styles.emptyText}>No team members found.</Text>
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
    alignItems: "center",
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
  roleText: {
    color: Colors.secondary,
    fontSize: 10,
    fontWeight: "bold",
  },
  adminRoleText: {
    color: Colors.primary,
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
