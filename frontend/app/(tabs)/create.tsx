import { useState, useEffect } from "react"
import { View, Text, TextInput, TouchableOpacity, Alert, Platform } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import DateTimePicker from "@react-native-community/datetimepicker"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { Picker } from "@react-native-picker/picker"
import { SafeAreaView } from "react-native-safe-area-context"
import { colors, shadow } from "../../theme"

const BASE = "https://xzavier-superstructural-ulises.ngrok-free.dev"

export default function Create() {
  const [email, setEmail] = useState("")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState<Date | null>(null)
  const [showDate, setShowDate] = useState(false)
  const [time, setTime] = useState<Date | null>(null)
  const [showTime, setShowTime] = useState(false)
  const [category, setCategory] = useState("")
  const [showCategory, setShowCategory] = useState(false)

  useEffect(() => {
    (async () => {
      const e = await AsyncStorage.getItem("user_email")
      if (e) setEmail(e)
    })()
  }, [])

  const formatDate = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
  const formatTime = (d: Date) =>
    `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`

  const addEvent = async () => {
    if (!title) return Alert.alert("Enter a title")
    if (!date) return Alert.alert("Select a date")
    if (!time) return Alert.alert("Select a time")
    if (!category) return Alert.alert("Select a category")

    try {
      const res = await fetch(`${BASE}/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: email,
          title,
          date: formatDate(date),
          time: formatTime(time),
          category,
          description,
        }),
      })
      const data = await res.json()
      Alert.alert("Event Added", `ID: ${data.id} • Synced to Google Calendar`)
      setTitle("")
      setDescription("")
      setCategory("")
      setDate(null)
      setTime(null)
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to add event")
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <LinearGradient colors={[colors.bg, "#0e162b"]} style={{ flex: 1, padding: 16 }}>
        <Text style={{ color: colors.text, fontSize: 22, fontWeight: "800", marginBottom: 12 }}>
          Create Event
        </Text>

        {/* Title */}
        <TextInput
          placeholder="Event Name"
          placeholderTextColor={colors.muted}
          value={title}
          onChangeText={setTitle}
          style={{
            backgroundColor: colors.card,
            color: colors.text,
            padding: 12,
            borderRadius: 12,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: showDate ? colors.primary : colors.border
          }}
        />

        {/* Date */}
        <TouchableOpacity
          onPress={() => setShowDate(true)}
          style={{
            backgroundColor: colors.card,
            padding: 12,
            borderRadius: 12,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: showDate ? colors.primary : colors.border,
          }}
        >
          <Text style={{ color: date ? colors.text : colors.muted, fontWeight: "400" }}>
            {date ? `Date: ${formatDate(date)}` : "Select Date"}
          </Text>
        </TouchableOpacity>
        {showDate && (
          <DateTimePicker
            value={date || new Date()}
            mode="date"
            display={Platform.OS === "ios" ? "inline" : "calendar"}
            onChange={(_, selected) => {
              setShowDate(false)
              if (selected) setDate(selected)
            }}
            themeVariant="light" 
          />
        )}

        {/* Time */}
        <TouchableOpacity
          onPress={() => setShowTime(true)}
          style={{
            backgroundColor: colors.card,
            padding: 12,
            borderRadius: 12,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: showTime ? colors.primary : colors.border,
          }}
        >
          <Text style={{ color: time ? colors.text : colors.muted, fontWeight: "400" }}>
            {time ? `Time: ${formatTime(time)}` : "Select Time"}
          </Text>
        </TouchableOpacity>
        {showTime && (
          <DateTimePicker
            value={time || new Date()}
            mode="time"
            display={Platform.OS === "ios" ? "inline" : "spinner"}
            onChange={(_, selected) => {
              setShowTime(false)
              if (selected) setTime(selected)
            }}
            themeVariant="light"
          />
        )}

        {/* Category dropdown */}
        <TouchableOpacity
          onPress={() => setShowCategory(true)}
          style={{
            backgroundColor: colors.card,
            padding: 12,
            borderRadius: 12,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: showCategory ? colors.primary : colors.border,
          }}
        >
          <Text style={{ color: category ? colors.text : colors.muted, fontWeight: "400" }}>
            {category ? `Category: ${category}` : "Select Category"}
          </Text>
        </TouchableOpacity>
        {showCategory && (
          <View
            style={{
              backgroundColor: "#ffffff",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.primary,
              marginBottom: 12,
            }}
          >
            <Picker
              selectedValue={category}
              onValueChange={val => {
                setCategory(val)
                setShowCategory(false)
              }}
              dropdownIconColor={colors.primary}
              style={{ color: "#111827" }}
            >
              <Picker.Item label="Work" value="Work" />
              <Picker.Item label="Personal" value="Personal" />
              <Picker.Item label="Study" value="Study" />
              <Picker.Item label="Health" value="Health" />
            </Picker>
          </View>
        )}

        {/* Description */}
        <TextInput
          placeholder="Description (optional)"
          placeholderTextColor={colors.muted}
          value={description}
          onChangeText={setDescription}
          style={{
            backgroundColor: colors.card,
            color: colors.text,
            padding: 12,
            borderRadius: 12,
            marginBottom: 16,
            minHeight: 80,
            borderWidth: 1,
            borderColor: showDate ? colors.primary : colors.border
          }}
          multiline
        />

        {/* Submit */}
        <TouchableOpacity onPress={addEvent} style={{ borderRadius: 14, overflow: "hidden", ...shadow }}>
          <LinearGradient
            colors={[colors.secondary, colors.primary]}
            style={{ paddingVertical: 14, alignItems: "center" }}
          >
            <Text style={{ color: "#0b1020", fontWeight: "800", fontSize: 16 }}>Add Event</Text>
          </LinearGradient>
        </TouchableOpacity>
      </LinearGradient>
    </SafeAreaView>
  )
}
