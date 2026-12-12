<?php
/**
 * Первичная настройка и наполнение SPORTLINE.
 *
 *   docker exec sportline_web php /var/www/scripts/seed.php --force
 *
 * Удаляет все товары, категории, отзывы и SEO-адреса и создаёт их заново из catalog.json.
 * Заказы и покупатели не затрагиваются. Без --force ничего не делает.
 */
if (PHP_SAPI != 'cli') exit;
if (!in_array('--force', $argv)) exit("Скрипт перезапишет каталог, страницы и настройки. Запустите с --force.\n");

require '/var/www/html/config.php';
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
$db = new mysqli(DB_HOSTNAME, DB_USERNAME, DB_PASSWORD, DB_DATABASE, (int)DB_PORT);
$db->set_charset('utf8mb4');
$db->query("SET SESSION sql_mode='NO_ENGINE_SUBSTITUTION'");
$P = DB_PREFIX;
const L = 2; // ru-ru
const IMG = 'catalog/sportline/';

function q(string $sql, array $args = []) { global $db; return $db->execute_query($sql, $args); }
function ins(string $table, array $row): int {
	global $db, $P;
	q("INSERT INTO `$P$table` (`" . implode('`,`', array_keys($row)) . "`) VALUES (" . rtrim(str_repeat('?,', count($row)), ',') . ")", array_values($row));
	return (int)$db->insert_id;
}
function setting(string $code, array $values): void {
	global $P;
	foreach ($values as $key => $value) {
		$key = $code . '_' . $key;
		q("DELETE FROM `{$P}setting` WHERE `store_id` = 0 AND `key` = ?", [$key]);
		ins('setting', ['store_id' => 0, 'code' => $code, 'key' => $key, 'value' => is_array($value) ? json_encode($value, JSON_UNESCAPED_UNICODE) : (string)$value, 'serialized' => is_array($value) ? 1 : 0]);
	}
}
function esc(string $s): string { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); }
function seo(string $key, string $value, string $keyword, int $sort = 0): void {
	ins('seo_url', ['store_id' => 0, 'language_id' => L, 'key' => $key, 'value' => $value, 'keyword' => $keyword, 'sort_order' => $sort]);
}

$catalog = json_decode(file_get_contents(__DIR__ . '/catalog.json'), true, 512, JSON_THROW_ON_ERROR);

/* ---------- 1. Язык: единственный русский ---------- */
$tables = q("SELECT table_name AS t FROM information_schema.columns WHERE table_schema = DATABASE() AND column_name = 'language_id' AND table_name NOT IN ('{$P}order','{$P}customer','{$P}customer_search')")->fetch_all(MYSQLI_ASSOC);
foreach ($tables as $t) q("DELETE FROM `{$t['t']}` WHERE `language_id` = 1");

/* ---------- 2. Очистка демо-данных ---------- */
foreach (['product','product_attribute','product_code','product_description','product_discount','product_filter','product_image','product_option','product_option_value','product_related','product_report','product_reward','product_subscription','product_to_category','product_to_download','product_to_layout','product_to_store','product_viewed',
	'category','category_description','category_filter','category_path','category_to_layout','category_to_store','manufacturer','manufacturer_to_layout','manufacturer_to_store',
	'option','option_description','option_value','option_value_description','attribute','attribute_description','attribute_group','attribute_group_description','filter','filter_description','filter_group','filter_group_description',
	'banner','banner_image','article','article_comment','article_description','article_rating','article_to_layout','article_to_store','topic','topic_description','topic_to_layout','topic_to_store',
	'download','download_description','review','coupon','coupon_category','coupon_product','seo_url','module','layout_module','customer_wishlist','cart','tax_class','tax_rate','tax_rate_to_customer_group','tax_rule','geo_zone','zone_to_geo_zone'] as $t) {
	q("DELETE FROM `$P$t`");
	q("ALTER TABLE `$P$t` AUTO_INCREMENT = 1");
}

$db->begin_transaction();

