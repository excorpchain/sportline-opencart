<?php
// Первый запуск: администратор из .env и собственные ключи магазина. В существующей базе ничего не меняет.
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
$db = new mysqli('db', getenv('DB_USER'), getenv('DB_PASSWORD'), getenv('DB_NAME'));
$db->set_charset('utf8mb4');

if ($db->query("SELECT COUNT(*) FROM `oc_user`")->fetch_row()[0]) exit;

$db->begin_transaction();
$db->execute_query("INSERT INTO `oc_user` (`user_id`, `user_group_id`, `username`, `password`, `firstname`, `lastname`, `email`, `image`, `ip`, `status`, `date_added`) VALUES (1, 1, ?, ?, 'Администратор', 'SPORTLINE', ?, '', '', 1, NOW())", [getenv('ADMIN_USER'), password_hash(getenv('ADMIN_PASSWORD'), PASSWORD_DEFAULT), getenv('ADMIN_EMAIL')]);
$db->execute_query("INSERT INTO `oc_api` (`api_id`, `username`, `key`, `status`, `date_added`, `date_modified`) VALUES (1, 'Default', ?, 1, NOW(), NOW())", [bin2hex(random_bytes(128))]);
$db->execute_query("UPDATE `oc_setting` SET `value` = ? WHERE `key` = 'config_encryption'", [bin2hex(random_bytes(64))]);
$db->commit();
echo "SPORTLINE: администратор создан.\n";
