<?php
declare(strict_types=1);

ini_set('display_errors', '0');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function landingCity(): string {
    $city = $_POST['landing_city'] ?? '';
    return in_array($city, ['delhi', 'gurugram', 'faridabad', 'delhi-ncr'], true) ? $city : 'noida';
}

function respond(int $status, string $message): never {
    $success = $status === 200;
    if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $success, 'message' => $message], JSON_THROW_ON_ERROR);
    } elseif ($success) {
        header('Location: ../thank-you/' . (landingCity() === 'noida' ? '' : '?city=' . landingCity()), true, 303);
    } else {
        http_response_code($status);
        header('Content-Type: text/html; charset=utf-8');
        echo '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width">'
            . '<title>Enquiry status | Greystone Infra</title><main><h1>Enquiry status</h1><p>'
            . htmlspecialchars($message, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')
            . '</p><p><a href="../' . (landingCity() === 'delhi-ncr' ? 'office-interior-design' : 'commercial-interiors-' . landingCity()) . '/#quote">Return to the enquiry form</a></p></main></html>';
    }
    exit;
}

function input(string $key, int $limit): string {
    $value = $_POST[$key] ?? '';
    return is_string($value) ? trim(substr($value, 0, $limit + 1)) : '';
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, 'Submit an enquiry from the landing page.');
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 24000 || input('website', 200) !== '') {
    respond(400, 'We couldn’t accept this enquiry.');
}

$fields = [
    'name' => 120, 'email' => 254, 'phone' => 24, 'company' => 160,
    'area' => 100, 'requirement' => 100, 'timeline' => 100,
];
$lead = [];
foreach ($fields as $name => $limit) {
    $value = input($name, $limit);
    if (($name !== 'timeline' && $value === '') || strlen($value) > $limit
        || preg_match('/[\x00-\x1F\x7F]/', $value) || preg_match('//u', $value) !== 1) {
        respond(422, 'Please check your enquiry details and try again.');
    }
    $lead[$name] = $value;
}
if (!filter_var($lead['email'], FILTER_VALIDATE_EMAIL)
    || !preg_match('/^\+?[\d ()-]+$/D', $lead['phone'])
    || !preg_match('/^\d{8,15}$/D', preg_replace('/\D/', '', $lead['phone']))) {
    respond(422, 'Please enter a valid email address and phone number.');
}

$root = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
$configPath = $root !== false ? dirname($root) . '/greystone-noida-private/config.php' : '';
if ($configPath === '' || !is_file($configPath)) {
    respond(503, 'The online enquiry form is temporarily unavailable. Please call +91 97177 10338.');
}
$config = require $configPath;
$storage = is_array($config) ? realpath($config['storage_dir'] ?? '') : false;
if ($storage === false || $storage === $root || str_starts_with($storage . '/', $root . '/') || !is_writable($storage)) {
    respond(503, 'The online enquiry form is temporarily unavailable. Please call +91 97177 10338.');
}

$attribution = [];
foreach (['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'gclid', 'gbraid', 'wbraid'] as $key) {
    $value = input($key, 200);
    if ($value !== '' && strlen($value) <= 200 && preg_match('/^[^\x00-\x1F\x7F]+$/u', $value)) {
        $attribution[$key] = $value;
    }
}

session_name('greystone_lp');
ini_set('session.use_strict_mode', '1');
session_set_cookie_params(['path' => '/lp/', 'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off', 'httponly' => true, 'samesite' => 'Lax']);
if (!session_start()) {
    respond(503, 'The online enquiry form is temporarily unavailable.');
}
$nonce = input('submission_id', 36);
if (!preg_match('/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/D', $nonce)) {
    $nonce = bin2hex(random_bytes(16));
}
$id = hash_hmac('sha256', landingCity() . ':' . $nonce, session_id());
$record = $storage . '/' . $id . '.json';
if (!is_file($record)) {
    $lead['id'] = $id;
    $lead['city'] = landingCity();
    $lead['submitted_at'] = gmdate(DATE_ATOM);
    $lead['attribution'] = $attribution;
    $previous = umask(0077);
    $temp = tempnam($storage, 'lead-');
    umask($previous);
    if ($temp === false) {
        respond(503, 'We couldn’t save the enquiry. Please try again.');
    }
    $json = json_encode($lead, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
    $bytes = file_put_contents($temp, $json, LOCK_EX);
    if ($bytes !== strlen($json) || !rename($temp, $record)) {
        if (is_file($temp)) unlink($temp);
        respond(503, 'We couldn’t save the enquiry. Please try again.');
    }
    $_SESSION['greystone_lead'] = ['id' => $id, 'city' => landingCity(), 'expires' => time() + 900];
}
session_write_close();
respond(200, 'Your enquiry was received.');
