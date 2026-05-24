<?php
header('Content-Type: application/json');
require __DIR__ . '/../config/db.php';

$action = $_REQUEST['action'] ?? '';

try {
    switch ($action) {

        case 'submit':
            $business_id = $_POST['business_id'];
            $name        = $_POST['name'];
            $email       = $_POST['email'];
            $phone       = $_POST['phone'];
            $rating      = (float) $_POST['rating'];

            if ($rating < 0 || $rating > 5) {
                echo json_encode(['success' => false, 'message' => 'Rating must be between 0 and 5']);
                exit;
            }
            if (!preg_match('/^\+?[0-9]+$/', $phone)) {
                echo json_encode(['success' => false, 'message' => 'Phone must contain digits only (optional + at start)']);
                exit;
            }

            // same email or phone for this business = same user, overwrite
            $check = $pdo->prepare(
                "SELECT id FROM ratings WHERE business_id = ? AND (email = ? OR phone = ?) LIMIT 1"
            );
            $check->execute([$business_id, $email, $phone]);
            $existing = $check->fetch();

            if ($existing) {
                $stmt = $pdo->prepare("UPDATE ratings SET name = ?, email = ?, phone = ?, rating = ? WHERE id = ?");
                $stmt->execute([$name, $email, $phone, $rating, $existing['id']]);
            } else {
                $stmt = $pdo->prepare("INSERT INTO ratings (business_id, name, email, phone, rating) VALUES (?, ?, ?, ?, ?)");
                $stmt->execute([$business_id, $name, $email, $phone, $rating]);
            }

            $avg = $pdo->prepare("SELECT ROUND(AVG(rating), 1) AS avg_rating FROM ratings WHERE business_id = ?");
            $avg->execute([$business_id]);
            $newAvg = $avg->fetchColumn();

            echo json_encode(['success' => true, 'avg_rating' => $newAvg]);
            break;

        default:
            echo json_encode(['success' => false, 'message' => 'Invalid action']);
    }
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
