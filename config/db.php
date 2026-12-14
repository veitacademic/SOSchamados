<?php
declare(strict_types=1);

$host = '127.0.0.1';
$dbname = 'sos_chamados';
$user = 'root';
$pass = ''; // Padrão do XAMPP

try {
    $pdo = new PDO(
        "mysql:host={$host};dbname={$dbname};charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'mensagem' => 'Erro ao conectar ao banco de dados. Verifique se o MySQL do XAMPP está ativo.',
    ]);
    exit;
}