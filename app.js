// Constants for API Configuration
const API_KEY = '8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d'; // <-- Paste your 32-character active API key here
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// DOM Elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const weatherDashboard = document.getElementById('weather-dashboard');
const loadingSpinner = document.getElementById('loading-spinner');
const errorMessage = document.getElementById('error-message');

// Event Listeners
searchBtn.addEventListener('click', handleSearch);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});

/**
 * Main Controller Function for handling search intent
 */
async function handleSearch() {
    const query = cityInput.value.trim();
    if (!query) return;

    // Reset UI state for a new request execution
    showLoading(true);
    hideError();
    hideDashboard();

    try {
        const weatherData = await fetchWeatherData(query);
        renderWeather(weatherData);
    } catch (error) {
        // Intercepts thrown errors and cleanly maps them to UI warning cards
        showError(error.message);
    } finally {
        // CRUCIAL: The finally block ALWAYS runs, ensuring the UI unlocks 
        // and clears the loading state even if the API key or network fails.
        showLoading(false);
    }
}

/**
 * Asynchronous Network Request using Fetch API and async/await
 */
async function fetchWeatherData(city) {
    const targetUrl = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

    let response;
    // 1. Structural network-level error catching (e.g. Offline)
    try {
        response = await fetch(targetUrl);
    } catch (netError) {
        throw new Error("Network error. Please check your internet connection.");
    }

    // 2. HTTP response-level status verification (e.g. 404, 401)
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error(`City "${city}" not found. Please try again.`);
        } else if (response.status === 401) {
            throw new Error("Invalid API Key. Please check your OpenWeatherMap configuration.");
        } else {
            throw new Error(`Server error: Status code ${response.status}`);
        }
    }

    // 3. Extract JSON map
    return await response.json();
}

/**
 * Parses and dynamically renders the complex nested JSON response
 */
function renderWeather(data) {
    // Elegant ES6 Deep Object Destructuring of the nested JSON structure
    const {
        name,
        sys: { country },
        main: { temp, humidity, pressure },
        wind: { speed },
        weather: [weatherDetails] // Extracts the first element of the weather array
    } = data;

    // Direct DOM manipulation mapping
    document.getElementById('location-name').textContent = `${name}, ${country}`;
    document.getElementById('temperature').textContent = `${Math.round(temp)}°C`;
    document.getElementById('weather-description').textContent = weatherDetails.description;
    document.getElementById('humidity-val').textContent = `${humidity}%`;
    document.getElementById('wind-val').textContent = `${speed} m/s`;
    document.getElementById('pressure-val').textContent = `${pressure} hPa`;

    // Fetch matching dynamic weather icon asset
    const iconUrl = `https://openweathermap.org/img/wn/${weatherDetails.icon}@2x.png`;
    const iconImg = document.getElementById('weather-icon');
    iconImg.src = iconUrl;
    iconImg.alt = weatherDetails.description;

    // Reveal populated elements
    weatherDashboard.classList.remove('hidden');
}

// UI Display Helper Utility Functions
function showLoading(isLoading) {
    if (isLoading) {
        loadingSpinner.classList.remove('hidden');
        searchBtn.disabled = true; // Prevents spamming clicks while loading
    } else {
        loadingSpinner.classList.add('hidden');
        searchBtn.disabled = false;
    }
}

function showError(msg) {
    errorMessage.textContent = msg;
    errorMessage.classList.remove('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}

function hideDashboard() {
    weatherDashboard.classList.add('hidden');
}