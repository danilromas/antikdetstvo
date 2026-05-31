<?php
// email_subscribe_notify.php
//
// Простой PHP-скрипт для отправки письма пользователю
// после оформления подписки на товар.

// --- простой секрет для защиты эндпоинта ---
$secret = 'antik-subscribe-2026-KSJdf8923'; // ЗАМЕНИ на такое же значение, как в ENV на сервере

if (
    $_SERVER['REQUEST_METHOD'] !== 'POST' ||
    !isset($_POST['secret']) ||
    $_POST['secret'] !== $secret
) {
    http_response_code(403);
    echo 'Forbidden';
    exit;
}

// Получаем данные из POST
$email        = isset($_POST['email']) ? trim($_POST['email']) : '';
$productTitle = isset($_POST['product_title']) ? trim($_POST['product_title']) : '';
$productId    = isset($_POST['product_id']) ? trim($_POST['product_id']) : '';
$type         = isset($_POST['type']) ? trim($_POST['type']) : 'subscribed'; // subscribed | restocked
$productUrl   = isset($_POST['product_url']) ? trim($_POST['product_url']) : '';

if ($email === '' || $productTitle === '') {
    http_response_code(400);
    echo 'Missing parameters';
    exit;
}

// Тема и тело письма
if ($type === 'restocked') {
    $subject = 'Товар снова в наличии: ' . $productTitle;
    $messageLines = [
        "Привет!",
        "",
        "Товар, на который вы подписывались, снова в наличии:",
        $productTitle,
    ];
    if ($productUrl !== '') {
        $messageLines[] = "";
        $messageLines[] = "Ссылка на товар: " . $productUrl;
    }
    $messageLines[] = "";
    $messageLines[] = "Если вы больше не хотите получать уведомления, просто игнорируйте это письмо или отпишитесь на сайте.";
    $message = implode("\n", $messageLines);
} else {
    $subject = 'Вы подписались на товар: ' . $productTitle;
    $message = "Привет!\n\n"
             . "Вы успешно подписались на уведомление о товаре:\n"
             . $productTitle . "\n\n"
             . "Как только он появится в наличии, мы пришлём письмо.\n\n"
             . "Если вы не совершали эту подписку, просто проигнорируйте это письмо.";
}

// Заголовки письма
$fromEmail = 'antikdetstvo@krimfasad.ru'; // ЗАМЕНИ на свой домен
$fromName  = 'Антик Детство';   // Имя отправителя (магазина)

// Кодируем тему для корректного отображения кириллицы
$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';

$headers  = "From: {$fromName} <{$fromEmail}>\r\n";
$headers .= "Reply-To: {$fromEmail}\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

// Пытаемся отправить письмо
if (mail($email, $encodedSubject, $message, $headers, "-f{$fromEmail}")) {
    echo 'OK';
} else {
    http_response_code(500);
    echo 'Mail send failed';
}