import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Button,
  Alert,
  useColorScheme,
} from "react-native";
import { getAllHours, saveAllHours } from "../src/storage/hoursStorage";
import { useRouter } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";

export default function HistoryScreen() {
  const [data, setData] = useState([]);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editFecha, setEditFecha] = useState(new Date());
  const [editHoras, setEditHoras] = useState("");
  const [editNota, setEditNota] = useState("");
  const [mostrarDatePicker, setMostrarDatePicker] = useState(false);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      const horas = await getAllHours();
      const horasValidas = horas.filter(h => h && h.fecha && h.horas); 
      const ordenadas = horasValidas.sort((a, b) => {
        const [diaA, mesA, añoA] = a.fecha.split("/").map(Number);
        const [diaB, mesB, añoB] = b.fecha.split("/").map(Number);
        const fechaA = new Date(añoA, mesA - 1, diaA);
        const fechaB = new Date(añoB, mesB - 1, diaB);
        return fechaB - fechaA; 
      });
      setData(ordenadas);
    };
    fetchData();
  }, []);

  const handleEdit = (item, index) => {
    setSelectedItem(index);
    setEditFecha(
        item.fecha
          ? (() => {
              const [d, m, a] = item.fecha.split("/").map(Number);
              return new Date(a, m - 1, d);
            })()
          : new Date()
      );
    setEditHoras(item.horas.toString());
    setEditNota(item.nota || "");
    setEditModalVisible(true);
  };

  const saveEdit = async () => {
    const newData = [...data];
    newData[selectedItem].fecha = editFecha;
    newData[selectedItem].horas = parseFloat(editHoras);
    newData[selectedItem].nota = editNota;
    setData(newData);
    await saveAllHours(newData);
    setEditModalVisible(false);
  };

  const handleDelete = (index) => {
    Alert.alert("Eliminar registro", "¿Seguro que querés eliminar este registro?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          const newData = data.filter((_, i) => i !== index);
          setData(newData);
          await saveAllHours(newData);
        },
      },
    ]);
  };

  const ordenar = (campo, orden) => {
    const sorted = [...data].sort((a, b) => {
      if (campo === "fecha") {
        const [diaA, mesA, añoA] = a.fecha.split("/").map(Number);
        const [diaB, mesB, añoB] = b.fecha.split("/").map(Number);
        const fechaA = new Date(añoA, mesA - 1, diaA);
        const fechaB = new Date(añoB, mesB - 1, diaB);
        return orden === "asc" ? fechaA - fechaB : fechaB - fechaA;
      } else if (campo === "horas") {
        const horasA = parseFloat(a.horas) || 0;
        const horasB = parseFloat(b.horas) || 0;
        return orden === "asc" ? horasA - horasB : horasB - horasA;
      }
    });
    setData(sorted);
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? "#000" : "#fff" }]}>
      {data.length === 0 ? (
        <Text style={[styles.empty, { color: isDark ? "#fff" : "#000" }]}>
          No hay registros
        </Text>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({ item, index }) => (
            <View style={[styles.card, { borderColor: isDark ? "#333" : "#ccc" }]}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={[styles.date, { color: isDark ? "#fff" : "#000" }]}>
                  📅 {item.fecha ? item.fecha : "Sin fecha"}
                </Text>
                <Text
                  style={[styles.hours, { color: "#007AFF", fontWeight: "600" }]}
                >
                  ⏱ {item.horas ? item.horas : "0"} hs
                </Text>
              </View>

              {item.nota ? (
                <Text style={[styles.note, { color: isDark ? "#ccc" : "#555" }]}>
                  {item.nota}
                </Text>
              ) : null}

              <View style={styles.buttonsRow}>
                <TouchableOpacity onPress={() => handleEdit(item, index)}>
                  <Text style={[styles.actionBtn, { color: "#007AFF" }]}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(index)}>
                  <Text style={[styles.actionBtn, { color: "red" }]}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

    
      <View style={{ marginTop: 20 }}>
        <Button
          title="Volver atrás"
          color={isDark ? "#aaa" : "#555"}
          onPress={() => router.back()}
        />
      </View>

     
      <View style={{ marginTop: 20 }}>
        <Button
          title="Filtros"
          color={isDark ? "#aaa" : "#007AFF"}
          onPress={() => setFilterModalVisible(true)}
        />
      </View>

  
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View
            style={[
              styles.filterModalContent,
              { backgroundColor: isDark ? "#1c1c1e" : "#f2f2f7" },
            ]}
          >
            <Text style={[styles.filterTitle, { color: isDark ? "#fff" : "#000" }]}>
              🧭 Ordenar por
            </Text>

            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => {
                ordenar("fecha", "asc");
                setFilterModalVisible(false);
              }}
            >
              <Text style={styles.filterButtonText}>📅 Fecha Ascendente</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => {
                ordenar("fecha", "desc");
                setFilterModalVisible(false);
              }}
            >
              <Text style={styles.filterButtonText}>📅 Fecha Descendente</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => {
                ordenar("horas", "asc");
                setFilterModalVisible(false);
              }}
            >
              <Text style={styles.filterButtonText}>⏱ Horas Ascendente</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => {
                ordenar("horas", "desc");
                setFilterModalVisible(false);
              }}
            >
              <Text style={styles.filterButtonText}>⏱ Horas Descendente</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterButton, { backgroundColor: "#aaa" }]}
              onPress={() => setFilterModalVisible(false)}
            >
              <Text style={[styles.filterButtonText, { color: "#fff" }]}>❌ Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    
      <Modal visible={editModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: isDark ? "#1c1c1e" : "#fff" },
            ]}
          >
            <Text style={[styles.modalTitle, { color: isDark ? "#fff" : "#000" }]}>
              Editar registro
            </Text>

           
            <View style={styles.dateRow}>
              <TextInput
                style={[styles.input, { flex: 1, color: isDark ? "#fff" : "#000" }]}
                value={
                  editFecha instanceof Date
                    ? editFecha.toLocaleDateString("es-AR")
                    : editFecha
                }
                editable={false}
                placeholder="Fecha (DD/MM/AAAA)"
                placeholderTextColor={isDark ? "#888" : "#999"}
              />
              <TouchableOpacity onPress={() => setMostrarDatePicker(true)}>
                <Text style={{ fontSize: 26, marginLeft: 10 }}>📅</Text>
              </TouchableOpacity>
            </View>

            {mostrarDatePicker && (
              <DateTimePicker
                value={editFecha instanceof Date ? editFecha : new Date()}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  if (selectedDate) setEditFecha(selectedDate);
                  setMostrarDatePicker(false);
                }}
              />
            )}

            {/* Horas */}
            <TextInput
              style={[styles.input, { color: isDark ? "#fff" : "#000" }]}
              keyboardType="numeric"
              value={editHoras}
              onChangeText={setEditHoras}
              placeholder="Horas"
              placeholderTextColor={isDark ? "#888" : "#999"}
            />

            {/* Nota */}
            <TextInput
              style={[styles.input, { color: isDark ? "#fff" : "#000" }]}
              value={editNota}
              onChangeText={setEditNota}
              placeholder="Nota (opcional)"
              placeholderTextColor={isDark ? "#888" : "#999"}
            />

            <Button
              title="Guardar cambios"
              onPress={async () => {
                const newData = [...data];
                const fechaStr =
                  editFecha instanceof Date
                    ? `${editFecha.getDate().toString().padStart(2, "0")}/${(
                        editFecha.getMonth() + 1
                      )
                        .toString()
                        .padStart(2, "0")}/${editFecha.getFullYear()}`
                    : editFecha;

                newData[selectedItem].fecha = fechaStr;
                newData[selectedItem].horas = parseFloat(editHoras);
                newData[selectedItem].nota = editNota;
                setData(newData);
                await saveAllHours(newData);
                setEditModalVisible(false);
              }}
            />
            <Button
              title="Cancelar"
              color="gray"
              onPress={() => setEditModalVisible(false)}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  empty: { textAlign: "center", marginTop: 50, fontSize: 18 },
  card: { padding: 15, borderBottomWidth: 1 },
  date: { fontWeight: "bold" },
  hours: { marginVertical: 5 },
  note: { fontStyle: "italic" },
  buttonsRow: { flexDirection: "row", marginTop: 10, gap: 20 },
  actionBtn: { fontWeight: "600", fontSize: 16 },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    width: "80%",
    padding: 20,
    borderRadius: 10,
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  filterModalContent: {
    width: "80%",
    padding: 25,
    borderRadius: 15,
    alignItems: "center",
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  filterTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  filterButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
  },
  filterButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
  dateRow: {
  flexDirection: "row",
  alignItems: "center",
  marginBottom: 10,
},

});