/* ---------- 3. Расширение темы ---------- */
q("DELETE FROM `{$P}extension_path` WHERE `path` LIKE 'sportline%'");
q("DELETE FROM `{$P}extension_install` WHERE `code` = 'sportline'");
$install = ins('extension_install', ['extension_id' => 0, 'extension_download_id' => 0, 'name' => 'SPORTLINE: тема, фильтр каталога и ЧПУ', 'description' => 'Оформление магазина, фильтр по размеру, цвету и цене, короткие адреса.', 'code' => 'sportline', 'version' => '1.0.0', 'author' => 'SPORTLINE', 'link' => HTTP_SERVER, 'status' => 1, 'date_added' => date('Y-m-d H:i:s')]);
$files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator(DIR_EXTENSION . 'sportline', FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::SELF_FIRST);
foreach ($files as $file) ins('extension_path', ['extension_install_id' => $install, 'path' => str_replace(DIR_EXTENSION, '', $file->getPathname())]);

$extensions = [['sportline', 'module', 'sl_filter'], ['sportline', 'module', 'sl_category'], ['opencart', 'module', 'latest'], ['opencart', 'module', 'html'], ['opencart', 'module', 'special'], ['opencart', 'shipping', 'free'], ['opencart', 'shipping', 'pickup'], ['opencart', 'payment', 'bank_transfer']];
$permission = json_decode(q("SELECT `permission` FROM `{$P}user_group` WHERE `user_group_id` = 1")->fetch_row()[0], true);
foreach ($extensions as [$e, $type, $code]) {
	q("DELETE FROM `{$P}extension` WHERE `extension` = ? AND `type` = ? AND `code` = ?", [$e, $type, $code]);
	ins('extension', ['extension' => $e, 'type' => $type, 'code' => $code]);
	foreach (['access', 'modify'] as $k) $permission[$k] = array_values(array_unique([...$permission[$k], "extension/$e/$type/$code"]));
}
q("UPDATE `{$P}user_group` SET `permission` = ?, `name` = 'Администратор' WHERE `user_group_id` = 1", [json_encode($permission)]);

q("DELETE FROM `{$P}event` WHERE `code` LIKE 'sportline%'");
foreach ([['view', 'catalog/view/*/before', 'view'], ['products', 'catalog/model/catalog/product.getProducts/before', 'products'], ['total', 'catalog/model/catalog/product.getTotalProducts/before', 'products'], ['search', 'catalog/controller/product/search/before', 'search']] as $i => [$code, $trigger, $method])
	ins('event', ['code' => "sportline_$code", 'description' => 'SPORTLINE', 'trigger' => $trigger, 'action' => "extension/sportline/event/sportline.$method", 'status' => 1, 'sort_order' => $i + 1]);
q("DELETE FROM `{$P}startup` WHERE `code` = 'sportline'");
ins('startup', ['description' => 'SPORTLINE: короткие ЧПУ', 'code' => 'sportline', 'action' => 'catalog/extension/sportline/startup/sportline', 'status' => 1, 'sort_order' => 1]);

/* ---------- 4. Настройки магазина ---------- */
q("DELETE FROM `{$P}currency`");
ins('currency', ['title' => 'Тенге', 'code' => 'KZT', 'symbol_left' => '', 'symbol_right' => ' ₸', 'decimal_place' => 0, 'value' => 1, 'status' => 1, 'date_modified' => date('Y-m-d H:i:s')]);
q("UPDATE `{$P}cron` SET `status` = 0 WHERE `code` = 'currency'");
q("UPDATE `{$P}country` SET `status` = (`country_id` = 109), `postcode_required` = 0");
q("UPDATE `{$P}country_description` SET `name` = 'Казахстан' WHERE `country_id` = 109");
foreach ([1716 => 'Алматинская область', 1717 => 'Алматы', 1718 => 'Акмолинская область', 1719 => 'Актюбинская область', 1720 => 'Астана', 1721 => 'Атырауская область', 1722 => 'Западно-Казахстанская область', 1723 => 'Байконур', 1724 => 'Мангистауская область', 1725 => 'Туркестанская область', 1726 => 'Павлодарская область', 1727 => 'Карагандинская область', 1728 => 'Костанайская область', 1729 => 'Кызылординская область', 1730 => 'Восточно-Казахстанская область', 1731 => 'Северо-Казахстанская область', 1732 => 'Жамбылская область', 4442 => 'Область Абай', 4443 => 'Область Жетісу', 4444 => 'Шымкент', 4445 => 'Область Ұлытау'] as $id => $name)
	q("UPDATE `{$P}zone_description` SET `name` = ? WHERE `zone_id` = ?", [$name, $id]);

