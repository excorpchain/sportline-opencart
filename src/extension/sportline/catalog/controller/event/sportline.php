<?php
namespace Opencart\Catalog\Controller\Extension\Sportline\Event;
/**
 * Обработчики событий темы. Файлы ядра не изменяются.
 */
class Sportline extends \Opencart\System\Engine\Controller {
	/**
	 * view/* /before: подмена шаблонов из catalog/view/template/override.
	 */
	public function view(string &$route, array &$data, string &$code, string &$output): void {
		if ($route == 'product/thumb') {
			$this->thumb($data);
		} elseif ($route == 'product/product') {
			$this->product($data);
		} elseif ($route == 'common/header') {
			$this->header($data);
		} elseif ($route == 'common/menu') {
			$data['special'] = $this->url->link('product/special', 'language=' . $this->config->get('config_language'));
		} elseif ($route == 'common/footer') {
			$data['categories'] = $this->categories();
			$data['telephone'] = $this->config->get('config_telephone');
			$data['email'] = $this->config->get('config_email');
			$data['address'] = $this->config->get('config_address');
			$data['home'] = $this->url->link('common/home', 'language=' . $this->config->get('config_language'));
		}

		if (!str_starts_with($route, 'extension/sportline/') && is_file(DIR_EXTENSION . 'sportline/catalog/view/template/override/' . $route . '.twig')) {
			$route = 'extension/sportline/override/' . $route;
		}
	}

	/**
	 * model/catalog/product.getProducts|getTotalProducts /before:
	 * если в категории включены фильтры SPORTLINE, запрос уходит в модель расширения.
	 */
	public function products(string &$route, array &$args): void {
		if (!empty($args[0]['filter_category_id']) && !empty($args[0]['filter_filter']) && !str_starts_with($route, 'extension/')) {
			$this->load->model('extension/sportline/catalog/product');

			$route = 'extension/sportline/' . $route;
		}
	}

	/**
	 * controller/product/search /before: поиск всегда идёт по названию и описанию.
	 */
	public function search(string &$route, array &$args): void {
		$this->request->get['description'] = '1';
	}

	private function header(array &$data): void {
		$data['sl_version'] = filemtime(DIR_EXTENSION . 'sportline/catalog/view/stylesheet/sportline.css');
		$data['special'] = $this->url->link('product/special', 'language=' . $this->config->get('config_language'));
		$data['delivery'] = $this->url->link('information/information', 'language=' . $this->config->get('config_language') . '&information_id=4');

		if (!empty($data['logged'])) {
			$this->load->model('account/wishlist');

			$data['wishlist_total'] = $this->model_account_wishlist->getTotalWishlist($this->customer->getId());
		} else {
			$data['wishlist_total'] = isset($this->session->data['wishlist']) ? count($this->session->data['wishlist']) : 0;
		}
	}

	private function categories(): array {
		$this->load->model('catalog/category');

		$categories = [];

		foreach ($this->model_catalog_category->getCategories(0) as $category) {
			$categories[] = ['name' => $category['name'], 'href' => $this->url->link('product/category', 'language=' . $this->config->get('config_language') . '&path=' . $category['category_id'])];
		}

		return $categories;
	}

