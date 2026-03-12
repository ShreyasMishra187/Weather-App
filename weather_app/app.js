// ==================== CONFIGURATION ====================
const CONFIG = {
    // Get your FREE API key from: https://openweathermap.org/api
    API_KEY: '201ae1807e9c52aea54ac9b8f155c644', // IMPORTANT: Replace with your actual API key
    API_URL: 'https://api.openweathermap.org/data/2.5',
    GEO_API_URL: 'https://api.openweathermap.org/geo/1.0',
    CACHE_TIME: 10 * 60 * 1000,
    DEFAULT_LANG: 'en',
    TRANSLATIONS: {
        en: {
            searchPlaceholder: 'Search for a city...',
            errorFetch: 'Error fetching weather data. Check your API key.',
            errorLocation: 'Error getting your location',
            noResults: 'No results found',
            addedFavorite: 'Added to favorites ⭐',
            removedFavorite: 'Removed from favorites'
        },
        es: {
            searchPlaceholder: 'Buscar una ciudad...',
            errorFetch: 'Error al obtener datos meteorológicos',
            errorLocation: 'Error al obtener su ubicación',
            noResults: 'No se encontraron resultados',
            addedFavorite: 'Agregado a favoritos ⭐',
            removedFavorite: 'Eliminado de favoritos'
        },
        fr: {
            searchPlaceholder: 'Rechercher une ville...',
            errorFetch: 'Erreur lors de la récupération des données météorologiques',
            errorLocation: 'Erreur lors de la récupération de votre localisation',
            noResults: 'Aucun résultat trouvé',
            addedFavorite: 'Ajouté aux favoris ⭐',
            removedFavorite: 'Supprimé des favoris'
        },
        de: {
            searchPlaceholder: 'Stadt suchen...',
            errorFetch: 'Fehler beim Abrufen von Wetterdaten',
            errorLocation: 'Fehler beim Abrufen Ihres Standorts',
            noResults: 'Keine Ergebnisse gefunden',
            addedFavorite: 'Zu Favoriten hinzugefügt ⭐',
            removedFavorite: 'Aus Favoriten entfernt'
        },
        hi: {
            searchPlaceholder: 'शहर खोजें...',
            errorFetch: 'मौसम डेटा प्राप्त करने में त्रुटि',
            errorLocation: 'आपके स्थान को प्राप्त करने में त्रुटि',
            noResults: 'कोई परिणाम नहीं मिला',
            addedFavorite: 'पसंदीदा में जोड़ा गया ⭐',
            removedFavorite: 'पसंदीदा से हटाया गया'
        }
    }
};

// ==================== APP STATE ====================
const appState = {
    currentWeather: null,
    forecast: null,
    currentCity: null,
    tempUnit: localStorage.getItem('tempUnit') || 'C',
    language: localStorage.getItem('language') || 'en',
    favorites: JSON.parse(localStorage.getItem('favorites')) || [],
    searchHistory: JSON.parse(localStorage.getItem('searchHistory')) || [],
    isDarkMode: localStorage.getItem('isDarkMode') === 'true',
    notificationsEnabled: localStorage.getItem('notifications') === 'true'
};

// ==================== DOM ELEMENTS ====================
const elements = {
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    geolocationBtn: document.getElementById('geolocationBtn'),
    suggestions: document.getElementById('suggestions'),
    
    themeToggle: document.getElementById('themeToggle'),
    settingsBtn: document.getElementById('settingsBtn'),
    settingsModal: document.getElementById('settingsModal'),
    closeModal: document.getElementById('closeModal'),
    celsiusBtn: document.getElementById('celsiusBtn'),
    fahrenheitBtn: document.getElementById('fahrenheitBtn'),
    languageSelect: document.getElementById('languageSelect'),
    notificationsToggle: document.getElementById('notificationsToggle'),
    
    currentWeatherSection: document.getElementById('currentWeatherSection'),
    forecastSection: document.getElementById('forecastSection'),
    favoritesSection: document.getElementById('favoritesSection'),
    historySection: document.getElementById('historySection'),
    alertsSection: document.getElementById('alertsSection'),
    
    cityName: document.getElementById('cityName'),
    date: document.getElementById('date'),
    weatherIcon: document.getElementById('weatherIcon'),
    temperature: document.getElementById('temperature'),
    weatherDescription: document.getElementById('weatherDescription'),
    humidity: document.getElementById('humidity'),
    windSpeed: document.getElementById('windSpeed'),
    feelsLike: document.getElementById('feelsLike'),
    visibility: document.getElementById('visibility'),
    pressure: document.getElementById('pressure'),
    uvIndex: document.getElementById('uvIndex'),
    favoriteBtn: document.getElementById('favoriteBtn'),
    
    forecastContainer: document.getElementById('forecastContainer'),
    favoritesList: document.getElementById('favoritesList'),
    historyList: document.getElementById('historyList'),
    alertsList: document.getElementById('alertsList'),
    
    errorMessage: document.getElementById('errorMessage'),
    loadingSpinner: document.getElementById('loadingSpinner')
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌤️ Weather App Initializing...');
    initializeApp();
});

