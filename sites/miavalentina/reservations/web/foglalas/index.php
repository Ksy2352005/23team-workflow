<?php
declare(strict_types=1);
require __DIR__ . '/../../foglalas-app/lib.php';
header("Content-Security-Policy: default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; script-src 'self'; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'");
$test = !empty(MV::$cfg['test_mode']);
if ($test) header('X-Robots-Tag: noindex, nofollow');
$v = '7';
?><!doctype html>
<html lang="hu">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#050608">
<?php if ($test): ?><meta name="robots" content="noindex,nofollow"><?php endif; ?>
<title>Asztalfoglalás – Mia Valentina Budapest</title>
<meta name="description" content="Foglalj asztalt a Mia Valentina étterembe vagy a Mia Bárba (élő sportközvetítések), Budapest.">
<link rel="icon" href="/src/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700&family=Sacramento&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/app.css?v=<?= $v ?>">
</head>
<body>
<div id="app" aria-live="polite"><noscript><p class="wrap">A foglaláshoz engedélyezd a JavaScriptet, vagy hívj minket: +36 70 577 7325.</p></noscript></div>
<script src="assets/plan.js?v=<?= $v ?>"></script>
<script src="assets/app.js?v=<?= $v ?>"></script>
</body>
</html>
