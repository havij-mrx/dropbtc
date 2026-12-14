(function(){
	function csrfToken(){
		/* Page CSRF_HASH is authoritative (csrf_regenerate=FALSE). Avoid duplicate-cookie mismatch. */
		if (typeof CSRF_HASH !== 'undefined' && CSRF_HASH) return CSRF_HASH;
		var ck = document.cookie.match(/(?:^|;\s*)csrf_cookie_name=([a-zA-Z0-9]+)/);
		return (ck && ck[1]) ? ck[1] : '';
	}
	function csrfName(){
		return (typeof CSRF_NAME !== 'undefined' && CSRF_NAME) ? CSRF_NAME : 'csrf_test_name';
	}
	function closeAll(){
		document.querySelectorAll('.drop-lang-switcher.is-open').forEach(function(el){
			el.classList.remove('is-open');
			var b = el.querySelector('.drop-lang-switcher__btn');
			if (b) b.setAttribute('aria-expanded', 'false');
		});
	}
	function setLanguage(lang){
		var processUrl = (typeof window.dropProcessUrl === 'function')
			? window.dropProcessUrl()
			: (window.location.origin.replace(/\/$/, '') + '/process.php');
		var data = { action: 'set_language', lang: lang };
		data[csrfName()] = csrfToken();

		function onOk(res){
			if (res && String(res.ret) === '1') {
				window.location.reload();
				return;
			}
			if (window.console && console.warn) console.warn('set_language failed', res);
		}

		if (window.jQuery) {
			jQuery.ajax({
				url: processUrl,
				type: 'POST',
				dataType: 'json',
				data: data
			}).done(onOk).fail(function(xhr){
				if (xhr && xhr.status === 403) {
					data[csrfName()] = csrfToken();
					jQuery.ajax({
						url: processUrl,
						type: 'POST',
						dataType: 'json',
						data: data
					}).done(onOk);
				}
			});
			return;
		}

		var body = 'action=set_language&lang=' + encodeURIComponent(lang)
			+ '&' + encodeURIComponent(csrfName()) + '=' + encodeURIComponent(csrfToken());
		fetch(processUrl, {
			method: 'POST',
			headers: {'Content-Type':'application/x-www-form-urlencoded','X-Requested-With':'XMLHttpRequest'},
			body: body,
			credentials: 'same-origin'
		}).then(function(r){
			if (!r.ok) throw new Error('HTTP ' + r.status);
			return r.json();
		}).then(onOk).catch(function(){});
	}
	function bindSwitcher(root){
		if (!root || root.getAttribute('data-bound') === '1') return;
		root.setAttribute('data-bound', '1');
		var btn = root.querySelector('.drop-lang-switcher__btn');
		var menu = root.querySelector('.drop-lang-switcher__menu');
		if (!btn || !menu) return;

		btn.addEventListener('click', function(e){
			e.preventDefault();
			e.stopPropagation();
			var willOpen = !root.classList.contains('is-open');
			closeAll();
			if (willOpen) {
				root.classList.add('is-open');
				btn.setAttribute('aria-expanded', 'true');
			}
		});

		menu.addEventListener('click', function(e){
			e.stopPropagation();
			var li = e.target.closest('li[data-lang]');
			if (!li) return;
			var lang = li.getAttribute('data-lang');
			closeAll();
			if (!lang || lang === (window.DROP_LANG || '')) return;
			setLanguage(lang);
		});
	}
	function bindAll(){
		document.querySelectorAll('.drop-lang-switcher').forEach(bindSwitcher);
	}
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', bindAll);
	} else {
		bindAll();
	}
	document.addEventListener('click', function(e){
		if (e.target.closest && e.target.closest('.drop-lang-switcher')) return;
		closeAll();
	});
})();