function initializeApp() {
    applyTheme();
    setupEventListeners();
    loadUserPreferences();
    
    // Check if API key is set
    if (CONFIG.API_KEY === 'YOUR_API_KEY_HERE') {
        showError('⚠️ API Key not configured! Get one from https://openweathermap.org/api', 'warning');
        showLoadingSpinner(false);
        return;
    }
    
    const lastCity = localStorage.getItem('lastCity');
    if (lastCity) {
        fetchWeatherByCity(lastCity);
    } else {
        getUserLocation();
    }
}

// ==================== EVENT LISTENERS ====================
function setupEventListeners() {
    elements.searchBtn.addEventListener('click', handleSearch);
    elements.searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    elements.searchInput.addEventListener('input', handleSearchInput);
    elements.geolocationBtn.addEventListener('click', getUserLocation);
    
    elements.themeToggle.addEventListener('click', toggleTheme);
    elements.settingsBtn.addEventListener('click', openSettings);
    elements.closeModal.addEventListener('click', closeSettings);
    elements.celsiusBtn.addEventListener('click', () => setTempUnit('C'));
    elements.fahrenheitBtn.addEventListener('click', () => setTempUnit('F'));
    elements.languageSelect.addEventListener('change', (e) => setLanguage(e.target.value));
    elements.notificationsToggle.addEventListener('change', (e) => {
        appState.notificationsEnabled = e.target.checked;
        localStorage.setItem('notifications', appState.notificationsEnabled);
    });
    
    elements.favoriteBtn?.addEventListener('click', toggleFavorite);
    
    elements.settingsModal.addEventListener('click', (e) => {
        if (e.target === elements.settingsModal) closeSettings();
    });
}

// ==================== SEARCH FUNCTIONALITY ====================
function handleSearch() {
    const city = elements.searchInput.value.trim();
    if (city) {
        fetchWeatherByCity(city);
        elements.suggestions.classList.add('hidden');
    }
}

function handleSearchInput(e) {
    const query = e.target.value.trim();
    if (query.length > 2) {
        getSearchSuggestions(query);
    } else {
        elements.suggestions.classList.add('hidden');
    }
}

async function getSearchSuggestions(query) {
    try {
        const response = await fetch(
            `${CONFIG.GEO_API_URL}/direct?q=${query}&limit=5&appid=${CONFIG.API_KEY}`
        );
        
        if (!response.ok) throw new Error('API Error');
        
        const data = await response.json();

        if (data.length === 0) {
            elements.suggestions.classList.add('hidden');
            return;
        }

        const suggestionsHTML = data
            .map(city => `<li data-lat="${city.lat}" data-lon="${city.lon}">${city.name}${city.state ? ', ' + city.state : ''}, ${city.country}</li>`)
            .join('');

        elements.suggestions.innerHTML = suggestionsHTML;
        elements.suggestions.classList.remove('hidden');

        document.querySelectorAll('.suggestions li').forEach(li => {
            li.addEventListener('click', () => {
                const lat = li.dataset.lat;
                const lon = li.dataset.lon;
                elements.searchInput.value = li.textContent;
                fetchWeatherByCoordinates(lat, lon);
                elements.suggestions.classList.add('hidden');
            });
        });
    } catch (error) {
        console.error('Search error:', error);
    }
}

