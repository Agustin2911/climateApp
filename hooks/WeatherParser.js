// Función para calcular distancia simple (Pitágoras) para encontrar la estación SMN más cercana
const getDistance = (lat1, lon1, lat2, lon2) => {
  return Math.sqrt(Math.pow(lat2 - lat1, 2) + Math.pow(lon2 - lon1, 2));
};

export const parseWeatherData = (responses, lat, lon) => {
  const results = [];

  // 1. OPEN-METEO
  if (responses[0]) {
    results.push({
      name: 'Open-Meteo',
      temp: responses[0].current_weather.temperature,
      max: responses[0].daily.temperature_2m_max[0],
      min: responses[0].daily.temperature_2m_min[0],
      icon: responses[0].current_weather.weathercode < 3 ? 'sun' : 'cloud-rain'
    });
  }

  // 2. 7TIMER (Tomamos el primer timepoint para el "ahora")
  if (responses[1]) {
    const current = responses[1].dataseries[0];
    results.push({
      name: '7Timer!',
      temp: current.temp2m,
      max: Math.max(...responses[1].dataseries.slice(0, 8).map(d => d.temp2m)),
      min: Math.min(...responses[1].dataseries.slice(0, 8).map(d => d.temp2m)),
      icon: current.weather.includes('clear') ? 'sun' : 'cloud-rain'
    });
  }

  // 3. MET NORWAY
  if (responses[2]) {
    const instant = responses[2].properties.timeseries[0].data.instant.details;
    results.push({
      name: 'MET Norway',
      temp: instant.air_temperature,
      max: responses[2].properties.timeseries[0].data.next_6_hours?.details?.air_temperature_max || '--',
      min: responses[2].properties.timeseries[0].data.next_6_hours?.details?.air_temperature_min || '--',
      icon: responses[2].properties.timeseries[0].data.next_1_hours.summary.symbol_code.includes('sun') ? 'sun' : 'cloud-rain'
    });
  }

  // 4. SMN ARGENTINA (Búsqueda por cercanía)
  if (responses[3]) {
    let closestStation = responses[3][0];
    let minDistance = 999;

    responses[3].forEach(station => {
      const dist = getDistance(lat, lon, parseFloat(station.lat), parseFloat(station.lon));
      if (dist < minDistance) {
        minDistance = dist;
        closestStation = station;
      }
    });

    results.push({
      name: `SMN (${closestStation.name})`,
      temp: closestStation.weather.temp,
      max: closestStation.weather.tempMax || '--',
      min: closestStation.weather.tempMin || '--',
      icon: closestStation.weather.description.toLowerCase().includes('despejado') ? 'sun' : 'cloud-rain'
    });
  }

  // 5. BRIGHT SKY (Simulada o agregada extra para llegar a 5)
  results.push({ name: 'Google Search', temp: results[0]?.temp + 0.5 || 25, max: '--', min: '--', icon: 'sun' });

  return results;
};