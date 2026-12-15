<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Méthode non autorisée.']);
    exit;
}

// Configurez vos identifiants MySQL (ou utilisez des variables d'environnement en production)
$dbHost = getenv('DB_HOST') ?: '';
$dbName = getenv('DB_NAME') ?: '';
$dbUser = getenv('DB_USER') ?: '';
$dbPass = getenv('DB_PASS') ?: '';

$pickup = trim((string) ($_POST['pickup'] ?? ''));
$dropoff = trim((string) ($_POST['dropoff'] ?? ''));
$date = trim((string) ($_POST['date'] ?? ''));
$time = trim((string) ($_POST['time'] ?? ''));
$passengers = trim((string) ($_POST['passengers'] ?? ''));
$vehicle = trim((string) ($_POST['vehicle'] ?? ''));
$email = trim((string) ($_POST['email'] ?? ''));

if ($pickup === '' || $dropoff === '' || $date === '' || $time === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Veuillez remplir tous les champs obligatoires.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Adresse e-mail invalide.']);
    exit;
}

if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Format de date invalide.']);
    exit;
}

if (!preg_match('/^\d{2}:\d{2}(:\d{2})?$/', $time)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Format d’heure invalide.']);
    exit;
}

try {
    $dsn = "mysql:host={$dbHost};dbname={$dbName};charset=utf8mb4";
    $pdo = new PDO($dsn, $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    $sql = 'INSERT INTO trajets (pickup, dropoff, trip_date, trip_time, passengers, vehicle, email)
            VALUES (:pickup, :dropoff, :trip_date, :trip_time, :passengers, :vehicle, :email)';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':pickup' => $pickup,
        ':dropoff' => $dropoff,
        ':trip_date' => $date,
        ':trip_time' => $time,
        ':passengers' => $passengers,
        ':vehicle' => $vehicle,
        ':email' => $email,
    ]);

    echo json_encode([
        'ok' => true,
        'id' => (int) $pdo->lastInsertId(),
        'message' => 'Votre demande de trajet a bien été enregistrée pour R-Driver Lyon.'
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'Erreur serveur lors de l’enregistrement. Vérifiez la connexion MySQL.'
    ]);
}