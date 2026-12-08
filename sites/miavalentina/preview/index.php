<?php
// PREVIEW (miavalentina.hu/elonezet/): homepage split into two venues, chosen with two tabs at the top.
// Not linked from the live site; noindex. When approved it replaces web/index.php.
$base   = 'https://miavalentina.hu';
$phone  = '+36705777325';
$phoneShow = '06 70 577 7325';
$email  = 'info@miavalentina.hu';
$menu   = 'https://canary.swipelime.com/4/EBkJJXgCSBoLX2AKe/dC4TQ7KCPR7qjW4og';
$maps   = 'https://www.google.com/maps/place/Mia+Valentina+Budapest/@47.4990687,19.0525209,444m/data=!3m3!1e3!4b1!5s0x4741dc6a893cdfeb:0x5e705a3ebf86583e!4m6!3m5!1s0x4741dd1646dc3b59:0xd2ce7d1e70372d4d!8m2!3d47.4990651!4d19.0550958!16s%2Fg%2F11swvll35x';
$embed  = 'https://maps.google.com/maps?q=Bajcsy-Zsilinszky+%C3%BAt+9,+1065+Budapest&hl=en&z=17&output=embed';
$bookingPath = '/foglalas-teszt/';   // booking widget (test version for now)

$lang  = (isset($_GET['lang']) && $_GET['lang'] === 'hu') ? 'hu' : 'en';
$venue = (isset($_GET['v']) && $_GET['v'] === 'bar') ? 'bar' : 'restaurant';
$T = [
 'en' => [
  'title' => 'Mia Valentina Budapest | Italian Restaurant & Sport Bar',
  'tabR' => 'Mia Valentina Restaurant', 'tabRsub' => 'Italian kitchen', 'tabB' => 'Mia Bar (Live Sports)', 'tabBsub' => 'Big screens · cold drinks',
  'choose' => 'Choose your place',
  'tagR' => 'ITALIAN KITCHEN', 'pR' => 'Table service and a full Italian kitchen, for dinners with family and friends.',
  'tagB' => 'SPORT BAR & KITCHEN', 'pB' => 'Big screens, cold drinks and kitchen food for football, basketball and handball nights.', 'former' => 'Formerly Fortunato Budapest',
  'book' => 'BOOK A TABLE', 'call' => 'CALL US', 'menu' => 'SEE THE MENU', 'bookH' => 'Book a table',
  'altPasta' => 'Spaghetti with tomato sauce poured from the pan into a white bowl', 'altPizza' => 'Neapolitan salami pizza with basil on a wooden table',
  'altEvening' => 'Guests at dinner in the restaurant in the evening, under fairy lights', 'altBp' => 'The Budapest Eye at sunset, in the city centre',
  'find' => 'Find us', 'map' => 'OPEN IN GOOGLE MAPS', 'touch' => 'Get in touch', 'hours' => 'Opening hours', 'wk' => 'Mon–Fri', 'we' => 'Sat–Sun',
  'mH' => 'Matches at Mia Bar', 'mSub' => 'Live on our big screens – the next two weeks', 'mBook' => 'Book a table', 'mLive' => 'LIVE NOW', 'mMore' => 'more matches',
  'nBook' => 'BOOKING', 'nVisit' => 'VISIT', 'callShort' => 'Call us', 'view' => 'View Menu', 'preview' => 'PREVIEW – not the live website yet',
 ],
 'hu' => [
  'title' => 'Mia Valentina Budapest | Olasz étterem és Sport Bar',
  'tabR' => 'Mia Valentina Étterem', 'tabRsub' => 'Olasz konyha', 'tabB' => 'Mia Bar (élő sport)', 'tabBsub' => 'Kivetítők · hideg italok',
  'choose' => 'Válaszd ki, hová jönnél',
  'tagR' => 'OLASZ KONYHA', 'pR' => 'Asztali kiszolgálás és teljes olasz konyha, családi és baráti vacsorákhoz.',
  'tagB' => 'SPORT BAR & KONYHA', 'pB' => 'Nagy kivetítők, hideg italok és konyhai ételek foci-, kosár- és kézilabdameccsekhez.', 'former' => 'Korábban Fortunato Budapest',
  'book' => 'ASZTALFOGLALÁS', 'call' => 'HÍVJ MINKET', 'menu' => 'ÉTLAP', 'bookH' => 'Asztalfoglalás',
  'altPasta' => 'Paradicsomszószos spagetti, ahogy a serpenyőből a fehér tányérba kerül', 'altPizza' => 'Szalámis nápolyi pizza bazsalikommal, fa asztalon',
  'altEvening' => 'Esti vendégek vacsoráznak az étteremben, fényfüzérek alatt', 'altBp' => 'A Budapest Eye naplementében, a belvárosban',
  'find' => 'Itt találsz', 'map' => 'MEGNYITÁS A GOOGLE TÉRKÉPEN', 'touch' => 'Kapcsolat', 'hours' => 'Nyitvatartás', 'wk' => 'Hétfő–Péntek', 'we' => 'Szombat–Vasárnap',
  'mH' => 'Meccsek a Mia Barban', 'mSub' => 'Élőben a kivetítőkön – a következő két hét', 'mBook' => 'Asztalfoglalás', 'mLive' => 'MOST ÉLŐ', 'mMore' => 'további meccs',
  'nBook' => 'FOGLALÁS', 'nVisit' => 'LÁTOGATÁS', 'callShort' => 'Hívj minket', 'view' => 'Étlap', 'preview' => 'ELŐNÉZET – még nem az élő weboldal',
 ],
];
$t = $T[$lang];
$h = function ($s) { return htmlspecialchars($s, ENT_QUOTES); };
$q = function ($v) use ($lang) { return '?v=' . $v . ($lang === 'hu' ? '&amp;lang=hu' : ''); };
$bookSrc = function ($v) use ($bookingPath, $lang) { return $bookingPath . '?embed=1&amp;lock=1&amp;venue=' . $v . '&amp;lang=' . $lang; };
header('X-Robots-Tag: noindex, nofollow');
// Sport Bar matches (next 14 days) from the booking database; the section is left out if anything fails.
$matches = [];
try {
    $lib = ($_SERVER['DOCUMENT_ROOT'] ?? '') . '/../foglalas-app/lib.php';
    if (is_file($lib)) { require_once $lib; $matches = MV::fixtures(date('Y-m-d'), 14, true); }
} catch (Throwable $e) { error_log('[preview matches] ' . $e->getMessage()); $matches = []; }
$byDay = [];
foreach ($matches as $m) $byDay[$m['date']][] = $m;
$dayName = function ($d) use ($lang) {
    $ts = strtotime($d); $today = date('Y-m-d'); $tom = date('Y-m-d', strtotime('+1 day'));
    if ($d === $today) return $lang === 'hu' ? 'Ma' : 'Today';
    if ($d === $tom) return $lang === 'hu' ? 'Holnap' : 'Tomorrow';
    $wd = $lang === 'hu' ? ['vasárnap','hétfő','kedd','szerda','csütörtök','péntek','szombat'][date('w', $ts)] : date('l', $ts);
    $mo = $lang === 'hu' ? ['jan.','febr.','márc.','ápr.','máj.','jún.','júl.','aug.','szept.','okt.','nov.','dec.'][date('n', $ts) - 1] : date('M', $ts);
    return $lang === 'hu' ? $mo . ' ' . date('j', $ts) . '., ' . $wd : $wd . ', ' . date('j', $ts) . ' ' . $mo;
};
// team badge: initials of the name (club crests are trademarks, not used)
$initials = function ($name) {
    $skip = ['1','2','fc','cf','ac','sc','ss','as','afc','rc','cd','ud','sd','vfb','vfl','tsg','sv','1.','fk','sk','and','de','la','of','the'];
    $w = array_values(array_filter(preg_split('/[\s.-]+/u', $name), function ($x) use ($skip) { return $x !== '' && !in_array(mb_strtolower($x), $skip, true); }));
    if (!$w) $w = [$name];
    $s = count($w) === 1 ? mb_substr($w[0], 0, 3) : mb_substr($w[0], 0, 1) . mb_substr($w[1], 0, 1) . (count($w) > 2 ? mb_substr($w[2], 0, 1) : '');
    return mb_strtoupper($s);
};
// team crest: /crests/<slug>.png on our own server (uploaded by the monthly update); initials if there is none
$teamSlug = function ($name) {
    $map = ['á'=>'a','à'=>'a','â'=>'a','ä'=>'a','ã'=>'a','å'=>'a','ā'=>'a','é'=>'e','è'=>'e','ê'=>'e','ë'=>'e','í'=>'i','ì'=>'i','î'=>'i','ï'=>'i','ó'=>'o','ò'=>'o','ô'=>'o','ö'=>'o','õ'=>'o','ő'=>'o','ø'=>'o','ú'=>'u','ù'=>'u','û'=>'u','ü'=>'u','ű'=>'u','ç'=>'c','ć'=>'c','č'=>'c','ñ'=>'n','ń'=>'n','ß'=>'ss','ł'=>'l','š'=>'s','ś'=>'s','ž'=>'z','ź'=>'z','ż'=>'z','ý'=>'y','ğ'=>'g','ı'=>'i','ş'=>'s','ř'=>'r','ě'=>'e','ů'=>'u','ň'=>'n','ť'=>'t','ď'=>'d','ľ'=>'l','ĺ'=>'l','ŕ'=>'r','ę'=>'e','ą'=>'a','ė'=>'e','į'=>'i','ų'=>'u','ū'=>'u','ō'=>'o','ă'=>'a','ș'=>'s','ț'=>'t','ţ'=>'t','ļ'=>'l','ķ'=>'k','ņ'=>'n','ģ'=>'g','đ'=>'d','æ'=>'ae','œ'=>'oe','ê'=>'e'];
    $s = strtr(mb_strtolower(trim($name)), $map);
    return trim(preg_replace('/[^a-z0-9]+/', '-', $s), '-');
};
// all crests come from ONE image (/crests/sprite.webp, built by fixtures/crests.py sprite): the host refuses dozens of files at once
$sprite = null;
$sj = ($_SERVER['DOCUMENT_ROOT'] ?? '') . '/crests/sprite.json';
if (is_file($sj)) { $sprite = json_decode((string)file_get_contents($sj), true); if ($sprite) $sprite['v'] = filemtime($sj); }
$crest = function ($name) use ($teamSlug, $initials, $h, $sprite) {
    $slug = $teamSlug($name);
    if ($sprite && isset($sprite['index'][$slug])) {
        $i = (int)$sprite['index'][$slug]; $c = (int)$sprite['cols'];
        return '<i class="cs" style="background-position:-' . (($i % $c) * 32) . 'px -' . (intdiv($i, $c) * 32) . 'px"></i>';
    }
    return $h($initials($name));
};
// booking time for a match: kick-off rounded down to the half hour, at the latest 21:00 (last booking start)
$bookTime = function ($time) { [$hh, $mm] = array_map('intval', explode(':', $time)); $m = min(21 * 60, $hh * 60 + ($mm >= 30 ? 30 : 0)); return sprintf('%02d:%02d', intdiv($m, 60), $m % 60); };
?><!DOCTYPE html>
<html lang="<?= $lang ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<meta name="robots" content="noindex,nofollow">
<title><?= $h($t['title']) ?></title>
<link rel="icon" href="/logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700&family=Sacramento&display=swap" rel="stylesheet">
<style>
:root{color-scheme:dark;--black:#050608;--gold:#f7b136;--green:#2f7d3a;--green-d:#1f5a28;--red:#c10a2d;--red-d:#8a0820;--white:#fff;--mute:#b9bbc0;--line:#26282d}
*{box-sizing:border-box}
html{scroll-behavior:smooth;background:var(--black)}
body{margin:0;background:var(--black);color:var(--white);font:500 17px/1.6 Quicksand,system-ui,sans-serif;padding-top:env(safe-area-inset-top,0px)}
h1,h2{margin:0;font-family:Sacramento,"Brush Script MT",cursive;font-weight:400;color:var(--gold);line-height:1}
a{color:inherit}
:focus-visible{outline:3px solid var(--gold);outline-offset:3px}
.preview{background:repeating-linear-gradient(45deg,#3a2a05 0 14px,#2b1f04 14px 28px);color:var(--gold);text-align:center;font-weight:700;font-size:13px;letter-spacing:.08em;padding:6px 12px}
.bar{display:flex;justify-content:space-between;align-items:center;padding:14px clamp(16px,4vw,48px);gap:12px;max-width:1300px;margin:0 auto}
.bar img{width:56px;height:56px;display:block}
.bar nav{display:flex;gap:22px;align-items:center;font-size:15px;letter-spacing:.14em}
.bar nav a{text-decoration:none}
.lang{display:flex;border:1.5px solid var(--gold);border-radius:999px;overflow:hidden;font-weight:700;font-size:14px;letter-spacing:.1em}
.lang a{padding:6px 12px;text-decoration:none;color:var(--gold)}
.lang a[aria-current="true"]{background:var(--gold);color:var(--black)}
.wrap{max-width:1200px;margin:0 auto;padding:0 clamp(16px,4vw,48px)}

/* the two venues, chosen at the top */
.pick{margin-top:6px}
.pick .lbl{display:block;text-align:center;color:var(--mute);font-size:13px;letter-spacing:.22em;text-transform:uppercase;margin-bottom:12px}
.tabs{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tab{display:flex;flex-direction:column;gap:2px;text-decoration:none;border-radius:24px;padding:18px 22px;border:2px solid var(--line);background:#0c0d10;transition:background .25s,border-color .25s,transform .25s}
.tab .name{font-family:Sacramento,"Brush Script MT",cursive;font-size:clamp(34px,4.6vw,52px);line-height:1.05;color:var(--white)}
.tab .sub{font-size:13px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--mute)}
.tab.r{border-color:var(--green)} .tab.b{border-color:var(--red)}
.tab:hover{transform:translateY(-2px)}
.tab[aria-selected="true"].r{background:var(--green)} .tab[aria-selected="true"].b{background:var(--red)}
.tab[aria-selected="true"] .sub{color:rgba(255,255,255,.85)}
.tab[aria-selected="false"]{opacity:.85}
@media (max-width:640px){.tab{padding:12px 12px;border-radius:18px}.tab .name{font-size:clamp(22px,6.6vw,28px)}.tab .sub{font-size:10px;letter-spacing:.08em}}

/* venue content: only the chosen venue is shown */
body [data-for]{display:none}
body[data-venue="restaurant"] [data-for="restaurant"],body[data-venue="bar"] [data-for="bar"]{display:block}
.hero{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(20px,4vw,48px);align-items:center;margin-top:28px}
body[data-venue="restaurant"] .hero[data-for="restaurant"]{display:grid}
.hero .tag{letter-spacing:.2em;font-size:13px;font-weight:700;color:var(--gold)}
.hero h1{font-size:clamp(56px,8vw,96px);color:var(--white);margin:8px 0 6px}
.hero p{margin:10px 0 0;max-width:40ch;color:#e6e6e6;font-size:clamp(17px,2vw,20px)}
.hero small{display:block;margin-top:10px;color:var(--mute);letter-spacing:.06em}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}
.btn{display:inline-block;padding:12px 22px;border-radius:999px;font-weight:700;letter-spacing:.06em;text-decoration:none;background:var(--gold);color:var(--black)}
.btn.o{background:none;border:2px solid var(--white);color:var(--white)}
.btn .nw{white-space:nowrap}
.photo{margin:0;border-radius:28px;overflow:hidden;background:#111}
.photo img{display:block;width:100%;height:100%;object-fit:cover}
.hero .photo{aspect-ratio:4/5}
.gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:clamp(28px,5vw,56px)}
body[data-venue="restaurant"] .gallery[data-for="restaurant"]{display:grid}
.gallery .photo{aspect-ratio:4/5;border-radius:22px}
.barhero{margin-top:28px;background:var(--red);border-radius:32px;padding:clamp(28px,5vw,64px)}
.barhero .tag{letter-spacing:.2em;font-size:13px;font-weight:700}
.barhero h1{font-size:clamp(56px,8vw,96px);color:var(--white);margin:8px 0 6px}
.barhero p{margin:10px 0 0;max-width:44ch;font-size:clamp(17px,2vw,20px)}
.barhero small{display:block;margin-top:10px;opacity:.85;letter-spacing:.06em}
/* matches (bar): green / white / red */
.matches{margin-top:clamp(28px,5vw,56px)}
.matches h2{font-size:clamp(46px,6vw,68px);color:var(--white)}
.matches .msub{color:var(--mute);margin:6px 0 20px;letter-spacing:.06em}
.mday{border:1px solid #1f2126;border-radius:22px;background:linear-gradient(180deg,#0d0e11,#08090b);margin-bottom:12px;overflow:hidden}
.mday summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:16px 22px;font-weight:700;letter-spacing:.08em;font-size:15px;position:relative}
.mday summary::after{content:"";position:absolute;left:22px;right:22px;bottom:0;height:2px;background:linear-gradient(90deg,var(--green) 0 33.3%,var(--white) 33.3% 66.6%,var(--red) 66.6%);opacity:.75}
.mday:not([open]) summary::after{opacity:.25}
.mday summary::-webkit-details-marker{display:none}
.mday summary small{border:1.5px solid var(--white);color:var(--white);border-radius:999px;padding:0 10px;font-size:12px;letter-spacing:.04em}
.mday ul{list-style:none;margin:0;padding:6px 10px 10px}
.m{display:grid;grid-template-columns:1fr 150px 1fr 170px;gap:14px;align-items:center;padding:14px 12px;border-radius:16px}
.m+.m{border-top:1px solid #1a1c20}
.m:hover{background:#111317}
.team{display:flex;align-items:center;gap:12px;min-width:0;font-weight:700;font-size:16px}
.team.home{justify-content:flex-end;text-align:right}
.team .nm{overflow-wrap:anywhere}
.crest{flex:0 0 auto;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:700;letter-spacing:.06em;color:var(--white);background:radial-gradient(circle at 50% 35%,#1b1e23,#0a0b0d);border:2px solid var(--green);box-shadow:0 0 0 3px #0a0b0d,0 0 0 4px rgba(255,255,255,.18)}
.team.away .crest{border-color:var(--red)}
.crest:has(.cs){background:#fff}
.cs{display:block;width:32px;height:32px;background-image:url(/crests/sprite.webp?v=<?= $sprite['v'] ?? 0 ?>);background-repeat:no-repeat;background-size:<?= (int)($sprite['cols'] ?? 16) * 32 ?>px <?= (int)($sprite['rows'] ?? 1) * 32 ?>px}
.mid{display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center}
.mc{font-size:10.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--mute);white-space:nowrap}
.mt{font-size:24px;font-weight:700;color:var(--white);letter-spacing:.02em}
.mid em{font-style:normal;font-size:10px;font-weight:700;letter-spacing:.14em;background:var(--red);color:#fff;border-radius:999px;padding:1px 8px}
.mb{justify-self:end;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:.08em;text-transform:uppercase;border:1.5px solid var(--white);color:var(--white);border-radius:999px;padding:9px 16px;white-space:nowrap;transition:background .2s,color .2s,border-color .2s}
.mb:hover,.mb:focus-visible{background:var(--green);border-color:var(--green)}
@media (max-width:760px){
  .m{grid-template-columns:1fr auto 1fr;grid-template-areas:"h mid a" "b b b";gap:12px 8px;padding:16px 6px;align-items:start}
  .mid{padding-top:6px}
  .team{flex-direction:column;gap:6px;font-size:14px;text-align:center}
  .team.home{grid-area:h;justify-content:flex-start;text-align:center}
  .team.home .crest{order:-1}
  .team.away{grid-area:a}
  .mid{grid-area:mid}
  .mb{grid-area:b;justify-self:stretch;text-align:center}
}
@media (max-width:760px){
  .hero{grid-template-columns:1fr}
  .hero .photo{order:-1}
  .gallery{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:78%;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px;-webkit-overflow-scrolling:touch}
  .gallery .photo{scroll-snap-align:start}
}

/* booking */
.booking{margin-top:clamp(36px,6vw,64px)}
.booking .bk-in{border:1px solid var(--line);border-radius:32px;padding:clamp(16px,3vw,36px) clamp(8px,2.5vw,32px) 8px;background:linear-gradient(180deg,#0b0d10,#050608)}
.booking h2{font-size:clamp(46px,6vw,68px);text-align:center;margin-bottom:4px}
.booking .bk-sub{text-align:center;color:var(--mute);margin:0 0 8px;letter-spacing:.08em}
.booking iframe{display:block;width:100%;height:760px;border:0;background:transparent;color-scheme:dark}
@media (max-width:640px){.booking.wrap{padding:0}.booking .bk-in{border-radius:0;padding-left:0;padding-right:0;border-left:0;border-right:0}}

/* shared: visit */
.visit{display:grid;grid-template-columns:1fr 1fr;gap:40px;padding-top:clamp(48px,8vw,96px);padding-bottom:clamp(48px,8vw,96px)}
.visit h2{font-size:clamp(46px,6vw,68px);margin-bottom:12px}
.visit address{font-style:normal;font-size:20px}
.visit ul{list-style:none;padding:0;margin:14px 0 0;display:grid;gap:8px}
.visit li a{text-decoration:underline;text-decoration-color:var(--gold);text-underline-offset:5px}
.hours li{display:flex;justify-content:space-between;gap:16px;max-width:380px;border-bottom:1px solid var(--line);padding:6px 0}
.hours b{color:var(--gold);font-weight:700}
.visit h2.h2b{margin-top:36px}
.map{display:block;width:100%;height:300px;border:0;border-radius:20px;margin-top:22px}
footer{border-top:1px solid var(--line);padding:24px;color:var(--mute);font-size:14px;text-align:center;letter-spacing:.08em}
.sticky{display:none}
@media (max-width:760px){
  .visit{grid-template-columns:1fr}
  .bar nav a.nl{display:none}
  body{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}
  .sticky{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:50;gap:10px;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));background:rgba(5,6,8,.94);border-top:1px solid var(--line);backdrop-filter:blur(8px)}
  .sticky a{flex:1;text-align:center;padding:14px 8px;border-radius:999px;font-weight:700;text-decoration:none;letter-spacing:.04em}
  .sticky .a{background:var(--gold);color:var(--black)}
  .sticky .b{border:2px solid var(--gold);color:var(--gold)}
}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.tab{transition:none}}
</style>
</head>
<body data-venue="<?= $venue ?>">
<div class="preview" role="note"><?= $h($t['preview']) ?></div>
<header class="bar">
  <img src="/logo.png" alt="Mia Valentina Italian Kitchen logo">
  <nav aria-label="Main">
    <a class="nl" href="#booking"><?= $h($t['nBook']) ?></a>
    <a class="nl" href="#visit"><?= $h($t['nVisit']) ?></a>
    <div class="lang" role="group" aria-label="Language">
      <a href="?v=<?= $venue ?>" hreflang="en" lang="en"<?= $lang === 'en' ? ' aria-current="true"' : '' ?>>EN</a>
      <a href="?v=<?= $venue ?>&amp;lang=hu" hreflang="hu" lang="hu"<?= $lang === 'hu' ? ' aria-current="true"' : '' ?>>HU</a>
    </div>
  </nav>
</header>

<main>
<section class="pick wrap" aria-label="<?= $h($t['choose']) ?>">
  <span class="lbl"><?= $h($t['choose']) ?></span>
  <div class="tabs" role="tablist">
    <a class="tab r" role="tab" id="tab-restaurant" data-venue="restaurant" aria-controls="venue-restaurant" aria-selected="<?= $venue === 'restaurant' ? 'true' : 'false' ?>" href="<?= $q('restaurant') ?>"><span class="name"><?= $h($t['tabR']) ?></span><span class="sub"><?= $h($t['tabRsub']) ?></span></a>
    <a class="tab b" role="tab" id="tab-bar" data-venue="bar" aria-controls="venue-bar" aria-selected="<?= $venue === 'bar' ? 'true' : 'false' ?>" href="<?= $q('bar') ?>"><span class="name"><?= $h($t['tabB']) ?></span><span class="sub"><?= $h($t['tabBsub']) ?></span></a>
  </div>
</section>

<!-- RESTAURANT -->
<div id="venue-restaurant" role="tabpanel" aria-labelledby="tab-restaurant" data-for="restaurant" class="wrap">
  <section class="hero" data-for="restaurant">
    <div>
      <div class="tag"><?= $h($t['tagR']) ?></div>
      <h1><?= $h($t['tabR']) ?></h1>
      <p><?= $h($t['pR']) ?></p>
      <div class="btns">
        <a class="btn" href="#booking"><?= $h($t['book']) ?></a>
        <a class="btn o" data-track="call_restaurant" href="tel:<?= $phone ?>"><?= $h($t['call']) ?> · <span class="nw"><?= $phoneShow ?></span></a>
        <a class="btn o" data-track="view_menu" href="<?= $menu ?>"><?= $h($t['menu']) ?></a>
      </div>
    </div>
    <figure class="photo"><img src="img/rest-pasta.jpg" srcset="img/rest-pasta-640.jpg 640w, img/rest-pasta.jpg 1080w" sizes="(max-width:760px) 92vw, 46vw" width="1080" height="1620" alt="<?= $h($t['altPasta']) ?>" fetchpriority="high"></figure>
  </section>
  <section class="gallery" data-for="restaurant" aria-label="<?= $h($t['tabR']) ?>">
    <figure class="photo"><img src="img/rest-pizza.jpg" srcset="img/rest-pizza-640.jpg 640w, img/rest-pizza.jpg 1080w" sizes="(max-width:760px) 78vw, 31vw" width="1080" height="1350" alt="<?= $h($t['altPizza']) ?>" loading="lazy"></figure>
    <figure class="photo"><img src="img/rest-evening.jpg" srcset="img/rest-evening-640.jpg 640w, img/rest-evening.jpg 1024w" sizes="(max-width:760px) 78vw, 31vw" width="1024" height="1536" alt="<?= $h($t['altEvening']) ?>" loading="lazy"></figure>
    <figure class="photo"><img src="img/rest-budapest.jpg" srcset="img/rest-budapest-640.jpg 640w, img/rest-budapest.jpg 941w" sizes="(max-width:760px) 78vw, 31vw" width="941" height="1672" alt="<?= $h($t['altBp']) ?>" loading="lazy"></figure>
  </section>
</div>

<!-- BAR (no photos yet) -->
<div id="venue-bar" role="tabpanel" aria-labelledby="tab-bar" data-for="bar" class="wrap">
  <section class="barhero">
    <div class="tag"><?= $h($t['tagB']) ?></div>
    <h1><?= $h($t['tabB']) ?></h1>
    <p><?= $h($t['pB']) ?></p>
    <small><?= $h($t['former']) ?></small>
    <div class="btns">
      <a class="btn" href="#booking"><?= $h($t['book']) ?></a>
      <a class="btn o" data-track="call_sportbar" href="tel:<?= $phone ?>"><?= $h($t['call']) ?> · <span class="nw"><?= $phoneShow ?></span></a>
      <a class="btn o" data-track="view_menu" href="<?= $menu ?>"><?= $h($t['menu']) ?></a>
    </div>
  </section>
<?php if ($byDay): ?>
  <section class="matches" aria-labelledby="matches-h">
    <h2 id="matches-h"><?= $h($t['mH']) ?></h2>
    <p class="msub"><?= $h($t['mSub']) ?></p>
<?php $i = 0; foreach ($byDay as $d => $list): $i++; ?>
    <details class="mday"<?= $i <= 3 ? ' open' : '' ?>>
      <summary><span><?= $h($dayName($d)) ?></span><small><?= count($list) ?></small></summary>
      <ul>
<?php foreach ($list as $m): ?>
        <li class="m">
          <span class="team home"><span class="nm"><?= $h($m['home']) ?></span><span class="crest" aria-hidden="true"><?= $crest($m['home']) ?></span></span>
          <span class="mid"><span class="mc"><?= $h($m['competition']) ?></span><span class="mt"><?= $h($m['time']) ?></span><?php if ($m['live']): ?><em><?= $h($t['mLive']) ?></em><?php endif; ?></span>
          <span class="team away"><span class="crest" aria-hidden="true"><?= $crest($m['away']) ?></span><span class="nm"><?= $h($m['away']) ?></span></span>
          <?php if (!$m['live']): ?><a class="mb" href="#booking" data-book-date="<?= $h($m['date']) ?>" data-book-time="<?= $h($bookTime($m['time'])) ?>" aria-label="<?= $h($t['mBook'] . ': ' . $m['home'] . ' – ' . $m['away'] . ', ' . $dayName($m['date']) . ' ' . $m['time']) ?>"><?= $h($t['mBook']) ?></a><?php else: ?><span></span><?php endif; ?>
        </li>
<?php endforeach; ?>
      </ul>
    </details>
<?php endforeach; ?>
  </section>
<?php endif; ?>
</div>

<!-- BOOKING: the widget is fixed to the chosen venue -->
<section class="booking wrap" id="booking" aria-labelledby="booking-h">
  <div class="bk-in">
    <h2 id="booking-h"><?= $h($t['bookH']) ?></h2>
    <p class="bk-sub" data-for="restaurant"><?= $h($t['tabR']) ?></p>
    <p class="bk-sub" data-for="bar"><?= $h($t['tabB']) ?></p>
    <iframe id="mv-booking" src="<?= $bookSrc($venue) ?>" data-src-restaurant="<?= $bookSrc('restaurant') ?>" data-src-bar="<?= $bookSrc('bar') ?>" title="<?= $h($t['bookH']) ?>" loading="eager"></iframe>
  </div>
</section>

<section class="visit wrap" id="visit">
  <div>
    <h2><?= $h($t['find']) ?></h2>
    <address>Bajcsy-Zsilinszky út 9<br>1065 Budapest</address>
    <p><a class="btn" data-track="directions" href="<?= $maps ?>"><?= $h($t['map']) ?></a></p>
    <iframe class="map" title="Mia Valentina Budapest, Bajcsy-Zsilinszky út 9, 1065 Budapest" src="<?= $embed ?>" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
  </div>
  <div>
    <h2><?= $h($t['hours']) ?></h2>
    <ul class="hours">
      <li><span><?= $h($t['wk']) ?></span><b>12:00 – 22:30</b></li>
      <li><span><?= $h($t['we']) ?></span><b>12:00 – 22:30</b></li>
    </ul>
    <h2 class="h2b"><?= $h($t['touch']) ?></h2>
    <ul>
      <li><a data-track="call" href="tel:<?= $phone ?>"><?= $phoneShow ?></a></li>
      <li><a href="mailto:<?= $email ?>"><?= $email ?></a></li>
      <li><a href="https://www.instagram.com/miavalentinabudapest/">Instagram</a></li>
      <li><a href="https://www.facebook.com/Fortunatobudapest">Facebook</a></li>
    </ul>
  </div>
</section>
</main>
<footer>© MIA VALENTINA BUDAPEST</footer>

<div class="sticky" role="complementary" aria-label="Quick actions">
  <a class="a" data-track="call_sticky" href="tel:<?= $phone ?>"><?= $h($t['callShort']) ?></a>
  <a class="b" data-track="menu_sticky" href="<?= $menu ?>"><?= $h($t['view']) ?></a>
</div>

<script>
// Venue tabs: switch without reloading the page; the booking widget follows the chosen venue.
(function(){
  var f=document.getElementById('mv-booking');
  document.querySelectorAll('.tab[data-venue]').forEach(function(tab){
    tab.addEventListener('click',function(e){
      e.preventDefault();
      var v=tab.dataset.venue; if(document.body.dataset.venue===v) return;
      document.body.dataset.venue=v;
      document.querySelectorAll('.tab[data-venue]').forEach(function(x){x.setAttribute('aria-selected',String(x===tab));});
      if(f) f.src=f.getAttribute('data-src-'+v);
      document.querySelectorAll('.lang a').forEach(function(a){a.href=a.href.replace(/v=(restaurant|bar)/,'v='+v);});
      try{history.replaceState(null,'',tab.getAttribute('href'));}catch(err){}
    });
  });
  document.querySelectorAll('[data-book-date]').forEach(function(a){
    a.addEventListener('click',function(e){
      if(!f) return; e.preventDefault();
      f.src=f.getAttribute('data-src-bar')+'&date='+encodeURIComponent(a.dataset.bookDate)+'&time='+encodeURIComponent(a.dataset.bookTime);
      document.getElementById('booking').scrollIntoView({behavior:'smooth'});
    });
  });
  // the booking page reports its height and asks to be scrolled into view on each step
  window.addEventListener('message',function(e){
    if(!f||e.origin!==location.origin||e.source!==f.contentWindow||!e.data||typeof e.data!=='object') return;
    if(e.data.type==='mv-booking-height'){var h=parseInt(e.data.height,10); if(h>200&&h<6000) f.style.height=h+'px';}
    if(e.data.type==='mv-booking-top'){var r=f.getBoundingClientRect(); if(r.top<0||r.top>window.innerHeight*0.4) window.scrollTo({top:window.scrollY+r.top-80,behavior:'smooth'});}
  });
})();
</script>
</body>
</html>