// ==================== GEOLOCATION ====================
function getUserLocation() {
    if (!navigator.geolocation) {
        showError('Geolocation not supported');
        return;
    }

    showLoadingSpinner(true);
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            fetchWeatherByCoordinates(latitude, longitude);
        },
        (error) => {
            showError('Could not get your location. Please search manually.');
            console.error('Geolocation error:', error);
            showLoadingSpinner(false);
        }
    );
}

// ==================== API CALLS ====================
async function fetchWeatherByCity(city) {
    showLoadingSpinner(true);
    try {
        const geoResponse = await fetch(
            `${CONFIG.GEO_API_URL}/direct?q=${city}&limit=1&appid=${CONFIG.API_KEY}`
        );
        
        if (!geoResponse.ok) throw new Error('City not found');
        
        const geoData = await geoResponse.json();

        if (!geoData.length) {
            showError(`City not found: ${city}`);
            showLoadingSpinner(false);
            return;
        }

        const { lat, lon, name } = geoData[0];
        await fetchWeatherByCoordinates(lat, lon);
        addToHistory(name);
        localStorage.setItem('lastCity', name);
    } catch (error) {
        showError('Error fetching city. Please check the name and try again.');
        console.error('Error:', error);
        showLoadingSpinner(false);
    }
}

async function fetchWeatherByCoordinates(lat, lon) {
    showLoadingSpinner(true);
    try {
        // Current weather
        const weatherRes = await fetch(
            `${CONFIG.API_URL}/weather?lat=${lat}&lon=${lon}&appid=${CONFIG.API_KEY}&units=metric`
        );
        
        if (!weatherRes.ok) throw new Error('Weather API error');
        const currentData = await weatherRes.json();

        // Forecast
        const forecastRes = await fetch(
            `${CONFIG.API_URL}/forecast?lat=${lat}&lon=${lon}&appid=${CONFIG.API_KEY}&units=metric`
        );
        const forecastData = await forecastRes.json();

        // UV Index
        const uvRes = await fetch(
            `${CONFIG.API_URL}/uvi?lat=${lat}&lon=${lon}&appid=${CONFIG.API_KEY}`
        );
        const uvData = await uvRes.json();

        appState.currentWeather = currentData;
        appState.currentWeather.uvi = uvData.value;
        appState.forecast = forecastData;
        appState.currentCity = currentData.name;

        displayWeather();
        showLoadingSpinner(false);
    } catch (error) {
        showError('Failed to fetch weather. Check your API key and internet connection.');
        console.error('API Error:', error);
        showLoadingSpinner(false);
    }
}

