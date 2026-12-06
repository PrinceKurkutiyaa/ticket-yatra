import { useRouter } from "expo-router";
import {
    Bus,
    Code2,
    User,
    X
} from "lucide-react-native";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Edit your details here before building the APK
const PROJECT_INFO = {
  appName: "Ticket Yatra",
  version: "v1.0.0",
  developerName: "Prince Kurkutiya",
  techStack: ["React Native", "Expo", "TypeScript", "Supabase", "PostgreSQL"],
};

export default function AboutScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Close Button */}
        <View style={styles.topRow}>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => router.back()}
          >
            <X size={20} color="#0A357A" />
          </TouchableOpacity>
        </View>

        {/* App Header */}
        <View style={styles.brandBox}>
          <View style={styles.logoCircle}>
            <Bus size={30} color="#0A357A" />
          </View>
          <Text style={styles.appName}>{PROJECT_INFO.appName}</Text>
          <View style={styles.versionPill}></View>
        </View>

        {/* Developer & Academic Details Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Developed By</Text>

          <View style={styles.infoRow}>
            <View style={styles.iconWrap}>
              <User size={18} color="#0A357A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoMain}>{PROJECT_INFO.developerName}</Text>
            </View>
          </View>
        </View>

        {/* Tech Stack Card */}
        <View style={[styles.card, { marginTop: 16 }]}>
          <View style={styles.techHeader}>
            <Code2 size={18} color="#FFFFFF" />
            <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>
              Built With
            </Text>
          </View>
          <View style={styles.chipRow}>
            {PROJECT_INFO.techStack.map((tech) => (
              <View key={tech} style={styles.chip}>
                <Text style={styles.chipText}>{tech}</Text>
              </View>
            ))}
          </View>
        </View>

        <Text style={styles.footerNote}>© {PROJECT_INFO.appName}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0A357A" },
  container: { padding: 20, paddingBottom: 32 },
  topRow: { alignItems: "flex-end" },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  brandBox: { alignItems: "center", marginTop: 8, marginBottom: 24 },
  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  appName: { fontSize: 26, fontWeight: "900", color: "#FFFFFF" },
  versionPill: {
    backgroundColor: "rgba(255,255,255,0.16)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 8,
  },
  versionText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  card: {
    backgroundColor: "#2E90FA",
    borderRadius: 26,
    padding: 20,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 10,
  },
  sectionTitle: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  infoMain: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  infoSub: { color: "rgba(255,255,255,0.82)", fontSize: 12, marginTop: 2 },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.22)",
    marginVertical: 16,
  },
  techHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chipText: { color: "#0A357A", fontSize: 12, fontWeight: "800" },
  footerNote: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 12,
    textAlign: "center",
    marginTop: 22,
  },
});
