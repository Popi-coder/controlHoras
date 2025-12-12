import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  Button,
  StyleSheet,
  Modal,
  TouchableOpacity,
  useColorScheme,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { getAllHours } from "../storage/hoursStorage";

export default function HomeScreen() {
  const [totalPeriodo, setTotalPeriodo] = useState(0);
  const [fechaInicio, setFechaInicio] = useState(new Date());
  const [fechaFin, setFechaFin] = useState(new Date());
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mostrarInicioPicker, setMostrarInicioPicker] = useState(false);
  const [mostrarFinPicker, setMostrarFinPicker] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        const inicio = await AsyncStorage.getItem("fechaInicioCobro");
        const fin = await AsyncStorage.getItem("fechaFinCobro");

        const inicioDate = inicio
          ? new Date(inicio)
          : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const finDate = fin
          ? new Date(fin)
          : new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);

        setFechaInicio(inicioDate);
        setFechaFin(finDate);

        const horas = await getAllHours();

        const horasPeriodo = horas.filter((h) => {
          if (!h.fecha) return false;
          const [dia, mes, anio] = h.fecha.split("/").map(Number);
          const fecha = new Date(anio, mes - 1, dia);
          return fecha >= inicioDate && fecha <= finDate;
        });

        const total = horasPeriodo.reduce(
          (sum, i) => sum + parseFloat(i.horas || 0),
          0
        );
        setTotalPeriodo(total);
      };

      fetchData();
    }, [])
  );

  const guardarPeriodo = async () => {
    await AsyncStorage.setItem("fechaInicioCobro", fechaInicio.toISOString());
    await AsyncStorage.setItem("fechaFinCobro", fechaFin.toISOString());
    setMostrarModal(false);
  };

  return (
    <View
      style={[styles.container, { backgroundColor: isDark ? "#000" : "#fff" }]}
    >
      <Text style={[styles.title, { color: isDark ? "#fff" : "#000" }]}>
        👷 Control de Horas
      </Text>

      <Text style={[styles.label, { color: isDark ? "#aaa" : "#555" }]}>
        Período de cobro:
      </Text>
      <Text style={[styles.periodo, { color: isDark ? "#fff" : "#000" }]}>
        {fechaInicio.toLocaleDateString()} → {fechaFin.toLocaleDateString()}
      </Text>

      <Text style={[styles.total, { color: isDark ? "#0af" : "#007AFF" }]}>
        Total: {totalPeriodo.toFixed(1)} hs
      </Text>

      <View style={styles.buttons}>
        <Button
          title="➕ Agregar horas"
          color={isDark ? "#28a745" : "#28a745"}
          onPress={() => router.push("/AgregadorHorasScreen")}
        />
        <Button
          title="📋 Ver historial"
          color={isDark ? "#007AFF" : "#007AFF"}
          onPress={() => router.push("/HistoryScreen")}
        />
        <Button
          title="📊 Ver estadísticas"
          color={isDark ? "#555" : "#555"}
          onPress={() => router.push("/StatsScreen")}
        />
        <Button
          title="⚙️ Cambiar período de cobro"
          color={isDark ? "#888" : "#444"}
          onPress={() => setMostrarModal(true)}
        />
      </View>

      {/* 📆 Modal para cambiar período */}
      <Modal visible={mostrarModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: isDark ? "#1c1c1e" : "#f2f2f7" },
            ]}
          >
            <Text style={[styles.modalTitle, { color: isDark ? "#fff" : "#000" }]}>
              Cambiar período de cobro
            </Text>

            {/* Fecha inicio */}
            <TouchableOpacity onPress={() => setMostrarInicioPicker(true)}>
              <Text style={[styles.fechaTexto, { color: isDark ? "#fff" : "#000" }]}>
                Fecha inicio: {fechaInicio.toLocaleDateString()}
              </Text>
            </TouchableOpacity>
            {mostrarInicioPicker && (
              <DateTimePicker
                value={fechaInicio}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(e, date) => {
                  setMostrarInicioPicker(false);
                  if (date) setFechaInicio(date);
                }}
              />
            )}

            {/* Fecha fin */}
            <TouchableOpacity onPress={() => setMostrarFinPicker(true)}>
              <Text style={[styles.fechaTexto, { color: isDark ? "#fff" : "#000" }]}>
                Fecha fin: {fechaFin.toLocaleDateString()}
              </Text>
            </TouchableOpacity>
            {mostrarFinPicker && (
              <DateTimePicker
                value={fechaFin}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(e, date) => {
                  setMostrarFinPicker(false);
                  if (date) setFechaFin(date);
                }}
              />
            )}

            <View style={{ marginTop: 15 }}>
              <Button title="Guardar" onPress={guardarPeriodo} />
              <Button
                title="Cancelar"
                color="gray"
                onPress={() => setMostrarModal(false)}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 15 },
  label: { fontSize: 16, marginBottom: 5 },
  periodo: { fontSize: 18, fontWeight: "600" },
  total: { fontSize: 28, fontWeight: "bold", marginTop: 15 },
  buttons: { marginTop: 30, gap: 15, width: "80%" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "85%",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  fechaTexto: { fontSize: 17, marginVertical: 10 },
});
