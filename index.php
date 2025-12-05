<?php include 'header.php'; ?>

<!-- Main Weather Widget Container -->
<div id="weather-widget" class="widget-container grid grid-cols-1 lg:grid-cols-3 gap-8 p-6 md:p-8 opacity-0">
    
    <!-- Left Sidebar -->
    <aside class="sidebar lg:col-span-1 lg:border-r lg:border-white/10 lg:pr-8 flex flex-col">
        <!-- Search Form -->
        <form id="search-form" class="relative mb-6">
            <input type="text" id="city-input" placeholder="Search for a city..." class="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-5 pr-12 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-400 transition-all">
            <button type="submit" id="search-button" class="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-white/10 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </button>
        </form>

        <!-- Current Weather Details -->
        <div class="text-center lg:text-left">
            <h1 id="city-name" class="text-3xl md:text-4xl font-bold tracking-tight">--</h1>
            <p id="current-time" class="text-gray-300 text-lg">--:--</p>
            <div id="current-temp" class="text-7xl md:text-8xl font-bold my-4">-°</div>
            <p id="description" class="text-xl font-medium text-sky-300">-</p>
        </div>

        <!-- Cột chi tiết: Gió, độ ẩm, v.v. -->
        <div id="details-card" class="p-4 bg-black/20 rounded-xl space-y-3 mt-8">
            <h3 class="font-bold text-lg mb-2 border-b border-white/10 pb-2">Thông số chi tiết</h3>
            <div class="detail-item"><span>Độ ẩm </span><span id="humidity">--%</span></div>
            <div class="detail-item"><span>Tốc độ gió </span><span id="wind-speed">-- m/s</span></div>
            <div class="detail-item"><span>Hướng gió </span><span id="wind-direction">--</span></div>
            <div class="detail-item"><span>Áp suất </span><span id="pressure">-- hPa</span></div>
            <div class="detail-item"><span>Tầm nhìn </span><span id="visibility">-- km</span></div>
        </div>

        <div class="mt-auto pt-6 text-center lg:text-left">
            <img id="weather-icon" src="https://via.placeholder.com/128" alt="Weather icon" class="mx-auto lg:mx-0 w-24 h-24 md:w-32 md:h-32">
        </div>
    </aside>

    <!-- Right Main Content -->
    <main class="main-content lg:col-span-2 lg:pl-8">
        <!-- Nội dung chính bên phải: AQI và Dự báo -->
        <div class="space-y-6">
            <!-- Thẻ tóm tắt -->
            <div id="weather-summary-card" class="p-4 bg-black/20 rounded-xl">
                <h3 class="font-bold text-lg mb-2">Tóm tắt trong ngày</h3>
                <p id="weather-summary" class="text-sm text-gray-300">--</p>
            </div>

            <!-- Grid cho các thẻ mới -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <!-- Thẻ chỉ số UV -->
                <div id="uv-card" class="p-4 bg-black/20 rounded-xl">
                    <h4 class="font-medium text-gray-400 text-sm mb-1">Chỉ số UV</h4>
                    <p id="uv-index" class="text-3xl font-bold">--</p>
                    <p id="uv-recommendation" class="text-sm font-medium">--</p>
                    <div class="w-full bg-gray-600 rounded-full h-1.5 mt-2">
                        <div id="uv-bar" class="bg-green-400 h-1.5 rounded-full" style="width: 0%"></div>
                    </div>
                </div>
                <!-- Thẻ Điểm sương -->
                <div id="dew-point-card" class="p-4 bg-black/20 rounded-xl">
                    <h4 class="font-medium text-gray-400 text-sm mb-1">Điểm sương</h4>
                    <p id="dew-point" class="text-3xl font-bold">--°</p>
                    <p id="dew-point-status" class="text-sm font-medium">--</p>
                </div>
                <!-- Thẻ La bàn gió -->
                <div id="wind-card" class="p-4 bg-black/20 rounded-xl flex flex-col items-center justify-center">
                    <h4 class="font-medium text-gray-400 text-sm mb-2">Hướng gió</h4>
                    <div class="relative w-24 h-24">
                        <svg viewBox="0 0 100 100" class="w-full h-full">
                            <circle cx="50" cy="50" r="48" stroke="rgba(255,255,255,0.2)" stroke-width="2" fill="none"/>
                            <text x="50" y="15" text-anchor="middle" font-size="12" fill="white" class="font-bold">N</text>
                            <text x="50" y="92" text-anchor="middle" font-size="12" fill="rgba(255,255,255,0.5)">S</text>
                            <text x="10" y="54" text-anchor="middle" font-size="12" fill="rgba(255,255,255,0.5)">W</text>
                            <text x="90" y="54" text-anchor="middle" font-size="12" fill="rgba(255,255,255,0.5)">E</text>
                            <!-- Kim la bàn -->
                            <polygon id="wind-needle" points="50,20 55,50 50,80 45,50" fill="#38bdf8" style="transform-origin: 50% 50%; transition: transform 0.5s ease;"/>
                        </svg>
                    </div>
                </div>
            </div>
        </div>

        <!-- Thẻ chất lượng không khí (AQI) -->
        <div id="aqi-card" class="mt-6 p-4 bg-black/20 rounded-xl hidden">
            <h3 class="font-bold text-lg mb-2">Chất lượng không khí</h3>
            <div class="flex justify-between items-center">
                <div>
                    <span id="aqi-description" class="text-xl font-bold">--</span>
                    <span class="text-sm">(AQI: <span id="aqi-index">--</span>)</span>
                </div>
                <div class="text-right text-sm">
                    <div>PM2.5: <span id="pm2-5">--</span> µg/m³</div>
                    <div>PM10: <span id="pm10">--</span> µg/m³</div>
                </div>
            </div>
        </div>

        <div>
            <h2 class="text-2xl font-bold mb-4 text-gray-300 tracking-wide">Dự báo</h2>
            <!-- Hourly Forecast -->
            <div id="hourly-forecast-container" class="relative">
                <!-- Nút cuộn trái -->
                <button id="scroll-left-btn" class="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 bg-black/40 text-white rounded-full p-2 hover:bg-black/60 transition-all opacity-0 pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
                </button>
                <!-- Vùng chứa có thể cuộn cho dự báo hàng giờ -->
                <div id="hourly-forecast" class="flex overflow-x-auto space-x-4 mb-6 pb-4 scroll-smooth">
                    <!-- Các thẻ dự báo hàng giờ sẽ được JavaScript chèn vào đây -->
                </div>
                <!-- Nút cuộn phải -->
                <button id="scroll-right-btn" class="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-10 bg-black/40 text-white rounded-full p-2 hover:bg-black/60 transition-all opacity-0 pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
                </button>
            </div>
            <!-- Daily Forecast -->
            <div id="daily-forecast" class="space-y-2"></div>
        </div>

    </main>

</div>

    </main> <!-- Đóng thẻ main đã mở trong header.php -->

<?php include 'footer.php'; ?>