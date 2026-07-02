import { MapPin, Sun } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MapView from 'react-native-maps';
import { WeatherCard } from '../../components/WeatherCard';
import { parseWeatherData } from '../../hooks/WeatherParser';

export default function App() {
  const [coords, setCoords] = useState({ lat: -34.72, lon: -58.25 });
  const [cityName, setCityName] = useState('CARGANDO...');
  const [weatherList, setWeatherList] = useState([]);
  const [avgTemp, setAvgTemp] = useState(0);
  const [loading, setLoading] = useState(true);
  const [mapVisible, setMapVisible] = useState(false);

  const getCityName = async (lat, lon) => {
    try {
      // Nominatim REQUIERE un User-Agent o te bloquea tras el primer fetch
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
        {
          headers: {
            'User-Agent': 'MiAppClimaReactNative/1.0 (contacto@ejemplo.com)',
          },
        }
      );
      const data = await res.json();
      const city = data.address.city || data.address.town || data.address.suburb || data.address.village || 'ZONA RURAL';
      setCityName(city.toUpperCase());
    } catch (e) {
      console.log("Error en Geocoding:", e);
      // Solo cambiamos a genérico si cityName está vacío
      if(!cityName) setCityName('UBICACIÓN SELECCIONADA');
    }
  };

  const fetchData = async () => {
    setLoading(true);
    // Llamamos a la ciudad primero
    await getCityName(coords.lat, coords.lon);
    try {
      const urls = [
        `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto`,
        `http://www.7timer.info/bin/api.pl?lon=${coords.lon}&lat=${coords.lat}&product=civil&output=json`,
        `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${coords.lat}&lon=${coords.lon}`,
        `https://ws.smn.gob.ar/map_items/weather`
      ];

      const responses = await Promise.all(
        urls.map(u => fetch(u, { headers: { 'User-Agent': 'MiAppClima/1.0' } }).then(r => r.json()))
      );

      const parsed = parseWeatherData(responses, coords.lat, coords.lon);
      setWeatherList(parsed);
      
      const total = parsed.reduce((acc, curr) => acc + curr.temp, 0);
      setAvgTemp(Math.round(total / parsed.length));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [coords]);

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER: Con más aire para la barra de estado */}
      <View style={styles.header}>
        <View style={{ width: 24 }} /> 
       
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
        <TouchableOpacity 
          style={styles.cityContainer} 
          onPress={() => setMapVisible(true)}
          activeOpacity={0.7}
        >
          <Text 
            style={styles.cityName}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.5}
          >
            {cityName}
          </Text>
          <MapPin color="white" size={16} style={{ marginLeft: 6, opacity: 0.6 }} />
        </TouchableOpacity>

        {/* Contenedor de temperatura para centrado óptico */}
        <View style={styles.tempWrapper}>
          <Text style={styles.tempLarge}>{loading ? '--' : avgTemp}</Text>
          <Text style={styles.degreeSymbol}>°</Text>
        </View>
        
        <View style={styles.conditionContainer}>
          <Text style={styles.conditionText}>PROMEDIO (5 APIs)</Text>
          <Text style={styles.highLow}>MAX: {Math.round(avgTemp + 2)}° / MIN: {Math.round(avgTemp - 3)}°</Text>
        </View>

        <View style={styles.mainIconContainer}>
          <Sun color="#FFD700" size={160} strokeWidth={1} />
        </View>
      </View>

        <View style={styles.detailsCard}>
          <Text style={styles.cardTitle}>COMPARATIVA DE FUENTES</Text>
          {loading ? (
            <ActivityIndicator color="white" style={{ marginVertical: 40 }} />
          ) : (
            weatherList.map((item, i) => (
              <WeatherCard key={i} data={item} />
            ))
          )}
        </View>
      </ScrollView>

      {/* MODAL MAPA */}
      <Modal visible={mapVisible} animationType="slide">
        <View style={{ flex: 1 }}>
          <MapView 
            style={{ flex: 1 }}
            initialRegion={{
              latitude: coords.lat,
              longitude: coords.lon,
              latitudeDelta: 0.1,
              longitudeDelta: 0.1,
            }}
            onPress={(e) => {
              setCoords({
                lat: e.nativeEvent.coordinate.latitude,
                lon: e.nativeEvent.coordinate.longitude
              });
              setMapVisible(false);
            }}
          />
          <View style={styles.mapFloatingHeader}>
            <Text style={styles.mapHeaderText}>Seleccioná una nueva ubicación</Text>
          </View>
          <TouchableOpacity style={styles.btnCerrar} onPress={() => setMapVisible(false)}>
            <Text style={{ color: 'white', fontWeight: 'bold' }}>VOLVER</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#50C1FF',
    paddingTop: 40 // <--- ESTO separa el contenido de la barra de batería/señal
  },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    paddingHorizontal: 25, 
    marginBottom: 10 
  },
  hero: { alignItems: 'center' },
  cityContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: -15 
  },
  cityName: { 
    fontSize: 20, 
    fontWeight: '200', // <--- Más fino (Ultra Light)
    color: 'white', 
    letterSpacing: 3 
  },
  tempLarge: { 
    fontSize: 140, 
    fontWeight: '100', // <--- Casi un hilo, muy Apple style
    color: 'white' 
  },
  conditionContainer: { alignItems: 'center', marginTop: -20 },
  conditionText: { color: 'white', fontSize: 14, fontWeight: '400', opacity: 0.8 },
  highLow: { color: 'white', fontSize: 14, marginTop: 4, opacity: 0.6 },
  mainIconContainer: { marginVertical: 40 },
  detailsCard: { 
    backgroundColor: 'rgba(255, 255, 255, 0.15)', 
    marginHorizontal: 25, 
    borderRadius: 30, 
    padding: 20,
    marginBottom: 50
  },
  cardTitle: { color: 'white', fontSize: 10, fontWeight: '600', marginBottom: 15, opacity: 0.5, textTransform: 'uppercase', letterSpacing: 1 },
  btnCerrar: { position: 'absolute', bottom: 40, alignSelf: 'center', backgroundColor: '#111', paddingVertical: 15, paddingHorizontal: 40, borderRadius: 30 },
  mapFloatingHeader: { position: 'absolute', top: 50, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.7)', padding: 12, borderRadius: 15 },
  mapHeaderText: { color: 'white', fontSize: 14, fontWeight: '300' }
});