foreach ([
	'order_status' => [1 => 'Новый', 2 => 'В обработке', 3 => 'Передан в доставку', 5 => 'Выполнен', 7 => 'Отменён', 8 => 'Отклонён', 9 => 'Отмена аннулирована', 10 => 'Ошибка оплаты', 11 => 'Возврат средств', 12 => 'Оплата отозвана', 13 => 'Спорный платёж', 14 => 'Просрочен', 15 => 'Собран', 16 => 'Аннулирован'],
	'stock_status' => [5 => 'Нет в наличии', 6 => 'Под заказ, 2–3 дня', 7 => 'В наличии', 8 => 'Предзаказ'],
	'return_status' => [1 => 'Новая заявка', 2 => 'Ожидаем товар', 3 => 'Завершён'],
	'return_reason' => [1 => 'Не работает', 2 => 'Прислали другой товар', 3 => 'Ошибка в заказе', 4 => 'Брак, опишите подробнее', 5 => 'Другое, опишите подробнее'],
	'return_action' => [1 => 'Ожидание возврата', 2 => 'Начислен бонус', 3 => 'Отправлена замена', 4 => 'Деньги возвращены'],
	'subscription_status' => [1 => 'Ожидает', 2 => 'Активна', 3 => 'Истекла', 4 => 'Приостановлена', 5 => 'Отменена', 6 => 'Ошибка', 7 => 'Отклонена']
] as $t => $names) foreach ($names as $k => $name) q("UPDATE `$P$t` SET `name` = ? WHERE `{$t}_id` = ?", [$name, $k]);
foreach ([1 => ['Сантиметр', 'см'], 2 => ['Миллиметр', 'мм'], 3 => ['Дюйм', 'дюйм']] as $k => $v) q("UPDATE `{$P}length_class_description` SET `title` = ?, `unit` = ? WHERE `length_class_id` = ?", [...$v, $k]);
foreach ([1 => ['Килограмм', 'кг'], 2 => ['Грамм', 'г'], 3 => ['Фунт', 'фунт'], 4 => ['Унция', 'унц.']] as $k => $v) q("UPDATE `{$P}weight_class_description` SET `title` = ?, `unit` = ? WHERE `weight_class_id` = ?", [...$v, $k]);
foreach ([1 => ['Покупатели', 'Все зарегистрированные покупатели'], 2 => ['Розница', 'Розничные покупатели'], 3 => ['Опт', 'Оптовые покупатели']] as $k => $v) q("UPDATE `{$P}customer_group_description` SET `name` = ?, `description` = ? WHERE `customer_group_id` = ?", [...$v, $k]);
foreach ([1 => 'Главная', 2 => 'Товар', 3 => 'Категория', 4 => 'По умолчанию', 5 => 'Производитель', 6 => 'Личный кабинет', 7 => 'Оформление заказа', 8 => 'Контакты', 9 => 'Карта сайта', 10 => 'Партнёры', 11 => 'Информация', 12 => 'Сравнение', 13 => 'Поиск', 14 => 'Блог'] as $k => $v) q("UPDATE `{$P}layout` SET `name` = ? WHERE `layout_id` = ?", [$v, $k]);
q("UPDATE `{$P}user` SET `firstname` = 'Администратор', `lastname` = 'SPORTLINE' WHERE `user_id` = 1");

