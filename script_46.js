(function() {
	var root = document.getElementById('surveys_tab');
	if (!root || root.getAttribute('data-survey-bound') === '1') return;
	root.setAttribute('data-survey-bound', '1');
	function loadWall(name) {
		var wall = root.querySelector('[data-survey-wall="' + name + '"] iframe');
		if (!wall) return;
		var src = wall.getAttribute('data-src');
		if (src && !wall.getAttribute('src')) {
			wall.setAttribute('src', src);
		}
	}
	if (window.jQuery) {
		window.jQuery(document).on('drop:tab-show', function(e, tab) {
			if (tab === 'surveys') {
				var on = root.querySelector('.drop-survey-switch__btn.is-on');
				loadWall(on ? on.getAttribute('data-survey-provider') : "cpx");
			}
		});
	}
	root.addEventListener('click', function(e) {
		var btn = e.target.closest ? e.target.closest('[data-survey-provider]') : null;
		if (!btn || !root.contains(btn)) return;
		var name = btn.getAttribute('data-survey-provider');
		var buttons = root.querySelectorAll('[data-survey-provider]');
		var walls = root.querySelectorAll('[data-survey-wall]');
		for (var i = 0; i < buttons.length; i++) {
			var on = buttons[i] === btn;
			buttons[i].classList.toggle('is-on', on);
			buttons[i].setAttribute('aria-pressed', on ? 'true' : 'false');
		}
		for (var j = 0; j < walls.length; j++) {
			walls[j].style.display = (walls[j].getAttribute('data-survey-wall') === name) ? '' : 'none';
		}
		loadWall(name);
	});
})();
