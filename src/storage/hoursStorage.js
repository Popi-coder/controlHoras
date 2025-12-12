import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "HORAS";



export const saveHours = async (item) => {
  try {
    const data = await AsyncStorage.getItem(KEY);
    const hours = data ? JSON.parse(data) : [];
    hours.push(item);
    await AsyncStorage.setItem(KEY, JSON.stringify(hours));
  } catch (error) {
    console.log("Error guardando horas:", error);
  }
};

export const getAllHours = async () => {
  try {
    const data = await AsyncStorage.getItem(KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.log("Error cargando horas:", error);
    return [];
  }
};
export const saveAllHours = async (data) => {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(data));
  } catch (error) {
    console.log("Error guardando todos los registros:", error);
  }
};