// ==================== DISPLAY FUNCTIONS ====================
function displayWeather() {
    if (!appState.currentWeather) return;

    const weather = appState.currentWeather;
    const temp = convertTemperature(weather.main.temp);
    const feelsLike = convertTemperature(weather.main.feels_like);

    // Update city info
    elements.cityName.textContent = `${weather.name}, ${weather.sys.country}`;
    elements.date.textContent = new Date().toLocaleDateString(appState.language, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    // Weather display
    elements.weatherIcon.src = `https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`;
    elements.weatherIcon.alt = weather.weather[0].main;
    elements.temperature.textContent = Math.round(temp);
    elements.weatherDescription.textContent = weather.weather[0].description;
    
    // Details
    elements.humidity.textContent = `${weather.main.humidity}%`;
    elements.windSpeed.textContent = `${(weather.wind.speed * 3.6).toFixed(1)} km/h`;
    elements.feelsLike.textContent = `${Math.round(feelsLike)}°`;
    elements.visibility.textContent = `${(weather.visibility / 1000).toFixed(1)} km`;
    elements.pressure.textContent = `${weather.main.pressure} hPa`;
    elements.uvIndex.textContent = Math.round(appState.currentWeather.uvi || 0);

    updateFavoriteButton();
    displayForecast();
    displayHistory();
    displayFavorites();
    checkWeatherAlerts(weather);

    // Show sections
    elements.currentWeatherSection.classList.remove('hidden');
    elements.forecastSection.classList.remove('hidden');
    elements.historySection.classList.remove('hidden');
    if (appState.favorites.length > 0) {
        elements.favoritesSection.classList.remove('hidden');
    }
}

function displayForecast() {
    if (!appState.forecast) return;

    const forecastList = appState.forecast.list;
    const dailyForecasts = {};

    forecastList.forEach(item => {
        const date = new Date(item.dt * 1000).toLocaleDateString();
        if (!dailyForecasts[date]) {
            dailyForecasts[date] = item;
        }
    });

    const forecastHTML = Object.values(dailyForecasts)
        .slice(1, 6)
        .map(day => {
            const date = new Date(day.dt * 1000);
            const temp = convertTemperature(day.main.temp);
            return `
                <div class="forecast-card">
                    <div class="forecast-date">${date.toLocaleDateString(appState.language, { weekday: 'short', month: 'short', day: 'numeric' })}</div>
                    <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png" alt="${day.weather[0].main}" class="forecast-icon">
                    <div class="forecast-temp">${Math.round(temp)}°</div>
                    <div class="forecast-description">${day.weather[0].description}</div>
                </div>
            `;
        })
        .join('');

    elements.forecastContainer.innerHTML = forecastHTML;
}

function displayHistory() {
    if (appState.searchHistory.length === 0) {
        elements.historySection.classList.add('hidden');
        return;
    }

    const historyHTML = appState.searchHistory
        .map(city => `<span class="history-item">${city}</span>`)
        .join('');

    elements.historyList.innerHTML = historyHTML;

    document.querySelectorAll('.history-item').forEach(item => {
        item.addEventListener('click', () => {
            fetchWeatherByCity(item.textContent);
        });
    });
}

function displayFavorites() {
    if (appState.favorites.length === 0) {
        elements.favoritesSection.classList.add('hidden');
        return;
    }

    const favoritesHTML = appState.favorites
        .map(fav => `
            <div class="favorite-card" data-city="${fav.name}">
                <button class="favorite-remove" data-city="${fav.name}">&times;</button>
                <div class="favorite-city-name">${fav.name}</div>
                <div class="favorite-temp">${Math.round(convertTemperature(fav.temp))}°</div>
                <div>${fav.description}</div>
            </div>
        `)
        .join('');

    elements.favoritesList.innerHTML = favoritesHTML;

    document.querySelectorAll('.favorite-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('favorite-remove')) {
                fetchWeatherByCity(card.dataset.city);
            }
        });
    });

    document.querySelectorAll('.favorite-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeFavorite(btn.dataset.city);
        });
    });
}

// ==================== FAVORITE MANAGEMENT ====================
function toggleFavorite() {
    if (!appState.currentWeather) return;

    const cityName = appState.currentWeather.name;
    const isFavorite = appState.favorites.some(fav => fav.name === cityName);

    if (isFavorite) {
        removeFavorite(cityName);
    } else {
        addFavorite();
    }
}

function addFavorite() {
    const weather = appState.currentWeather;
    const favorite = {
        name: weather.name,
        temp: weather.main.temp,
        description: weather.weather[0].description
    };

    appState.favorites.push(favorite);
    saveFavorites();
    updateFavoriteButton();
    displayFavorites();
    showError(CONFIG.TRANSLATIONS[appState.language].addedFavorite, 'success');
}

function removeFavorite(cityName) {
    appState.favorites = appState.favorites.filter(fav => fav.name !== cityName);
    saveFavorites();
    updateFavoriteButton();
    displayFavorites();
}

function updateFavoriteButton() {
    if (!appState.currentWeather) return;
    const isFavorite = appState.favorites.some(fav => fav.name === appState.currentWeather.name);
    if (isFavorite) {
        elements.favoriteBtn.textContent = '★';
        elements.favoriteBtn.classList.add('filled');
    } else {
        elements.favoriteBtn.textContent = '☆';
        elements.favoriteBtn.classList.remove('filled');
    }
}

// ==================== HISTORY ====================
function addToHistory(city) {
    appState.searchHistory = appState.searchHistory.filter(c => c !== city);
    appState.searchHistory.unshift(city);
    appState.searchHistory = appState.searchHistory.slice(0, 10);
    localStorage.setItem('searchHistory', JSON.stringify(appState.searchHistory));
}

