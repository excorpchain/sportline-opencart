<?php
namespace Opencart\Catalog\Model\Extension\Sportline\Catalog;
/**
 * Выборка товаров категории с фильтрами SPORTLINE.
 *
 * Значение параметра filter в URL: список токенов через запятую.
 *   c12        подкатегория (несколько — ИЛИ)
 *   o34        значение опции: размер, цвет (внутри одной опции — ИЛИ, между опциями — И)
 *   p5000-9900 диапазон цены с учётом скидки
 *   s1         только в наличии
 */
class Product extends \Opencart\Catalog\Model\Catalog\Product {
	private const SORT = [
		'pd.name'      => 'LCASE(`t`.`name`)',
		'p.model'      => 'LCASE(`t`.`model`)',
		'p.quantity'   => '`t`.`quantity`',
		'p.price'      => '`t`.`final_price`',
		'rating'       => '`t`.`rating`',
		'p.sort_order' => '`t`.`sort_order`',
		'p.date_added' => '`t`.`date_added`'
	];

	/**
	 * Разбор параметра filter. Всё, что не подходит под формат, отбрасывается.
	 *
	 * @return array{category: array<int>, option: array<int>, min: ?int, max: ?int, stock: bool}
	 */
	public function parse(string $filter): array {
		$data = ['category' => [], 'option' => [], 'min' => null, 'max' => null, 'stock' => false];

		foreach (array_slice(explode(',', $filter), 0, 100) as $token) {
			if (preg_match('/^([co])(\d{1,9})$/', $token, $match)) {
				$data[$match[1] == 'c' ? 'category' : 'option'][] = (int)$match[2];
			} elseif (preg_match('/^p(\d{0,9})-(\d{0,9})$/', $token, $match)) {
				$data['min'] = $match[1] === '' ? null : (int)$match[1];
				$data['max'] = $match[2] === '' ? null : (int)$match[2];
			} elseif ($token === 's1') {
				$data['stock'] = true;
			}
		}

		return $data;
	}

	public function getProducts(array $data = []): array {
		$sort = self::SORT[$data['sort'] ?? ''] ?? self::SORT['p.sort_order'];
		$order = (($data['order'] ?? 'ASC') == 'DESC') ? 'DESC' : 'ASC';
		$start = max(0, (int)($data['start'] ?? 0));
		$limit = (int)($data['limit'] ?? 20);

		if ($limit < 1) {
			$limit = 20;
		}

		return $this->db->query("SELECT * FROM (" . $this->base((int)$data['filter_category_id'], (string)($data['filter_filter'] ?? '')) . ") `t`" . $this->price((string)($data['filter_filter'] ?? '')) . " ORDER BY " . $sort . " " . $order . ", LCASE(`t`.`name`) " . $order . " LIMIT " . $start . "," . $limit)->rows;
	}

	public function getTotalProducts(array $data = []): int {
		$filter = (string)($data['filter_filter'] ?? '');

		return (int)$this->db->query("SELECT COUNT(*) AS `total` FROM (" . $this->base((int)$data['filter_category_id'], $filter) . ") `t`" . $this->price($filter))->row['total'];
	}

