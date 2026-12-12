// SPORTLINE: фильтр, галерея, выбор опций, счётчик избранного
function slAlert(type, html) {
  $('#alert').prepend('<div class="alert alert-' + type + ' alert-dismissible">' + html + ' <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Закрыть"></button></div>');
}

$(function () {
  // Фильтр: собирает токены в параметр filter, страница сбрасывается на первую
  $('#sl-filter').on('submit', function (e) {
    e.preventDefault();
    var tokens = $(this).find('input:checked').map(function () { return this.value; }).get();
    var from = parseInt(this.elements['from'].value, 10), to = parseInt(this.elements['to'].value, 10);
    if (from > to) { var t = from; from = to; to = t; }
    if (from >= 0 || to >= 0) tokens.push('p' + (from >= 0 ? from : '') + '-' + (to >= 0 ? to : ''));
    var url = this.dataset.action;
    if (tokens.length) url += (url.indexOf('?') < 0 ? '?' : '&') + 'filter=' + tokens.join(',');
    location = url;
  });

  // Галерея
  function show(large, popup) {
    $('#sl-main').attr('href', popup).find('img').attr('src', large);
    $('.sl-gallery__thumbs button').each(function () { $(this).toggleClass('is-active', this.dataset.popup === popup); });
  }
  $('.sl-gallery__thumbs').on('click', 'button', function () { show(this.dataset.large, this.dataset.popup); });
  if ($.fn.magnificPopup) {
    $('#sl-main').on('click', function (e) {
      e.preventDefault();
      var current = this.getAttribute('href');
      var items = $('.sl-gallery__thumbs button').map(function () { return {src: this.dataset.popup}; }).get();
      if (!items.length) items = [{src: current}];
      var index = Math.max(0, items.findIndex(function (i) { return i.src === current; }));
      $.magnificPopup.open({items: items, type: 'image', gallery: {enabled: true, tPrev: 'Назад', tNext: 'Вперёд', tCounter: '%curr% из %total%'}, tClose: 'Закрыть'}, index);
    });
  }

  // Опции: выбранное значение всегда видно рядом с названием, цвет меняет фото
  $('.sl-option').on('change', 'input[type=radio]', function () {
    var box = $(this).closest('.sl-option').removeClass('is-invalid');
    box.find('output').text(this.dataset.name).addClass('is-set');
    box.find('.invalid-feedback').removeClass('d-block');
    if (this.dataset.large) show(this.dataset.large, this.dataset.popup);
  });
  $('.sl-option').each(function () { // единственный вариант выбираем сразу
    var inputs = $(this).find('input[type=radio]');
    if (inputs.length === 1) inputs.prop('checked', true).trigger('change');
  });

  // Количество
  $('.sl-qty').on('click', 'button', function () {
    var input = $('#input-quantity');
    input.val(Math.max(1, (parseInt(input.val(), 10) || 1) + Number(this.dataset.step)));
  });

  // Отзывы по ссылке под названием
  $('[data-sl-review]').on('click', function (e) {
    e.preventDefault();
    bootstrap.Tab.getOrCreateInstance(document.querySelector('a[href="#tab-review"]')).show();
    document.getElementById('tab-review').scrollIntoView({block: 'center'});
  });
});

// Счётчик избранного
$(document).on('ajaxSuccess', function (event, xhr, settings) {
  if (!/wishlist/.test(settings.url) || !xhr.responseJSON || !xhr.responseJSON.total) return;
  var total = (String(xhr.responseJSON.total).match(/\d+/) || ['0'])[0];
  $('#wishlist-total .sl-count').text(total).toggleClass('d-none', total === '0');
});

/* Оформление и адреса: понятные подписи и тексты ошибок */
$(function () {
  $('label').filter(function () { return $(this).text().trim() === 'Адрес 1'; }).text('Адрес: улица, дом, квартира');
  $('#input-shipping-address-1, #input-payment-address-1, #input-address-1').attr('placeholder', 'Улица, дом, квартира');
});
$(document).ajaxComplete(function () {
  $('.invalid-feedback').each(function () {
    if (this.textContent.indexOf("Адрес 1") === 0) this.textContent = this.textContent.replace("Адрес 1", "Адрес");
  });
});
