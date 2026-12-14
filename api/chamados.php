<?php
declare(strict_types=1);

session_start();
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/db.php';

const CATEGORIAS_VALIDAS = ['Hardware', 'Software', 'Rede', 'Periféricos', 'Outros'];
const PRIORIDADES_VALIDAS = ['Baixa', 'Média', 'Alta', 'Crítica'];
const STATUS_VALIDOS = ['Aberto', 'Em andamento', 'Concluído'];

function exigirAutenticacao(): array {
    if (empty($_SESSION['usuario'])) {
        http_response_code(401);
        echo json_encode(['mensagem' => 'Sessão expirada ou não autenticada. Faça login para continuar.']);
        exit;
    }
    return $_SESSION['usuario'];
}

function exigirSuporte(array $usuario): void {
    if (($usuario['perfil'] ?? '') !== 'suporte') {
        http_response_code(403);
        echo json_encode(['mensagem' => 'Acesso negado. Apenas a equipe de suporte pode realizar esta ação.']);
        exit;
    }
}

function lerJson(): array {
    $bruto = file_get_contents('php://input');
    $dados = json_decode($bruto ?: '', true);
    if (!is_array($dados)) {
        http_response_code(400);
        echo json_encode(['mensagem' => 'Formato JSON inválido.']);
        exit;
    }
    return $dados;
}

function buscarHistoricoPorChamado(PDO $pdo, int $chamadoId): array {
    $stmt = $pdo->prepare(
        'SELECT id, status_novo, observacao, autor, criado_em
         FROM chamados_historico
         WHERE chamado_id = :id
         ORDER BY id ASC'
    );
    $stmt->execute([':id' => $chamadoId]);
    return $stmt->fetchAll();
}

$usuarioLogado = exigirAutenticacao();
$metodo = $_SERVER['REQUEST_METHOD'];

// 1. GET -> Lista todos os chamados com sua linha do tempo
if ($metodo === 'GET') {
    try {
        $chamados = $pdo->query(
            'SELECT id, usuario_id, protocolo, laboratorio, computador, categoria, prioridade,
                    solicitante, descricao, status, nota_tecnica, criado_em, atualizado_em
             FROM chamados
             ORDER BY id DESC'
        )->fetchAll();

        $todosHistoricos = $pdo->query(
            'SELECT id, chamado_id, status_novo, observacao, autor, criado_em
             FROM chamados_historico
             ORDER BY id ASC'
        )->fetchAll();

        $mapaHistorico = [];
        foreach ($todosHistoricos as $h) {
            $cid = (int)$h['chamado_id'];
            $mapaHistorico[$cid][] = $h;
        }

        foreach ($chamados as &$c) {
            $cid = (int)$c['id'];
            $c['historico'] = $mapaHistorico[$cid] ?? [];
        }
        unset($c);

        echo json_encode([
            'total' => count($chamados),
            'chamados' => $chamados,
        ]);
        exit;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['mensagem' => 'Erro ao consultar os chamados no banco de dados.']);
        exit;
    }
}

// 2. POST -> Cadastra novo chamado vinculado ao usuário autenticado
if ($metodo === 'POST') {
    $entrada = lerJson();

    $laboratorio = trim((string)($entrada['laboratorio'] ?? ''));
    $computador = strtoupper(trim((string)($entrada['computador'] ?? '')));
    $categoria = trim((string)($entrada['categoria'] ?? 'Hardware'));
    $prioridade = trim((string)($entrada['prioridade'] ?? 'Média'));
    $solicitanteInformado = trim((string)($entrada['solicitante'] ?? ''));
    $solicitante = $solicitanteInformado !== '' ? $solicitanteInformado : (string)$usuarioLogado['nome'];
    $descricao = trim((string)($entrada['descricao'] ?? ''));

    $erros = [];
    if ($laboratorio === '') $erros['laboratorio'] = 'Informe o laboratório.';
    if ($computador === '') $erros['computador'] = 'Informe a identificação do computador (ex.: PC-12).';
    if (!in_array($categoria, CATEGORIAS_VALIDAS, true)) $erros['categoria'] = 'Categoria inválida.';
    if (!in_array($prioridade, PRIORIDADES_VALIDAS, true)) $erros['prioridade'] = 'Prioridade inválida.';
    if ($descricao === '') $erros['descricao'] = 'Descreva o problema encontrado.';

    if (!empty($erros)) {
        http_response_code(400);
        echo json_encode([
            'mensagem' => 'Preencha corretamente os campos obrigatórios.',
            'erros' => $erros,
        ]);
        exit;
    }

    try {
        $pdo->beginTransaction();

        $ultimoId = (int)$pdo->query('SELECT COALESCE(MAX(id), 0) FROM chamados')->fetchColumn();
        $protocolo = sprintf('CH-%03d', $ultimoId + 1);

        $stmt = $pdo->prepare(
            'INSERT INTO chamados (usuario_id, protocolo, laboratorio, computador, categoria, prioridade, solicitante, descricao)
             VALUES (:usuario_id, :protocolo, :laboratorio, :computador, :categoria, :prioridade, :solicitante, :descricao)'
        );
        $stmt->execute([
            ':usuario_id' => (int)$usuarioLogado['id'],
            ':protocolo' => $protocolo,
            ':laboratorio' => $laboratorio,
            ':computador' => $computador,
            ':categoria' => $categoria,
            ':prioridade' => $prioridade,
            ':solicitante' => $solicitante,
            ':descricao' => $descricao,
        ]);

        $novoId = (int)$pdo->lastInsertId();

        $stmtHist = $pdo->prepare(
            'INSERT INTO chamados_historico (chamado_id, status_novo, observacao, autor)
             VALUES (:chamado_id, :status_novo, :observacao, :autor)'
        );
        $stmtHist->execute([
            ':chamado_id' => $novoId,
            ':status_novo' => 'Aberto',
            ':observacao' => 'Chamado registrado pelo Portal do Solicitante.',
            ':autor' => $solicitante,
        ]);

        $pdo->commit();

        $consulta = $pdo->prepare('SELECT * FROM chamados WHERE id = :id');
        $consulta->execute([':id' => $novoId]);
        $chamadoCriado = $consulta->fetch();
        $chamadoCriado['historico'] = buscarHistoricoPorChamado($pdo, $novoId);

        http_response_code(201);
        echo json_encode([
            'mensagem' => "Chamado {$protocolo} registrado com sucesso!",
            'chamado' => $chamadoCriado,
        ]);
        exit;
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['mensagem' => 'Erro ao salvar o chamado no banco de dados.']);
        exit;
    }
}

