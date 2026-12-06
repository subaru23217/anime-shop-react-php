<?php
session_set_cookie_params(['samesite' => 'Lax', 'httponly' => true]);
session_start();

$origin = $_SERVER['HTTP_ORIGIN'] ?? 'http://localhost:5173';
header("Access-Control-Allow-Origin: $origin");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$path = preg_replace('#^/api#', '', $uri);
$input = json_decode(file_get_contents('php://input'), true) ?? [];

function requireAuth() {
    if (empty($_SESSION['user'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Необходима авторизация']);
        exit;
    }
    return $_SESSION['user'];
}

// --- 1. АУТЕНТИФИКАЦИЯ ---
if ($path === '/auth/register' && $method === 'POST') {
    $name = trim($input['name'] ?? '');
    $email = trim($input['email'] ?? '');
    $password = $input['password'] ?? '';
    $confirm = $input['confirmPassword'] ?? '';

    if (!$name || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6 || $password !== $confirm) {
        http_response_code(400);
        echo json_encode(['error' => 'Проверьте поля: email должен быть корректным, пароль от 6 символов и совпадать']);
        exit;
    }

    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        http_response_code(400);
        echo json_encode(['error' => 'Этот email уже занят']);
        exit;
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'User')");
    $stmt->execute([$name, $email, $hash]);

    echo json_encode(['message' => 'Регистрация успешна']);
    exit;
}

if ($path === '/auth/login' && $method === 'POST') {
    $email = trim($input['email'] ?? '');
    $password = $input['password'] ?? '';

    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Неверный email или пароль']);
        exit;
    }

    unset($user['password_hash']);
    $_SESSION['user'] = $user;
    echo json_encode(['user' => $user]);
    exit;
}

if ($path === '/auth/logout' && $method === 'POST') {
    session_destroy();
    echo json_encode(['message' => 'Вы вышли из системы']);
    exit;
}

if ($path === '/auth/me' && $method === 'GET') {
    echo json_encode(['user' => $_SESSION['user'] ?? null]);
    exit;
}

// --- 2. ПУБЛИЧНЫЕ ТОВАРЫ И КОНТАКТЫ ---
if ($path === '/items' && $method === 'GET') {
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 0;
    $sql = "SELECT items.*, users.name AS author_name FROM items JOIN users ON items.user_id = users.id ORDER BY items.id DESC";
    if ($limit > 0) $sql .= " LIMIT $limit";
    $stmt = $pdo->query($sql);
    echo json_encode($stmt->fetchAll());
    exit;
}

if (preg_match('#^/items/(\d+)$#', $path, $matches) && $method === 'GET') {
    $stmt = $pdo->prepare("SELECT items.*, users.name AS author_name FROM items JOIN users ON items.user_id = users.id WHERE items.id = ?");
    $stmt->execute([$matches[1]]);
    $item = $stmt->fetch();
    if (!$item) {
        http_response_code(404);
        echo json_encode(['error' => 'Товар не найден']);
        exit;
    }
    echo json_encode($item);
    exit;
}

if ($path === '/contact' && $method === 'POST') {
    $name = trim($input['name'] ?? '');
    $email = trim($input['email'] ?? '');
    $message = trim($input['message'] ?? '');
    if (!$name || !filter_var($email, FILTER_VALIDATE_EMAIL) || !$message) {
        http_response_code(400);
        echo json_encode(['error' => 'Заполните все поля корректно']);
        exit;
    }
    $stmt = $pdo->prepare("INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)");
    $stmt->execute([$name, $email, $message]);
    echo json_encode(['message' => 'Сообщение отправлено!']);
    exit;
}

// --- 3. ЛИЧНЫЙ КАБИНЕТ ---
if ($path === '/cabinet/summary' && $method === 'GET') {
    $user = requireAuth();
    $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM items WHERE user_id = ?");
    $stmt->execute([$user['id']]);
    $count = $stmt->fetch()['count'];
    echo json_encode(['count' => (int)$count]);
    exit;
}

if ($path === '/cabinet/items' && $method === 'GET') {
    $user = requireAuth();
    $stmt = $pdo->prepare("SELECT * FROM items WHERE user_id = ? ORDER BY id DESC");
    $stmt->execute([$user['id']]);
    echo json_encode($stmt->fetchAll());
    exit;
}