	/**
	 * Доступные в категории значения фильтров. Берутся только из её товаров,
	 * поэтому посторонних размеров и цветов в списке быть не может.
	 */
	public function getFacets(int $category_id): array {
		$in = "SELECT `t`.`product_id` FROM (" . $this->base($category_id, '') . ") `t`";
		$language_id = (int)$this->config->get('config_language_id');

		$range = $this->db->query("SELECT MIN(`t`.`final_price`) AS `min`, MAX(`t`.`final_price`) AS `max`, SUM(`t`.`quantity` < 1) AS `out` FROM (" . $this->base($category_id, '') . ") `t`")->row;

		$categories = $this->db->query("SELECT `c`.`category_id`, `cd`.`name`, COUNT(DISTINCT `p2c`.`product_id`) AS `total` FROM `" . DB_PREFIX . "category` `c` INNER JOIN `" . DB_PREFIX . "category_description` `cd` ON (`cd`.`category_id` = `c`.`category_id` AND `cd`.`language_id` = '" . $language_id . "') INNER JOIN `" . DB_PREFIX . "product_to_category` `p2c` ON (`p2c`.`category_id` = `c`.`category_id`) WHERE `c`.`parent_id` = '" . (int)$category_id . "' AND `c`.`status` = '1' AND `p2c`.`product_id` IN (" . $in . ") GROUP BY `c`.`category_id` ORDER BY `c`.`sort_order`, `cd`.`name`")->rows;

		$options = [];

		$query = $this->db->query("SELECT `o`.`option_id`, `od`.`name` AS `option_name`, `ov`.`option_value_id`, `ovd`.`name`, `ov`.`image`, COUNT(DISTINCT `pov`.`product_id`) AS `total` FROM `" . DB_PREFIX . "product_option_value` `pov` INNER JOIN `" . DB_PREFIX . "option` `o` ON (`o`.`option_id` = `pov`.`option_id`) INNER JOIN `" . DB_PREFIX . "option_description` `od` ON (`od`.`option_id` = `o`.`option_id` AND `od`.`language_id` = '" . $language_id . "') INNER JOIN `" . DB_PREFIX . "option_value` `ov` ON (`ov`.`option_value_id` = `pov`.`option_value_id`) INNER JOIN `" . DB_PREFIX . "option_value_description` `ovd` ON (`ovd`.`option_value_id` = `ov`.`option_value_id` AND `ovd`.`language_id` = '" . $language_id . "') WHERE " . self::AVAILABLE . " AND `pov`.`product_id` IN (" . $in . ") GROUP BY `ov`.`option_value_id` ORDER BY `o`.`sort_order`, `od`.`name`, `ov`.`sort_order`, `ovd`.`name`");

		foreach ($query->rows as $row) {
			$options[$row['option_id']]['name'] = $row['option_name'];
			$options[$row['option_id']]['values'][] = $row;
		}

		return ['min' => (int)floor((float)$range['min']), 'max' => (int)ceil((float)$range['max']), 'out' => (int)$range['out'], 'categories' => $categories, 'options' => $options];
	}

	private const AVAILABLE = "(`pov`.`subtract` = '0' OR `pov`.`quantity` > 0)";

	private function base(int $category_id, string $filter): string {
		$data = $this->parse($filter);

		$sql = "SELECT `p`.*, `pd`.`name`, `pd`.`description`, " . $this->statement['discount'] . ", " . $this->statement['special'] . ", " . $this->statement['reward'] . ", " . $this->statement['review'] . " FROM `" . DB_PREFIX . "product` `p` INNER JOIN `" . DB_PREFIX . "product_to_store` `p2s` ON (`p2s`.`product_id` = `p`.`product_id` AND `p2s`.`store_id` = '" . (int)$this->config->get('config_store_id') . "') INNER JOIN `" . DB_PREFIX . "product_description` `pd` ON (`pd`.`product_id` = `p`.`product_id` AND `pd`.`language_id` = '" . (int)$this->config->get('config_language_id') . "') WHERE `p`.`status` = '1' AND `p`.`date_available` <= NOW() AND EXISTS (SELECT 1 FROM `" . DB_PREFIX . "product_to_category` `p2c` WHERE `p2c`.`product_id` = `p`.`product_id` AND `p2c`.`category_id` = '" . $category_id . "')";

		if ($data['category']) {
			$sql .= " AND EXISTS (SELECT 1 FROM `" . DB_PREFIX . "product_to_category` `p2f` WHERE `p2f`.`product_id` = `p`.`product_id` AND `p2f`.`category_id` IN (" . implode(',', $data['category']) . "))";
		}

		if ($data['stock']) {
			$sql .= " AND `p`.`quantity` > 0";
		}

		if ($data['option']) {
			$groups = [];

			foreach ($this->db->query("SELECT `option_value_id`, `option_id` FROM `" . DB_PREFIX . "option_value` WHERE `option_value_id` IN (" . implode(',', $data['option']) . ")")->rows as $row) {
				$groups[$row['option_id']][] = (int)$row['option_value_id'];
			}

			if (!$groups) {
				$sql .= " AND 0";
			}

			foreach ($groups as $values) {
				$sql .= " AND EXISTS (SELECT 1 FROM `" . DB_PREFIX . "product_option_value` `pov` WHERE `pov`.`product_id` = `p`.`product_id` AND " . self::AVAILABLE . " AND `pov`.`option_value_id` IN (" . implode(',', $values) . "))";
			}
		}

		return "SELECT `b`.*, COALESCE(`b`.`special`, `b`.`discount`, `b`.`price`) AS `final_price` FROM (" . $sql . ") `b`";
	}

	private function price(string $filter): string {
		$data = $this->parse($filter);
		$where = [];

		if ($data['min'] !== null) {
			$where[] = "`t`.`final_price` >= '" . $data['min'] . "'";
		}

		if ($data['max'] !== null) {
			$where[] = "`t`.`final_price` <= '" . $data['max'] . "'";
		}

		return $where ? ' WHERE ' . implode(' AND ', $where) : '';
	}
}
