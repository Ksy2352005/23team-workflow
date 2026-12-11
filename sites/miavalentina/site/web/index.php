<?php
// miavalentina.hu homepage (live from 2026-12-10): two venues, chosen with the switch at the top.
// Each venue: full-width photo slideshow, then its own booking; the bar also lists the matches.
// Photos: add files to /img/ and list them in $slides below (no old photos: owner 2026-12-08).
$base   = 'https://miavalentina.hu';
$phone  = '+36705777325';
$phoneShow = '06 70 577 7325';
$email  = 'info@miavalentina.hu';
$menu   = 'https://canary.swipelime.com/4/EBkJJXgCSBoLX2AKe/dC4TQ7KCPR7qjW4og';
$maps   = 'https://www.google.com/maps/place/Mia+Valentina+Budapest/@47.4990687,19.0525209,444m/data=!3m3!1e3!4b1!5s0x4741dc6a893cdfeb:0x5e705a3ebf86583e!4m6!3m5!1s0x4741dd1646dc3b59:0xd2ce7d1e70372d4d!8m2!3d47.4990651!4d19.0550958!16s%2Fg%2F11swvll35x';
$embed  = 'https://maps.google.com/maps?q=Bajcsy-Zsilinszky+%C3%BAt+9,+1065+Budapest&hl=en&z=17&output=embed';
$bookingPath = '/foglalas/';   // booking widget
$geo    = [47.4990651, 19.0550958];

