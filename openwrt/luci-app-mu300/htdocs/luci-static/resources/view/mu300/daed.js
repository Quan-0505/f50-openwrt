'use strict';
'require view';

return view.extend({
	render: function() {
		var panel = new URL(window.location.origin);
		panel.protocol = 'http:';
		panel.port = '2023';
		panel.pathname = '/';
		panel.search = '';
		panel.hash = '';

		var iframe = E('iframe', {
			'src': panel.href,
			'title': 'daed 管理面板',
			'style': 'width:100%;height:calc(100vh - 175px);min-height:680px;border:1px solid rgba(128,128,128,0.22);border-radius:12px;background:#ffffff;display:block;'
		});

		return E('div', { 'style': 'display:flex;flex-direction:column;gap:12px;' }, [
			E('div', { 'style': 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;' }, [
				E('div', { 'style': 'display:flex;align-items:baseline;gap:10px;' }, [
					E('h2', { 'style': 'margin:0;' }, 'daed'),
					E('span', { 'style': 'font-size:12px;opacity:0.7;' }, panel.href)
				]),
				E('div', { 'style': 'display:flex;gap:8px;' }, [
					E('button', {
						'type': 'button',
						'class': 'btn cbi-button',
						'click': function() {
							iframe.src = panel.href;
						}
					}, '刷新面板'),
					E('a', {
						'class': 'btn cbi-button cbi-button-action',
						'href': panel.href,
						'target': '_blank',
						'rel': 'noopener noreferrer'
					}, '在新标签页打开')
				])
			]),
			iframe
		]);
	},

	handleSave: null,
	handleSaveApply: null,
	handleReset: null
});
