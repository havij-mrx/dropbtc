(function($) {
	'use strict';
	var STORAGE_KEY = 'drop_enable_sounds';
	var inited = false;
	var soundPath = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'assets/freebitco/sounds/';

	function soundCheckboxes() {
		return $('input[type="checkbox"][id*="enable_sounds"]');
	}

	function isEnabled() {
		var $visible = soundCheckboxes().filter(':visible');
		if ($visible.length) {
			var on = false;
			$visible.each(function() {
				if ($(this).is(':checked')) on = true;
			});
			return on;
		}
		try {
			return localStorage.getItem(STORAGE_KEY) === '1';
		} catch (e) {
			return false;
		}
	}

	function syncFromStorage() {
		var saved = null;
		try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
		if (saved === null) return;
		soundCheckboxes().prop('checked', saved === '1');
	}

	function init() {
		if (inited) return;
		if (typeof $.ionSound !== 'function') return;
		$.ionSound({
			sounds: ['jump_up', 'bell_ring', 'tap'],
			path: soundPath,
			multiPlay: true,
			volume: '0.5'
		});
		inited = true;
		syncFromStorage();
	}

	function play(name) {
		if (!isEnabled()) return;
		init();
		if (typeof $.ionSound === 'function' && typeof $.ionSound.play === 'function') {
			try { $.ionSound.play(name); } catch (e) {}
		}
	}

	$(document).on('change', 'input[type="checkbox"][id*="enable_sounds"]', function() {
		var on = $(this).is(':checked');
		try { localStorage.setItem(STORAGE_KEY, on ? '1' : '0'); } catch (e) {}
		soundCheckboxes().prop('checked', on);
		if (on) {
			init();
			play('jump_up');
		}
	});

	$(function() {
		init();
		syncFromStorage();
	});

	// Re-sync when lazy game boards inject new checkboxes
	$(document).on('drop:tab-show drop:game-board-ready', function() {
		syncFromStorage();
	});

	window.DropSounds = {
		init: init,
		isEnabled: isEnabled,
		play: play,
		win: function() { play('bell_ring'); },
		lose: function() { play('tap'); },
		click: function() { play('jump_up'); }
	};
})(jQuery);
