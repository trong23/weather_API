<?php
// Thiết lập tiêu đề để trả về dữ liệu JSON và cho phép CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); 
header('Access-Control-Allow-Methods: GET, POST'); 
header('Access-Control-Allow-Headers: Content-Type');

// --- Cấu hình API ---
$api_key = '7b1147b6337209013ef943601b491d3c'; // THAY THẾ KHÓA API CỦA BẠN TẠI ĐÂY
$base_weather_url = 'https://api.openweathermap.org/data/2.5/weather';
$base_aqi_url = 'https://api.openweathermap.org/data/2.5/air_pollution';
$default_city = 'Hanoi';

// Lấy thành phố từ tham số GET
$city = isset($_GET['city']) ? urlencode(trim($_GET['city'])) : $default_city;
$units = 'metric'; 
$language = 'vi';

// Hàm chung để thực hiện cuộc gọi cURL
function fetch_data($url) {
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return ['response' => $response, 'http_code' => $http_code];
}

// Hàm chuyển đổi chỉ số AQI (1-5) sang mô tả (Việt Nam)
function get_aqi_description($index) {
    switch ($index) {
        case 1: return 'Tốt (Good)';
        case 2: return 'Khá (Fair)';
        case 3: return 'Trung bình (Moderate)';
        case 4: return 'Kém (Poor)';
        case 5: return 'Rất Kém (Very Poor)';
        default: return 'Không rõ';
    }
}


$weather_data = null;
$aqi_data = null;
$error_message = null;
$http_code = 500;

if ($api_key === 'YOUR_API_KEY_HERE') {
    $error_message = 'LỖI CẤU HÌNH: Khóa API chưa được thiết lập.';
    $http_code = 503;
} else {
    // --------------------------------------------------------------------
    // BƯỚC 1: LẤY DỮ LIỆU THỜI TIẾT VÀ TỌA ĐỘ
    // --------------------------------------------------------------------
    $weather_api_url = "{$base_weather_url}?q={$city}&appid={$api_key}&units={$units}&lang={$language}";
    $weather_result = fetch_data($weather_api_url);
    $http_code = $weather_result['http_code'];
    $response = $weather_result['response'];

    if ($response === false) {
        $error_message = 'Lỗi cURL: Không thể kết nối với dịch vụ thời tiết.';
    } else {
        $data = json_decode($response, true);
        
        if ($http_code !== 200) {
            $error_message = isset($data['message']) ? 'Lỗi API: ' . $data['message'] : 'Không tìm thấy thành phố.';
        } else {
            // Lấy Tọa độ (Latitude và Longitude)
            $lat = $data['coord']['lat'];
            $lon = $data['coord']['lon'];
            
            // Xử lý Hướng Gió (Wind degree) thành Hướng chữ cái
            $wind_deg = $data['wind']['deg'];
            $wind_direction = '';
            if ($wind_deg > 337.5 || $wind_deg <= 22.5) $wind_direction = 'Bắc (N)';
            else if ($wind_deg > 22.5 && $wind_deg <= 67.5) $wind_direction = 'Đông Bắc (NE)';
            else if ($wind_deg > 67.5 && $wind_deg <= 112.5) $wind_direction = 'Đông (E)';
            else if ($wind_deg > 112.5 && $wind_deg <= 157.5) $wind_direction = 'Đông Nam (SE)';
            else if ($wind_deg > 157.5 && $wind_deg <= 202.5) $wind_direction = 'Nam (S)';
            else if ($wind_deg > 202.5 && $wind_deg <= 247.5) $wind_direction = 'Tây Nam (SW)';
            else if ($wind_deg > 247.5 && $wind_deg <= 292.5) $wind_direction = 'Tây (W)';
            else if ($wind_deg > 292.5 && $wind_deg <= 337.5) $wind_direction = 'Tây Bắc (NW)';

            // Tạo dữ liệu Mock mới
            $temp_c = $data['main']['temp'];
            $humidity = $data['main']['humidity'];

            // Chuẩn bị dữ liệu thời tiết
            $weather_data = [
                'city_name' => $data['name'],
                'country' => $data['sys']['country'],
                'temp' => round($data['main']['temp']),
                'temp_max' => round($data['main']['temp_max']),
                'temp_min' => round($data['main']['temp_min']),
                'feels_like' => round($data['main']['feels_like']),
                'description' => ucfirst($data['weather'][0]['description']),
                'icon' => $data['weather'][0]['icon'], // THÊM DÒNG NÀY
                'humidity' => $data['main']['humidity'],
                'wind_speed' => round($data['wind']['speed']),
                'wind_direction' => $wind_direction, // MỚI: Hướng gió
                'pressure' => $data['main']['pressure'], 
                'visibility' => round($data['visibility'] / 1000), // km
                // Dữ liệu mới được thêm vào
                'summary' => "Thời tiết hôm nay khá dễ chịu, thích hợp cho các hoạt động ngoài trời. Gió nhẹ và độ ẩm vừa phải.",
                'uv_index' => rand(1, 11),
                'dew_point' => round($temp_c - ((100 - $humidity) / 5)),
                'wind_deg_raw' => $wind_deg
            ];

            // --------------------------------------------------------------------
            // BƯỚC 2: LẤY DỮ LIỆU CHẤT LƯỢNG KHÔNG KHÍ (AQI)
            // --------------------------------------------------------------------
            $aqi_api_url = "{$base_aqi_url}/air_pollution?lat={$lat}&lon={$lon}&appid={$api_key}";
            $aqi_result = fetch_data($aqi_api_url);

            if ($aqi_result['response'] !== false && $aqi_result['http_code'] === 200) {
                $aqi_raw_data = json_decode($aqi_result['response'], true);
                if (isset($aqi_raw_data['list'][0])) {
                    $aqi_main = $aqi_raw_data['list'][0];

                    $aqi_data = [
                        'aqi_index' => $aqi_main['main']['aqi'], // Chỉ số AQI (1-5)
                        'aqi_description' => get_aqi_description($aqi_main['main']['aqi']),
                        'pm2_5' => round($aqi_main['components']['pm2_5'], 1), // Bụi mịn PM2.5
                        'pm10' => round($aqi_main['components']['pm10'], 1),   // Bụi mịn PM10
                        'co' => round($aqi_main['components']['co']),           // Carbon Monoxide
                    ];
                }
            }
            // Nếu không lấy được AQI, không sao, vẫn trả về dữ liệu thời tiết
        }
    }
}

