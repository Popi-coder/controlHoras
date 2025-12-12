import React, { useState, useCallback } from "react";
import { View, Text, Button, useColorScheme, StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getAllHours } from "../src/storage/hoursStorage";


import AsyncStorage from "@react-native-async-storage/async-storage";
import { BarChart } from "react-native-chart-kit";
import { Dimensions } from "react-native";
import { useRouter } from "expo-router";

const screenWidth = Dimensions.get("window").width - 40;

export default function StatsScreen() {
  const [chartData, setChartData] = useState({ labels: [], datasets: [{ data: [] }] });
  const [total, setTotal] = useState(0);
  const [promedio, setPromedio] = useState(0);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      const cargarDatos = async () => {
        const horas = await getAllHours();
        const inicio = await AsyncStorage.getItem("fechaInicioCobro");
        const fin = await AsyncStorage.getItem("fechaFinCobro");

        if (!horas || horas.length === 0) return;

        const inicioDate = inicio ? new Date(inicio) : new Date();
        const finDate = fin ? new Date(fin) : new Date();

        // Filtramos las horas dentro del período de cobro
        const horasPeriodo = horas.filter((h) => {
          if (!h.fecha) return false;
          const [dia, mes, anio] = h.fecha.split("/").map(Number);
          const fecha = new Date(anio, mes - 1, dia);
          return fecha >= inicioDate && fecha <= finDate;
        });

        // Agrupamos por fecha
        const agrupadas = {};
        horasPeriodo.forEach((h) => {
          if (agrupadas[h.fecha]) agrupadas[h.fecha] += parseFloat(h.horas);
          else agrupadas[h.fecha] = parseFloat(h.horas);
        });

        const labels = Object.keys(agrupadas);
        const data = Object.values(agrupadas);

        const totalHoras = data.reduce((sum, h) => sum + h, 0);
        const promedioHoras = data.length > 0 ? totalHoras / data.length : 0;

        setChartData({ labels, datasets: [{ data }] });
        setTotal(totalHoras);
        setPromedio(promedioHoras);
      };

      cargarDatos();
    }, [])
  );

  return (
    <View style={[styles.container, { backgroundColor: isDark ? "#000" : "#fff" }]}>
      <Text style={[styles.title, { color: isDark ? "#fff" : "#000" }]}>📊 Estadísticas</Text>
      <Text style={[styles.info, { color: isDark ? "#aaa" : "#555" }]}>
        Total: {total.toFixed(1)} hs
      </Text>
      <Text style={[styles.info, { color: isDark ? "#aaa" : "#555" }]}>
        Promedio por día: {promedio.toFixed(1)} hs
      </Text>

      {chartData.labels.length > 0 ? (
        <BarChart
          data={chartData}
          width={screenWidth}
          height={250}
          chartConfig={{
            backgroundGradientFrom: isDark ? "#111" : "#fff",
            backgroundGradientTo: isDark ? "#111" : "#fff",
            color: () => (isDark ? "#0af" : "#007AFF"),
            labelColor: () => (isDark ? "#fff" : "#000"),
          }}
          fromZero
          style={{ borderRadius: 10, marginTop: 20 }}
        />
      ) : (
        <Text style={{ color: isDark ? "#fff" : "#000", marginTop: 20 }}>
          No hay datos en este período
        </Text>
      )}

      <View style={{ marginTop: 30 }}>
        <Button title="Volver atrás" color={isDark ? "#aaa" : "#555"} onPress={() => router.back()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, alignItems: "center" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 10 },
  info: { fontSize: 18, marginVertical: 5 },
});