setting('config', [
	'name' => 'SPORTLINE', 'owner' => 'ТОО «SPORTLINE»', 'address' => "г. Алматы, ул. Спортивная, 12\n1 этаж, вход со двора", 'email' => 'info@sportline.local', 'telephone' => '+7 (700) 000-12-34', 'open' => 'Ежедневно с 10:00 до 20:00', 'geocode' => '',
	'description' => [(string)L => ['meta_title' => 'SPORTLINE: спортивная одежда, обувь и инвентарь', 'meta_description' => 'Одежда, кроссовки, аксессуары и инвентарь для тренировок. Доставка по Казахстану. Двигайся к большему.', 'meta_keyword' => '']],
	'language_catalog' => 'ru-ru', 'language_admin' => 'ru-ru', 'currency' => 'KZT', 'currency_auto' => 0, 'country_id' => 109, 'zone_id' => 1717, 'timezone' => 'Asia/Almaty',
	'tax' => 0, 'product_count' => 0, 'telephone_display' => 1, 'telephone_required' => 1, 'affiliate_status' => 0,
	'account_id' => 3, 'checkout_id' => 2, 'checkout_guest' => 1, 'cart_weight' => 0, 'password_length' => 8, 'invoice_prefix' => 'SL-' . date('Y') . '-',
	'stock_display' => 0, 'stock_warning' => 0, 'stock_checkout' => 0, 'review_status' => 1, 'review_guest' => 1, 'captcha' => '', 'captcha_page' => [],
	'pagination' => 12, 'pagination_admin' => 20, 'product_description_length' => 120, 'autocomplete_limit' => 10, 'product_search' => 'and',
	'logo' => IMG . 'logo.png', 'icon' => IMG . 'favicon.png', 'image' => IMG . 'logo.png',
	'image_category_width' => 800, 'image_category_height' => 500, 'image_thumb_width' => 700, 'image_thumb_height' => 700, 'image_popup_width' => 1000, 'image_popup_height' => 1000, 'image_product_width' => 500, 'image_product_height' => 500, 'image_additional_width' => 110, 'image_additional_height' => 110, 'image_related_width' => 500, 'image_related_height' => 500, 'image_compare_width' => 200, 'image_compare_height' => 200, 'image_wishlist_width' => 100, 'image_wishlist_height' => 100, 'image_cart_width' => 100, 'image_cart_height' => 100,
	'seo_url' => 1, 'error_display' => 0, 'error_log' => 1, 'compression' => 0, 'session_samesite' => 'Lax',
	'mail_engine' => 'smtp', 'mail_smtp_hostname' => 'mail', 'mail_smtp_port' => 1025, 'mail_smtp_username' => 'mailpit', 'mail_smtp_password' => 'mailpit', 'mail_smtp_timeout' => 5, 'mail_alert' => ['order', 'account', 'review'], 'mail_alert_email' => ''
]);
setting('module_sl_filter', ['status' => 1]);
setting('module_sl_category', ['status' => 1]);
setting('shipping_flat', ['cost' => 1500, 'tax_class_id' => 0, 'geo_zone_id' => 0, 'status' => 1, 'sort_order' => 1]);
setting('shipping_free', ['total' => 30000, 'geo_zone_id' => 0, 'status' => 1, 'sort_order' => 2]);
setting('shipping_pickup', ['geo_zone_id' => 0, 'status' => 1, 'sort_order' => 3]);
setting('total_shipping', ['estimator' => 0]);
setting('payment_cod', ['total' => 0, 'order_status_id' => 1, 'geo_zone_id' => 0, 'status' => 1, 'sort_order' => 1]);
setting('payment_bank_transfer', ['bank_' . L => 'Менеджер подтвердит заказ и отправит счёт на вашу почту. Оплатить его можно в течение трёх рабочих дней.', 'order_status_id' => 1, 'geo_zone_id' => 0, 'status' => 1, 'sort_order' => 2]);

/* Формулировки ядра, которые не подходят магазину (Админка: Дизайн, Редактор языка) */
q("DELETE FROM `{$P}translation`");
foreach ([
	["extension/opencart/shipping/flat", "heading_title", "Курьер"], ["extension/opencart/shipping/flat", "text_description", "Доставка курьером"],
	["extension/opencart/shipping/free", "heading_title", "Курьер, бесплатно"], ["extension/opencart/shipping/free", "text_description", "Бесплатная доставка курьером"],
	["extension/opencart/shipping/pickup", "heading_title", "Самовывоз"], ["extension/opencart/shipping/pickup", "text_description", "Самовывоз, Алматы"],
	["checkout/cart", "error_required", "Выберите: %s"]
] as [$route, $key, $text]) ins("translation", ["store_id" => 0, "language_id" => L, "route" => $route, "key" => $key, "value" => $text, "date_added" => date("Y-m-d H:i:s")]);

/* ---------- 5. Категории ---------- */
$cat = [];
$addCategory = function (string $slug, string $name, int $parent, int $sort, string $image, string $desc) use (&$cat): int {
	$id = ins('category', ['image' => $image, 'parent_id' => $parent, 'sort_order' => $sort, 'status' => 1]);
	ins('category_description', ['category_id' => $id, 'language_id' => L, 'name' => $name, 'description' => $desc ? esc("<p>$desc</p>") : '', 'meta_title' => "$name | SPORTLINE", 'meta_description' => $desc ?: "$name в магазине SPORTLINE. Доставка по Казахстану.", 'meta_keyword' => '']);
	ins('category_to_store', ['category_id' => $id, 'store_id' => 0]);
	if ($parent) ins('category_path', ['category_id' => $id, 'path_id' => $parent, 'level' => 0]);
	ins('category_path', ['category_id' => $id, 'path_id' => $id, 'level' => $parent ? 1 : 0]);
	$cat[$slug] = [$id, $parent];
	return $id;
};
foreach ($catalog['categories'] as $i => $c) {
	$top = $addCategory($c['slug'], $c['name'], 0, $i + 1, IMG . $c['img'], $c['desc']);
	seo('path', (string)$top, $c['slug']);
	foreach ($c['sub'] as $j => [$slug, $name]) seo('path', $top . '_' . $addCategory($slug, $name, $top, $j + 1, '', ''), $c['slug'] . '/' . $slug);
}

