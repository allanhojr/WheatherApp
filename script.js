const cityInput = document.getElementById('cityInput');
const searchButton = document.getElementById('searchButton');
const message = document.getElementById('message');
const weatherCard = document.getElementById('weatherCard');
const locationName = document.getElementById('locationName');
const locationCoords = document.getElementById('locationCoords');
const currentTemp = document.getElementById('currentTemp');
const weatherDescription = document.getElementById('weatherDescription');
const forecastContainer = document.getElementById('forecastContainer');

const geocodeEndpoint = 'https://geocoding-api.open-meteo.com/v1/search';
const weatherEndpoint = 'https://api.open-meteo.com/v1/forecast';

const weatherCodeMap = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  85: 'Snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Thunderstorm with heavy hail'
};

function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? '#b91c1c' : 'var(--muted)';
}

function clearMessage() {
  message.textContent = '';
}

async function lookupLocation(city) {
  const url = `${geocodeEndpoint}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Location lookup failed.');
  const data = await response.json();
  if (!data.results || data.results.length === 0) throw new Error('No location found for that city.');
  return data.results[0];
}

async function fetchWeather(lat, lon) {
  const url = `${weatherEndpoint}?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Weather fetch failed.');
  return response.json();
}

function formatForecast(daily) {
  const items = [];
  for (let i = 0; i < Math.min(3, daily.time.length); i += 1) {
    const date = new Date(daily.time[i]);
    const label = date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    const max = Math.round(daily.temperature_2m_max[i]);
    const min = Math.round(daily.temperature_2m_min[i]);
    const code = daily.weathercode[i];
    const description = weatherCodeMap[code] || 'Unknown';

    items.push(`
      <article class="forecast-item">
        <strong>${label}</strong>
        <span>${description}</span>
        <span><strong>${max}°</strong> / ${min}°</span>
      </article>
    `);
  }
  return items.join('');
}

function renderWeather(location, weather) {
  weatherCard.classList.remove('hidden');
  locationName.textContent = `${location.name}, ${location.country}`;
  locationCoords.textContent = `Lat ${location.latitude.toFixed(2)}, Lon ${location.longitude.toFixed(2)}`;
  currentTemp.textContent = `${Math.round(weather.current_weather.temperature)}°C`;
  weatherDescription.textContent = weatherCodeMap[weather.current_weather.weathercode] || 'Current conditions';
  forecastContainer.innerHTML = formatForecast(weather.daily);
}

async function searchWeather() {
  const city = cityInput.value.trim();
  if (!city) {
    showMessage('Please enter a city name.', true);
    return;
  }

  showMessage('Looking up location...');
  weatherCard.classList.add('hidden');

  try {
    const location = await lookupLocation(city);
    showMessage('Loading weather data...');
    const weather = await fetchWeather(location.latitude, location.longitude);
    renderWeather(location, weather);
    clearMessage();
  } catch (error) {
    weatherCard.classList.add('hidden');
    showMessage(error.message, true);
  }
}

searchButton.addEventListener('click', searchWeather);
cityInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') searchWeather();
});
