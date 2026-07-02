import { Cloud, CloudRain, Sun } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

export const WeatherCard = ({ data }) => {
  const Icon = data.icon === 'sun' ? Sun : data.icon === 'cloud' ? Cloud : CloudRain;
  
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Icon color="white" size={22} />
        <Text style={styles.name}>{data.name.split(' ')[0]}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.temp}>{Math.round(data.temp)}°</Text>
        <Text style={styles.minMax}>{data.max}° / {data.min}°</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255,255,255,0.2)'
  },
  left: { flexDirection: 'row', alignItems: 'center' },
  name: { color: 'white', fontSize: 16, fontWeight: '600', marginLeft: 15 },
  right: { flexDirection: 'row', alignItems: 'center' },
  temp: { color: 'white', fontSize: 16, fontWeight: 'bold', marginRight: 15 },
  minMax: { color: 'white', fontSize: 14, opacity: 0.7, width: 60, textAlign: 'right' }
});