/* ---------- 6. Опции и характеристики ---------- */
$size = ins('option', ['type' => 'radio', 'validation' => '', 'sort_order' => 1]);
$color = ins('option', ['type' => 'radio', 'validation' => '', 'sort_order' => 2]);
ins('option_description', ['option_id' => $size, 'language_id' => L, 'name' => 'Размер']);
ins('option_description', ['option_id' => $color, 'language_id' => L, 'name' => 'Цвет']);
$ov = [];
$addValue = function (int $option, string $key, string $name, string $image, int $sort) use (&$ov) {
	$id = ins('option_value', ['option_id' => $option, 'image' => $image, 'sort_order' => $sort]);
	ins('option_value_description', ['option_value_id' => $id, 'language_id' => L, 'option_id' => $option, 'name' => $name]);
	$ov["$option:$key"] = $id;
};
foreach (['XS', 'S', 'M', 'L', 'XL', ...array_map('strval', range(36, 45)), '36–39', '40–43', '44–46'] as $i => $s) $addValue($size, $s, $s, '', $i + 1);
$i = 0;
foreach ($catalog['colors'] as $key => [$name]) $addValue($color, $key, $name, IMG . "swatch/$key.png", ++$i);

$group = ins('attribute_group', ['sort_order' => 1]);
ins('attribute_group_description', ['attribute_group_id' => $group, 'language_id' => L, 'name' => 'Характеристики']);
$attr = [];

/* ---------- 7. Товары ---------- */
$ids = $tops = $hits = [];
$now = time();
foreach ($catalog['products'] as $n => $p) {
	[$sub, $top] = $cat[$p['cat']];
	$out = !empty($p['out']);
	$sizes = [];
	foreach (($p['sizes'] ?? null) ?: [] as $s) $sizes[$s] = $out ? 0 : 3 + crc32($p['sku'] . $s) % 12;
	// В каждом четвёртом товаре последний размер распродан, чтобы было видно состояние «нет в наличии»
	if (count($sizes) > 3 && $n % 4 == 1) $sizes[array_key_last($sizes)] = 0;
	$quantity = $sizes ? array_sum($sizes) : ($out ? 0 : 8 + crc32($p['sku']) % 25);
	$added = date('Y-m-d H:i:s', $now - (!empty($p['isNew']) ? 1 + $n % 20 : 45 + $n) * 86400);
	$id = ins('product', ['master_id' => 0, 'model' => $p['sku'], 'location' => '', 'variant' => '', 'override' => '', 'quantity' => $quantity, 'stock_status_id' => 5, 'image' => IMG . $p['images'][0], 'manufacturer_id' => 0, 'shipping' => 1, 'price' => $p['price'], 'points' => 0, 'tax_class_id' => 0, 'date_available' => date('Y-m-d', $now - 120 * 86400), 'weight' => 0, 'weight_class_id' => 1, 'length' => 0, 'width' => 0, 'height' => 0, 'length_class_id' => 1, 'subtract' => 1, 'minimum' => 1, 'rating' => 0, 'sort_order' => $n + 1, 'status' => 1, 'date_added' => $added, 'date_modified' => $added]);
	$ids[$p['sku']] = $id;
	$tops[$top][] = $id;
	if (!empty($p['hit'])) $hits[] = $id;

	$html = '<p>' . $p['lead'] . '</p><p>' . $p['text'] . '</p><ul><li>' . implode('</li><li>', $p['list']) . '</li></ul>';
	ins('product_description', ['product_id' => $id, 'language_id' => L, 'name' => $p['name'], 'description' => esc($html), 'tag' => '', 'meta_title' => $p['name'] . ' | SPORTLINE', 'meta_description' => $p['lead'] . ' Цена ' . number_format($p['sale'] ?? $p['price'], 0, '', ' ') . ' ₸.', 'meta_keyword' => '']);
	ins('product_to_store', ['product_id' => $id, 'store_id' => 0]);
	foreach (array_unique([$sub, $top, ...array_map(fn($s) => $cat[$s][0], $p['extra'] ?? [])]) as $c) ins('product_to_category', ['product_id' => $id, 'category_id' => $c]);
	foreach ([...array_slice($p['images'], 1), $p['detail'] ?? null] as $k => $image) if ($image) ins('product_image', ['product_id' => $id, 'image' => IMG . $image, 'sort_order' => $k + 1]);

	$options = [];
	if ($sizes) $options[$size] = $sizes;
	foreach (($p['colors'] ?? null) ?: [] as $c) $options[$color][$c] = $quantity;
	foreach ($options as $option => $values) {
		$po = ins('product_option', ['product_id' => $id, 'option_id' => $option, 'value' => '', 'required' => 1]);
		foreach ($values as $key => $qty) ins('product_option_value', ['product_option_id' => $po, 'product_id' => $id, 'option_id' => $option, 'option_value_id' => $ov["$option:$key"], 'quantity' => $qty, 'subtract' => 1, 'price' => 0, 'price_prefix' => '+', 'points' => 0, 'points_prefix' => '+', 'weight' => 0, 'weight_prefix' => '+']);
	}
	foreach ($p['attr'] as $name => $text) {
		if (!isset($attr[$name])) {
			$attr[$name] = ins('attribute', ['attribute_group_id' => $group, 'sort_order' => count($attr) + 1]);
			ins('attribute_description', ['attribute_id' => $attr[$name], 'language_id' => L, 'name' => $name]);
		}
		ins('product_attribute', ['product_id' => $id, 'attribute_id' => $attr[$name], 'language_id' => L, 'text' => $text]);
	}
	if (!empty($p['sale'])) ins('product_discount', ['product_id' => $id, 'customer_group_id' => 1, 'quantity' => 1, 'priority' => 1, 'price' => $p['sale'], 'type' => 'F', 'special' => 1, 'date_start' => '0000-00-00', 'date_end' => '0000-00-00']);
	seo('product_id', (string)$id, $p['slug'], 1);
}
foreach ($tops as $list) foreach ($list as $k => $id) for ($j = 1; $j <= 4; $j++) ins('product_related', ['product_id' => $id, 'related_id' => $list[($k + $j) % count($list)]]);

