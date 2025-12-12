import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  StyleSheet,
  useColorScheme,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { saveAllHours, getAllHours } from "../src/storage/hoursStorage";
import { useRouter } from "expo-router";

export default function AgregadorHorasScreen() {
  const [horas, setHoras] = useState("");
  const [nota, setNota] = useState("");
  const [fecha, setFecha] = useState(new Date());
  const [mostrarDatePicker, setMostrarDatePicker] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const router = useRouter();

  const handleSave = async () => {
    if (!horas || !fecha) {
      Alert.alert("Campos incompletos", "Debés ingresar una fecha y las horas trabajadas.");
      return;
    }

    const fechaStr = fecha instanceof Date
      ? `${fecha.getDate().toString().padStart(2, "0")}/${(fecha.getMonth() + 1)
          .toString()
          .padStart(2, "0")}/${fecha.getFullYear()}`
      : fecha;

    const nuevaEntrada = {
      fecha: fechaStr,
      horas: parseFloat(horas),
      nota,
    };

    const todas = await getAllHours();
    todas.push(nuevaEntrada);
    await saveAllHours(todas);

    Alert.alert("Guardado", "Horas registradas correctamente.");
    setHoras("");
    setNota("");
    setFecha(new Date());
  };

  const mostrarSelectorFecha = () => {
    setMostrarDatePicker(true);
  };

  const onChangeFecha = (event, selectedDate) => {
    setMostrarDatePicker(Platform.OS === "ios");
    if (selectedDate) setFecha(selectedDate);
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? "#000" : "#fff" }]}>
      <Text style={[styles.label, { color: isDark ? "#fff" : "#000" }]}>Fecha:</Text>


      <Button title="Seleccionar fecha" onPress={mostrarSelectorFecha} color="#007AFF" />

      {/* Mostrar fecha seleccionada */}
      <Text style={[styles.dateText, { color: isDark ? "#fff" : "#000" }]}>
        📅 {fecha.toLocaleDateString("es-AR")}
      </Text>

      {mostrarDatePicker && (
        <DateTimePicker
          value={fecha}
          mode="date"
          display="default"
          onChange={onChangeFecha}
        />
      )}

      <Text style={[styles.label, { color: isDark ? "#fff" : "#000" }]}>Horas trabajadas:</Text>
      <TextInput
        style={[styles.input, { color: isDark ? "#fff" : "#000" }]}
        keyboardType="decimal-pad"
        value={horas}
        onChangeText={(text)=>  {
          const normalizar = text.replace(",", ".");
          setHoras(normalizar);
        }}
        placeholder="Horas trabajadas"
        placeholderTextColor={isDark ? "#888" : "#999"}
      />

      <Text style={[styles.label, { color: isDark ? "#fff" : "#000" }]}>Nota (opcional):</Text>
      <TextInput
        style={[styles.input, { color: isDark ? "#fff" : "#000" }]}
        value={nota}
        onChangeText={setNota}
        placeholder="Ej: Turno extra o guardia"
        placeholderTextColor={isDark ? "#888" : "#999"}
      />

      <Button title="Guardar horas" color="#28a745" onPress={handleSave} />

      <View style={{ marginTop: 20 }}>
        <Button
          title="Volver atrás"
          color={isDark ? "#aaa" : "#555"}
          onPress={() => router.back()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center" },
  label: { fontSize: 16, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  dateText: {
    fontSize: 18,
    textAlign: "center",
    marginVertical: 10,
  },
});
