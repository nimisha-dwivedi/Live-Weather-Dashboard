
async function getWeather() {
  const city = document.getElementById("city").value.trim();
  const weatherDiv = document.getElementById("weather");

  if (city === "") {
    weatherDiv.innerHTML = "<p>Please enter a city name!</p>";
    return;
  }

  weatherDiv.innerHTML = "<p>Loading weather...</p>";

  try {
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );

    if (!response.ok) {
      throw new Error("Unable to fetch city data");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      throw new Error("City not found!");
    }

    const location = data.results[0];

    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`
    );

    if (!weatherResponse.ok) {
      throw new Error("Weather data unavailable");
    }

    const weatherData = await weatherResponse.json();
    const current = weatherData.current;

weatherDiv.innerHTML = `
  <h2>${location.name}, ${location.country}</h2>
  <h1>${current.temperature_2m}°C</h1>
  <p>💧 Humidity: ${current.relative_humidity_2m}%</p>
  <p>💨 Wind: ${current.wind_speed_10m} km/h</p>

  <h3 class="forecast-title">📅 5-Day Forecast</h3>

  <div class="forecast-container">
    ${weatherData.daily.time.map((day, i) => `
      <div class="forecast-card">
        <h4>${new Date(day).toLocaleDateString("en", {
          weekday: "short"
        })}</h4>
        <p>🌡️</p>
        <strong>${weatherData.daily.temperature_2m_max[i]}°</strong>
        <p>${weatherData.daily.temperature_2m_min[i]}°</p>
      </div>
    `).join("")}
  </div>
`;
  } catch (error) {
    weatherDiv.innerHTML = `<p>${error.message}</p>`;
  }
}