/* ---------- 8. Отзывы и купон ---------- */
foreach ([
	['SL-M-101', 'Арман', 5, 'Ношу на тренировки третий месяц, форму держит. Размер совпал с обычным.', 1],
	['SL-M-101', 'Илья', 4, 'Хорошая плотная ткань. В жару хотелось бы потоньше, для зала отлично.', 1],
	['SL-U-201', 'Дана', 5, 'Тёплое и не колется. Размер на один больше сел свободно, как и хотелось.', 1],
	['SL-W-101', 'Алия', 5, 'Не просвечивают на приседе, пояс не сползает.', 1],
	['SL-W-101', 'Марина', 4, 'Сидят хорошо, цвет совпал с фото. Карман маловат для большого телефона.', 1],
	['SL-S-101', 'Тимур', 5, 'Около 150 км, подошва почти без износа. Мягкие, но устойчивые.', 1],
	['SL-A-101', 'Сергей', 4, 'Форма, бутылка и ноутбук помещаются. Спинка могла бы быть жёстче.', 1],
	['SL-E-101', 'Жанна', 5, 'Ладони не скользят даже на длинной практике.', 1],
	['SL-E-301', 'Руслан', 5, 'Быстрая, трос легко укорачивается под рост.', 1],
	['SL-S-201', 'Олег', 4, 'Устойчивые на приседе и становой, пятка не гуляет. Первые пару тренировок жёстковаты.', 0]
] as $i => [$sku, $author, $rating, $text, $status]) {
	$date = date('Y-m-d H:i:s', $now - (3 + $i * 4) * 86400);
	ins('review', ['product_id' => $ids[$sku], 'customer_id' => 0, 'author' => $author, 'text' => $text, 'rating' => $rating, 'status' => $status, 'date_added' => $date, 'date_modified' => $date]);
}
q("UPDATE `{$P}product` p SET `rating` = COALESCE((SELECT ROUND(AVG(r.`rating`)) FROM `{$P}review` r WHERE r.`product_id` = p.`product_id` AND r.`status` = 1), 0)");
ins('coupon', ['name' => 'Скидка 10% от 10 000 ₸', 'code' => 'SPORT10', 'type' => 'P', 'discount' => 10, 'logged' => 0, 'shipping' => 0, 'total' => 10000, 'date_start' => date('Y-m-d', $now - 86400), 'date_end' => date('Y-m-d', $now + 365 * 86400), 'uses_total' => 1000, 'uses_customer' => 100, 'status' => 1, 'date_added' => date('Y-m-d H:i:s')]);

