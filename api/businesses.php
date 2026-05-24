<?php
header('Content-Type: application/json');
require __DIR__ . '/../config/db.php';

$action = $_REQUEST['action'] ?? '';

try {
    switch ($action) {

        case 'list':
            $sql = "SELECT b.id, b.name, b.address, b.phone, b.email,
                           ROUND(IFNULL(AVG(r.rating), 0), 1) AS avg_rating
                    FROM businesses b
                    LEFT JOIN ratings r ON r.business_id = b.id
                    GROUP BY b.id
                    ORDER BY b.id DESC";
            $rows = $pdo->query($sql)->fetchAll();
            echo json_encode(['success' => true, 'data' => $rows]);
            break;

        case 'add':
            if (!preg_match('/^\+?[0-9]+$/', $_POST['phone'])) {
                echo json_encode(['success' => false, 'message' => 'Phone must contain digits only (optional + at start)']);
                exit;
            }
            $stmt = $pdo->prepare("INSERT INTO businesses (name, address, phone, email) VALUES (?, ?, ?, ?)");
            $stmt->execute([$_POST['name'], $_POST['address'], $_POST['phone'], $_POST['email']]);
            $id = $pdo->lastInsertId();

            // send back the new row so JS can append it
            $row = $pdo->prepare("SELECT id, name, address, phone, email, 0 AS avg_rating FROM businesses WHERE id = ?");
            $row->execute([$id]);
            echo json_encode(['success' => true, 'data' => $row->fetch()]);
            break;

        case 'update':
            if (!preg_match('/^\+?[0-9]+$/', $_POST['phone'])) {
                echo json_encode(['success' => false, 'message' => 'Phone must contain digits only (optional + at start)']);
                exit;
            }
            $stmt = $pdo->prepare("UPDATE businesses SET name = ?, address = ?, phone = ?, email = ? WHERE id = ?");
            $stmt->execute([$_POST['name'], $_POST['address'], $_POST['phone'], $_POST['email'], $_POST['id']]);
            echo json_encode(['success' => true]);
            break;

        case 'delete':
            $stmt = $pdo->prepare("DELETE FROM businesses WHERE id = ?");
            $stmt->execute([$_POST['id']]);
            echo json_encode(['success' => true]);
            break;

        default:
            echo json_encode(['success' => false, 'message' => 'Invalid action']);
    }
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
