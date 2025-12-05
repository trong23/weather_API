document.addEventListener('DOMContentLoaded', () => {
    // --- Constants and DOM Elements ---
    const API_URL = 'weather_api.php';
    const UPDATE_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

    const elements = {
        loadingIndicator: document.getElementById('loading-indicator'),
        errorBox: document.getElementById('error-box'),
        errorMessage: document.getElementById('error-message'),
        weatherWidget: document.getElementById('weather-widget'),
        searchForm: document.getElementById('search-form'),
        cityInput: document.getElementById('city-input'),
        cityName: document.getElementById('city-name'),
        currentTime: document.getElementById('current-time'),
        currentTemp: document.getElementById('current-temp'),
        description: document.getElementById('description'),
        weatherIcon: document.getElementById('weather-icon'),
        hourlyForecast: document.getElementById('hourly-forecast'),
        scrollLeftBtn: document.getElementById('scroll-left-btn'),
        scrollRightBtn: document.getElementById('scroll-right-btn'),
        dailyForecast: document.getElementById('daily-forecast'),
        // Thêm các element mới
        humidity: document.getElementById('humidity'),
        windSpeed: document.getElementById('wind-speed'),
        windDirection: document.getElementById('wind-direction'),
        pressure: document.getElementById('pressure'),
        visibility: document.getElementById('visibility'),
        aqiCard: document.getElementById('aqi-card'),
        aqiIndex: document.getElementById('aqi-index'),
        aqiDescription: document.getElementById('aqi-description'),
        pm25: document.getElementById('pm2-5'),
        pm10: document.getElementById('pm10'),
        // Các thẻ mới
        weatherSummary: document.getElementById('weather-summary'),
        uvIndex: document.getElementById('uv-index'),
        uvRecommendation: document.getElementById('uv-recommendation'),
        uvBar: document.getElementById('uv-bar'),
        dewPoint: document.getElementById('dew-point'),
        dewPointStatus: document.getElementById('dew-point-status'),
        windNeedle: document.getElementById('wind-needle'),

    };

    let fetchInterval;

    // --- Core Functions ---

    /**
     * Fetches weather data from the backend API for a given city.
     * @param {string} city The city to fetch weather for.
     */
    const fetchWeather = async (city) => {
        showLoading();
        try {
            const response = await fetch(`${API_URL}?city=${encodeURIComponent(city)}`);
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();
            if (data.success === false) {
                throw new Error(data.message);
            }

            renderWeatherData(data); // Dữ liệu từ API của bạn có cấu trúc { success: true, current: {...}, ... }
            // Lưu thành phố đã tìm kiếm thành công
            localStorage.setItem('lastCity', city);

            hideLoading();

        } catch (error) {
            console.error("Fetch Error:", error);
            showError(error.message);
        }
    };

    /**
     * Renders the fetched weather data into the DOM.
     * @param {object} data The weather data object from the API.
     */
    const renderWeatherData = (data) => {
        const current = data.current;
        const aqi = data.aqi;

        // Render current weather
        elements.cityName.innerHTML = `${current.city_name}, <span class="font-bold">${current.country}</span>`;
        elements.currentTemp.innerHTML = `${current.temp}&deg;`;
        elements.description.textContent = current.description;
        elements.weatherIcon.src = `https://openweathermap.org/img/wn/${current.icon}@4x.png`;
        elements.weatherIcon.alt = current.description;

        // Hiển thị các thông số chi tiết
        elements.humidity.textContent = `${current.humidity}%`;
        elements.windSpeed.textContent = `${current.wind_speed} m/s`;
        elements.windDirection.textContent = current.wind_direction;
        elements.pressure.textContent = `${current.pressure} hPa`;
        elements.visibility.textContent = `${current.visibility} km`;

        // Render dữ liệu cho các thẻ mới
        elements.weatherSummary.textContent = current.summary;
        renderUvIndex(current.uv_index);
        renderDewPoint(current.dew_point);
        renderWindCompass(current.wind_deg_raw);

        // Hiển thị chỉ số chất lượng không khí (AQI)
        if (aqi) {
            elements.aqiCard.classList.remove('hidden');
            elements.aqiIndex.textContent = aqi.aqi_index;
            elements.aqiDescription.textContent = aqi.aqi_description;
            elements.pm25.textContent = aqi.pm2_5;
            elements.pm10.textContent = aqi.pm10;
            elements.aqiDescription.className = `text-xl font-bold ${getAqiColorClass(aqi.aqi_index)}`;
        } else {
            elements.aqiCard.classList.add('hidden');
        }

        renderHourlyChart(data.hourly); // Thay thế bằng hàm vẽ biểu đồ
        setupHourlyScroll(); // Thiết lập nút cuộn sau khi render
        
        // Render daily forecast with icons
        elements.dailyForecast.innerHTML = data.daily.map(day => {
            // Dịch condition sang icon code
            const iconCode = getWeatherIconCode(day.condition);
            return `
            <div class="daily-item grid grid-cols-3 items-center p-2 rounded-lg gap-4">
                <span class="font-medium text-left">${day.day.toUpperCase()}</span>
                <div class="flex justify-center items-center" title="${day.condition}">
                    ${getWeatherIconSVG(iconCode)}
                </div>
                <span class="font-medium text-right">${day.max}&deg; / ${day.min}&deg;</span>
            </div>
        `}).join('');
    };

    /**
     * Trả về mã SVG cho biểu tượng thời tiết dựa trên mã từ API OpenWeatherMap.
     * @param {string} iconCode - Mã biểu tượng từ API (ví dụ: '01d', '10n').
     * @returns {string} - Chuỗi HTML của biểu tượng SVG.
     */
    const getWeatherIconSVG = (iconCode) => {
        const icons = {
            // Trời quang (Nắng / Trăng)
            '01d': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M32 14.75a2.25 2.25 0 0 1-2.25-2.25V4.5a2.25 2.25 0 0 1 4.5 0v8A2.25 2.25 0 0 1 32 14.75zM32 59.5a2.25 2.25 0 0 1-2.25-2.25v-8a2.25 2.25 0 0 1 4.5 0v8A2.25 2.25 0 0 1 32 59.5zM14.75 32a2.25 2.25 0 0 1-2.25-2.25h-8a2.25 2.25 0 0 1 0-4.5h8a2.25 2.25 0 0 1 0 4.5h-5.75zM59.5 32a2.25 2.25 0 0 1-2.25-2.25h-8a2.25 2.25 0 0 1 0-4.5h8a2.25 2.25 0 0 1 0 4.5H59.5zM19.86 19.86a2.25 2.25 0 0 1-3.18 0l-5.66-5.66a2.25 2.25 0 1 1 3.18-3.18l5.66 5.66a2.25 2.25 0 0 1 0 3.18zM52.8 52.8a2.25 2.25 0 0 1-3.18 0l-5.66-5.66a2.25 2.25 0 1 1 3.18-3.18l5.66 5.66a2.25 2.25 0 0 1 0 3.18zM19.86 44.14a2.25 2.25 0 0 1 0-3.18l5.66-5.66a2.25 2.25 0 1 1 3.18 3.18l-5.66 5.66a2.25 2.25 0 0 1-3.18 0zM49.62 19.86a2.25 2.25 0 0 1 0-3.18l5.66-5.66a2.25 2.25 0 1 1 3.18 3.18l-5.66 5.66a2.25 2.25 0 0 1-3.18 0z" fill="#fcd34d"/><circle cx="32" cy="32" r="12" fill="#fcd34d"/></svg>`,
            '01n': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M32.01 46.66A14.66 14.66 0 0 1 17.35 32a14.66 14.66 0 0 1 26.1-10.59 12.15 12.15 0 0 0-10.5 25.25z" fill="#c1c9d3"/><path d="M32.01 46.66a14.66 14.66 0 0 1 11.45-25.25 12.15 12.15 0 0 0-10.5 25.25z" fill="#e6eaf0"/></svg>`,
            // Ít mây
            '02d': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M46.5 31.5h-.32a10.49 10.49 0 0 0-19.11-8.43A11.49 11.49 0 0 0 14.5 39.5h32a9.49 9.49 0 0 0 .5-19.09 9.52 9.52 0 0 0-.5 11.09z" fill="#e6eaf0"/><path d="M31.5 23.07a10.49 10.49 0 0 1 10.27 12.02 9.52 9.52 0 0 1-11.27 5.4 11.49 11.49 0 0 1-11.5-11.49 11.4 11.4 0 0 1 11.49-11.49 10.38 10.38 0 0 1 1.01.06z" fill="#c1c9d3"/><circle cx="30" cy="22" r="7" fill="#fcd34d"/></svg>`,
            '02n': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M46.5 31.5h-.32a10.49 10.49 0 0 0-19.11-8.43A11.49 11.49 0 0 0 14.5 39.5h32a9.49 9.49 0 0 0 .5-19.09 9.52 9.52 0 0 0-.5 11.09z" fill="#e6eaf0"/><path d="M31.5 23.07a10.49 10.49 0 0 1 10.27 12.02 9.52 9.52 0 0 1-11.27 5.4 11.49 11.49 0 0 1-11.5-11.49 11.4 11.4 0 0 1 11.49-11.49 10.38 10.38 0 0 1 1.01.06z" fill="#c1c9d3"/><path d="M28.5 41.5a10.16 10.16 0 0 1-10.11-9.43 10.16 10.16 0 0 1 17.89-6.33 8.47 8.47 0 0 0-7.33 15.76z" fill="#c1c9d3"/><path d="M28.5 41.5a10.16 10.16 0 0 1 8.89-15.76 8.47 8.47 0 0 0-7.33 15.76z" fill="#e6eaf0"/></svg>`,
            // Mây rải rác, âm u
            '03d': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M46.5 31.5h-.32a10.49 10.49 0 0 0-19.11-8.43A11.49 11.49 0 0 0 14.5 39.5h32a9.49 9.49 0 0 0 .5-19.09 9.52 9.52 0 0 0-.5 11.09z" fill="#e6eaf0"/><path d="M31.5 23.07a10.49 10.49 0 0 1 10.27 12.02 9.52 9.52 0 0 1-11.27 5.4 11.49 11.49 0 0 1-11.5-11.49 11.4 11.4 0 0 1 11.49-11.49 10.38 10.38 0 0 1 1.01.06z" fill="#c1c9d3"/></svg>`,
            '03n': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M46.5 31.5h-.32a10.49 10.49 0 0 0-19.11-8.43A11.49 11.49 0 0 0 14.5 39.5h32a9.49 9.49 0 0 0 .5-19.09 9.52 9.52 0 0 0-.5 11.09z" fill="#e6eaf0"/><path d="M31.5 23.07a10.49 10.49 0 0 1 10.27 12.02 9.52 9.52 0 0 1-11.27 5.4 11.49 11.49 0 0 1-11.5-11.49 11.4 11.4 0 0 1 11.49-11.49 10.38 10.38 0 0 1 1.01.06z" fill="#c1c9d3"/></svg>`,
            '04d': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M46.5 31.5h-.32a10.49 10.49 0 0 0-19.11-8.43A11.49 11.49 0 0 0 14.5 39.5h32a9.49 9.49 0 0 0 .5-19.09 9.52 9.52 0 0 0-.5 11.09z" fill="#c1c9d3"/><path d="M31.5 23.07a10.49 10.49 0 0 1 10.27 12.02 9.52 9.52 0 0 1-11.27 5.4 11.49 11.49 0 0 1-11.5-11.49 11.4 11.4 0 0 1 11.49-11.49 10.38 10.38 0 0 1 1.01.06z" fill="#adb5c0"/></svg>`,
            '04n': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M46.5 31.5h-.32a10.49 10.49 0 0 0-19.11-8.43A11.49 11.49 0 0 0 14.5 39.5h32a9.49 9.49 0 0 0 .5-19.09 9.52 9.52 0 0 0-.5 11.09z" fill="#c1c9d3"/><path d="M31.5 23.07a10.49 10.49 0 0 1 10.27 12.02 9.52 9.52 0 0 1-11.27 5.4 11.49 11.49 0 0 1-11.5-11.49 11.4 11.4 0 0 1 11.49-11.49 10.38 10.38 0 0 1 1.01.06z" fill="#adb5c0"/></svg>`,
            // Mưa
            '09d': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M46.5 31.5h-.32a10.49 10.49 0 0 0-19.11-8.43A11.49 11.49 0 0 0 14.5 39.5h32a9.49 9.49 0 0 0 .5-19.09 9.52 9.52 0 0 0-.5 11.09z" fill="#c1c9d3"/><path d="M31.5 23.07a10.49 10.49 0 0 1 10.27 12.02 9.52 9.52 0 0 1-11.27 5.4 11.49 11.49 0 0 1-11.5-11.49 11.4 11.4 0 0 1 11.49-11.49 10.38 10.38 0 0 1 1.01.06z" fill="#adb5c0"/><path d="M24 45.5a2 2 0 0 1-2-2v-6a2 2 0 1 1 4 0v6a2 2 0 0 1-2 2zm8 4a2 2 0 0 1-2-2v-6a2 2 0 1 1 4 0v6a2 2 0 0 1-2 2zm8-4a2 2 0 0 1-2-2v-6a2 2 0 1 1 4 0v6a2 2 0 0 1-2 2z" fill="#6b7280"/></svg>`,
            '09n': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M46.5 31.5h-.32a10.49 10.49 0 0 0-19.11-8.43A11.49 11.49 0 0 0 14.5 39.5h32a9.49 9.49 0 0 0 .5-19.09 9.52 9.52 0 0 0-.5 11.09z" fill="#c1c9d3"/><path d="M31.5 23.07a10.49 10.49 0 0 1 10.27 12.02 9.52 9.52 0 0 1-11.27 5.4 11.49 11.49 0 0 1-11.5-11.49 11.4 11.4 0 0 1 11.49-11.49 10.38 10.38 0 0 1 1.01.06z" fill="#adb5c0"/><path d="M24 45.5a2 2 0 0 1-2-2v-6a2 2 0 1 1 4 0v6a2 2 0 0 1-2 2zm8 4a2 2 0 0 1-2-2v-6a2 2 0 1 1 4 0v6a2 2 0 0 1-2 2zm8-4a2 2 0 0 1-2-2v-6a2 2 0 1 1 4 0v6a2 2 0 0 1-2 2z" fill="#6b7280"/></svg>`,
            '10d': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M46.5 31.5h-.32a10.49 10.49 0 0 0-19.11-8.43A11.49 11.49 0 0 0 14.5 39.5h32a9.49 9.49 0 0 0 .5-19.09 9.52 9.52 0 0 0-.5 11.09z" fill="#e6eaf0"/><path d="M31.5 23.07a10.49 10.49 0 0 1 10.27 12.02 9.52 9.52 0 0 1-11.27 5.4 11.49 11.49 0 0 1-11.5-11.49 11.4 11.4 0 0 1 11.49-11.49 10.38 10.38 0 0 1 1.01.06z" fill="#c1c9d3"/><circle cx="30" cy="22" r="7" fill="#fcd34d"/><path d="M24 45.5a2 2 0 0 1-2-2v-6a2 2 0 1 1 4 0v6a2 2 0 0 1-2 2zm8 4a2 2 0 0 1-2-2v-6a2 2 0 1 1 4 0v6a2 2 0 0 1-2 2zm8-4a2 2 0 0 1-2-2v-6a2 2 0 1 1 4 0v6a2 2 0 0 1-2 2z" fill="#6b7280"/></svg>`,
            '10n': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M46.5 31.5h-.32a10.49 10.49 0 0 0-19.11-8.43A11.49 11.49 0 0 0 14.5 39.5h32a9.49 9.49 0 0 0 .5-19.09 9.52 9.52 0 0 0-.5 11.09z" fill="#e6eaf0"/><path d="M31.5 23.07a10.49 10.49 0 0 1 10.27 12.02 9.52 9.52 0 0 1-11.27 5.4 11.49 11.49 0 0 1-11.5-11.49 11.4 11.4 0 0 1 11.49-11.49 10.38 10.38 0 0 1 1.01.06z" fill="#c1c9d3"/><path d="M28.5 41.5a10.16 10.16 0 0 1-10.11-9.43 10.16 10.16 0 0 1 17.89-6.33 8.47 8.47 0 0 0-7.33 15.76z" fill="#c1c9d3"/><path d="M28.5 41.5a10.16 10.16 0 0 1 8.89-15.76 8.47 8.47 0 0 0-7.33 15.76z" fill="#e6eaf0"/><path d="M24 45.5a2 2 0 0 1-2-2v-6a2 2 0 1 1 4 0v6a2 2 0 0 1-2 2zm8 4a2 2 0 0 1-2-2v-6a2 2 0 1 1 4 0v6a2 2 0 0 1-2 2zm8-4a2 2 0 0 1-2-2v-6a2 2 0 1 1 4 0v6a2 2 0 0 1-2 2z" fill="#6b7280"/></svg>`,
            // Các loại khác (giông, tuyết, sương mù) sẽ dùng biểu tượng mây mặc định
            '11d': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M46.5 31.5h-.32a10.49 10.49 0 0 0-19.11-8.43A11.49 11.49 0 0 0 14.5 39.5h32a9.49 9.49 0 0 0 .5-19.09 9.52 9.52 0 0 0-.5 11.09z" fill="#adb5c0"/><path d="M31.5 23.07a10.49 10.49 0 0 1 10.27 12.02 9.52 9.52 0 0 1-11.27 5.4 11.49 11.49 0 0 1-11.5-11.49 11.4 11.4 0 0 1 11.49-11.49 10.38 10.38 0 0 1 1.01.06z" fill="#9ca3af"/><path d="m29.5 44.5-4 6h13l-4-6h-5z" fill="#fcd34d"/><path d="m32.5 42.5-4 6h4l4-6h-4z" fill="#fcd34d"/></svg>`,
            '11n': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-10 h-10"><path d="M46.5 31.5h-.32a10.49 10.49 0 0 0-19.11-8.43A11.49 11.49 0 0 0 14.5 39.5h32a9.49 9.49 0 0 0 .5-19.09 9.52 9.52 0 0 0-.5 11.09z" fill="#adb5c0"/><path d="M31.5 23.07a10.49 10.49 0 0 1 10.27 12.02 9.52 9.52 0 0 1-11.27 5.4 11.49 11.49 0 0 1-11.5-11.49 11.4 11.4 0 0 1 11.49-11.49 10.38 10.38 0 0 1 1.01.06z" fill="#9ca3af"/><path d="m29.5 44.5-4 6h13l-4-6h-5z" fill="#fcd34d"/><path d="m32.5 42.5-4 6h4l4-6h-4z" fill="#fcd34d"/></svg>`,
        };
        // Nếu không có icon cụ thể, dùng icon mây mặc định
        return icons[iconCode] || icons['03d'];
    };

    /**
     * Vẽ biểu đồ đường dự báo hàng giờ bằng SVG.
     * @param {Array} hourlyData Mảng dữ liệu dự báo hàng giờ.
     */
    const renderHourlyChart = (hourlyData) => {
        // Biện pháp an toàn: nếu hourlyData không phải là mảng, dùng mảng rỗng
        const safeHourlyData = Array.isArray(hourlyData) ? hourlyData : [];
        const hourlyForecastContainer = elements.hourlyForecast;
        hourlyForecastContainer.innerHTML = ''; // Xóa nội dung cũ

        if (safeHourlyData.length === 0) return;

        // Cấu hình biểu đồ
        const width = safeHourlyData.length * 96; // 96px cho mỗi mục
        const height = 220;
        const paddingTop = 80; // Tăng khoảng trống phía trên
        const paddingBottom = 50;
        const chartHeight = height - paddingTop - paddingBottom;

        const temps = safeHourlyData.map(h => h.temp);
        const minTemp = Math.min(...temps) - 2;
        const maxTemp = Math.max(...temps) + 2;
        const tempRange = maxTemp - minTemp;

        // Hàm chuyển đổi nhiệt độ sang tọa độ Y
        const getY = temp => paddingTop + chartHeight - ((temp - minTemp) / tempRange) * chartHeight;

        // Tạo các điểm và đường dẫn cho biểu đồ
        let pathData = '';
        const points = safeHourlyData.map((hour, index) => {
            const x = index * 96 + 48; // Tâm của mỗi mục
            const y = getY(hour.temp);
            if (index === 0) {
                pathData += `M ${x} ${y}`;
            } else {
                pathData += ` L ${x} ${y}`;
            }
            return { x, y, hour };
        });

        // Tạo chuỗi SVG
        const svgElements = `
            <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg" class="flex-shrink-0">
                <!-- Đường line nối các điểm -->
                <path d="${pathData}" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>

                ${points.map((p, index) => {
                    const hourString = p.hour.time;
                    let currentHour;
                    if (hourString === 'Bây giờ') {
                        currentHour = new Date().getHours(); // Lấy giờ hiện tại thực tế
                    } else {
                        currentHour = parseInt(hourString.split(':')[0], 10);
                    }
                    const isDaytime = currentHour >= 6 && currentHour < 18; // Giả định 6 AM - 6 PM là ban ngày
                    const iconCode = getWeatherIconCode(p.hour.condition, isDaytime);
                    const timeLabel = (p.hour.time === 'Bây giờ')
                        ? `<tspan class="font-bold fill-sky-300">Bây giờ</tspan>`
                        : `<tspan class="fill-gray-300">${p.hour.time}</tspan>`;

                    return `
                        <!-- Giờ -->
                        <text x="${p.x}" y="20" text-anchor="middle" class="text-sm">${timeLabel}</text>

                        <!-- Biểu tượng thời tiết (đã di chuyển lên trên) -->
                        <foreignObject x="${p.x - 20}" y="35" width="40" height="40">
                            ${getWeatherIconSVG(iconCode)}
                        </foreignObject>
                        
                        <!-- Nhiệt độ -->
                        <text x="${p.x}" y="${p.y - 15}" text-anchor="middle" class="text-lg font-bold fill-white">${p.hour.temp}°</text>
                        
                        <!-- Điểm tròn trên đường line -->
                        <circle cx="${p.x}" cy="${p.y}" r="5" fill="#38bdf8" stroke="rgba(14, 165, 233, 0.5)" stroke-width="8"/>
                        <circle cx="${p.x}" cy="${p.y}" r="5" fill="white"/>

                        <!-- Độ ẩm -->
                        <text x="${p.x}" y="${p.y + 30}" text-anchor="middle" class="text-sm fill-gray-400">
                            <tspan>💧 ${p.hour.humidity}%</tspan>
                        </text>
                    `;
                }).join('')}
            </svg>
        `;

        hourlyForecastContainer.innerHTML = svgElements;
    };

    /**
     * Render a thẻ chỉ số UV.
     * @param {number} uvIndex Chỉ số UV (1-11).
     */
    const renderUvIndex = (uvIndex) => {
        elements.uvIndex.textContent = uvIndex;
        let recommendation = '';
        let colorClass = 'bg-green-400';
        const percentage = Math.min((uvIndex / 11) * 100, 100);

        if (uvIndex <= 2) {
            recommendation = 'Thấp';
            colorClass = 'bg-green-400';
        } else if (uvIndex <= 5) {
            recommendation = 'Trung bình';
            colorClass = 'bg-yellow-400';
        } else if (uvIndex <= 7) {
            recommendation = 'Cao';
            colorClass = 'bg-orange-500';
        } else if (uvIndex <= 10) {
            recommendation = 'Rất cao';
            colorClass = 'bg-red-500';
        } else {
            recommendation = 'Cực cao';
            colorClass = 'bg-purple-500';
        }

        elements.uvRecommendation.textContent = recommendation;
        elements.uvBar.style.width = `${percentage}%`;
        elements.uvBar.className = `h-1.5 rounded-full ${colorClass}`;
    };

    /**
     * Render a thẻ điểm sương.
     * @param {number} dewPoint Điểm sương (độ C).
     */
    const renderDewPoint = (dewPoint) => {
        elements.dewPoint.textContent = `${dewPoint}°`;
        let status = '';

        if (dewPoint < 10) {
            status = 'Không khí khô';
        } else if (dewPoint <= 16) {
            status = 'Dễ chịu';
        } else if (dewPoint <= 21) {
            status = 'Hơi ẩm';
        } else {
            status = 'Rất ẩm';
        }
        elements.dewPointStatus.textContent = status;
    };

    /**
     * Render la bàn gió.
     * @param {number} windDegree Hướng gió (0-360 độ).
     */
    const renderWindCompass = (windDegree) => {
        elements.windNeedle.style.transform = `rotate(${windDegree}deg)`;
    };


    /**
     * Thiết lập chức năng cho các nút cuộn của dự báo hàng giờ.
     */
    const setupHourlyScroll = () => {
        const container = elements.hourlyForecast;
        const scrollAmount = container.offsetWidth * 0.8; // Cuộn 80% chiều rộng mỗi lần click

        const updateButtonState = () => {
            // Hiển thị/ẩn nút trái
            if (container.scrollLeft > 0) {
                elements.scrollLeftBtn.classList.remove('opacity-0', 'pointer-events-none');
            } else {
                elements.scrollLeftBtn.classList.add('opacity-0', 'pointer-events-none');
            }
            // Hiển thị/ẩn nút phải
            const maxScrollLeft = container.scrollWidth - container.clientWidth;
            if (container.scrollLeft < maxScrollLeft - 1) { // -1 để xử lý sai số
                elements.scrollRightBtn.classList.remove('opacity-0', 'pointer-events-none');
            } else {
                elements.scrollRightBtn.classList.add('opacity-0', 'pointer-events-none');
            }
        };

        elements.scrollLeftBtn.onclick = () => { container.scrollLeft -= scrollAmount; };
        elements.scrollRightBtn.onclick = () => { container.scrollLeft += scrollAmount; };
        
        // Cập nhật trạng thái nút khi cuộn
        container.addEventListener('scroll', updateButtonState);
        updateButtonState(); // Cập nhật lần đầu
    };

    /**
     * Returns a Tailwind CSS color class based on the AQI index.
     * @param {number} aqiIndex The AQI index (1-5).
     * @returns {string} The CSS class for the color.
     */
    const getAqiColorClass = (aqiIndex) => {
        const colors = {
            1: 'text-green-400', // Tốt
            2: 'text-yellow-400', // Khá
            3: 'text-orange-400', // Trung bình
            4: 'text-red-500', // Kém
            5: 'text-purple-500', // Rất Kém
        };
        return colors[aqiIndex] || 'text-gray-400';
    };

    /**
     * Maps a weather condition string to an OpenWeatherMap icon code.
     * @param {string} condition The weather condition (e.g., "Rain", "Clouds").
     * @returns {string} The corresponding icon code.
     */
    const getWeatherIconCode = (condition, isDay = true) => { // Thêm tham số isDay, mặc định là true
        const lowerCondition = condition.toLowerCase();
        let iconPrefix;

        if (lowerCondition.includes('clear') || lowerCondition.includes('nắng') || lowerCondition.includes('quang')) {
            iconPrefix = '01'; // Trời quang
        } else if (lowerCondition.includes('ít mây')) {
            iconPrefix = '02'; // Ít mây
        } else if (lowerCondition.includes('nhiều mây')) {
            iconPrefix = '03'; // Mây rải rác
        } else if (lowerCondition.includes('mây đen')) {
            iconPrefix = '04'; // Mây đen / Âm u
        } else if (lowerCondition.includes('mưa')) { // Bao gồm 'có mưa rào'
            iconPrefix = '10'; // Mưa
        } else if (lowerCondition.includes('drizzle')) {
            iconPrefix = '09'; // Mưa phùn
        } else if (lowerCondition.includes('thunderstorm') || lowerCondition.includes('giông')) {
            iconPrefix = '11'; // Giông bão
        } else if (lowerCondition.includes('snow') || lowerCondition.includes('tuyết')) {
            iconPrefix = '13'; // Tuyết
        } else if (lowerCondition.includes('mist') || lowerCondition.includes('sương mù') || lowerCondition.includes('fog')) {
            iconPrefix = '50'; // Sương mù
        } else {
            iconPrefix = '03'; // Mặc định là mây rải rác
        }

        return iconPrefix + (isDay ? 'd' : 'n'); // Thêm 'd' cho ngày, 'n' cho đêm
    };

    /**
     * Updates the current time display every second.
     */
    const updateTime = () => {
        const now = new Date();
        elements.currentTime.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    // --- UI State Management ---

    const showLoading = () => {
        elements.loadingIndicator.style.display = 'block';
        elements.weatherWidget.classList.remove('widget-loaded');
        elements.errorBox.classList.add('hidden');
    };

    const hideLoading = () => {
        elements.loadingIndicator.style.display = 'none';
        elements.weatherWidget.classList.add('widget-loaded');
        elements.errorBox.classList.add('hidden');
    };

    const showError = (message) => {
        elements.loadingIndicator.style.display = 'none';
        elements.weatherWidget.classList.remove('widget-loaded');
        elements.errorBox.classList.remove('hidden');
        elements.errorMessage.textContent = message;
    };

    // --- Event Listeners and Initialization ---

    elements.searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const city = elements.cityInput.value.trim();
        if (city) {
            fetchWeather(city);
            // Reset and clear the interval to avoid multiple rapid calls
            clearInterval(fetchInterval);
            fetchInterval = setInterval(() => fetchWeather(city), UPDATE_INTERVAL_MS);
        }
    });

    // --- Initial Load ---
    // Lấy thành phố cuối cùng từ localStorage, nếu không có thì dùng "Hanoi"
    const lastCity = localStorage.getItem('lastCity') || "Hanoi";
    const initialCity = lastCity;
    fetchWeather(initialCity);
    updateTime();
    setInterval(updateTime, 1000); // Update time every second
    fetchInterval = setInterval(() => fetchWeather(localStorage.getItem('lastCity') || "Hanoi"), UPDATE_INTERVAL_MS);
});