/* ---------- 9. Информационные страницы ---------- */
$pages = [
	1 => ['О магазине', 'o-magazine', 1, '<p>SPORTLINE продаёт одежду, обувь, аксессуары и инвентарь для тренировок. Каталог небольшой: в каждой категории несколько моделей, чтобы выбор занимал минуты.</p><h2>Что есть в каталоге</h2><ul><li>мужская и женская одежда для зала, бега и города;</li><li>кроссовки для бега, тренировок и на каждый день;</li><li>рюкзаки, бутылки, носки и другие аксессуары;</li><li>инвентарь для тренировок дома.</li></ul><h2>Как мы работаем</h2><p>Заказы собираем каждый день с 10:00 до 20:00. Перед отправкой менеджер звонит, уточняет размер и адрес. Если сомневаетесь в размере, напишите или позвоните: подскажем по меркам.</p><h2>Где нас найти</h2><p>Алматы, ул. Спортивная, 12. Здесь можно забрать заказ и примерить вещи перед покупкой.</p>'],
	4 => ['Доставка и оплата', 'dostavka-i-oplata', 2, '<h2>Доставка</h2><table class="table"><thead><tr><th>Способ</th><th>Стоимость</th><th>Срок</th></tr></thead><tbody><tr><td>Курьер</td><td>1 500 ₸</td><td>1–3 дня по Алматы, 3–7 дней по Казахстану</td></tr><tr><td>Курьер при заказе от 30 000 ₸</td><td>Бесплатно</td><td>1–3 дня по Алматы, 3–7 дней по Казахстану</td></tr><tr><td>Самовывоз: Алматы, ул. Спортивная, 12</td><td>Бесплатно</td><td>В день подтверждения заказа</td></tr></tbody></table><h2>Оплата</h2><ul><li>при получении, наличными или картой;</li><li>банковским переводом: счёт придёт на почту после подтверждения заказа.</li></ul><h2>Обмен и возврат</h2><p>Товар без следов использования можно вернуть в течение 14 дней. Заявку на возврат оформляют в личном кабинете, на странице заказа.</p>'],
	3 => ['Политика конфиденциальности', 'politika-konfidencialnosti', 3, '<h2>Какие данные мы собираем</h2><p>При регистрации и оформлении заказа вы указываете имя, фамилию, телефон, email и адрес доставки. Магазин также хранит историю заказов и список избранного.</p><h2>Зачем они нужны</h2><ul><li>оформить и доставить заказ;</li><li>сообщить об изменении его статуса;</li><li>показать историю заказов в личном кабинете.</li></ul><h2>Где хранятся данные</h2><p>Данные хранятся в базе магазина, доступ к ней есть только у сотрудников, которые обрабатывают заказы. Службе доставки передаём только имя, телефон и адрес получателя.</p><h2>Файлы cookie</h2><p>Используются только технические cookie: сессия, корзина, язык и валюта.</p><h2>Изменение и удаление</h2><p>Контактные данные можно изменить в личном кабинете. Чтобы удалить учётную запись, напишите на info@sportline.local.</p>'],
	2 => ['Условия использования', 'usloviya-ispolzovaniya', 4, '<h2>Общие условия</h2><p>Оформляя заказ в SPORTLINE, вы соглашаетесь с этими условиями. Заказ считается принятым после того, как менеджер подтвердит его по телефону или по почте.</p><h2>Оформление заказа</h2><ol><li>Выберите товар, размер и цвет и добавьте его в корзину.</li><li>Укажите имя, телефон, email и адрес.</li><li>Выберите доставку и оплату и подтвердите заказ.</li></ol><h2>Цены и наличие</h2><p>Цены указаны в тенге. Наличие показано на странице товара и проверяется ещё раз при оформлении.</p><h2>Отзывы</h2><p>Отзывы публикуются после проверки администратором. Не публикуются отзывы с оскорблениями, рекламой и чужими персональными данными.</p>']
];
foreach ($pages as $id => [$title, $slug, $sort, $html]) {
	q("UPDATE `{$P}information` SET `sort_order` = ?, `status` = 1 WHERE `information_id` = ?", [$sort, $id]);
	q("DELETE FROM `{$P}information_description` WHERE `information_id` = ?", [$id]);
	ins('information_description', ['information_id' => $id, 'language_id' => L, 'title' => $title, 'description' => esc($html), 'meta_title' => "$title | SPORTLINE", 'meta_description' => '', 'meta_keyword' => '']);
	seo('information_id', (string)$id, $slug);
}

