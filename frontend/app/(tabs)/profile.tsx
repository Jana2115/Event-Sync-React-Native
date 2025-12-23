import { useState, useEffect } from "react"
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { SafeAreaView } from "react-native-safe-area-context"
import { colors, shadow } from "../../theme"

export default function Profile() {
  const [email, setEmail] = useState("")

  useEffect(() => {
    (async () => {
      const e = await AsyncStorage.getItem("user_email")
      if (e) setEmail(e)
    })()
  }, [])

  const saveEmail = async () => {
    if (!email) return Alert.alert("Enter your email")
    await AsyncStorage.setItem("user_email", email)
    Alert.alert("Saved", "Your email has been stored")
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <LinearGradient colors={[colors.bg, "#0e162b"]} style={{ flex: 1, padding: 16 }}>
        <Text style={{ color: colors.text, fontSize: 22, fontWeight: "800", marginBottom: 16 }}>Profile</Text>

        {/* About Me */}
        <View style={{ backgroundColor: colors.card, borderRadius: 12, padding: 16, marginBottom: 20 }}>
          <Text style={{ color: colors.text, fontWeight: "700", marginBottom: 6, textAlign: "center" }}>About Me</Text>
          <Text style={{ color: colors.muted , textAlign: "center"}}>
            I effectively manage my studies, project work, health, and personal life by maintaining a well-structured daily routine with clear priorities. 
            By allocating dedicated time for learning, development, physical activity, and rest, I ensure steady academic progress while taking care of my mental and physical well-being.
            Consistent habits, self-discipline, and mindful planning help me stay productive, avoid burnout, and maintain a healthy balance between personal growth and professional goals.
          </Text>
        </View>

        {/* Email Input */}
        <TextInput
          placeholder="Email"
          placeholderTextColor={colors.muted}
          value={email}
          onChangeText={setEmail}
          style={{
            backgroundColor: colors.card,
            color: colors.text,
            padding: 12,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 12,
          }}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {/* Save Button */}
        <TouchableOpacity onPress={saveEmail} style={{ borderRadius: 14, overflow: "hidden", ...shadow }}>
          <LinearGradient colors={[colors.secondary, colors.primary]} style={{ paddingVertical: 14, alignItems: "center" }}>
            <Text style={{ color: "#0b1020", fontWeight: "800", fontSize: 16 }}>Save Email</Text>
          </LinearGradient>
        </TouchableOpacity>
{/* App Settings */}
<View style={{ marginTop: 32 }}>
  <Text style={{ color: colors.text, fontSize: 18, fontWeight: "800", marginBottom: 12 }}>
    App Settings
  </Text>

  {/* Continuous stacked boxes */}
  <View style={{ borderRadius: 12, overflow: "hidden" }}>
    <View style={{ backgroundColor: colors.card, padding: 16, borderBottomWidth: 1, borderColor: colors.border }}>
      <Text style={{ color: colors.text, fontWeight: "700" }}>Google Calendar Sync</Text>
    </View>

    <View style={{ backgroundColor: colors.card, padding: 16, borderBottomWidth: 1, borderColor: colors.border }}>
      <Text style={{ color: colors.text, fontWeight: "700" }}>Event Categories</Text>
    </View>

    <View style={{ backgroundColor: colors.card, padding: 16, borderBottomWidth: 1, borderColor: colors.border }}>
      <Text style={{ color: colors.text, fontWeight: "700" }}>Notifications</Text>
    </View>

    <View style={{ backgroundColor: colors.card, padding: 16, borderBottomWidth: 1, borderColor: colors.border }}>
      <Text style={{ color: colors.text, fontWeight: "700" }}>Language Preferences</Text>
    </View>

    <View style={{ backgroundColor: colors.card, padding: 16 }}>
      <Text style={{ color: colors.text, fontWeight: "700" }}>Privacy & Security</Text>
    </View>
  </View>
</View>

      </LinearGradient>
    </SafeAreaView>
  )
}
