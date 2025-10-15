<?php
// backend.php - Basic PHP CRUD for chat messages and users (MySQL required)

$host = 'localhost';
$user = 'root';
$pass = 'Password';
$db = 'chatapp';

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) die("Connection failed: " . $conn->connect_error);

// Handle requests
$action = $_GET['action'] ?? '';
header('Content-Type: application/json');

if ($action === 'getMessages') {
    $res = $conn->query("SELECT * FROM messages ORDER BY id DESC LIMIT 25");
    $msgs = [];
    while ($row = $res->fetch_assoc()) $msgs[] = $row;
    echo json_encode($msgs);
} elseif ($action === 'addMessage') {
    $content = $_POST['content'];
    $user = $_POST['user'];
    $time = date('H:i');
    $stmt = $conn->prepare("INSERT INTO messages (user, content, time) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $user, $content, $time);
    $stmt->execute();
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['error' => 'Invalid action']);
}
?>