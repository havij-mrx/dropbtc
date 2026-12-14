(function () {
	if (window.__dropFpReady) return;
	window.__dropFpReady = true;
	function getCookie(name) {
		var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '=([^;]*)'));
		return m ? decodeURIComponent(m[1]) : '';
	}
	function setCookie(name, value) {
		var secure = (location.protocol === 'https:') ? '; Secure' : '';
		document.cookie = name + '=' + encodeURIComponent(value)
			+ '; Max-Age=' + (365 * 24 * 60 * 60)
			+ '; path=/' + secure + '; SameSite=Lax';
	}
	function generateFp() {
		var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
		var out = '';
		for (var i = 0; i < 16; i++) {
			out += chars.charAt(Math.floor(Math.random() * chars.length));
		}
		return out;
	}
	var fp = String(getCookie('fp') || '').replace(/\s+/g, '');
	if (fp.length < 16) {
		fp = generateFp();
		setCookie('fp', fp);
	} else if (fp.length > 16) {
		fp = fp.slice(0, 16);
		setCookie('fp', fp);
	}
})();