// ==================== ALERTS ====================
function checkWeatherAlerts(weather) {
    const alerts = [];

    if (weather.main.temp > 35) {
        alerts.push('🔥 High temperature alert! Stay hydrated.');
    }
    if (weather.main.temp < -10) {
        alerts.push('❄️ Extreme cold alert! Stay warm.');
    }
    if (weather.wind.speed > 10) {
        alerts.push('💨 High wind alert! Be cautious outdoors.');
    }
    if (weather.weather[0].main === 'Rain') {
        alerts.push('🌧️ Rain expected. Carry an umbrella.');
    }

    if (alerts.length > 0) {
        elements.alertsSection.classList.remove('hidden');
        elements.alertsList.innerHTML = alerts
            .map(alert => `<div class="alert-item">${alert}</div>`)
            .join('');
    } else {
        elements.alertsSection.classList.add('hidden');
    }
}

// ==================== SETTINGS ====================
function toggleTheme() {
    appState.isDarkMode = !appState.isDarkMode;
    applyTheme();
    localStorage.setItem('isDarkMode', appState.isDarkMode);
}

function applyTheme() {
    if (appState.isDarkMode) {
        document.body.classList.add('dark-mode');
        elements.themeToggle.textContent = '☀️';
    } else {
        document.body.classList.remove('dark-mode');
        elements.themeToggle.textContent = '🌙';
    }
}

function openSettings() {
    elements.settingsModal.classList.remove('hidden');
    elements.languageSelect.value = appState.language;
    elements.notificationsToggle.checked = appState.notificationsEnabled;

    if (appState.tempUnit === 'F') {
        elements.celsiusBtn.classList.remove('active');
        elements.fahrenheitBtn.classList.add('active');
    } else {
        elements.celsiusBtn.classList.add('active');
        elements.fahrenheitBtn.classList.remove('active');
    }
}

function closeSettings() {
    elements.settingsModal.classList.add('hidden');
}

function setTempUnit(unit) {
    appState.tempUnit = unit;
    localStorage.setItem('tempUnit', unit);

    if (unit === 'F') {
        elements.celsiusBtn.classList.remove('active');
        elements.fahrenheitBtn.classList.add('active');
    } else {
        elements.celsiusBtn.classList.add('active');
        elements.fahrenheitBtn.classList.remove('active');
    }

    if (appState.currentWeather) {
        displayWeather();
    }
}

function setLanguage(lang) {
    appState.language = lang;
    localStorage.setItem('language', lang);
    elements.searchInput.placeholder = CONFIG.TRANSLATIONS[lang].searchPlaceholder;
    
    if (appState.currentWeather) {
        displayWeather();
    }
}

function loadUserPreferences() {
    elements.searchInput.placeholder = CONFIG.TRANSLATIONS[appState.language].searchPlaceholder;
    
    if (appState.isDarkMode) {
        document.body.classList.add('dark-mode');
    }

    if (appState.notificationsEnabled && 'Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// ==================== UTILITIES ====================
function convertTemperature(celsius) {
    return appState.tempUnit === 'F' ? (celsius * 9/5) + 32 : celsius;
}

function saveFavorites() {
    localStorage.setItem('favorites', JSON.stringify(appState.favorites));
}

function showError(message, type = 'error') {
    elements.errorMessage.textContent = message;
    elements.errorMessage.classList.remove('hidden');

    if (type === 'success') {
        elements.errorMessage.style.background = 'linear-gradient(135deg, #51cf66 0%, #69db7c 100%)';
    } else if (type === 'warning') {
        elements.errorMessage.style.background = 'linear-gradient(135deg, #ffd93d 0%, #ffed4e 100%)';
        elements.errorMessage.style.color = '#333';
    } else {
        elements.errorMessage.style.background = 'linear-gradient(135deg, #ff6b6b 0%, #ff8787 100%)';
    }

    setTimeout(() => {
        elements.errorMessage.classList.add('hidden');
    }, 5000);
}

function showLoadingSpinner(show) {
    if (show) {
        elements.loadingSpinner.classList.remove('hidden');
    } else {
        elements.loadingSpinner.classList.add('hidden');
    }
}