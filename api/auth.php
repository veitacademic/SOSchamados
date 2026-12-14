<?php
declare(strict_types=1);

session_start();
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/db.php';

/**
 * Garante que as 2 contas de demonstração existam no banco
 * com senhas criptografadas via password_hash().
 */
function garantirContasPadrao(PDO $pdo): void {
    $total = (int)$pdo->query('SELECT COUNT(*) FROM usuarios')->fetchColumn();
    if ($total > 0) {
        return;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO usuarios (nome, email, senha_hash, perfil)
         VALUES (:nome, :email, :senha_hash, :perfil)'
    );

    $contas = [
        [
            ':nome' => 'Equipe de Suporte',
            ':email' => 'suporte@alquimista.edu.br',
            ':senha_hash' => password_hash('suporte123', PASSWORD_DEFAULT),
            ':perfil' => 'suporte',
        ],
        [
            ':nome' => 'Bia (Aluna)',
            ':email' => 'aluno@alquimista.edu.br',
            ':senha_hash' => password_hash('aluno123', PASSWORD_DEFAULT),
            ':perfil' => 'solicitante',
        ],
    ];

    foreach ($contas as $conta) {
        $stmt->execute($conta);
    }
}

try {
    garantirContasPadrao($pdo);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['mensagem' => 'Erro ao inicializar tabela de usuários.']);
    exit;
}

$metodo = $_SERVER['REQUEST_METHOD'];

// GET -> Verifica se há usuário logado na sessão atual
if ($metodo === 'GET') {
    if (!empty($_SESSION['usuario'])) {
        echo json_encode([
            'autenticado' => true,
            'usuario' => $_SESSION['usuario'],
        ]);
        exit;
    }

    echo json_encode([
        'autenticado' => false,
        'usuario' => null,
    ]);
    exit;
}

// POST -> Login, Cadastro ou Logout
if ($metodo === 'POST') {
    $entrada = json_decode(file_get_contents('php://input') ?: '', true);
    if (!is_array($entrada)) {
        http_response_code(400);
        echo json_encode(['mensagem' => 'Formato JSON inválido.']);
        exit;
    }

    $acao = trim((string)($entrada['acao'] ?? ''));

    // 1. LOGOUT
    if ($acao === 'logout') {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                $params['secure'],
                $params['httponly']
            );
        }
        session_destroy();

        echo json_encode(['mensagem' => 'Sessão encerrada com sucesso.']);
        exit;
    }

    // 2. LOGIN
    if ($acao === 'login') {
        $email = mb_strtolower(trim((string)($entrada['email'] ?? '')));
        $senha = (string)($entrada['senha'] ?? '');

        if ($email === '' || $senha === '') {
            http_response_code(400);
            echo json_encode(['mensagem' => 'Informe e-mail e senha.']);
            exit;
        }

        try {
            $stmt = $pdo->prepare(
                'SELECT id, nome, email, senha_hash, perfil
                 FROM usuarios
                 WHERE email = :email
                 LIMIT 1'
            );
            $stmt->execute([':email' => $email]);
            $usuario = $stmt->fetch();

            if (!$usuario || !password_verify($senha, $usuario['senha_hash'])) {
                http_response_code(401);
                echo json_encode(['mensagem' => 'E-mail ou senha inválidos.']);
                exit;
            }

            session_regenerate_id(true);
            $_SESSION['usuario'] = [
                'id' => (int)$usuario['id'],
                'nome' => $usuario['nome'],
                'email' => $usuario['email'],
                'perfil' => $usuario['perfil'],
            ];

            echo json_encode([
                'mensagem' => "Bem-vindo(a), {$usuario['nome']}!",
                'usuario' => $_SESSION['usuario'],
            ]);
            exit;
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['mensagem' => 'Erro ao processar login.']);
            exit;
        }
    }

    // 3. CADASTRO DE NOVO SOLICITANTE
    if ($acao === 'cadastro') {
        $nome = trim((string)($entrada['nome'] ?? ''));
        $email = mb_strtolower(trim((string)($entrada['email'] ?? '')));
        $senha = (string)($entrada['senha'] ?? '');

        if ($nome === '' || mb_strlen($nome) < 3) {
            http_response_code(400);
            echo json_encode(['mensagem' => 'Informe seu nome completo (mínimo 3 caracteres).']);
            exit;
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(['mensagem' => 'Informe um e-mail válido.']);
            exit;
        }
        if (strlen($senha) < 6) {
            http_response_code(400);
            echo json_encode(['mensagem' => 'A senha deve ter no mínimo 6 caracteres.']);
            exit;
        }

        try {
            $check = $pdo->prepare('SELECT id FROM usuarios WHERE email = :email LIMIT 1');
            $check->execute([':email' => $email]);
            if ($check->fetch()) {
                http_response_code(409);
                echo json_encode(['mensagem' => 'Este e-mail já está cadastrado.']);
                exit;
            }

            $stmt = $pdo->prepare(
                'INSERT INTO usuarios (nome, email, senha_hash, perfil)
                 VALUES (:nome, :email, :senha_hash, :perfil)'
            );
            $stmt->execute([
                ':nome' => $nome,
                ':email' => $email,
                ':senha_hash' => password_hash($senha, PASSWORD_DEFAULT),
                ':perfil' => 'solicitante',
            ]);

            $novoId = (int)$pdo->lastInsertId();
            session_regenerate_id(true);
            $_SESSION['usuario'] = [
                'id' => $novoId,
                'nome' => $nome,
                'email' => $email,
                'perfil' => 'solicitante',
            ];

            http_response_code(201);
            echo json_encode([
                'mensagem' => 'Conta criada com sucesso!',
                'usuario' => $_SESSION['usuario'],
            ]);
            exit;
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['mensagem' => 'Erro ao cadastrar usuário.']);
            exit;
        }
    }

    http_response_code(400);
    echo json_encode(['mensagem' => 'Ação inválida.']);
    exit;
}

http_response_code(405);
echo json_encode(['mensagem' => 'Método HTTP não permitido.']);