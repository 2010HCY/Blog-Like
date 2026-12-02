<?php
/* 配置 */

define('DB_HOST', 'HOST');       // 数据库主机地址
define('DB_NAME', 'DbName');     // 数据库名称
define('DB_USER', 'DbUser');     // 数据库用户名
define('DB_PASS', 'Password');   // 数据库密码

// 允许的域名
$ALLOW_DOMAINS = [
    'example.com', // 可添加多个，用逗号分隔
    'example.example.com',
];

$ROUTE_MAP = [
    '/like'    => 'handle_like',
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allow = false;

foreach ($ALLOW_DOMAINS as $dom) {
    if (preg_match("~^https://([a-z0-9-]+\.)?$dom$~i", $origin)) {
        $allow = true;
        break;
    }
}

if ($allow) {
    header("Access-Control-Allow-Origin: $origin");
} else {
    header("Access-Control-Allow-Origin: https://example.com"); // 默认允许的域名，自己修改
}

header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, X-Requested-With, Authorization, Accept");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit();
}

function getRow($Db, $Table, $Key, $Val, $forupdate=false) {
    $sql = "SELECT * FROM $Table WHERE $Key = ?";
    if ($forupdate) $sql .= " FOR UPDATE";
    $stmt = $Db->prepare($sql);
    $stmt->execute([$Val]);
    return $stmt->fetch(PDO::FETCH_ASSOC);
}

try {
    $Db = new PDO(
        'mysql:host='.DB_HOST.';dbname='.DB_NAME,
        DB_USER,
        DB_PASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode(['error'=>'数据库连接失败']);
    exit();
}

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if (array_key_exists($path, $ROUTE_MAP)) {
    $func = $ROUTE_MAP[$path];
    
    if (function_exists($func)) {
        $func($Db);
    } else {
        http_response_code(501);
        echo json_encode(['error' => '路由未定义处理函数']);
    }
} else {
    http_response_code(404);
    echo json_encode(['error' => 'Route not found']);
}

function handle_like($Db){
    $raw = file_get_contents('php://input');
    $Data = ($raw && $_SERVER['REQUEST_METHOD']==='POST') ? json_decode($raw, true) : [];

    $Url = trim($Data['Url'] ?? ($_GET['url'] ?? ''));
    $Add = intval($Data['Add'] ?? ($_GET['add'] ?? 0));

    if (!$Url) {
        http_response_code(400);
        echo json_encode(['error'=>'参数Url缺失']);
        exit();
    }

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $row = getRow($Db, 'Likes', 'Url', $Url);
        $likes = $row ? intval($row['Likes']) : 0;

        if (!$row) {
            $Db->prepare("INSERT INTO Likes (Url, Likes) VALUES (?, 0)")
                ->execute([$Url]);
        }

        echo json_encode(['likes'=>$likes]);
        exit();
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $Db->beginTransaction();

        $row = getRow($Db, 'Likes', 'Url', $Url, true);
        $likes = $row ? intval($row['Likes']) : 0;

        if ($Add > 0) $likes += $Add;
        if ($Add < 0) $likes = max(0, $likes + $Add);

        if ($row)
            $Db->prepare("UPDATE Likes SET Likes=? WHERE Url=?")->execute([$likes,$Url]);
        else
            $Db->prepare("INSERT INTO Likes (Url, Likes) VALUES (?, ?)")->execute([$Url,$likes]);

        $Db->commit();

        echo json_encode(['likes'=>$likes]);
        exit();
    }

    http_response_code(405);
    echo json_encode(['error'=>'Unsupported Method']);
    exit();
}

?>
