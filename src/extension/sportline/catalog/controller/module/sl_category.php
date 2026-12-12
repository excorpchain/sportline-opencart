<?php
namespace Opencart\Catalog\Controller\Extension\Sportline\Module;
/**
 * Плитка категорий верхнего уровня для главной страницы.
 */
class SlCategory extends \Opencart\System\Engine\Controller {
	public function index(): string {
		$this->load->model('catalog/category');
		$this->load->model('tool/image');

		$data['categories'] = [];

		foreach ($this->model_catalog_category->getCategories(0) as $category) {
			$data['categories'][] = [
				'name'  => $category['name'],
				'text'  => trim(strip_tags(html_entity_decode($category['description'], ENT_QUOTES, 'UTF-8'))),
				'image' => $category['image'] && is_file(DIR_IMAGE . $category['image']) ? $this->config->get('config_url') . 'image/' . $category['image'] : '',
				'href'  => $this->url->link('product/category', 'language=' . $this->config->get('config_language') . '&path=' . $category['category_id'])
			];
		}

		return $data['categories'] ? $this->load->view('extension/sportline/module/sl_category', $data) : '';
	}
}
