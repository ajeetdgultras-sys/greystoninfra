<?php
declare(strict_types=1);
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
session_name('greystone_lp');
$lead = null;
if (isset($_COOKIE[session_name()]) && session_start()) {
    $lead = $_SESSION['greystone_lead'] ?? null;
    unset($_SESSION['greystone_lead']);
    session_write_close();
}
$confirmed = is_array($lead) && ($lead['expires'] ?? 0) >= time()
    && isset($lead['id']) && preg_match('/^[a-f0-9]{64}$/D', $lead['id']);
$requestedCity = $confirmed ? ($lead['city'] ?? '') : ($_GET['city'] ?? '');
$city = in_array($requestedCity, ['delhi', 'gurugram', 'faridabad', 'delhi-ncr'], true) ? $requestedCity : 'noida';
$landingPath = $city === 'delhi-ncr' ? 'office-interior-design' : 'commercial-interiors-' . $city;
?>
<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8">
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-TZNQ2H7P');</script>
<!-- End Google Tag Manager -->
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Enquiry status | Greystone Infra</title><link rel="stylesheet" href="../assets/site.css">
<?php if ($confirmed): ?>
<script>window.dataLayer = window.dataLayer || []; window.dataLayer.push(<?= json_encode(['event'=>'lp_lead_success','lead_id'=>$lead['id'],'landing_city'=>$city], JSON_HEX_TAG | JSON_THROW_ON_ERROR) ?>);</script>
<?php endif; ?>
</head><body>
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-TZNQ2H7P"
height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->

<header class="top"><div class="wrap nav"><a href="../<?= $landingPath ?>/"><img src="../assets/logo-dark.png" alt="Greystone Infra" width="195" height="48"></a></div></header>
<main><section class="wash"><div class="wrap">
<?php if ($confirmed): ?>
<h1>Thank you for your enquiry.</h1><p>Greystone Infra has received your project details.</p>
<?php else: ?>
<h1>Project enquiries</h1><p>Use the enquiry form to send your project details to Greystone Infra.</p>
<?php endif; ?>
<div class="actions"><a class="button" href="../<?= $landingPath ?>/<?= $confirmed ? '' : '#quote' ?>"><?= $confirmed ? ($city === 'delhi-ncr' ? 'Back to Office Projects' : 'Back to ' . ucfirst($city) . ' Projects') : 'Open Enquiry Form' ?></a><a href="tel:+919717710338">Call +91 97177 10338</a></div>
</div></section></main></body></html>