$lang  = (isset($_GET['lang']) && $_GET['lang'] === 'hu') ? 'hu' : 'en';
$venue = (isset($_GET['v']) && $_GET['v'] === 'bar') ? 'bar' : 'restaurant';
$T = [
 'en' => [
  'title' => 'Mia Valentina Budapest | Italian Restaurant & Sport Bar',
  'desc' => 'Mia Valentina in Budapest: an Italian restaurant and Mia Bar for live sports under one roof. Book a table online. Bajcsy-Zsilinszky út 9.', 'tabR' => 'Mia Valentina Restaurant', 'tabRsub' => 'Italian kitchen', 'tabB' => 'Mia Bar (Live Sports)', 'tabBsub' => 'Big screens · cold drinks',
  'choose' => 'Choose your place',
  'tagR' => 'ITALIAN KITCHEN', 'pR' => 'Table service and a full Italian kitchen, for dinners with family and friends.',
  'tagB' => 'SPORT BAR & KITCHEN', 'pB' => 'Big screens, cold drinks and kitchen food for football, basketball and handball nights.', 'former' => 'Formerly Fortunato Budapest',
  'book' => 'BOOK A TABLE', 'call' => 'CALL US', 'menu' => 'SEE THE MENU', 'bookH' => 'Book a table',
  'altPasta' => 'Spaghetti with tomato sauce poured from the pan into a white bowl', 'altPizza' => 'Neapolitan salami pizza with basil on a wooden table',
  'altEvening' => 'Guests at dinner in the restaurant in the evening, under fairy lights', 'altBp' => 'The Budapest Eye at sunset, in the city centre',
  'altB1' => 'Guests watching a football match on the big screens in Mia Bar, glasses of beer on the tables', 'altB2' => 'A group of friends smiling at a table in front of three big screens showing a match',
  'altB3' => 'Fans, one in an Arsenal shirt, watching Arsenal against Real Madrid on the big screen', 'altB4' => 'Wine glasses hanging over the bar, with guests and match screens behind',
  'altB5' => 'Two glasses of Peroni beer with thick foam', 'altB6' => 'Friends raising their glasses at a long table on the terrace at night',
  'altB7' => 'Guests chatting and drinking at the terrace tables on a summer night',
  'find' => 'Find us', 'map' => 'OPEN IN GOOGLE MAPS', 'touch' => 'Get in touch', 'hours' => 'Opening hours', 'wk' => 'Mon–Fri', 'we' => 'Sat–Sun',
  'mH' => 'Matches at Mia Bar', 'mSub' => 'Live on our big screens', 'mSub2' => 'The next two weeks', 'mBook' => 'Book a table', 'mLive' => 'LIVE NOW', 'mMore' => 'more matches',
  'gH' => 'Gallery', 'gSub' => 'A taste of the evening', 'close' => 'Close', 'prev' => 'Previous photo', 'next' => 'Next photo', 'swR' => ['Mia Valentina', 'Restaurant'], 'swB' => ['Mia Bar', '(Live Sports)'], 'photos' => 'Photos', 'photoN' => 'Photo %d of %d', 'pause' => 'Pause slideshow', 'play' => 'Play slideshow', 'mNav' => 'MATCHES', 'scroll' => 'Scroll down',
  'nBook' => 'BOOKING', 'nVisit' => 'VISIT', 'callShort' => 'Call us', 'view' => 'View Menu', 
 ],
 'hu' => [
  'title' => 'Mia Valentina Budapest | Olasz étterem és Sport Bar',
  'desc' => 'Mia Valentina Budapesten: olasz étterem és Mia Bar élő sportközvetítésekkel, egy fedél alatt. Foglalj asztalt online. Bajcsy-Zsilinszky út 9.', 'tabR' => 'Mia Valentina Étterem', 'tabRsub' => 'Olasz konyha', 'tabB' => 'Mia Bar (Élő sport)', 'tabBsub' => 'Kivetítők · hideg italok',
  'choose' => 'Válaszd ki, hová jönnél',
  'tagR' => 'OLASZ KONYHA', 'pR' => 'Asztali kiszolgálás és teljes olasz konyha, családi és baráti vacsorákhoz.',
  'tagB' => 'SPORT BAR & KONYHA', 'pB' => 'Nagy kivetítők, hideg italok és konyhai ételek foci-, kosár- és kézilabdameccsekhez.', 'former' => 'Korábban Fortunato Budapest',
  'book' => 'ASZTALFOGLALÁS', 'call' => 'HÍVJ MINKET', 'menu' => 'ÉTLAP', 'bookH' => 'Asztalfoglalás',
  'altPasta' => 'Paradicsomszószos spagetti, ahogy a serpenyőből a fehér tányérba kerül', 'altPizza' => 'Szalámis nápolyi pizza bazsalikommal, fa asztalon',
  'altEvening' => 'Esti vendégek vacsoráznak az étteremben, fényfüzérek alatt', 'altBp' => 'A Budapest Eye naplementében, a belvárosban',
  'altB1' => 'Vendégek focimeccset néznek a Mia Bar nagy kivetítőin, sörökkel az asztalon', 'altB2' => 'Mosolygó baráti társaság egy asztalnál, mögöttük három nagy képernyőn megy a meccs',
  'altB3' => 'Szurkolók, köztük egy Arsenal-mezes, az Arsenal–Real Madrid meccset nézik a nagy kivetítőn', 'altB4' => 'A pult fölött lógó borospoharak, mögöttük vendégek és meccset mutató képernyők',
  'altB5' => 'Két pohár habos Peroni sör', 'altB6' => 'Baráti társaság koccint egy hosszú asztalnál a teraszon, este',
  'altB7' => 'Vendégek beszélgetnek és isznak a terasz asztalainál egy nyári estén',
  'find' => 'Itt találsz', 'map' => 'MEGNYITÁS A GOOGLE TÉRKÉPEN', 'touch' => 'Kapcsolat', 'hours' => 'Nyitvatartás', 'wk' => 'Hétfő–Péntek', 'we' => 'Szombat–Vasárnap',
  'mH' => 'Meccsek a Mia Barban', 'mSub' => 'Élőben a kivetítőkön', 'mSub2' => 'A következő két hét', 'mBook' => 'Asztalfoglalás', 'mLive' => 'MOST ÉLŐ', 'mMore' => 'további meccs',
  'gH' => 'Galéria', 'gSub' => 'Egy kis ízelítő az estéből', 'close' => 'Bezárás', 'prev' => 'Előző fotó', 'next' => 'Következő fotó', 'swR' => ['Mia Valentina', 'Étterem'], 'swB' => ['Mia Bar', '(Élő sport)'], 'photos' => 'Fotók', 'photoN' => '%d. fotó / %d', 'pause' => 'Diavetítés szüneteltetése', 'play' => 'Diavetítés indítása', 'mNav' => 'MECCSEK', 'scroll' => 'Görgess lejjebb',
  'nBook' => 'FOGLALÁS', 'nVisit' => 'LÁTOGATÁS', 'callShort' => 'Hívj minket', 'view' => 'Étlap', 
 ],
];
$t = $T[$lang];
$h = function ($s) { return htmlspecialchars($s, ENT_QUOTES); };
$q = function ($v) use ($lang) { return '?v=' . $v . ($lang === 'hu' ? '&amp;lang=hu' : ''); };
$bookSrc = function ($v) use ($bookingPath, $lang) { return $bookingPath . '?embed=1&amp;lock=1&amp;venue=' . $v . '&amp;lang=' . $lang; };
$self = $base . '/';
$url  = $self . '?' . ($venue === 'bar' ? 'v=bar&' : '') . ($lang === 'hu' ? 'lang=hu' : '');
$url  = rtrim(rtrim($url, '&'), '?');
// photo slideshows: [file, width, height, alt key]; the bar has none yet (owner sends them later)
$slides = [
  'restaurant' => [['rest-pasta', 1080, 1620, 'altPasta'], ['rest-pizza', 1080, 1350, 'altPizza'], ['rest-evening', 1024, 1536, 'altEvening'], ['rest-budapest', 941, 1672, 'altBp']],
  'bar' => [['bar-crowd', 1008, 1260, 'altB1'], ['bar-friends', 1122, 1402, 'altB2'], ['bar-screen', 1122, 1402, 'altB3'], ['bar-glasses', 1122, 1402, 'altB4'], ['bar-peroni', 941, 1176, 'altB5'], ['bar-terrace', 1122, 1402, 'altB6'], ['bar-street', 1122, 1402, 'altB7']],
];
$schema = [
 '@context'=>'https://schema.org','@type'=>['Restaurant','BarOrPub'],
 '@id'=>$self.'#restaurant','name'=>'Mia Valentina','alternateName'=>'Mia Bar',
 'description'=>$t['desc'],'url'=>$self,'image'=>$self.'/img/rest-pasta.jpg','logo'=>$self.'logo.png',
 'servesCuisine'=>'Italian','hasMenu'=>$menu,'telephone'=>$phone,'email'=>$email,'acceptsReservations'=>true,
 'address'=>['@type'=>'PostalAddress','streetAddress'=>'Bajcsy-Zsilinszky út 9','addressLocality'=>'Budapest','postalCode'=>'1065','addressCountry'=>'HU'],
 'geo'=>['@type'=>'GeoCoordinates','latitude'=>$geo[0],'longitude'=>$geo[1]],
 'hasMap'=>$maps,
 'openingHoursSpecification'=>[['@type'=>'OpeningHoursSpecification','dayOfWeek'=>['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],'opens'=>'12:00','closes'=>'22:30']],
 'sameAs'=>['https://www.facebook.com/Fortunatobudapest','https://www.instagram.com/miavalentinabudapest/'],
];
$slideshow = function ($v) use ($slides, $t, $h, $lang) {
  $list = $slides[$v]; $n = count($list); $o = '';
  foreach ($list as $i => [$f, $w, $hh, $alt]) {
    $o .= '<img class="slide' . ($i === 0 ? ' on' : '') . '" src="/img/' . $f . '.jpg" srcset="/img/' . $f . '-640.jpg 640w, /img/' . $f . '.jpg ' . $w . 'w" sizes="100vw" width="' . $w . '" height="' . $hh . '" alt="' . $h($t[$alt]) . '"' . ($i === 0 ? ($v === 'restaurant' ? ' fetchpriority="high"' : '') : ' loading="lazy"') . ($i ? ' aria-hidden="true"' : '') . '>';
  }
  return $o;
};
$slideCtl = function ($v) use ($slides, $t, $h) {
  $n = count($slides[$v]); if ($n < 2) return '';
  $o = '<div class="sctl" role="group" aria-label="' . $h($t['photos']) . '"><button type="button" class="sb prev" aria-label="' . $h($t['prev']) . '">‹</button><span class="dots">';
  for ($i = 0; $i < $n; $i++) $o .= '<button type="button" class="dot" data-i="' . $i . '" aria-label="' . $h(sprintf($t['photoN'], $i + 1, $n)) . '"' . ($i === 0 ? ' aria-current="true"' : '') . '></button>';
  return $o . '</span><button type="button" class="sb next" aria-label="' . $h($t['next']) . '">›</button><button type="button" class="sb pp" aria-label="' . $h($t['pause']) . '" data-pause="' . $h($t['pause']) . '" data-play="' . $h($t['play']) . '"><span aria-hidden="true">❚❚</span></button></div>';
};
// Sport Bar matches (next 14 days) from the booking database; the section is left out if anything fails.
$matches = [];
try {
    $lib = ($_SERVER['DOCUMENT_ROOT'] ?? '') . '/../foglalas-app/lib.php';
    if (is_file($lib)) { require_once $lib; $matches = MV::fixtures(date('Y-m-d'), 14, true); }
} catch (Throwable $e) { error_log('[home matches] ' . $e->getMessage()); $matches = []; }
$range = (function ($lang) {
    $a = time(); $b = strtotime('+13 days');
    $huM = ['jan.','febr.','márc.','ápr.','máj.','jún.','júl.','aug.','szept.','okt.','nov.','dec.'];
    if ($lang === 'hu') return $huM[date('n', $a) - 1] . ' ' . date('j', $a) . '. – ' . (date('n', $a) === date('n', $b) ? '' : $huM[date('n', $b) - 1] . ' ') . date('j', $b) . '.';
    return date('j', $a) . (date('n', $a) === date('n', $b) ? '' : ' ' . date('M', $a)) . ' – ' . date('j M', $b);
})($lang);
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
        return '<i class="cs" style="--x:' . ($i % $c) . ';--y:' . intdiv($i, $c) . '"></i>';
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
<title><?= $h($t['title']) ?></title>
<meta name="description" content="<?= $h($t['desc']) ?>">
<link rel="canonical" href="<?= $h($url) ?>">
<link rel="alternate" hreflang="en" href="<?= $self ?><?= $venue === 'bar' ? '?v=bar' : '' ?>">
<link rel="alternate" hreflang="hu" href="<?= $self ?>?<?= $venue === 'bar' ? 'v=bar&amp;' : '' ?>lang=hu">
<link rel="alternate" hreflang="x-default" href="<?= $self ?>">
<meta property="og:type" content="restaurant">
<meta property="og:title" content="<?= $h($t['title']) ?>">
<meta property="og:description" content="<?= $h($t['desc']) ?>">
<meta property="og:url" content="<?= $h($url) ?>">
<meta property="og:image" content="<?= $self ?>/img/rest-pasta.jpg">
<meta name="theme-color" content="#07080a">
<script type="application/ld+json"><?= json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) ?></script>
<link rel="icon" href="/logo.png">
<link rel="stylesheet" href="/fonts/fonts.css">
<style>
:root{color-scheme:dark;--bg:#07080a;--s1:#0e1014;--s2:#14171c;--s3:#1c2027;--line:#262a31;--gold:#f7b136;--red:#c10a2d;--red-l:#e0213f;--white:#fff;--mute:#aeb2b9;--cs:46px}
*{box-sizing:border-box}
html{scroll-behavior:smooth;background:var(--bg);touch-action:manipulation}
body{margin:0;background:var(--bg);color:var(--white);font:500 17px/1.6 Quicksand,system-ui,sans-serif}
h1,h2{margin:0;font-family:Sacramento,"Brush Script MT",cursive;font-weight:400;line-height:1}
a{color:inherit}
:focus-visible{outline:3px solid var(--gold);outline-offset:3px}
.wrap{max-width:1240px;margin:0 auto;padding:0 clamp(16px,4vw,48px)}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
.btn{display:inline-block;padding:13px 24px;border-radius:999px;font-weight:700;letter-spacing:.08em;font-size:14px;text-decoration:none;background:var(--red);color:#fff;transition:transform .2s,background .2s}
.btn:hover{transform:translateY(-1px);background:var(--red-l)}
.btn.o:hover{background:rgba(255,255,255,.08)}
.btn.o{background:transparent;border:1.5px solid rgba(255,255,255,.75);color:var(--white)}
.btn.g{background:var(--red);color:#fff}.btn.r{background:var(--red);color:#fff}
.btn .nw{white-space:nowrap}

/* top bar over the photo */
.topbar{position:absolute;top:0;left:0;right:0;z-index:30}
.bar{display:flex;justify-content:space-between;align-items:center;padding:14px clamp(16px,4vw,48px);max-width:1400px;margin:0 auto}
.bar img{width:96px;height:96px;display:block;filter:drop-shadow(0 4px 14px rgba(0,0,0,.45))}
.bar nav{display:flex;gap:22px;align-items:center;font-size:13px;font-weight:700;letter-spacing:.16em}
.bar nav a{text-decoration:none;text-shadow:0 1px 8px rgba(0,0,0,.6)}
.lang{display:flex;border:1px solid rgba(255,255,255,.55);border-radius:999px;overflow:hidden;font-size:12px;letter-spacing:.1em;background:rgba(10,11,14,.35);backdrop-filter:blur(6px)}
.lang a{padding:6px 11px;text-decoration:none}
.lang a[aria-current="true"]{background:var(--white);color:#0b0c0f}

/* venue switch: slim pill, stays at the top while scrolling */
.vs-wrap{position:sticky;top:12px;z-index:40;height:0;margin-top:132px;margin-bottom:-132px;display:flex;justify-content:center;align-items:flex-start;pointer-events:none}
.vswitch{pointer-events:auto;position:relative;display:flex;padding:5px;border-radius:999px;background:rgba(8,9,11,.6);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 10px 30px rgba(0,0,0,.35)}
.vswitch .ind{position:absolute;top:5px;bottom:5px;left:5px;border-radius:999px;background:var(--red);box-shadow:0 6px 18px rgba(193,10,45,.45);transition:transform .35s cubic-bezier(.2,.8,.2,1),width .35s,background .35s;z-index:0}
body[data-venue="bar"] .vswitch .ind{background:var(--red)}
.vs-opt{position:relative;z-index:1;text-decoration:none;padding:10px 22px;border-radius:999px;font-size:12.5px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.72);white-space:nowrap;transition:color .25s}
.vs-opt[aria-selected="true"]{color:#fff}
.vs-opt:hover{color:#fff}
.vs-opt span{white-space:nowrap}

/* only the chosen venue is shown */
body [data-for]{display:none}
body[data-venue="restaurant"] [data-for="restaurant"],body[data-venue="bar"] [data-for="bar"]{display:block}

/* full-screen hero */
.hero{position:relative;height:100vh;height:100svh;min-height:560px;overflow:hidden;background:#0a0b0d}
.hero .bgimg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%}
.hero .shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(7,8,10,.6) 0%,rgba(7,8,10,0) 24%,rgba(7,8,10,0) 72%,rgba(7,8,10,.55) 100%)}
.hero.b{background:radial-gradient(70% 60% at 80% 15%,rgba(193,10,45,.5),transparent 70%),radial-gradient(50% 45% at 8% 95%,rgba(47,125,58,.22),transparent 70%),linear-gradient(180deg,#0c0d10,#07080a)}
.intro{padding:clamp(40px,7vw,90px) 0 clamp(10px,2vw,20px);text-align:center}
.intro .btns{justify-content:center}
.intro .tag{display:inline-flex;align-items:center;gap:10px;letter-spacing:.28em;font-size:12px;font-weight:700}
.intro .tag::before{content:"";width:34px;height:3px;border-radius:3px;background:linear-gradient(90deg,var(--red),var(--red-l))}
.intro h1{font-size:clamp(64px,9vw,120px);color:var(--white);margin:16px 0 10px}
.intro p{margin:8px auto 0;max-width:46ch;font-size:clamp(17px,2vw,21px);color:#eceae6}
.intro small{display:block;margin-top:10px;color:var(--mute);letter-spacing:.08em}
.cue{position:absolute;z-index:2;left:50%;bottom:18px;transform:translateX(-50%);width:28px;height:44px;border:1.5px solid rgba(255,255,255,.6);border-radius:14px;display:block}
.cue::after{content:"";position:absolute;left:50%;top:9px;width:4px;height:8px;margin-left:-2px;border-radius:2px;background:#fff;animation:cue 1.8s infinite}
@keyframes cue{0%{opacity:0;transform:translateY(0)}40%{opacity:1}100%{opacity:0;transform:translateY(12px)}}

/* photo slideshow (full width) */
.slides{position:absolute;inset:0}
.slide{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%;opacity:0;transition:opacity 1.4s ease}
.slide.on{opacity:1;animation:kb 7s ease-out both}
@keyframes kb{from{transform:scale(1.07)}to{transform:scale(1)}}
.hero.paused .slide.on{animation-play-state:paused}
.sctl{position:absolute;z-index:3;left:50%;bottom:22px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:999px;background:rgba(8,9,11,.45);backdrop-filter:blur(8px)}
.sctl .sb{width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.45);background:rgba(10,11,14,.35);color:#fff;font:700 20px/1 Quicksand,system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px);display:inline-flex;align-items:center;justify-content:center}
.sctl .sb.pp{font-size:12px;letter-spacing:-.1em}
.sctl .sb:hover{border-color:#fff}
.dots{display:flex;gap:4px}
.dot{width:24px;height:24px;border:0;padding:0;background:none;cursor:pointer;position:relative}
.dot::after{content:"";position:absolute;left:5px;right:5px;top:10px;height:4px;border-radius:2px;background:rgba(255,255,255,.4);transition:background .3s}
.dot[aria-current="true"]::after{background:var(--gold)}
.hero.b .pitch{position:absolute;inset:0;width:100%;height:100%}

/* sections on lighter panels */
.panel{background:linear-gradient(180deg,var(--s1),#0b0d10);border:1px solid var(--line);border-radius:36px;padding:clamp(24px,4vw,56px);margin:clamp(20px,3vw,32px) auto 0;max-width:1240px}
.sec-h{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:clamp(18px,3vw,30px)}
.sec-h h2{font-size:clamp(50px,6.5vw,80px);color:var(--white)}
.sec-h p{margin:0;color:var(--mute);letter-spacing:.08em;font-size:14px;text-transform:uppercase}
.sec-h .msub{line-height:1.7;text-align:right}.sec-h .msub .nw{white-space:nowrap;color:var(--gold)}
@media (max-width:760px){.sec-h .msub{text-align:left}}
.outer{padding:0 clamp(12px,2vw,24px)}


/* matches (bar) */
.mday{border:1px solid var(--line);border-radius:24px;background:linear-gradient(180deg,var(--s2),var(--s1));margin-bottom:12px;overflow:hidden}
.mday summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:18px 24px;font-weight:700;letter-spacing:.08em;font-size:15px;position:relative}
.mday summary::after{content:"";position:absolute;left:24px;right:24px;bottom:0;height:2px;background:linear-gradient(90deg,var(--red),rgba(193,10,45,.15));opacity:.75}
.mday:not([open]) summary::after{opacity:.25}
.mday summary::-webkit-details-marker{display:none}
.mday summary small{border:1.5px solid var(--white);border-radius:999px;padding:0 10px;font-size:12px}
.mday ul{list-style:none;margin:0;padding:6px 12px 12px}
.m{display:grid;grid-template-columns:1fr 160px 1fr 180px;gap:16px;align-items:center;padding:16px 14px;border-radius:18px}
.m+.m{border-top:1px solid rgba(255,255,255,.06)}
.m:hover{background:rgba(255,255,255,.03)}
.team{display:flex;align-items:center;gap:14px;min-width:0;font-weight:700;font-size:17px}
.team.home{justify-content:flex-end;text-align:right}
.team .nm{overflow-wrap:anywhere}
.crest{flex:0 0 auto;width:calc(var(--cs) + 18px);height:calc(var(--cs) + 18px);border-radius:50%;display:grid;place-items:center;font-size:14px;font-weight:700;letter-spacing:.06em;color:#fff;background:radial-gradient(circle at 50% 35%,#20242a,#0b0c0e);border:2.5px solid var(--red);box-shadow:0 0 0 3px var(--s1),0 0 0 4px rgba(255,255,255,.16)}
.team.away .crest{border-color:var(--red)}
.crest:has(.cs){background:#fff}
.cs{display:block;width:var(--cs);height:var(--cs);background-image:url(/crests/sprite.webp?v=<?= $sprite['v'] ?? 0 ?>);background-repeat:no-repeat;background-size:calc(<?= (int)($sprite['cols'] ?? 16) ?> * var(--cs)) calc(<?= (int)($sprite['rows'] ?? 1) ?> * var(--cs));background-position:calc(var(--x) * var(--cs) * -1) calc(var(--y) * var(--cs) * -1)}
.mid{display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center}
.mc{font-size:10.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--mute);white-space:nowrap}
.mt{font-size:26px;font-weight:700;letter-spacing:.02em}
.mid em{font-style:normal;font-size:10px;font-weight:700;letter-spacing:.14em;background:var(--red);color:#fff;border-radius:999px;padding:1px 8px}
.mb{justify-self:end;text-decoration:none;font-weight:700;font-size:12.5px;letter-spacing:.12em;text-transform:uppercase;border:1.5px solid var(--white);border-radius:999px;padding:10px 18px;white-space:nowrap;transition:background .2s,border-color .2s}
.mb:hover,.mb:focus-visible{background:var(--red);border-color:var(--red)}

/* red info strip */
.strip{margin:clamp(24px,4vw,40px) 0 0;background:linear-gradient(90deg,#7d0619,#c10a2d 50%,#7d0619);color:#fff;border-top:1px solid rgba(255,255,255,.12);border-bottom:1px solid rgba(0,0,0,.3)}
.strip-in{max-width:1240px;margin:0 auto;padding:16px clamp(16px,4vw,48px);display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 22px;font-weight:700;letter-spacing:.1em;font-size:13.5px;text-transform:uppercase}
.strip-in b{font-weight:700;color:#ffd9df}.strip a{color:#fff;text-decoration:none;border-bottom:1.5px solid rgba(255,255,255,.5)}
.strip .sep{color:rgba(255,255,255,.55);font-size:11px}
@media (max-width:760px){.strip .sep{display:none}.strip-in{flex-direction:column;gap:6px}}
.intro{background:radial-gradient(55% 90% at 50% 0%,rgba(193,10,45,.30),transparent 70%)}
.intro h1{text-shadow:0 0 40px rgba(193,10,45,.35)}
.card{border-top:3px solid var(--red)!important}
.matches.panel{border-top:3px solid var(--red)}
.matches .sec-h h2{text-shadow:0 0 40px rgba(193,10,45,.35)}
.mid em{box-shadow:0 0 0 4px rgba(193,10,45,.2)}

/* booking */
.booking.panel{position:relative;overflow:hidden;border:0;background:radial-gradient(90% 70% at 15% 0%,rgba(255,255,255,.14),transparent 60%),radial-gradient(70% 60% at 100% 100%,rgba(0,0,0,.35),transparent 70%),linear-gradient(135deg,#7d0619 0%,#c10a2d 55%,#a3081f 100%);box-shadow:0 30px 80px rgba(193,10,45,.25)}
.booking.panel::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.035) 0 2px,transparent 2px 22px);pointer-events:none}
.booking .sec-h{position:relative}
.booking .sec-h p{color:rgba(255,255,255,.85)}
.bk-card{position:relative;background:#0b0c0f;border-radius:28px;padding:clamp(6px,1.6vw,22px);box-shadow:0 20px 50px rgba(0,0,0,.35)}
.booking .sec-h{justify-content:center;text-align:center;flex-direction:column;align-items:center}
.booking iframe{display:block;width:100%;height:760px;border:0;background:transparent;color-scheme:dark}

/* visit */
.visit{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(20px,3vw,32px)}
.card{background:var(--s1);border:1px solid var(--line);border-radius:28px;padding:clamp(22px,3vw,36px)}
.visit h2{font-size:clamp(44px,5.5vw,64px)}
.visit address{font-style:normal;font-size:20px;margin-top:10px}
.visit ul{list-style:none;padding:0;margin:14px 0 0;display:grid;gap:8px}
.visit li a{text-decoration:underline;text-decoration-color:rgba(255,255,255,.4);text-underline-offset:5px}
.hours li{display:flex;justify-content:space-between;gap:16px;border-bottom:1px solid var(--line);padding:8px 0}
.hours b{font-weight:700}
.h2b{margin-top:30px}
.map{display:block;width:100%;height:300px;border:0;border-radius:20px;margin-top:22px;background:var(--s2)}
footer{margin-top:clamp(28px,4vw,48px);border-top:3px solid var(--red);background:var(--s1);padding:26px;color:var(--mute);font-size:13px;text-align:center;letter-spacing:.12em}
.sticky{display:none}

@media (max-width:760px){
  :root{--cs:40px}
  .bar{padding:12px 16px}.bar img{width:70px;height:70px}.bar nav a.nl{display:none}
  .vs-wrap{margin-top:102px;margin-bottom:-102px}
  .vs-opt{padding:8px 16px;font-size:10.5px;letter-spacing:.1em;line-height:1.3;text-align:center}
  .vs-opt span{display:block}
  .sctl{bottom:14px;gap:6px}
  .dots{gap:0}
  .hero{height:90vh;height:90svh;min-height:520px}
  .intro h1{font-size:clamp(52px,15vw,76px)}
  .intro .btns{gap:8px}
  .intro .btn{padding:11px 17px;font-size:12.5px;letter-spacing:.06em}
  .cue{display:none}
  .panel{border-radius:28px;margin-left:10px;margin-right:10px}
  .m{grid-template-columns:1fr auto 1fr;grid-template-areas:"h mid a" "b b b";gap:12px 8px;padding:18px 4px;align-items:start}
  .team{flex-direction:column;gap:8px;font-size:14px;text-align:center}
  .team.home{grid-area:h;justify-content:flex-start;text-align:center}
  .team.home .crest{order:-1}
  .team.away{grid-area:a}
  .mid{grid-area:mid;padding-top:12px}
  .mb{grid-area:b;justify-self:stretch;text-align:center}
  .booking.panel{margin-left:0;margin-right:0;border-radius:24px;padding-left:10px;padding-right:10px}
  .bk-card{padding:4px 0;border-radius:20px}
  .visit{grid-template-columns:1fr}
  body{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}
  .sticky{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:50;gap:10px;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));background:rgba(7,8,10,.94);border-top:1px solid var(--line);backdrop-filter:blur(8px)}
  .sticky a{flex:1;text-align:center;padding:14px 8px;border-radius:999px;font-weight:700;text-decoration:none;letter-spacing:.04em}
  .sticky .a{background:var(--red);color:#fff}
  .sticky .b{border:1.5px solid rgba(255,255,255,.7)}
}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important;animation:none!important}}
.hours .hnote span{font-size:13px;color:var(--mute)}
.map-ph{background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px)!important;background-size:28px 28px!important;background-color:#111318!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;width:100%;min-height:220px;margin-top:22px;padding:22px;border:1px solid var(--line);border-radius:20px;background:#111318;color:var(--mute);font-size:14px;line-height:1.55}
.map-ph button{font:inherit;font-weight:700;font-size:15px;color:#050608;background:var(--gold);border:0;border-radius:999px;padding:11px 20px;cursor:pointer;min-height:44px}
.map-ph button:focus-visible{outline:2px solid #fff;outline-offset:3px}
.map-ph a{color:var(--gold)}
.legal-foot nav{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 18px;margin:0 0 10px;letter-spacing:.02em}
.legal-foot nav a{display:inline-block;padding:6px 2px;color:var(--mute);text-underline-offset:3px}
.legal-foot nav a:hover,.legal-foot nav a:focus-visible{color:var(--gold)}
.legal-foot p{margin:0;letter-spacing:.06em}
</style>
</head>
<body data-venue="<?= $venue ?>">
<div class="topbar">
  <header class="bar">
    <img src="/logo.png" alt="Mia Valentina Italian Kitchen logo">
    <nav aria-label="Main">
      <a class="nl" href="#booking"><?= $h($t['nBook']) ?></a>
      <a class="nl" href="#matches" data-for="bar"><?= $h($t['mNav']) ?></a>
      <a class="nl" href="#visit"><?= $h($t['nVisit']) ?></a>
      <div class="lang" role="group" aria-label="Language">
        <a href="?v=<?= $venue ?>" hreflang="en" lang="en"<?= $lang === 'en' ? ' aria-current="true"' : '' ?>>EN</a>
        <a href="?v=<?= $venue ?>&amp;lang=hu" hreflang="hu" lang="hu"<?= $lang === 'hu' ? ' aria-current="true"' : '' ?>>HU</a>
      </div>
    </nav>
  </header>
</div>

<main>
<div class="vs-wrap">
  <nav class="vswitch" role="tablist" aria-label="<?= $h($t['choose']) ?>">
    <span class="ind" aria-hidden="true"></span>
    <a class="vs-opt" role="tab" id="tab-restaurant" data-venue="restaurant" aria-controls="venue-restaurant" aria-selected="<?= $venue === 'restaurant' ? 'true' : 'false' ?>" href="<?= $q('restaurant') ?>"><span><?= $h($t['swR'][0]) ?></span> <span><?= $h($t['swR'][1]) ?></span></a>
    <a class="vs-opt" role="tab" id="tab-bar" data-venue="bar" aria-controls="venue-bar" aria-selected="<?= $venue === 'bar' ? 'true' : 'false' ?>" href="<?= $q('bar') ?>"><span><?= $h($t['swB'][0]) ?></span> <span><?= $h($t['swB'][1]) ?></span></a>
  </nav>
</div>

<!-- RESTAURANT -->
<div id="venue-restaurant" role="tabpanel" aria-labelledby="tab-restaurant" data-for="restaurant">
  <section class="hero r show" aria-roledescription="carousel" aria-label="<?= $h($t['photos'] . ' – ' . $t['tabR']) ?>">
    <div class="slides"><?= $slideshow('restaurant') ?></div>
    <div class="shade"></div>
    <?= $slideCtl('restaurant') ?>
  </section>
  <section class="intro">
    <div class="wrap">
      <div class="tag"><?= $h($t['tagR']) ?></div>
      <h1><?= $h($t['tabR']) ?></h1>
      <p><?= $h($t['pR']) ?></p>
      <div class="btns">
        <a class="btn" href="#booking"><?= $h($t['book']) ?></a>
        <a class="btn o" data-track="call_restaurant" href="tel:<?= $phone ?>"><?= $h($t['call']) ?> · <span class="nw"><?= $phoneShow ?></span></a>
        <a class="btn o" data-track="view_menu" href="<?= $menu ?>"><?= $h($t['menu']) ?></a>
      </div>
    </div>
  </section>
</div>

<!-- BAR: designed background until the bar photos arrive (then list them in $slides['bar']) -->
<div id="venue-bar" role="tabpanel" aria-labelledby="tab-bar" data-for="bar">
  <section class="hero b<?= $slides['bar'] ? ' show' : '' ?>"<?= $slides['bar'] ? ' aria-roledescription="carousel" aria-label="' . $h($t['photos'] . ' – ' . $t['tabB']) . '"' : '' ?>>
<?php if ($slides['bar']): ?>
    <div class="slides"><?= $slideshow('bar') ?></div>
    <div class="shade"></div>
<?php else: ?>
    <svg class="pitch" viewBox="0 0 1200 700" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="rgba(255,255,255,.07)" stroke-width="3"><rect x="60" y="60" width="1080" height="580" rx="6"/><line x1="600" y1="60" x2="600" y2="640"/><circle cx="600" cy="350" r="95"/><rect x="60" y="210" width="150" height="280"/><rect x="990" y="210" width="150" height="280"/><rect x="60" y="280" width="55" height="140"/><rect x="1085" y="280" width="55" height="140"/></g><circle cx="600" cy="350" r="6" fill="rgba(255,255,255,.12)"/></svg>
<?php endif; ?>
    <?= $slideCtl('bar') ?>
  </section>
  <section class="intro">
    <div class="wrap">
      <div class="tag"><?= $h($t['tagB']) ?></div>
      <h1><?= $h($t['tabB']) ?></h1>
      <p><?= $h($t['pB']) ?></p>
      <small><?= $h($t['former']) ?></small>
      <div class="btns">
        <a class="btn" href="#booking"><?= $h($t['book']) ?></a>
        <a class="btn o" data-track="call_sportbar" href="tel:<?= $phone ?>"><?= $h($t['call']) ?> · <span class="nw"><?= $phoneShow ?></span></a>
        <a class="btn o" data-track="view_menu" href="<?= $menu ?>"><?= $h($t['menu']) ?></a>
      </div>
    </div>
  </section>
</div>

<!-- red info strip -->
<div class="strip" role="note">
  <div class="strip-in">
    <span><b><?= $lang==='hu' ? 'Minden nap' : 'Every day' ?></b> 12:00 – 22:30</span>
    <span class="sep" aria-hidden="true">✦</span>
    <span>Bajcsy-Zsilinszky út 9, Budapest</span>
    <span class="sep" aria-hidden="true">✦</span>
    <a href="tel:<?= $phone ?>" data-track="call_strip"><?= $phoneShow ?></a>
  </div>
</div>

<!-- BOOKING: the widget is fixed to the chosen venue -->
<div class="outer">
<section class="panel booking" id="booking" aria-labelledby="booking-h">
  <div class="sec-h">
    <h2 id="booking-h"><?= $h($t['bookH']) ?></h2>
    <p data-for="restaurant"><?= $h($t['tabR']) ?></p>
    <p data-for="bar"><?= $h($t['tabB']) ?></p>
  </div>
  <div class="bk-card">
  <iframe id="mv-booking" src="<?= $bookSrc($venue) ?>" data-src-restaurant="<?= $bookSrc('restaurant') ?>" data-src-bar="<?= $bookSrc('bar') ?>" title="<?= $h($t['bookH']) ?>" loading="eager"></iframe>
  </div>
</section>
</div>
<?php if ($byDay): ?>
  <div class="outer" data-for="bar">
  <section class="panel matches" id="matches" aria-labelledby="matches-h">
    <div class="sec-h"><h2 id="matches-h"><?= $h($t['mH']) ?></h2><p class="msub"><?= $h($t['mSub']) ?><br><?= $h($t['mSub2']) ?> · <span class="nw"><?= $h($range) ?></span></p></div>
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
  </div>
<?php endif; ?>
<div class="outer">
<section class="visit wrap panel" id="visit" style="background:none;border:0;padding-left:0;padding-right:0">
  <div class="card">
    <h2><?= $h($t['find']) ?></h2>
    <address>Bajcsy-Zsilinszky út 9<br>1065 Budapest</address>
    <p><a class="btn g" data-track="directions" href="<?= $maps ?>"><?= $h($t['map']) ?></a></p>
    <div class="map-ph" id="map-ph" data-src="<?= htmlspecialchars($embed) ?>" data-title="Mia Valentina Budapest, Bajcsy-Zsilinszky út 9, 1065 Budapest">
      <svg width="34" height="44" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 0C5.4 0 0 5.3 0 11.9 0 20.8 12 32 12 32s12-11.2 12-20.1C24 5.3 18.6 0 12 0z" fill="#f7b136"/><circle cx="12" cy="12" r="4.6" fill="#07080a"/></svg>
      <button type="button" id="map-load"><?= $lang==='hu' ? 'Térkép megjelenítése' : 'Show map' ?></button>
    </div>
  </div>
  <div class="card">
    <h2><?= $h($t['hours']) ?></h2>
    <ul class="hours">
      <li><span><?= $lang==='hu' ? 'Minden nap' : 'Every day' ?></span><b>12:00 – 22:30</b></li>
      <li class="hnote"><span><?= $lang==='hu' ? 'Nagy meccsek estéjén a bár tovább nyitva.' : 'On big match nights the bar stays open later.' ?></span></li>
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
</div>
</main>
<footer class="legal-foot">
  <nav aria-label="<?= $lang==='hu' ? 'Jogi információk' : 'Legal information' ?>">
    <a href="/adatvedelem<?= $lang==='hu' ? '' : '?lang=en' ?>"><?= $lang==='hu' ? 'Adatkezelési tájékoztató' : 'Privacy policy' ?></a>
    <a href="/aszf<?= $lang==='hu' ? '' : '?lang=en' ?>"><?= $lang==='hu' ? 'Általános feltételek' : 'Terms' ?></a>
    <a href="/cookie<?= $lang==='hu' ? '' : '?lang=en' ?>"><?= $lang==='hu' ? 'Cookie tájékoztató' : 'Cookie policy' ?></a>
    <a href="/impresszum<?= $lang==='hu' ? '' : '?lang=en' ?>"><?= $lang==='hu' ? 'Impresszum' : 'Legal notice' ?></a>
  </nav>
  <p>© <?= date('Y') ?> Mia Valentina Kft. · 1065 Budapest, Bajcsy-Zsilinszky út 9.</p>
</footer>

<div class="sticky" role="complementary" aria-label="Quick actions">
  <a class="a" data-track="call_sticky" href="tel:<?= $phone ?>"><?= $h($t['callShort']) ?></a>
  <a class="b" data-track="menu_sticky" href="<?= $menu ?>"><?= $h($t['view']) ?></a>
</div>


<script>
(function(){
  var f=document.getElementById('mv-booking');
  // venue switch: sliding pill, no reload; the booking widget follows the venue
  var sw=document.querySelector('.vswitch'), ind=sw&&sw.querySelector('.ind');
  function place(){ var a=sw.querySelector('[aria-selected="true"]'); if(!a||!ind) return; ind.style.width=a.offsetWidth+'px'; ind.style.transform='translateX('+(a.offsetLeft-5)+'px)'; }
  place(); window.addEventListener('resize',place); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(place);
  document.querySelectorAll('.vs-opt').forEach(function(tab){
    tab.addEventListener('click',function(e){
      e.preventDefault();
      var v=tab.dataset.venue; if(document.body.dataset.venue===v) return;
      document.body.dataset.venue=v;
      document.querySelectorAll('.vs-opt').forEach(function(x){x.setAttribute('aria-selected',String(x===tab));});
      place();
      if(f) f.src=f.getAttribute('data-src-'+v);
      document.querySelectorAll('.lang a').forEach(function(a){a.href=a.href.replace(/v=(restaurant|bar)/,'v='+v);});
      try{history.replaceState(null,'',tab.getAttribute('href'));}catch(err){}
      if(window.scrollY>window.innerHeight*0.5) window.scrollTo({top:0,behavior:'smooth'});
    });
  });
  // book a table for a match
  document.querySelectorAll('[data-book-date]').forEach(function(a){
    a.addEventListener('click',function(e){
      if(!f) return; e.preventDefault();
      f.src=f.getAttribute('data-src-bar')+'&date='+encodeURIComponent(a.dataset.bookDate)+'&time='+encodeURIComponent(a.dataset.bookTime);
      document.getElementById('booking').scrollIntoView({behavior:'smooth'});
    });
  });
  // photo slideshows: crossfade every 5.5 s, pause button, dots, arrows, swipe; no autoplay with reduced motion
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.hero.show').forEach(function(hero){
    var sl=[].slice.call(hero.querySelectorAll('.slide')), dots=[].slice.call(hero.querySelectorAll('.dot')), pp=hero.querySelector('.pp');
    if(sl.length<2) return;
    var cur=0, timer=null, paused=still, hover=false;
    function go(i){ sl[cur].classList.remove('on'); sl[cur].setAttribute('aria-hidden','true'); cur=(i+sl.length)%sl.length; var x=sl[cur]; x.loading='eager'; x.classList.remove('on'); void x.offsetWidth; x.classList.add('on'); x.removeAttribute('aria-hidden'); dots.forEach(function(d,k){ if(k===cur) d.setAttribute('aria-current','true'); else d.removeAttribute('aria-current'); }); }
    function tick(){ clearTimeout(timer); if(!paused&&!hover&&!document.hidden&&hero.offsetParent!==null) timer=setTimeout(function(){ go(cur+1); tick(); },5500); else timer=setTimeout(tick,1500); }
    function setPaused(p){ paused=p; hero.classList.toggle('paused',p); pp.setAttribute('aria-label',p?pp.dataset.play:pp.dataset.pause); pp.firstChild.textContent=p?'▶':'❚❚'; tick(); }
    hero.querySelector('.prev').addEventListener('click',function(){ go(cur-1); tick(); });
    hero.querySelector('.next').addEventListener('click',function(){ go(cur+1); tick(); });
    dots.forEach(function(d){ d.addEventListener('click',function(){ go(+d.dataset.i); tick(); }); });
    pp.addEventListener('click',function(){ setPaused(!paused); });
    hero.addEventListener('mouseenter',function(){hover=true;}); hero.addEventListener('mouseleave',function(){hover=false;});
    hero.addEventListener('focusin',function(e){ if(e.target.closest('.sctl')) hover=true; }); hero.addEventListener('focusout',function(){hover=false;});
    var sx=null; hero.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});
    hero.addEventListener('touchend',function(e){ if(sx===null) return; var dx=e.changedTouches[0].clientX-sx; if(Math.abs(dx)>50){ go(cur+(dx<0?1:-1)); tick(); } sx=null; });
    // preload the next photos once the page has loaded
    window.addEventListener('load',function(){ setTimeout(function(){ sl.forEach(function(x){ x.loading='eager'; }); },1200); });
    setPaused(paused);
  });
  // the booking page reports its height and asks to be scrolled into view on each step
  window.addEventListener('message',function(e){
    if(!f||e.origin!==location.origin||e.source!==f.contentWindow||!e.data||typeof e.data!=='object') return;
    if(e.data.type==='mv-booking-height'){var h=parseInt(e.data.height,10); if(h>200&&h<6000) f.style.height=h+'px';}
    if(e.data.type==='mv-booking-top'){var r=f.getBoundingClientRect(); if(r.top<0||r.top>window.innerHeight*0.4) window.scrollTo({top:window.scrollY+r.top-80,behavior:'smooth'});}
  });
})();
</script>
<script>
// Google Maps loads only after a click (privacy: no data to Google before the visitor asks for the map).
(function(){var b=document.getElementById('map-load'); if(!b) return; b.addEventListener('click',function(){
  var ph=document.getElementById('map-ph'), f=document.createElement('iframe');
  f.className='map'; f.title=ph.getAttribute('data-title'); f.src=ph.getAttribute('data-src'); f.referrerPolicy='no-referrer-when-downgrade'; f.allowFullscreen=true;
  ph.replaceWith(f); f.focus();
});})();
</script>
</body>
</html>
