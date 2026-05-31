<?php
/**
 * Загрузка изображений товаров на хостинг (reg.ru).
 * Файлы сохраняются в uploads/products/ рядом с index.html.
 * Секрет должен совпадать с VITE_UPLOAD_SECRET при сборке фронта.
 */
header('Content-Type: application/json; charset=utf-8');

$secret = 'antik-upload-CHANGE_ME'; // ЗАМЕНИ на свой секрет (как VITE_UPLOAD_SECRET)

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

if ($secret !== '') {
    $headerSecret = $_SERVER['HTTP_X_UPLOAD_SECRET'] ?? '';
    $postSecret = $_POST['secret'] ?? '';
    if ($headerSecret !== $secret && $postSecret !== $secret) {
        http_response_code(403);
        echo json_encode(['error' => 'Forbidden']);
        exit;
    }
}

if (!isset($_FILES['file']) || !is_uploaded_file($_FILES['file']['tmp_name'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Файл не передан']);
    exit;
}

$file = $_FILES['file'];

if ($file['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['error' => 'Ошибка загрузки файла']);
    exit;
}

$maxSize = 5 * 1024 * 1024;
if ($file['size'] > $maxSize) {
    http_response_code(400);
    echo json_encode(['error' => 'Файл слишком большой (макс. 5 МБ)']);
    exit;
}

$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mime = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

$allowed = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
    'image/gif' => 'gif',
];

if (!isset($allowed[$mime])) {
    http_response_code(400);
    echo json_encode(['error' => 'Допустимы только JPEG, PNG, WebP и GIF']);
    exit;
}

$ext = $allowed[$mime];
$dir = __DIR__ . '/uploads/products';

if (!is_dir($dir) && !mkdir($dir, 0755, true)) {
    http_response_code(500);
    echo json_encode(['error' => 'Не удалось создать папку uploads/products']);
    exit;
}

$name = bin2hex(random_bytes(16)) . '.' . $ext;
$dest = $dir . '/' . $name;

if (!move_uploaded_file($file['tmp_name'], $dest)) {
    http_response_code(500);
    echo json_encode(['error' => 'Не удалось сохранить файл']);
    exit;
}

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');
$protocol = $https ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'] ?? 'localhost';
$url = $protocol . '://' . $host . '/uploads/products/' . $name;

echo json_encode(['url' => $url]);