	private function thumb(array &$data): void {
		$product_id = (int)($data['product_id'] ?? 0);

		$data['in_stock'] = true;
		$data['percent'] = 0;
		$data['is_new'] = false;
		$data['has_options'] = false;
		$data['swatches'] = [];

		if (!$product_id) {
			return;
		}

		$row = $this->db->query("SELECT `quantity`, `price`, `date_added`, (SELECT COUNT(*) FROM `" . DB_PREFIX . "product_option` `po` WHERE `po`.`product_id` = `p`.`product_id` AND `po`.`required` = '1') AS `options` FROM `" . DB_PREFIX . "product` `p` WHERE `p`.`product_id` = '" . $product_id . "'")->row;

		if (!$row) {
			return;
		}

		$data['in_stock'] = $row['quantity'] > 0;
		$data['has_options'] = $row['options'] > 0;
		$data['is_new'] = strtotime($row['date_added']) > strtotime('-30 days');

		if (!empty($data['special'])) {
			$special = (float)preg_replace('/[^\d]/u', '', $data['special']);
			$price = (float)preg_replace('/[^\d]/u', '', $data['price']);

			$data['percent'] = $price > 0 ? (int)round((1 - $special / $price) * 100) : 0;
		}

		$data['swatches'] = $this->db->query("SELECT `ovd`.`name`, `ov`.`image` FROM `" . DB_PREFIX . "product_option_value` `pov` INNER JOIN `" . DB_PREFIX . "option_value` `ov` ON (`ov`.`option_value_id` = `pov`.`option_value_id` AND `ov`.`image` <> '') INNER JOIN `" . DB_PREFIX . "option_value_description` `ovd` ON (`ovd`.`option_value_id` = `ov`.`option_value_id` AND `ovd`.`language_id` = '" . (int)$this->config->get('config_language_id') . "') WHERE `pov`.`product_id` = '" . $product_id . "' ORDER BY `pov`.`product_option_value_id`")->rows;
	}

	private function product(array &$data): void {
		$product_id = (int)$data['product_id'];

		$row = $this->db->query("SELECT `quantity`, `image` FROM `" . DB_PREFIX . "product` WHERE `product_id` = '" . $product_id . "'")->row;

		$data['in_stock'] = $row && $row['quantity'] > 0 && $data['stock'] != '' && !$this->soldOut($data['options']);

		// Цвет → фото: image/.../<товар>-<код цвета>.jpg соответствует образцу swatch/<код цвета>.png
		$images = [$row['image'] ?? ''];

		foreach ($this->db->query("SELECT `image` FROM `" . DB_PREFIX . "product_image` WHERE `product_id` = '" . $product_id . "' ORDER BY `sort_order`")->rows as $image) {
			$images[] = $image['image'];
		}

		$this->load->model('tool/image');

		$data['color_images'] = [];

		foreach ($this->db->query("SELECT `pov`.`product_option_value_id`, `ov`.`image` FROM `" . DB_PREFIX . "product_option_value` `pov` INNER JOIN `" . DB_PREFIX . "option_value` `ov` ON (`ov`.`option_value_id` = `pov`.`option_value_id`) WHERE `pov`.`product_id` = '" . $product_id . "' AND `ov`.`image` <> ''")->rows as $value) {
			$suffix = '-' . pathinfo($value['image'], PATHINFO_FILENAME) . '.jpg';

			foreach ($images as $image) {
				if (str_ends_with($image, $suffix) && is_file(DIR_IMAGE . $image)) {
					$data['color_images'][$value['product_option_value_id']] = [
						'thumb' => $this->model_tool_image->resize($image, $this->config->get('config_image_thumb_width'), $this->config->get('config_image_thumb_height')),
						'popup' => $this->model_tool_image->resize($image, $this->config->get('config_image_popup_width'), $this->config->get('config_image_popup_height'))
					];

					break;
				}
			}
		}

		// Большая версия для каждого дополнительного изображения
		foreach ($data['images'] as $key => $image) {
			if (isset($images[$key + 1]) && is_file(DIR_IMAGE . $images[$key + 1])) {
				$data['images'][$key]['large'] = $this->model_tool_image->resize($images[$key + 1], $this->config->get('config_image_thumb_width'), $this->config->get('config_image_thumb_height'));
			} else {
				$data['images'][$key]['large'] = $image['popup'];
			}
		}

		if (!empty($data['thumb'])) {
			$data['thumb_small'] = $this->model_tool_image->resize($row['image'], $this->config->get('config_image_additional_width'), $this->config->get('config_image_additional_height'));
		}
	}

	private function soldOut(array $options): bool {
		foreach ($options as $option) {
			if ($option['required'] && in_array($option['type'], ['select', 'radio', 'checkbox']) && !$option['product_option_value']) {
				return true;
			}
		}

		return false;
	}
}