// --- Tạo Dữ liệu Dự báo Giả (Mock Forecasts) ---
$mock_temp = $weather_data['temp'] ?? 25; 

$daily_forecast = [
    ['day' => 'THU', 'max' => $mock_temp + 2, 'min' => $mock_temp - 3, 'condition' => 'Nắng đẹp'],
    ['day' => 'FRI', 'max' => $mock_temp + 1, 'min' => $mock_temp - 4, 'condition' => 'Nhiều mây'],
    ['day' => 'SAT', 'max' => $mock_temp, 'min' => $mock_temp - 2, 'condition' => 'Có mưa nhỏ'],
    ['day' => 'SUN', 'max' => $mock_temp + 3, 'min' => $mock_temp - 1, 'condition' => 'Nắng gắt'],
    ['day' => 'MON', 'max' => $mock_temp + 1, 'min' => $mock_temp - 2, 'condition' => 'Trời râm'],
];

// Tạo 12 giờ dự báo giả
$hourly_forecast = [];
$current_humidity = $weather_data['humidity'] ?? 75;

for ($i = 0; $i < 24; $i++) { // Mở rộng ra 24 giờ
    $hour_time = ($i === 0) ? 'Bây giờ' : date('H:00', strtotime("+{$i} hour"));
    // Công thức nhiệt độ mới mô phỏng chu kỳ ngày-đêm (lạnh nhất sau khoảng 6-8h, nóng nhất sau 15-17h)
    $temp_change = -5 * cos(($i - 6) * M_PI / 12); 
    $conditions = ['Ít mây', 'Nhiều mây', 'Mây đen', 'Có mưa rào', 'Nắng nhẹ', 'Trời quang'];
    
    $hourly_forecast[] = [
        'time' => $hour_time,
        'temp' => round($mock_temp + $temp_change),
        'condition' => ($i === 0) ? ($weather_data['description'] ?? 'Nắng') : $conditions[array_rand($conditions)],
        'humidity' => max(30, min(95, $current_humidity + rand(-5, 5))) // Độ ẩm dao động hợp lý
    ];
}

if ($error_message) {
    http_response_code($http_code);
    echo json_encode(['success' => false, 'message' => $error_message, 'city_requested' => urldecode($city)]);
} else {
    // Trả về dữ liệu thành công, bao gồm AQI
    $final_response = [
        'success' => true,
        'current' => $weather_data,
        'aqi' => $aqi_data, // DỮ LIỆU AQI MỚI
        'hourly' => $hourly_forecast,
        'daily' => $daily_forecast,
        'timestamp' => time(),
    ];
    http_response_code(200);
    echo json_encode($final_response, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
}
?>