if ($path === '/cabinet/items' && $method === 'POST') {
    $user = requireAuth();
    $title = trim($input['title'] ?? '');
    $category = trim($input['category'] ?? 'Кофты');
    $price = (int)($input['price'] ?? 0);
    $description = trim($input['description'] ?? '');

    if (!$title || !$description || $price <= 0) {
        http_response_code(400);
        echo json_encode(['error' => 'Заполните название, описание и цену']);
        exit;
    }
    $stmt = $pdo->prepare("INSERT INTO items (user_id, title, category, price, description) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$user['id'], $title, $category, $price, $description]);
    echo json_encode(['message' => 'Товар добавлен', 'id' => $pdo->lastInsertId()]);
    exit;
}

if (preg_match('#^/cabinet/items/(\d+)$#', $path, $matches)) {
    $user = requireAuth();
    $itemId = $matches[1];

    if ($method === 'PUT') {
        $title = trim($input['title'] ?? '');
        $category = trim($input['category'] ?? 'Кофты');
        $price = (int)($input['price'] ?? 0);
        $description = trim($input['description'] ?? '');

        if ($user['role'] === 'Admin') {
            $stmt = $pdo->prepare("UPDATE items SET title = ?, category = ?, price = ?, description = ? WHERE id = ?");
            $stmt->execute([$title, $category, $price, $description, $itemId]);
        } else {
            $stmt = $pdo->prepare("UPDATE items SET title = ?, category = ?, price = ?, description = ? WHERE id = ? AND user_id = ?");
            $stmt->execute([$title, $category, $price, $description, $itemId, $user['id']]);
        }
        echo json_encode(['message' => 'Запись обновлена']);
        exit;
    }

    if ($method === 'DELETE') {
        if ($user['role'] === 'Admin') {
            $stmt = $pdo->prepare("DELETE FROM items WHERE id = ?");
            $stmt->execute([$itemId]);
        } else {
            $stmt = $pdo->prepare("DELETE FROM items WHERE id = ? AND user_id = ?");
            $stmt->execute([$itemId, $user['id']]);
        }
        echo json_encode(['message' => 'Запись удалена']);
        exit;
    }
}

if ($path === '/cabinet/profile' && $method === 'GET') {
    $user = requireAuth();
    $stmt = $pdo->prepare("SELECT id, name, email, role, created_at FROM users WHERE id = ?");
    $stmt->execute([$user['id']]);
    echo json_encode($stmt->fetch());
    exit;
}

if ($path === '/cabinet/profile' && $method === 'PUT') {
    $user = requireAuth();
    $name = trim($input['name'] ?? '');
    $email = trim($input['email'] ?? '');
    if (!$name || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['error' => 'Некорректное имя или email']);
        exit;
    }
    $stmt = $pdo->prepare("UPDATE users SET name = ?, email = ? WHERE id = ?");
    $stmt->execute([$name, $email, $user['id']]);
    $_SESSION['user']['name'] = $name;
    $_SESSION['user']['email'] = $email;
    echo json_encode(['message' => 'Профиль обновлен', 'user' => $_SESSION['user']]);
    exit;
}

if ($path === '/cabinet/change-password' && $method === 'POST') {
    $user = requireAuth();
    $oldPass = $input['oldPassword'] ?? '';
    $newPass = $input['newPassword'] ?? '';

    if (strlen($newPass) < 6) {
        http_response_code(400);
        echo json_encode(['error' => 'Новый пароль должен быть не менее 6 символов']);
        exit;
    }
    $stmt = $pdo->prepare("SELECT password_hash FROM users WHERE id = ?");
    $stmt->execute([$user['id']]);
    $row = $stmt->fetch();

    if (!$row || !password_verify($oldPass, $row['password_hash'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Старый пароль введен неверно']);
        exit;
    }
    $newHash = password_hash($newPass, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
    $stmt->execute([$newHash, $user['id']]);
    echo json_encode(['message' => 'Пароль успешно изменен']);
    exit;
}

// --- 4. АДМИН-ПАНЕЛЬ (только для роли Admin) ---
if ($path === '/admin/contacts' && $method === 'GET') {
    $user = requireAuth();
    if ($user['role'] !== 'Admin') {
        http_response_code(403);
        echo json_encode(['error' => 'Доступ запрещён: требуются права Admin']);
        exit;
    }
    $stmt = $pdo->query("SELECT * FROM contacts ORDER BY id DESC");
    echo json_encode($stmt->fetchAll());
    exit;
}

http_response_code(404);
echo json_encode(['error' => 'Endpoint не найден']);
