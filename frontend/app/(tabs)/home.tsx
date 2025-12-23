import { useFocusEffect } from "@react-navigation/native"
import { useState, useCallback } from "react"
import { View, Text, TouchableOpacity, FlatList, Alert } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { SafeAreaView } from "react-native-safe-area-context"
import { colors, shadow } from "../../theme"

const BASE = "https://xzavier-superstructural-ulises.ngrok-free.dev"

interface Event {
  id: number
  title: string
  date: string
  time: string
  category: string
  description?: string
}

export default function Home() {
  const [filter, setFilter] = useState("All")
  const [events, setEvents] = useState<Event[]>([])

  const loadEvents = async () => {
    const e = await AsyncStorage.getItem("user_email")
    if (!e) return
    const res = await fetch(`${BASE}/events/${encodeURIComponent(e)}`)
    const data = await res.json()
    setEvents(data.items || [])
  }

  useFocusEffect(useCallback(() => { loadEvents() }, []))

  const filtered = filter === "All" ? events : events.filter(ev => ev.category === filter)

  const deleteEvent = async (id: number) => {
    try {
      await fetch(`${BASE}/events/${id}`, { method: "DELETE" })
      Alert.alert("Deleted", "Event removed")
      loadEvents()
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to delete event")
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <LinearGradient colors={[colors.bg, "#0e162b"]} style={{ flex: 1 }}>
        <View style={{ padding: 16 }}>
          <Text style={{ color: colors.text, fontSize: 24, fontWeight: "800" }}>Upcoming Events</Text>
        </View>

        {/* Filter bar */}
        <View style={{ flexDirection: "row", justifyContent: "space-around", marginBottom: 12 }}>
          {["All", "Work", "Personal", "Study", "Health"].map(cat => (
            <TouchableOpacity
              key={cat}
              onPress={() => setFilter(cat)}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 14,
                borderRadius: 999,
                backgroundColor: filter === cat ? colors.primary : colors.card,
              }}
            >
              <Text style={{ color: filter === cat ? "#0b1020" : colors.text, fontWeight: "700" }}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Event cards */}
        <FlatList
          data={filtered}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <View style={{ marginBottom: 12, padding: 14, backgroundColor: colors.card, borderRadius: 12, ...shadow }}>
              {/* Title */}
              <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>{item.title}</Text>

              {/* Date & Time */}
              <Text style={{ color: colors.muted }}>{item.date} • {item.time}</Text>

              {/* Category */}
              <Text style={{ color: colors.accent, marginTop: 4 }}>{item.category}</Text>

              {/* Description */}
              {item.description ? (
                <Text style={{ color: colors.text, marginTop: 6 }}>{item.description}</Text>
              ) : null}

              {/* Buttons */}
<View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
  {/* Edit Button */}
  <TouchableOpacity
    onPress={() => Alert.alert("Edit", "Edit flow not implemented yet")}
    style={{ flex: 1, borderRadius: 8, overflow: "hidden" }}
  >
    <LinearGradient
      colors={["#c4b5fd", "#7c3aed"]} // light violet → dark violet
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ paddingVertical: 10, alignItems: "center" }}
    >
      <Text style={{ fontWeight: "700", color: "#ffffff" }}>Edit</Text>
    </LinearGradient>
  </TouchableOpacity>

  {/* Delete Button */}
  <TouchableOpacity
    onPress={() => deleteEvent(item.id)}
    style={{ flex: 1, borderRadius: 8, overflow: "hidden" }}
  >
    <LinearGradient
      colors={["#fca5a5", "#dc2626"]} // light red → dark red
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ paddingVertical: 10, alignItems: "center" }}
    >
      <Text style={{ fontWeight: "700", color: "#ffffff" }}>Delete</Text>
    </LinearGradient>
  </TouchableOpacity>
</View>

            </View>
          )}
        />
      </LinearGradient>
    </SafeAreaView>
  )
}
