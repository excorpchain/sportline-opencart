<?php
namespace Opencart\Catalog\Controller\Extension\Sportline\Module;
/**
 * Фильтр каталога: подкатегории, цена, размер, цвет, наличие.
 */
class SlFilter extends \Opencart\System\Engine\Controller {
	public function index(): string {
		$parts = explode('_', (string)($this->request->get['path'] ?? ''));
		$category_id = (int)end($parts);

		if (!$category_id) {
			return '';
		}

		$this->load->model('extension/sportline/catalog/product');
		$this->load->model('tool/image');

		$model = $this->model_extension_sportline_catalog_product;

		$facets = $model->getFacets($category_id);

		if (!$facets['max']) {
			return '';
		}

		$active = $model->parse((string)($this->request->get['filter'] ?? ''));

		$url = 'language=' . $this->config->get('config_language') . '&path=' . implode('_', array_map('intval', $parts));

		foreach (['sort', 'order', 'limit'] as $key) {
			if (isset($this->request->get[$key])) {
				$url .= '&' . $key . '=' . urlencode((string)$this->request->get[$key]);
			}
		}

		$data['action'] = str_replace('&amp;', '&', $this->url->link('product/category', $url));
		$data['reset'] = $this->url->link('product/category', $url);

		$data['categories'] = [];

		foreach ($facets['categories'] as $category) {
			$data['categories'][] = ['token' => 'c' . $category['category_id'], 'active' => in_array((int)$category['category_id'], $active['category'])] + $category;
		}

		$data['options'] = [];

		foreach ($facets['options'] as $option) {
			$values = [];

			foreach ($option['values'] as $value) {
				$values[] = [
					'token'  => 'o' . $value['option_value_id'],
					'name'   => $value['name'],
					'total'  => $value['total'],
					'image'  => $value['image'] && is_file(DIR_IMAGE . $value['image']) ? $this->model_tool_image->resize($value['image'], 50, 50) : '',
					'active' => in_array((int)$value['option_value_id'], $active['option'])
				];
			}

			$data['options'][] = ['name' => $option['name'], 'values' => $values, 'swatch' => (bool)array_filter(array_column($values, 'image'))];
		}

		$data['min'] = $facets['min'];
		$data['max'] = $facets['max'];
		$data['price_from'] = $active['min'];
		$data['price_to'] = $active['max'];
		$data['has_out'] = $facets['out'] > 0;
		$data['stock'] = $active['stock'];
		$data['total_active'] = count($active['category']) + count($active['option']) + (int)($active['min'] !== null || $active['max'] !== null) + (int)$active['stock'];

		return $this->load->view('extension/sportline/module/sl_filter', $data);
	}
}