// 3. PATCH -> Exclusivo do Suporte: atualiza status/nota técnica e grava na timeline
if ($metodo === 'PATCH') {
    exigirSuporte($usuarioLogado);

    $entrada = lerJson();

    $id = (int)($entrada['id'] ?? 0);
    $status = trim((string)($entrada['status'] ?? ''));
    $temNota = array_key_exists('nota_tecnica', $entrada);
    $notaTecnica = $temNota ? trim((string)$entrada['nota_tecnica']) : null;
    $autor = (string)$usuarioLogado['nome'];

    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(['mensagem' => 'ID do chamado inválido.']);
        exit;
    }

    if (!in_array($status, STATUS_VALIDOS, true)) {
        http_response_code(400);
        echo json_encode(['mensagem' => 'Status inválido.']);
        exit;
    }

    try {
        $atualStmt = $pdo->prepare('SELECT * FROM chamados WHERE id = :id');
        $atualStmt->execute([':id' => $id]);
        $atual = $atualStmt->fetch();

        if (!$atual) {
            http_response_code(404);
            echo json_encode(['mensagem' => 'Chamado não encontrado.']);
            exit;
        }

        $notaFinal = $temNota
            ? ($notaTecnica !== '' ? $notaTecnica : null)
            : $atual['nota_tecnica'];

        $pdo->beginTransaction();

        $stmt = $pdo->prepare(
            'UPDATE chamados
             SET status = :status, nota_tecnica = :nota_tecnica
             WHERE id = :id'
        );
        $stmt->execute([
            ':status' => $status,
            ':nota_tecnica' => $notaFinal,
            ':id' => $id,
        ]);

        $obsHistorico = ($temNota && $notaTecnica !== '')
            ? $notaTecnica
            : "Status alterado para \"{$status}\".";

        $stmtHist = $pdo->prepare(
            'INSERT INTO chamados_historico (chamado_id, status_novo, observacao, autor)
             VALUES (:chamado_id, :status_novo, :observacao, :autor)'
        );
        $stmtHist->execute([
            ':chamado_id' => $id,
            ':status_novo' => $status,
            ':observacao' => $obsHistorico,
            ':autor' => $autor,
        ]);

        $pdo->commit();

        $consulta = $pdo->prepare('SELECT * FROM chamados WHERE id = :id');
        $consulta->execute([':id' => $id]);
        $chamadoAtualizado = $consulta->fetch();
        $chamadoAtualizado['historico'] = buscarHistoricoPorChamado($pdo, $id);

        echo json_encode([
            'mensagem' => 'Chamado atualizado com sucesso!',
            'chamado' => $chamadoAtualizado,
        ]);
        exit;
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['mensagem' => 'Erro ao atualizar o chamado.']);
        exit;
    }
}

// 4. DELETE -> Exclusivo do Suporte: remove o chamado
if ($metodo === 'DELETE') {
    exigirSuporte($usuarioLogado);

    $id = (int)($_GET['id'] ?? 0);

    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(['mensagem' => 'Informe um ID válido para exclusão.']);
        exit;
    }

    try {
        $stmt = $pdo->prepare('DELETE FROM chamados WHERE id = :id');
        $stmt->execute([':id' => $id]);

        if ($stmt->rowCount() === 0) {
            http_response_code(404);
            echo json_encode(['mensagem' => 'Chamado não encontrado.']);
            exit;
        }

        echo json_encode(['mensagem' => 'Chamado removido com sucesso.']);
        exit;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['mensagem' => 'Erro ao excluir o chamado.']);
        exit;
    }
}

http_response_code(405);
echo json_encode(['mensagem' => 'Método HTTP não permitido.']);