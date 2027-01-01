// Find the page elements by their id
const cityInput = document.getElementById("city"); // typing box
const searchBtn = document.getElementById("searchBtn"); // button
const cityName = document.getElementById("cityName"); // city name
const temp = document.getElementById("temp"); // temperature
const condition = document.getElementById("condition"); // condition
const details = document.getElementById("details"); // humidity and wind

// Turn the weather code (a number) into words
function describe(code) {
    if (code === 0) return "Clear sky";
    if (code <= 3) return "Cloudy";
    if (code <= 48) return "Fog";
    if (code <= 67) return "Rain or drizzle";
    if (code <= 77) return "Snow";
    if (code <= 82) return "Rain showers";
    if (code <= 86) return "Snow showers";
    return "Thunderstorm";
}

// Clear old results and show a message
function showMessage(text) {
    cityName.textContent = "Your city";
    temp.textContent = "--°C";
    details.textContent = "";
    condition.textContent = text;
}

// Main work. "async" means it can wait for the internet
async function getWeather() {
    const city = cityInput.value.trim(); // read the typed city
    if (!city) return showMessage("Please enter a city name");
    showMessage("Loading...");

    try { // try this; if it fails, go to catch
        // 1. Find the city's position on the map
        const geoRes = await fetch(
            "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" + encodeURIComponent(city)
        );
        if (!geoRes.ok) throw new Error("Location request failed");
        const geo = await geoRes.json(); // turn the reply into usable data
        if (!geo.results) return showMessage("City not found. Check the spelling.");
        const place = geo.results[0]; // first match

        // 2. Get the weather for that position
        const res = await fetch(
            "https://api.open-meteo.com/v1/forecast?latitude=" + place.latitude +
            "&longitude=" + place.longitude +
            "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m"
        );
        if (!res.ok) throw new Error("Weather request failed");
        const now = (await res.json()).current;

        // 3. Show it on the page
        cityName.textContent = place.name + ", " + place.country;
        temp.textContent = Math.round(now.temperature_2m) + "°C";
        condition.textContent = describe(now.weather_code);
        details.textContent =
            "Humidity " + now.relative_humidity_2m + "%, wind " + now.wind_speed_10m + " km/h";
    } catch (error) {
        showMessage("Could not get the weather. Check your internet.");
    }
}

// Run getWeather on button click or the Enter key
searchBtn.addEventListener("click", getWeather);
cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") getWeather();
});