(function($) {
	'use strict';
	var profiles = {};

	function activeGameKey() {
		var hash = String(window.location.hash || '').replace(/^#/, '');
		if (!hash || hash === 'multiply' || hash === 'dice') return 'double_your_btc';
		return hash;
	}

	function isStakeInput(el) {
		if (!el || el.tagName !== 'INPUT') return false;
		if (el.type && el.type !== 'text' && el.type !== 'number' && el.type !== '') return false;
		var $el = $(el);
		if ($el.hasClass('drop-kb-stake') || $el.data('dropKbStake')) return true;
		var id = String(el.id || '');
		return /(_stake|_bet_amount|autobet_base_bet)$/.test(id)
			|| id === 'double_your_btc_stake'
			|| id === 'limbo_stake'
			|| id === 'autobet_base_bet'
			|| id === 'chicken_bet_amount';
	}

	function clickIfEnabled(sel) {
		var $b = $(sel);
		if (!$b.length || $b.is(':disabled') || !$b.is(':visible')) return false;
		$b.trigger('click');
		return true;
	}

	function parseAmt(v) {
		return parseFloat(String(v).replace(/,/g, '')) || 0;
	}

	var DEFAULT_HELP = [
		['A', 'Halve bet amount'],
		['S', 'Double bet amount'],
		['D', 'Min bet amount'],
		['F', 'Max bet amount'],
		['Enter', 'Place bet']
	];

	function openHelp(gameKey) {
		var p = profiles[gameKey] || profiles[activeGameKey()] || null;
		var rows = (p && p.help) ? p.help : DEFAULT_HELP;
		var intro = (p && p.intro) ? p.intro : 'Click inside the bet amount box, then use these shortcuts.';
		$('#drop_kb_intro').text(intro);
		var $tb = $('#drop_kb_table tbody').empty();
		for (var i = 0; i < rows.length; i++) {
			$tb.append('<tr><td>' + rows[i][0] + '</td><td>' + rows[i][1] + '</td></tr>');
		}
		if (typeof window.DropOpenReveal === 'function') {
			window.DropOpenReveal('drop_keyboard_shortcuts_modal');
		} else {
			$('#drop_keyboard_shortcuts_modal').addClass('open');
			$('.reveal-modal-bg').addClass('open');
		}
	}

	function handleStakeKeys(e, profile) {
		var key = e.key;
		if (!key) return false;
		var k = key.length === 1 ? key.toLowerCase() : key;
		var $stake = $(e.target);

		if (k === 'a' && profile.half) { e.preventDefault(); profile.half($stake); return true; }
		if (k === 's' && profile.double) { e.preventDefault(); profile.double($stake); return true; }
		if (k === 'd' && profile.min) { e.preventDefault(); profile.min($stake); return true; }
		if (k === 'f' && profile.max) { e.preventDefault(); profile.max($stake); return true; }
		if (k === 'h' && profile.betHi) { e.preventDefault(); profile.betHi(); return true; }
		if (k === 'l' && profile.betLo) { e.preventDefault(); profile.betLo(); return true; }
		if ((k === 'Enter' || k === ' ') && profile.bet) {
			e.preventDefault();
			profile.bet();
			return true;
		}
		if (profile.adjustOdds && 'qwerty'.indexOf(k) >= 0) {
			var map = { q: 1, w: -1, e: 5, r: -5, t: 10, y: -10 };
			if (map[k] != null) {
				e.preventDefault();
				profile.adjustOdds(map[k]);
				return true;
			}
		}
		return false;
	}

	function handlePlayKeys(e, profile) {
		if (!profile.playKeys) return false;
		var k = (e.key || '').toLowerCase();
		if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return false;
		var fn = profile.playKeys[k];
		if (typeof fn === 'function') {
			e.preventDefault();
			fn();
			return true;
		}
		return false;
	}

	$(document).on('keydown', function(e) {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		if ($('.reveal-modal.open').length && !$('#drop_keyboard_shortcuts_modal.open').length) return;
		if ($('#drop_keyboard_shortcuts_modal.open').length) return;

		var game = activeGameKey();
		var profile = profiles[game];
		if (!profile) return;

		if (isStakeInput(e.target)) {
			handleStakeKeys(e, profile);
			return;
		}
		handlePlayKeys(e, profile);
	});

	$(document).on('click', '.drop-kb-link, [data-drop-kb-help]', function(e) {
		e.preventDefault();
		var g = $(this).attr('data-drop-kb-help') || activeGameKey();
		openHelp(g);
	});

	function asClick(selOrFn) {
		if (typeof selOrFn === 'function') return selOrFn;
		if (!selOrFn) return null;
		return function() { clickIfEnabled(selOrFn); };
	}

	window.DropKbShortcuts = {
		register: function(gameKey, profile) {
			profiles[gameKey] = profile || {};
		},
		/** Convenience: wire half/double/min/max/bet by selector or function. */
		registerSimple: function(gameKey, cfg) {
			cfg = cfg || {};
			if (cfg.stake) $(cfg.stake).addClass('drop-kb-stake');
			profiles[gameKey] = {
				intro: cfg.intro || ('Click inside the bet amount box, then use these shortcuts to play ' + (cfg.label || gameKey) + '.'),
				help: cfg.help || DEFAULT_HELP,
				half: asClick(cfg.half),
				double: asClick(cfg.double),
				min: asClick(cfg.min),
				max: asClick(cfg.max),
				bet: asClick(cfg.bet),
				betHi: asClick(cfg.betHi),
				betLo: asClick(cfg.betLo),
				adjustOdds: typeof cfg.adjustOdds === 'function' ? cfg.adjustOdds : null,
				playKeys: cfg.playKeys || null
			};
		},
		openHelp: openHelp,
		clickIfEnabled: clickIfEnabled,
		parseAmt: parseAmt
	};
})(jQuery);