/* ---------- 10. Модули и макеты ---------- */
$addHtml = fn(string $name, string $code): string => 'opencart.html.' . ins('module', ['name' => $name, 'code' => 'opencart.html', 'setting' => json_encode(['name' => $name, 'module_description' => [(string)L => ['title' => '', 'description' => esc($code)]], 'status' => '1'], JSON_UNESCAPED_UNICODE)]);
$addList = fn(string $name, string $code, array $extra): string => "opencart.$code." . ins('module', ['name' => $name, 'code' => "opencart.$code", 'setting' => json_encode(['name' => $name, 'axis' => 'horizontal', 'width' => '500', 'height' => '500', 'status' => '1'] + $extra, JSON_UNESCAPED_UNICODE)]);
$home = [
	$addHtml('Главная: баннер', '<section class="sl-hero"><div class="sl-hero__photo"></div><div class="container"><h1>Двигайся к большему</h1><p>Одежда, обувь и инвентарь для зала, бега и каждого дня.</p><div class="sl-hero__btns"><a class="btn btn-primary btn-lg" href="/obuv">Выбрать кроссовки</a><a class="btn btn-outline-light btn-lg" href="/skidki">Товары со скидкой</a></div></div></section>'),
	$addHtml('Главная: условия', '<div class="container"><div class="sl-facts"><div><strong>Доставка по Казахстану</strong><span>1 500 ₸, от 30 000 ₸ бесплатно</span></div><div><strong>Оплата при получении</strong><span>Наличными или картой</span></div><div><strong>14 дней на возврат</strong><span>Если размер не подошёл</span></div></div></div>'),
	'sportline.sl_category',
	$addList('Новинки', 'latest', ['limit' => '8']),
	$addList('Популярные товары', 'featured', ['product_name' => '', 'product' => array_map('strval', array_slice($hits, 0, 8)), 'limit' => '8']),
	$addHtml('Главная: промокод', '<section class="sl-promo"><div class="container"><div><h2>Скидка 10% на заказ</h2><p>Промокод <code>SPORT10</code> действует от 10 000 ₸. Введите его в корзине.</p></div><a class="btn btn-dark btn-lg" href="/zhenskaya-odezhda">Перейти к одежде</a></div></section>')
];
foreach ($home as $i => $code) ins('layout_module', ['layout_id' => 1, 'code' => $code, 'position' => 'content_top', 'sort_order' => $i + 1]);
ins('layout_module', ['layout_id' => 3, 'code' => 'sportline.sl_filter', 'position' => 'column_left', 'sort_order' => 1]);
ins('layout_module', ['layout_id' => 6, 'code' => 'opencart.account', 'position' => 'column_right', 'sort_order' => 1]);

/* ---------- 11. Адреса служебных страниц ---------- */
foreach (['checkout/cart' => 'korzina', 'checkout/checkout' => 'oformlenie', 'checkout/success' => 'zakaz-prinyat', 'checkout/failure' => 'oshibka-zakaza', 'account/login' => 'vhod', 'account/logout' => 'vyhod', 'account/register' => 'registraciya', 'account/success' => 'registraciya-zavershena', 'account/account' => 'kabinet', 'account/edit' => 'kontaktnye-dannye', 'account/password' => 'smena-parolya', 'account/forgotten' => 'vosstanovlenie-parolya', 'account/address' => 'adresa', 'account/wishlist' => 'izbrannoe', 'account/order' => 'zakazy', 'account/order.info' => 'zakaz', 'information/contact' => 'kontakty', 'information/contact.success' => 'soobshchenie-otpravleno', 'information/sitemap' => 'karta-sajta', 'product/search' => 'poisk', 'product/special' => 'skidki', 'product/compare' => 'sravnenie'] as $route => $slug) seo('route', $route, $slug, -1);

$db->commit();
array_map('unlink', glob(DIR_CACHE . 'cache.*') ?: []);
printf("Готово: категорий %d, товаров %d, хитов %d.\n", count($cat), count($ids), count($hits));
