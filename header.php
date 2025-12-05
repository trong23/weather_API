<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Frosted Glass Weather Widget</title>
    
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- Google Fonts: Inter -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    
    <!-- Custom Stylesheet -->
    <link rel="stylesheet" href="style.css">
</head>
<body class="bg-gray-900 font-['Inter',_sans-serif] text-white">
    
    <!-- Background Image -->
    <div class="background-image">
        <img src="https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?q=80&w=1935&auto=format&fit=crop" alt="Rainy city background">
    </div>

    <!-- Main content area that centers the widget -->
    <main class="flex flex-col items-center justify-center min-h-screen p-4 relative z-10">
        <!-- Loading Indicator -->
        <div id="loading-indicator" class="text-2xl font-medium">Loading Weather...</div>

        <!-- Error Box -->
        <div id="error-box" class="hidden bg-red-500/50 backdrop-blur-sm border border-red-400/60 text-white px-6 py-4 rounded-lg shadow-lg">
            <strong class="font-bold">Error:</strong>
            <span id="error-message" class="block sm:inline">Something went wrong.</span>
        </div>