<?php
// Mia Valentina – legal pages (privacy, terms, cookies, legal notice), HU + EN.
// Deployed to /miavalentina.hu/foglalas-app/legal.php (private); the public stubs in /web/ set $page and require this file.
// Written 2026-12-10 from the real implementation (booking system, no analytics, map loads on click, self-hosted fonts).
declare(strict_types=1);

$page = $page ?? 'privacy';
$lang = (($_GET['lang'] ?? 'hu') === 'en') ? 'en' : 'hu';
header('Content-Type: text/html; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; script-src 'none'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'");

$C = [
  'name' => 'Mia Valentina Korlátolt Felelősségű Társaság', 'short' => 'Mia Valentina Kft.',
  'seat' => '2660 Balassagyarmat, hrsz. 061/49', 'reg' => '12-09-012874', 'court' => 'Balassagyarmati Törvényszék Cégbírósága',
  'tax' => '29295401-2-12', 'director' => 'Mális Brigitta', 'activity' => '5611 Éttermi vendéglátás',
  'venue' => '1065 Budapest, Bajcsy-Zsilinszky út 9.', 'email' => 'info@miavalentina.hu', 'phone' => '+36 70 577 7325', 'tel' => '+36705777325',
];
$updated = ['hu' => '2026. december 10.', 'en' => '10 December 2026'];
$slug = ['privacy' => 'adatvedelem', 'terms' => 'aszf', 'cookies' => 'cookie', 'imprint' => 'impresszum'];
$title = [
  'hu' => ['privacy' => 'Adatkezelési tájékoztató', 'terms' => 'Általános feltételek és foglalási szabályok', 'cookies' => 'Cookie (süti) tájékoztató', 'imprint' => 'Impresszum'],
  'en' => ['privacy' => 'Privacy policy', 'terms' => 'Terms and booking conditions', 'cookies' => 'Cookie policy', 'imprint' => 'Legal notice'],
];
$e = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$link = fn($p, $l = null) => '/' . $slug[$p] . (($l ?? $lang) === 'en' ? '?lang=en' : '');
$mail = '<a href="mailto:' . $C['email'] . '">' . $C['email'] . '</a>';
$tel = '<a href="tel:' . $C['tel'] . '">' . $C['phone'] . '</a>';

$company = function () use ($C, $lang, $mail, $tel) {
  $hu = $lang === 'hu';
  $rows = [
    [$hu ? 'Cégnév' : 'Company name', $C['name'] . ' (' . $C['short'] . ')'],
    [$hu ? 'Székhely' : 'Registered office', $C['seat']],
    [$hu ? 'Az étterem és a bár címe' : 'Restaurant and bar address', $C['venue']],
    [$hu ? 'Cégjegyzékszám' : 'Company registration number', $C['reg']],
    [$hu ? 'Nyilvántartó cégbíróság' : 'Registry court', $C['court']],
    [$hu ? 'Adószám' : 'Tax number', $C['tax']],
    [$hu ? 'Ügyvezető' : 'Managing director', $C['director']],
    [$hu ? 'Tevékenység' : 'Business activity', $C['activity']],
    ['E-mail', $mail],
    [$hu ? 'Telefon' : 'Phone', $tel],
  ];
  $o = '<dl class="facts">';
  foreach ($rows as [$k, $v]) $o .= '<dt>' . $k . '</dt><dd>' . (strpos($v, '<a ') === 0 ? $v : htmlspecialchars($v)) . '</dd>';
  return $o . '</dl>';
};

ob_start();
if ($page === 'imprint') {
  if ($lang === 'hu') { ?>
<p>A miavalentina.hu weboldal üzemeltetője és a Mia Valentina étterem és Mia Bár (sport bár) működtetője:</p>
<?= $company() ?>
<h2>Kapcsolat, panaszok</h2>
<p>Kérdés, foglalás vagy panasz esetén hívj minket a <?= $tel ?> számon, írj a <?= $mail ?> címre, vagy keress minket személyesen az étteremben. A panaszkezelés részleteit az <a href="<?= $link('terms') ?>">általános feltételek</a> tartalmazzák.</p>
<h2>Szerzői jogok</h2>
<p>A weboldal szövegei, fotói és arculati elemei a Mia Valentina Kft. vagy jogosultjaik tulajdonát képezik; engedély nélkül nem használhatók fel. A betűtípusok (Quicksand, Sacramento) a SIL Open Font License 1.1 alatt érhetők el. A klubcímerek a klubok védjegyei; kizárólag a mérkőzések azonosítására szolgálnak.</p>
<?php } else { ?>
<p>The website miavalentina.hu and the Mia Valentina restaurant and Mia Bar (sports bar) are operated by:</p>
<?= $company() ?>
<h2>Contact and complaints</h2>
<p>For questions, bookings or complaints call us on <?= $tel ?>, write to <?= $mail ?>, or talk to us in person at the restaurant. How we handle complaints is described in the <a href="<?= $link('terms') ?>">terms</a>.</p>
<h2>Copyright</h2>
<p>The texts, photos and brand elements of this website belong to Mia Valentina Kft. or their owners and may not be used without permission. The fonts (Quicksand, Sacramento) are licensed under the SIL Open Font License 1.1. Club crests are trademarks of the clubs and are shown only to identify the matches.</p>
<?php }
} elseif ($page === 'privacy') {
  if ($lang === 'hu') { ?>
<p>Ez a tájékoztató elmondja, milyen személyes adatokat kezelünk a miavalentina.hu weboldalon és az asztalfoglalás során, miért, meddig, és milyen jogaid vannak. Az adatkezelésre az Európai Unió általános adatvédelmi rendelete (GDPR, 2016/679/EU rendelet) és az információs önrendelkezési jogról szóló 2011. évi CXII. törvény (Infotv.) vonatkozik.</p>
<h2>1. Ki kezeli az adataidat?</h2>
<p>Adatkezelő: <?= $e($C['name']) ?> (<?= $e($C['short']) ?>), székhely: <?= $e($C['seat']) ?>, cégjegyzékszám: <?= $e($C['reg']) ?>, adószám: <?= $e($C['tax']) ?>. Elérhetőség: <?= $mail ?>, <?= $tel ?>, <?= $e($C['venue']) ?>.</p>
<h2>2. Asztalfoglalás</h2>
<ul>
<li><b>Milyen adatok:</b> név, telefonszám, a foglalás adatai (helyszín, dátum, időpont, létszám, asztal, nyelv), a foglalási kód, valamint a foglalás létrehozásának, módosításának és lemondásának ideje.</li>
<li><b>Cél:</b> a foglalás rögzítése, az asztal fenntartása, a foglalás módosítása vagy lemondása, és szükség esetén kapcsolatfelvétel veled a foglalással kapcsolatban.</li>
<li><b>Jogalap:</b> a foglalás (szerződés) teljesítése és az ehhez szükséges, a kérésedre tett lépések – GDPR 6. cikk (1) b) pont. Az adatok megadása nélkül nem tudunk foglalást rögzíteni.</li>
<li><b>Meddig:</b> a nevet és a telefonszámot a foglalás napja után 90 nappal automatikusan töröljük; a foglalás név nélküli adatai (dátum, időpont, létszám, asztal) ezután is megmaradhatnak a forgalom áttekintéséhez.</li>
<li><b>Ki fér hozzá:</b> a Mia Valentina Kft. erre jogosult munkatársai egy jelszóval védett felületen. Az új, módosított és lemondott foglalásokról (név, telefonszám, időpont, létszám, asztal, foglalási kód) a felelős munkatársaink a Telegram üzenetküldőn keresztül értesítést kapnak.</li>
<li>Telefonos foglalásnál ugyanezeket az adatokat rögzítjük, ugyanígy.</li>
<li>Nem küldünk hírlevelet vagy reklámot, és a foglalási adatokat nem használjuk marketingcélra.</li>
</ul>
<h2>3. Visszaélések elleni védelem</h2>
<p>A foglalási rendszer túlterhelése és a tömeges hamis foglalások megelőzésére az IP-címedből képzett, visszafejthetetlen (hash-elt) azonosítót és a kérések idejét rögzítjük, és legfeljebb 1 óráig őrizzük meg. Jogalap: jogos érdekünk a szolgáltatás védelméhez – GDPR 6. cikk (1) f) pont.</p>
<h2>4. Kapcsolatfelvétel telefonon vagy e-mailben</h2>
<p>Ha felhívsz vagy írsz nekünk, a megadott adataidat (név, telefonszám vagy e-mail-cím, az üzenet tartalma) a kérdésed megválaszolására használjuk, az ügy lezárásáig. Jogalap: jogos érdekünk a megkeresések megválaszolásához, illetve foglalásnál a szerződés teljesítése – GDPR 6. cikk (1) f) és b) pont.</p>
<h2>5. A weboldal technikai működése</h2>
<p>A weboldalt a Websupport tárhelyszolgáltató szerverei szolgálják ki, amely adatfeldolgozóként a látogatások technikai naplóját (IP-cím, időpont, megnyitott oldal, böngésző típusa) a saját biztonsági és üzemeltetési szabályai szerint kezeli. Jogalap: jogos érdek a weboldal biztonságos működtetéséhez – GDPR 6. cikk (1) f) pont. A betűtípusokat a saját szerverünkről töltjük be, így a weboldal megnyitásakor nem küldünk adatot a Google-nek. Nem használunk látogatottságmérő, reklám- vagy közösségimédia-követőkódot. A sütikről a <a href="<?= $link('cookies') ?>">cookie tájékoztató</a> szól.</p>
<h2>6. Google Térkép</h2>
<p>A térkép csak akkor töltődik be, ha a „Térkép megjelenítése” gombra kattintasz. Ekkor a Google (Google Ireland Limited) megkapja az IP-címedet és a böngésződ adatait, és sütiket állíthat be; az adatokat az Egyesült Államokba is továbbíthatja. Erre a Google saját adatvédelmi tájékoztatója vonatkozik: <a href="https://policies.google.com/privacy" rel="noopener">policies.google.com/privacy</a>. Ha nem kattintasz a gombra, a Google nem kap adatot tőlünk.</p>
<h2>7. Külső hivatkozások</h2>
<p>Az étlap (swipelime), a Facebook, az Instagram és a Google Térkép hivatkozásai külső oldalakra visznek; ezekre a szolgáltatók saját adatvédelmi szabályai vonatkoznak. Mi nem adunk át nekik adatot.</p>
<h2>8. Kik kapják meg az adataidat?</h2>
<p>Adatfeldolgozó: a Websupport tárhelyszolgáltató (a weboldal és a foglalási adatbázis tárolása). A munkatársi foglalási értesítéseket a Telegram üzenetküldő továbbítja (Telegram Messenger Inc.); a Telegram az adatokat az Európai Unión kívül is kezelheti, a saját adatvédelmi szabályai szerint (<a href="https://telegram.org/privacy" rel="noopener">telegram.org/privacy</a>). Az adataidat nem adjuk el, és harmadik félnek csak akkor adjuk át, ha jogszabály kötelez rá (például hatósági megkeresés). Automatizált döntéshozatal és profilalkotás nem történik.</p>
<h2>9. Adatbiztonság</h2>
<p>A weboldal titkosított (HTTPS) kapcsolaton érhető el. A foglalási adatbázis nem érhető el közvetlenül az internetről; a foglalásokat csak jelszóval belépő munkatársaink látják. A foglalás módosításához vagy lemondásához a foglalási kód és a telefonszám együtt szükséges.</p>
<h2>10. Jogaid</h2>
<p>Kérheted, hogy tájékoztassunk az adataidról és másolatot adjunk róluk (hozzáférés), kijavítsuk vagy töröljük őket, korlátozzuk a kezelésüket, illetve géppel olvasható formában kiadjuk őket (adathordozhatóság). A jogos érdeken alapuló adatkezelés ellen tiltakozhatsz. A foglalásodat a foglalási kóddal bármikor módosíthatod vagy lemondhatod. Kérésedet a <?= $mail ?> címre vagy a <?= $tel ?> számra küldheted; legfeljebb egy hónapon belül válaszolunk. A kérés teljesítése előtt ellenőrizhetjük a személyazonosságodat (például a foglalási kóddal és a telefonszámmal).</p>
<h2>11. Jogorvoslat</h2>
<p>Ha úgy érzed, hogy megsértettük az adatvédelmi jogaidat, kérjük, először keress minket. Panaszt tehetsz a Nemzeti Adatvédelmi és Információszabadság Hatóságnál (NAIH, 1055 Budapest, Falk Miksa utca 9–11., <a href="https://naih.hu" rel="noopener">naih.hu</a>), vagy bírósághoz fordulhatsz; a pert a lakóhelyed vagy tartózkodási helyed szerinti törvényszék előtt is megindíthatod.</p>
<h2>12. Változások</h2>
<p>Ha a weboldal vagy az adatkezelés változik, frissítjük ezt a tájékoztatót; az aktuális változat mindig itt olvasható.</p>
<?php } else { ?>
<p>This policy explains which personal data we process on miavalentina.hu and when you book a table, why, for how long, and what your rights are. The EU General Data Protection Regulation (GDPR, Regulation (EU) 2016/679) and Hungarian Act CXII of 2011 (Infotv.) apply. If the Hungarian and English versions differ, the Hungarian version prevails.</p>
<h2>1. Who is the controller?</h2>
<p>Controller: <?= $e($C['name']) ?> (<?= $e($C['short']) ?>), registered office: <?= $e($C['seat']) ?>, company registration number: <?= $e($C['reg']) ?>, tax number: <?= $e($C['tax']) ?>. Contact: <?= $mail ?>, <?= $tel ?>, <?= $e($C['venue']) ?>.</p>
<h2>2. Table bookings</h2>
<ul>
<li><b>Data:</b> name, phone number, booking details (venue, date, time, party size, table, language), the booking code, and when the booking was made, changed or cancelled.</li>
<li><b>Purpose:</b> to record your booking, hold the table, let you change or cancel it, and contact you about it if needed.</li>
<li><b>Legal basis:</b> performing the booking (contract) and steps taken at your request – Art. 6(1)(b) GDPR. Without these details we cannot record a booking.</li>
<li><b>How long:</b> your name and phone number are deleted automatically 90 days after the booking date; anonymous booking details (date, time, party size, table) may be kept to review how busy we are.</li>
<li><b>Access:</b> authorised staff of Mia Valentina Kft., through a password-protected page. Our managers also receive an alert about new, changed and cancelled bookings (name, phone number, time, party size, table, booking code) through the Telegram messaging app.</li>
<li>Bookings made by phone are recorded the same way.</li>
<li>We do not send newsletters or advertising and do not use booking data for marketing.</li>
</ul>
<h2>3. Abuse protection</h2>
<p>To keep the booking system from being overloaded or flooded with fake bookings, we store a one-way hashed identifier derived from your IP address and the time of each request, for at most 1 hour. Legal basis: our legitimate interest in protecting the service – Art. 6(1)(f) GDPR.</p>
<h2>4. Contacting us by phone or email</h2>
<p>If you call or write to us, we use the details you give us (name, phone number or email address, your message) to answer you, until the matter is closed. Legal basis: our legitimate interest in answering enquiries, or performing your booking – Art. 6(1)(f) and (b) GDPR.</p>
<h2>5. How the website works</h2>
<p>The website runs on servers of the hosting provider Websupport, which as our processor keeps technical access logs (IP address, time, page requested, browser type) under its own security and operating rules. Legal basis: legitimate interest in running the website securely – Art. 6(1)(f) GDPR. Fonts are loaded from our own server, so opening the website sends no data to Google. We use no analytics, advertising or social-media tracking code. See the <a href="<?= $link('cookies') ?>">cookie policy</a> for cookies.</p>
<h2>6. Google Maps</h2>
<p>The map loads only when you click “Show map”. Google (Google Ireland Limited) then receives your IP address and browser details, may set cookies and may transfer data to the United States. Google's privacy policy applies: <a href="https://policies.google.com/privacy" rel="noopener">policies.google.com/privacy</a>. If you do not click, Google receives no data from us.</p>
<h2>7. External links</h2>
<p>The menu (swipelime), Facebook, Instagram and Google Maps links open other websites, which have their own privacy rules. We do not share your data with them.</p>
<h2>8. Who receives your data?</h2>
<p>Processor: the hosting provider Websupport (hosting the website and the booking database). Staff booking alerts are delivered through the Telegram messaging app (Telegram Messenger Inc.), which may process the data outside the European Union under its own privacy policy (<a href="https://telegram.org/privacy" rel="noopener">telegram.org/privacy</a>). We never sell your data and only disclose it to third parties when the law requires it (for example an authority's request). There is no automated decision-making or profiling.</p>
<h2>9. Security</h2>
<p>The website is served over an encrypted (HTTPS) connection. The booking database cannot be reached directly from the internet; bookings are visible only to staff who log in with a password. Changing or cancelling a booking needs both the booking code and the phone number.</p>
<h2>10. Your rights</h2>
<p>You can ask us to tell you which data we hold about you and give you a copy (access), correct or delete it, restrict its use, or give it to you in a machine-readable format (portability). You can object to processing based on legitimate interest. You can change or cancel your booking at any time with your booking code. Send your request to <?= $mail ?> or call <?= $tel ?>; we answer within one month at the latest. We may check your identity first (for example with your booking code and phone number).</p>
<h2>11. Complaints</h2>
<p>If you think we have breached your data protection rights, please contact us first. You can complain to the Hungarian National Authority for Data Protection and Freedom of Information (NAIH, 1055 Budapest, Falk Miksa utca 9–11, <a href="https://naih.hu" rel="noopener">naih.hu</a>) or to the data protection authority of your EU country of residence, or go to court.</p>
<h2>12. Changes</h2>
<p>When the website or our data processing changes, we update this policy; the current version is always on this page.</p>
<?php }
} elseif ($page === 'cookies') {
  $rows = $lang === 'hu' ? [
    ['mv_lang', 'Böngésző tárhelye (localStorage)', 'Asztalfoglalás', 'Megjegyzi a választott nyelvet (magyar/angol).', 'Amíg nem törlöd'],
    ['mv_staff, mv_bookings', 'Munkamenet-süti', 'Csak a munkatársi oldalak', 'A munkatársak bejelentkezve tartása.', 'A böngésző bezárásáig / kilépésig'],
    ['mv_bk_lang, mv_bk_venue', 'Böngésző tárhelye (localStorage)', 'Csak a munkatársi oldal', 'A munkatárs nyelvének és szűrőjének megjegyzése.', 'Amíg nem törlöd'],
  ] : [
    ['mv_lang', 'Browser storage (localStorage)', 'Table booking', 'Remembers your language (Hungarian/English).', 'Until you clear it'],
    ['mv_staff, mv_bookings', 'Session cookie', 'Staff pages only', 'Keeps staff logged in.', 'Until the browser is closed / logout'],
    ['mv_bk_lang, mv_bk_venue', 'Browser storage (localStorage)', 'Staff page only', 'Remembers the staff member\'s language and filter.', 'Until you clear it'],
  ];
  $th = $lang === 'hu' ? ['Név', 'Típus', 'Hol', 'Mire', 'Meddig'] : ['Name', 'Type', 'Where', 'Purpose', 'How long'];
  $table = '<div class="tw"><table><thead><tr>' . implode('', array_map(fn($x) => '<th scope="col">' . $x . '</th>', $th)) . '</tr></thead><tbody>';
  foreach ($rows as $r) $table .= '<tr>' . implode('', array_map(fn($x, $i) => '<td data-h="' . $th[$i] . '">' . htmlspecialchars($x) . '</td>', $r, array_keys($r))) . '</tr>';
  $table .= '</tbody></table></div>';
  if ($lang === 'hu') { ?>
<p>A süti (cookie) és a böngésző tárhelye kis adat, amelyet a weboldal a böngésződben tárol. A miavalentina.hu <b>csak a működéshez feltétlenül szükséges</b> tárolást használja; nincs látogatottságmérő, reklám- vagy követő süti, ezért nem kérünk sütihozzájárulást. Ha ez változna, előbb a hozzájárulásodat kérnénk.</p>
<h2>Amit használunk</h2>
<?= $table ?>
<h2>Google Térkép</h2>
<p>A „Térkép megjelenítése” gombra kattintva a Google Térkép betöltődik, és a Google saját sütiket állíthat be. Ezekre a Google szabályai vonatkoznak: <a href="https://policies.google.com/technologies/cookies" rel="noopener">policies.google.com/technologies/cookies</a>. Kattintás nélkül a térkép nem töltődik be.</p>
<h2>Hogyan törölheted?</h2>
<p>A sütiket és a tárolt adatokat a böngésződ beállításaiban bármikor törölheted vagy letilthatod. A nyelvválasztás ekkor visszaáll alapértelmezettre; a foglalás ettől továbbra is működik.</p>
<p>Részletek az adatkezelésről: <a href="<?= $link('privacy') ?>">adatkezelési tájékoztató</a>.</p>
<?php } else { ?>
<p>Cookies and browser storage are small pieces of data a website keeps in your browser. miavalentina.hu uses <b>only storage that is strictly needed for the site to work</b>: no analytics, advertising or tracking cookies, so we do not ask for cookie consent. If this ever changes, we will ask for your consent first.</p>
<h2>What we use</h2>
<?= $table ?>
<h2>Google Maps</h2>
<p>When you click “Show map”, Google Maps loads and Google may set its own cookies, governed by Google's rules: <a href="https://policies.google.com/technologies/cookies" rel="noopener">policies.google.com/technologies/cookies</a>. Without the click the map does not load.</p>
<h2>How to delete them</h2>
<p>You can delete or block cookies and stored data in your browser settings at any time. Your language choice then goes back to the default; booking still works.</p>
<p>More about how we handle data: <a href="<?= $link('privacy') ?>">privacy policy</a>.</p>
<?php }
} else { // terms
  if ($lang === 'hu') { ?>
<p>Ezek a feltételek a miavalentina.hu weboldal használatára és az online asztalfoglalásra vonatkoznak a Mia Valentina étterembe és a Mia Bárba (<?= $e($C['venue']) ?>).</p>
<h2>1. Szolgáltató</h2>
<p><?= $e($C['name']) ?>, székhely: <?= $e($C['seat']) ?>, cégjegyzékszám: <?= $e($C['reg']) ?>, adószám: <?= $e($C['tax']) ?>, e-mail: <?= $mail ?>, telefon: <?= $tel ?>. További adatok: <a href="<?= $link('imprint') ?>">impresszum</a>.</p>
<h2>2. Nyitvatartás</h2>
<p>Minden nap 12:00–22:30. Nagy sportesemények estéjén a bár tovább nyitva tarthat. Ünnepnapokon a nyitvatartás eltérhet.</p>
<h2>3. Az asztalfoglalás menete</h2>
<ul>
<li>A foglalás díjmentes; online fizetés vagy foglaló nincs. Az ételeket és italokat a helyszínen, az étlapon szereplő árakon fizeted.</li>
<li>Kiválasztod a helyszínt (étterem vagy bár), a dátumot, az időpontot, a létszámot és az asztalt, majd megadod a neved és a telefonszámod.</li>
<li>A foglalás akkor jön létre, amikor a megerősítés után a képernyőn megjelenik a foglalási kód. Az asztalt a foglalt időponttól 2 órára tartjuk fenn. A kódot őrizd meg: ezzel és a telefonszámoddal tudod módosítani vagy lemondani a foglalást.</li>
<li>Online egy asztalra legfeljebb 7 főre lehet foglalni, és egy telefonszámmal naponta egy foglalás lehetséges (az étteremben és a bárban együtt). Nagyobb társasággal vagy több asztalra hívj minket.</li>
<li>Kérjük, valós adatokat adj meg. A nyilvánvalóan hamis adatokkal vagy visszaélésszerűen tett foglalásokat törölhetjük.</li>
</ul>
<h2>4. Módosítás és lemondás</h2>
<p>A foglalást a „Foglalásom kezelése” menüben, a foglalási kóddal és a telefonszámmal díjmentesen módosíthatod vagy lemondhatod, vagy hívj minket a <?= $tel ?> számon. Ha nem tudsz eljönni vagy késel, kérjük, szólj nekünk minél előbb, hogy az asztalt másnak adhassuk.</p>
<h2>5. Sportközvetítések</h2>
<p>A weboldalon látható meccslista tájékoztató jellegű. A mérkőzések időpontját a rendezők módosíthatják, és a közvetítés rajtunk kívül álló okból (például műszaki hiba vagy közvetítési jogok) elmaradhat. A meccsre szóló foglalás asztalfoglalás; a közvetítést nem tudjuk garantálni.</p>
<h2>6. A weboldal</h2>
<p>Igyekszünk a weboldalt és a foglalási rendszert folyamatosan elérhetővé és pontossá tenni. Ha a rendszer nem érhető el, hívj minket telefonon.</p>
<h2>7. Panaszkezelés</h2>
<p>Panaszodat elmondhatod személyesen az étteremben, telefonon (<?= $tel ?>) vagy e-mailben (<?= $mail ?>). Az írásbeli panaszra 30 napon belül írásban válaszolunk. Ha a panaszt nem tudjuk megnyugtatóan rendezni, fogyasztóként a lakóhelyed vagy a szolgáltató székhelye szerint illetékes békéltető testülethez, a fogyasztóvédelmi hatósághoz (a kormányhivatalokhoz) vagy bírósághoz fordulhatsz.</p>
<h2>8. Irányadó jog, nyelv, változások</h2>
<p>A feltételekre a magyar jog irányadó. A feltételek magyarul és angolul érhetők el; eltérés esetén a magyar változat az irányadó. A feltételeket módosíthatjuk; a foglalásodra a foglaláskor érvényes változat vonatkozik.</p>
<?php } else { ?>
<p>These terms apply to using miavalentina.hu and to booking a table online at the Mia Valentina restaurant and Mia Bar (<?= $e($C['venue']) ?>). If the Hungarian and English versions differ, the Hungarian version prevails.</p>
<h2>1. Service provider</h2>
<p><?= $e($C['name']) ?>, registered office: <?= $e($C['seat']) ?>, company registration number: <?= $e($C['reg']) ?>, tax number: <?= $e($C['tax']) ?>, email: <?= $mail ?>, phone: <?= $tel ?>. More details: <a href="<?= $link('imprint') ?>">legal notice</a>.</p>
<h2>2. Opening hours</h2>
<p>Every day 12:00–22:30. On big sports nights the bar may stay open later. Hours may differ on public holidays.</p>
<h2>3. How booking works</h2>
<ul>
<li>Booking is free; there is no online payment or deposit. You pay for food and drinks on site, at the prices on the menu.</li>
<li>You choose the venue (restaurant or bar), date, time, party size and table, then give your name and phone number.</li>
<li>The booking is made when, after you confirm, your booking code appears on the screen. We hold the table for 2 hours from the booked time. Keep the code: with it and your phone number you can change or cancel the booking.</li>
<li>Online, you can book up to 7 guests per table, and one booking per phone number per day (restaurant and bar together). For larger groups or more tables, please call us.</li>
<li>Please give real details. We may cancel bookings made with clearly false details or in an abusive way.</li>
</ul>
<h2>4. Changes and cancellation</h2>
<p>You can change or cancel your booking free of charge under “Manage my booking” with your booking code and phone number, or by calling <?= $tel ?>. If you cannot come or will be late, please tell us as early as possible so we can give the table to someone else.</p>
<h2>5. Sports broadcasts</h2>
<p>The match list on the website is for information only. Organisers may change kick-off times, and a broadcast may not take place for reasons outside our control (for example technical problems or broadcasting rights). A booking for a match is a table booking; we cannot guarantee the broadcast.</p>
<h2>6. The website</h2>
<p>We do our best to keep the website and the booking system available and accurate. If booking is not working, please call us.</p>
<h2>7. Complaints</h2>
<p>You can make a complaint in person at the restaurant, by phone (<?= $tel ?>) or by email (<?= $mail ?>). We answer written complaints in writing within 30 days. If we cannot settle it, as a consumer you can turn to the conciliation board (békéltető testület) for your place of residence or for our registered office, to the consumer protection authority (the government offices), or to court.</p>
<h2>8. Governing law, language, changes</h2>
<p>Hungarian law applies. These terms are available in Hungarian and English; the Hungarian version prevails. We may change these terms; your booking is governed by the version in force when you booked.</p>
<?php }
}
$body = ob_get_clean();
$other = $lang === 'hu' ? 'en' : 'hu';
?><!doctype html>
<html lang="<?= $lang ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#050608">
<title><?= $e($title[$lang][$page]) ?> – Mia Valentina Budapest</title>
<meta name="description" content="<?= $e($title[$lang][$page]) ?> – Mia Valentina étterem és Mia Bár, Budapest.">
<link rel="canonical" href="https://miavalentina.hu<?= $link($page) ?>">
<link rel="alternate" hreflang="hu" href="https://miavalentina.hu<?= $link($page, 'hu') ?>">
<link rel="alternate" hreflang="en" href="https://miavalentina.hu<?= $link($page, 'en') ?>">
<link rel="icon" href="/logo.png">
<link rel="stylesheet" href="/fonts/fonts.css">
<style>
:root{--bg:#07080a;--s1:#0e1014;--line:#262a31;--gold:#f7b136;--white:#f4f4f2;--mute:#b4b8bf}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--white);font:500 17px/1.65 Quicksand,system-ui,sans-serif}
a{color:var(--gold);text-underline-offset:3px}
a:focus-visible,button:focus-visible{outline:2px solid var(--gold);outline-offset:3px;border-radius:4px}
.skip{position:absolute;left:-9999px}.skip:focus{left:16px;top:12px;background:var(--gold);color:#000;padding:8px 14px;border-radius:8px;z-index:9}
header{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;max-width:860px;margin:0 auto;padding:22px 20px 8px}
.brand{font-family:Sacramento,cursive;font-size:40px;color:var(--gold);text-decoration:none;line-height:1}
.lang{display:inline-flex;align-items:center;min-height:40px;padding:6px 14px;border:1.5px solid var(--line);border-radius:999px;text-decoration:none;color:var(--white);font-weight:700;font-size:14px}
main{max-width:860px;margin:0 auto;padding:8px 20px 40px}
.card{background:var(--s1);border:1px solid var(--line);border-radius:20px;padding:28px clamp(18px,4vw,40px)}
h1{font-size:clamp(28px,5vw,38px);line-height:1.2;margin:10px 0 6px}
.upd{color:var(--mute);font-size:14px;margin:0 0 22px}
h2{font-size:20px;color:var(--gold);margin:30px 0 8px}
ul{padding-left:22px}li{margin:6px 0}
.facts{display:grid;grid-template-columns:minmax(150px,1fr) 2fr;gap:0;margin:18px 0;border-top:1px solid var(--line)}
.facts dt,.facts dd{margin:0;padding:10px 0;border-bottom:1px solid var(--line)}
.facts dt{color:var(--mute);padding-right:16px}
.tw{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:top}th{color:var(--mute);font-weight:700}
footer{max-width:860px;margin:0 auto;padding:10px 20px 40px;color:var(--mute);font-size:14px;text-align:center}
footer nav{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 18px;margin-bottom:10px}
footer nav a{display:inline-block;padding:6px 2px;min-height:24px;color:var(--mute)}
footer nav a[aria-current]{color:var(--gold)}
@media (max-width:620px){
  .facts{grid-template-columns:1fr}.facts dt{border-bottom:0;padding-bottom:0;font-size:14px}
  table thead{display:none}table,tbody,tr,td{display:block}tr{border-bottom:1px solid var(--line);padding:8px 0}td{border:0;padding:3px 0}
  td::before{content:attr(data-h) ": ";color:var(--mute);font-size:13px}
}
</style>
</head>
<body>
<a class="skip" href="#main"><?= $lang === 'hu' ? 'Ugrás a tartalomra' : 'Skip to content' ?></a>
<header>
  <a class="brand" href="/<?= $lang === 'hu' ? '?lang=hu' : '' ?>" aria-label="Mia Valentina – <?= $lang === 'hu' ? 'főoldal' : 'home' ?>">Mia Valentina</a>
  <a class="lang" href="<?= $link($page, $other) ?>" hreflang="<?= $other ?>" lang="<?= $other ?>"><?= $other === 'en' ? 'English' : 'Magyar' ?></a>
</header>
<main id="main">
  <article class="card">
    <h1><?= $e($title[$lang][$page]) ?></h1>
    <p class="upd"><?= $lang === 'hu' ? 'Hatályos' : 'Effective' ?>: <?= $updated[$lang] ?></p>
    <?= $body ?>
  </article>
</main>
<footer>
  <nav aria-label="<?= $lang === 'hu' ? 'Jogi információk' : 'Legal information' ?>">
<?php foreach (['privacy', 'terms', 'cookies', 'imprint'] as $p): ?>
    <a href="<?= $link($p) ?>"<?= $p === $page ? ' aria-current="page"' : '' ?>><?= $e($title[$lang][$p]) ?></a>
<?php endforeach; ?>
  </nav>
  <p>© <?= date('Y') ?> <?= $e($C['short']) ?> · <?= $e($C['venue']) ?></p>
</footer>
</body>
</html>
