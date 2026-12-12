<?php
namespace Opencart\Catalog\Controller\Extension\Sportline\Startup;
/**
 * Короткие ЧПУ: в адресе не остаётся language= и route= там, где страницу
 * однозначно определяют ключевые слова (path, product_id, information_id).
 */
class Sportline extends \Opencart\System\Engine\Controller {
	private const IMPLIED = [
		'product/product'         => 'product_id',
		'product/category'        => 'path',
		'information/information' => 'information_id'
	];

	public function index(): void {
		if (!$this->config->get('config_seo_url')) {
			return;
		}

		// Разбор: ядро уже превратило ключевые слова в параметры, но без route
		if (!empty($this->request->get['_route_']) && ($this->request->get['route'] ?? '') == $this->config->get('action_default')) {
			foreach (self::IMPLIED as $route => $key) {
				if (isset($this->request->get[$key])) {
					$this->request->get['route'] = $route;

					break;
				}
			}
		}

		$this->url->addRewrite($this);
	}

	public function rewrite(string $link): string {
		$parts = explode('?', str_replace('&amp;', '&', $link), 2);

		if (!isset($parts[1])) {
			return $link;
		}

		$query = [];

		foreach (explode('&', $parts[1]) as $pair) {
			[$key, $value] = explode('=', $pair, 2) + [1 => ''];
			$query[$key] = $value;
		}

		$route = str_replace('%2F', '/', $query['route'] ?? '');

		if (($query['language'] ?? '') == $this->config->get('config_language_catalog')) {
			unset($query['language']);
		}

		if (isset(self::IMPLIED[$route]) && !isset($query[self::IMPLIED[$route]])) {
			unset($query['route']);
		} elseif ($route == $this->config->get('action_default')) {
			unset($query['route']);
		}

		$url = $parts[0];

		if (preg_match('#^https?://[^/]+$#', $url) && $query) {
			$url .= isset($query['route']) ? '/index.php' : '/';
		}

		$out = [];

		foreach ($query as $key => $value) {
			$out[] = $key . '=' . $value;
		}

		return $url . ($out ? '?' . implode('&', $out) : '');
	}
}
