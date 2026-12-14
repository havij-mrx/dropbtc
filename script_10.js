(function() {
	var msgs = [{"id":"f57509c3f373acf0b3a01ee1","type":"news","title":"Binance announces post-quantum upgrade for blockchain security","summary":"The plan includes a cold-wallet migration and at least $10 million for blockchain security work.","link":"https:\/\/cointelegraph.com\/news\/binance-announces-post-quantum-upgrade-for-blockchain-security?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"2da6125713cf92e08b64ff37","type":"news","title":"Trump Media transfers $25M to cover margin call on Bitcoin-backed loan: Report","summary":"The company borrowed $450 million through two loans to help retire its outstanding convertible notes, before the financing faced a reported margin call days later.","link":"https:\/\/cointelegraph.com\/news\/trump-media-transfers-25m-to-cover-margin-call-on-bitcoin-backed-loan-report?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"43357809d2756a3edc127054","type":"news","title":"Why Metaplanet might sell Bitcoin to buy back its stock","summary":"Buying back discounted shares could leave Metaplanet with fewer coins in its treasury but more Bitcoin behind each remaining share.","link":"https:\/\/cointelegraph.com\/news\/why-metaplanet-might-sell-bitcoin-to-buy-back-its-stock?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"155fe0e1d5575e19912751b2","type":"news","title":"FinCEN delays MEXC transfer ban by 30 days as exchange seeks resolution","summary":"The US Treasury’s order restricting transfers involving MEXC will now take effect on Jan. 9, 2027, with all other provisions remaining unchanged.","link":"https:\/\/cointelegraph.com\/news\/fincen-delays-mexc-transfer-ban-30-days-exchange-seeks-resolution?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"16018eb7bd8380d9e5bc0d6c","type":"news","title":"Binance warns Chrome flaw could expose Android users’ saved passwords","summary":"Binance urged Android users to update their software, warning that opening a malicious webpage could trigger a Chrome flaw unrelated to its systems.","link":"https:\/\/cointelegraph.com\/news\/binance-warns-chrome-flaw-could-expose-android-users-saved-passwords?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"572ee3d404e8307fc2770f5a","type":"news","title":"‘Memecoins had to walk’ so tokenized RWAs could run: Solana exec","summary":"Memecoin trading proved Solana could support institutional-scale activity, helping attract financial firms, says the Solana Foundation’s Nick Ducoff.","link":"https:\/\/cointelegraph.com\/interview\/memecoins-had-to-walk-so-tokenized-rwas-could-run-solana-exec?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"043a2bf5f6f781689f5ccc23","type":"news","title":"Here’s what happened in crypto today","summary":"Need to know what happened in crypto today? Here is the latest news on daily trends and events impacting Bitcoin price, blockchain, DeFi, Web3 and crypto regulation.","link":"https:\/\/cointelegraph.com\/news\/what-happened-in-crypto-today?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"fdc25b04f9f2c5cafbcd17fa","type":"news","title":"Payward wins conditional OCC approval for US national trust bank","summary":"The conditional approval marks progress toward establishing a federally regulated, bank-level custody offering under OCC oversight.","link":"https:\/\/cointelegraph.com\/news\/payward-wins-conditional-occ-approval-for-us-national-trust-bank?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"b72adf798a532925c74729d8","type":"notice","title":"Multiply your BTC up to 4850x.","summary":"","link":""},{"id":"408e8cdb216d811e64bc22ae","type":"notice","title":"Daily Max Win — top 10 highest single game wins today share the jackpot.","summary":"","link":""},{"id":"c5cf7d96c559d14301459e91","type":"notice","title":"Savings: ~4.08% APR interest on your BTC balance (EARN tab).","summary":"","link":""},{"id":"52283e45080ba80a78301031","type":"notice","title":"Invite friends: 50% of faucet claims + 25% of referrals' savings interest.","summary":"","link":""},{"id":"4ebbf8efe2370d9884b1e312","type":"notice","title":"Earn RP on faucet claims \u0026 MULTIPLY — encash from 1,000 RP on REWARDS.","summary":"","link":""}];
	if (!msgs || !msgs.length) return;

	var bar = document.getElementById('drop_global_announce');
	var el = document.getElementById('drop_announce_msg');
	var modal = document.getElementById('drop_news_modal');
	var giftModal = document.getElementById('drop_gift_modal');
	var picker = document.getElementById('drop_news_modal_picker');
	var giftPicker = document.getElementById('drop_gift_modal_picker');
	var idx = 0;
	var emojis = ['👍', '❤️', '😍', '🔥', '😡', '👏', '🙏', '⚡'];
	var lastStats = { views: 0, reactions: {}, my_emoji: '' };
	var giftLastStats = { views: 0, reactions: {}, my_emoji: '' };
	var newsHeadIconDefault = '';
	(function () {
		var hi = document.querySelector('#drop_news_modal .drop-news-modal__head-icon');
		if (hi) newsHeadIconDefault = hi.innerHTML;
	})();
	function dl(k, fb) {
		if (window.DROP_I18N && window.DROP_I18N[k]) return window.DROP_I18N[k];
		return fb || k;
	}

	function currentItem() {
		return msgs[idx] || null;
	}

	function itemIsOpenable(item) {
		if (!item) return false;
		if (item.type === 'gift' && item.campaign_id) return true;
		if (item.type === 'news' && item.link) return true;
		if (item.action === 'fbi_migration') return true;
		if (item.openable) return true;
		return false;
	}

	function truncateTicker(title) {
		title = String(title || '');
		if (title.length > 140) return title.slice(0, 137) + '...';
		return title;
	}

	function setNewsBodyText(text, mode) {
		var bodyEl = document.getElementById('drop_news_modal_body');
		var titleEl = document.getElementById('drop_news_modal_title');
		var card = modal ? modal.querySelector('.drop-news-modal__card') : null;
		if (!bodyEl) return;
		var t = String(text || '');
		bodyEl.setAttribute('data-full-body', t);
		bodyEl.textContent = t;
		bodyEl.classList.remove('is-article-preview', 'is-promo');
		if (mode === 'promo') {
			bodyEl.classList.add('is-promo');
			if (titleEl) titleEl.classList.remove('is-clamped');
			if (card) card.classList.remove('is-preview');
		} else {
			/* News: short teaser only — full story via external link. */
			bodyEl.classList.add('is-article-preview');
			if (titleEl) titleEl.classList.add('is-clamped');
			if (card) card.classList.add('is-preview');
		}
	}

	function setNewsHeadIcon(isPromo) {
		var hi = document.querySelector('#drop_news_modal .drop-news-modal__head-icon');
		if (!hi) return;
		if (isPromo) {
			hi.classList.add('is-promo-icon');
			hi.innerHTML = '🎁';
		} else {
			hi.classList.remove('is-promo-icon');
			if (newsHeadIconDefault) hi.innerHTML = newsHeadIconDefault;
		}
	}

	function renderTicker(item, withFade) {
		if (!item || !el || !bar) return;
		var title = truncateTicker(item.title || '');
		var isNews = item.type === 'news' && !!item.link;
		var isGift = item.type === 'gift' && !!item.campaign_id;
		var openable = itemIsOpenable(item);
		function apply() {
			el.textContent = title;
			bar.classList.remove('is-news', 'is-gift', 'is-notice', 'is-openable');
			if (isGift) bar.classList.add('is-gift');
			else if (isNews) bar.classList.add('is-news');
			else bar.classList.add('is-notice');
			if (openable) bar.classList.add('is-openable');
			bar.setAttribute('data-announce-idx', String(idx));
		}
		if (withFade && window.jQuery) {
			var $el = window.jQuery(el);
			$el.fadeOut(400, function() {
				apply();
				$el.fadeIn(400);
			});
		} else if (withFade) {
			el.style.opacity = '0';
			setTimeout(function() {
				apply();
				el.style.opacity = '1';
			}, 350);
		} else {
			apply();
		}
	}

	function setPickerOpen(open, which) {
		var p = which === 'gift' ? giftPicker : picker;
		var addId = which === 'gift' ? 'drop_gift_add_btn' : 'drop_news_add_btn';
		if (!p) return;
		if (open) p.classList.add('is-open');
		else p.classList.remove('is-open');
		var addBtn = document.getElementById(addId);
		if (addBtn) {
			if (open) addBtn.classList.add('is-open');
			else addBtn.classList.remove('is-open');
		}
	}

	function sendReact(emoji, which) {
		if (!window.jQuery) return;
		var host = which === 'gift' ? giftModal : modal;
		if (!host) return;
		var newsId = host.getAttribute('data-news-id') || '';
		if (!emoji || !newsId) return;
		var base = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/');
		window.jQuery.ajax({
			url: base + 'process.php',
			type: 'POST',
			dataType: 'json',
			data: {
				action: 'announce_news_react',
				news_id: newsId,
				emoji: emoji
			}
		}).done(function(res) {
			if (res && res.ret === 1) {
				renderStats(res, which);
				setPickerOpen(false, which);
			}
		});
	}

	function renderStats(payload, which) {
		var isGift = which === 'gift';
		var box = document.getElementById(isGift ? 'drop_gift_modal_stats' : 'drop_news_modal_stats');
		if (!box) return;
		if (isGift) giftLastStats = payload || giftLastStats;
		else lastStats = payload || lastStats;
		var st = isGift ? giftLastStats : lastStats;
		var views = st && st.views != null ? parseInt(st.views, 10) : 0;
		if (isNaN(views)) views = 0;
		var reactions = (st && st.reactions && typeof st.reactions === 'object') ? st.reactions : {};
		var my = st && st.my_emoji ? String(st.my_emoji) : '';
		var addId = isGift ? 'drop_gift_add_btn' : 'drop_news_add_btn';
		var pickerSel = isGift ? '#drop_gift_modal_picker .drop-news-emoji' : '#drop_news_modal_picker .drop-news-emoji';

		var html = '<span class="drop-news-modal__stat" title="Views">👁 ' + views + '</span>';
		emojis.forEach(function(e) {
			var n = parseInt(reactions[e], 10) || 0;
			if (n > 0) {
				html += '<button type="button" class="drop-news-react-chip' + (my === e ? ' is-mine' : '') + '" data-emoji="' + e + '">' + e + ' ' + n + '</button>';
			}
		});
		html += '<button type="button" class="drop-news-add-btn" id="' + addId + '" title="Add reaction" aria-label="Add reaction">+</button>';
		box.innerHTML = html;

		var btns = document.querySelectorAll(pickerSel);
		for (var i = 0; i < btns.length; i++) {
			var b = btns[i];
			if (b.getAttribute('data-emoji') === my) b.classList.add('is-active');
			else b.classList.remove('is-active');
		}
		if (isGift) updateGiftReactHint();
	}

	function fetchNewsDetails(item, countView) {
		if (!item || !item.id || !window.jQuery) return;
		var base = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/');
		/* Stats/reactions only — article body stays as short teaser; full text via external link. */
		window.jQuery.ajax({
			url: base + 'load.php',
			type: 'POST',
			dataType: 'json',
			data: {
				data: 'announce_news',
				news_id: item.id,
				count_view: countView ? 1 : 0,
				with_body: 0,
				link: '',
				summary: ''
			}
		}).done(function(res) {
			if (res && res.ret === 1) renderStats(res, 'news');
		});
	}

	function fetchGiftReactStats(item, countView) {
		if (!item || !item.id || !window.jQuery) return;
		var base = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/');
		window.jQuery.ajax({
			url: base + 'load.php',
			type: 'POST',
			dataType: 'json',
			data: {
				data: 'announce_news',
				news_id: item.id,
				count_view: countView ? 1 : 0,
				with_body: 0,
				link: '',
				summary: ''
			}
		}).done(function(res) {
			if (res && res.ret === 1) renderStats(res, 'gift');
		});
	}

	function openNewsModal(item) {
		if (!item || !modal) return;
		var isArticle = item.type === 'news' && !!item.link;
		var isPromo = !!item.openable;
		if (!isArticle && !isPromo) return;
		var titleEl = document.getElementById('drop_news_modal_title');
		var title = item.modal_title || item.title || '';
		if (titleEl) titleEl.textContent = title;
		setNewsHeadIcon(isPromo);
		if (isPromo) {
			setNewsBodyText(item.body || item.summary || title, 'promo');
		} else {
			var teaser = item.summary || '';
			if (!teaser) teaser = dl('news.open_full_hint', 'Tap Read full article for the complete story.');
			setNewsBodyText(teaser, 'article');
		}
		var a = document.getElementById('drop_news_modal_link');
		if (a) {
			a.href = item.link || '#';
			a.style.display = isArticle && item.link ? 'inline-block' : 'none';
			a.textContent = dl('news.read_full', 'Read full article');
		}
		setPickerOpen(false, 'news');
		renderStats({ views: 0, reactions: {}, my_emoji: '' }, 'news');
		modal.classList.add('is-open');
		modal.setAttribute('aria-hidden', 'false');
		modal.setAttribute('data-news-id', item.id || '');
		fetchNewsDetails(item, true);
	}

	function closeNewsModal() {
		if (!modal) return;
		modal.classList.remove('is-open');
		modal.setAttribute('aria-hidden', 'true');
		setNewsHeadIcon(false);
		setPickerOpen(false, 'news');
	}

	function fillGiftRewards(item) {
		var box = document.getElementById('drop_gift_modal_rewards');
		if (!box) return;
		var lines = [];
		var r = item && item.rewards ? item.rewards : null;
		if (r && (r.coin_min_s || r.coin_min != null || r.value_label)) {
			var token = (r.token || (typeof KONG_TOKEN !== 'undefined' ? String(KONG_TOKEN) : '')).toString().toUpperCase();
			var minS = r.coin_min_s ? String(r.coin_min_s) : (r.coin_min != null ? String(r.coin_min) : '');
			var maxS = r.coin_max_s ? String(r.coin_max_s) : (r.coin_max != null ? String(r.coin_max) : minS);
			if (minS !== '') {
				if (maxS === '' || maxS === minS) {
					var amtFixed = dl('gift.campaign.reward_amount_fixed', 'Amount: {AMOUNT} {TOKEN_UPPER}');
					lines.push(amtFixed
						.replace(/\{AMOUNT\}/g, minS)
						.replace(/\{TOKEN_UPPER\}/g, token));
				} else {
					var amtTpl = dl('gift.campaign.reward_amount', 'Random amount: {MIN} – {MAX} {TOKEN_UPPER}');
					lines.push(amtTpl
						.replace(/\{MIN\}/g, minS)
						.replace(/\{MAX\}/g, maxS)
						.replace(/\{TOKEN_UPPER\}/g, token)
						.replace(/\$\{MIN\}/g, minS)
						.replace(/\$\{MAX\}/g, maxS));
				}
			} else if (r.value_label) {
				lines.push(String(r.value_label));
			}
		}
		if (r && r.free_spins > 0 && (r.coin_min_s || r.coin_min != null)) {
			lines.push(String(r.free_spins) + ' Free ' + (Number(r.free_spins) === 1 ? 'Spin' : 'Spins'));
		}
		if (r && r.wager_boost) {
			lines.push(dl('gift.campaign.reward_wager_boost', 'Wagered boost: +{PCT}% for {HOURS}h')
				.replace(/\{PCT\}/g, String(r.wager_boost.percent))
				.replace(/\{HOURS\}/g, String(r.wager_boost.hours)));
		}
		if (r && r.faucet_multiplier) {
			lines.push(dl('gift.campaign.reward_faucet_multi', 'Faucet multiplier: +{PCT}% for {HOURS}h')
				.replace(/\{PCT\}/g, String(r.faucet_multiplier.percent))
				.replace(/\{HOURS\}/g, String(r.faucet_multiplier.hours)));
		}
		if (r && r.survey_boost) {
			lines.push(dl('gift.campaign.reward_survey_boost', 'Survey boost: +{PCT}% for {HOURS}h')
				.replace(/\{PCT\}/g, String(r.survey_boost.percent))
				.replace(/\{HOURS\}/g, String(r.survey_boost.hours)));
		}
		lines.push(dl('gift.campaign.reward_react_bonus', 'Reaction bonus: +{PCT}% coin if you react before claim')
			.replace(/\{PCT\}/g, '5'));
		if (!lines.length && item && item.summary) {
			String(item.summary).split('\n').forEach(function(line) {
				if (String(line).trim()) lines.push(String(line).trim());
			});
		}
		box.innerHTML = lines.map(function(t) { return '<li>' + t + '</li>'; }).join('');
	}

	function updateGiftReactHint() {
		var hint = document.getElementById('drop_gift_modal_hint');
		if (!hint) return;
		var my = giftLastStats && giftLastStats.my_emoji ? String(giftLastStats.my_emoji) : '';
		if (my) {
			hint.textContent = dl(
				'gift.campaign.react_bonus_active',
				'You reacted — claim gets +{PCT}% more coin.'
			).replace(/\{PCT\}/g, '5');
			hint.classList.add('is-active');
		} else {
			hint.textContent = dl(
				'gift.campaign.react_bonus_hint',
				'Tap a reaction below before claiming to get +{PCT}% more coin.'
			).replace(/\{PCT\}/g, '5');
			hint.classList.remove('is-active');
		}
	}

	function openGiftModal(item) {
		if (!item || item.type !== 'gift' || !item.campaign_id || !giftModal) return;
		document.getElementById('drop_gift_modal_title').textContent =
			dl('gift.campaign.modal_title', 'Your gift');
		fillGiftRewards(item);
		giftLastStats = { views: 0, reactions: {}, my_emoji: '' };
		updateGiftReactHint();
		var openBtn = document.getElementById('drop_gift_modal_open');
		if (openBtn) {
			var base = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/');
			var code = item.gift_code ? String(item.gift_code) : '';
			openBtn.textContent = dl('gift.campaign.open_gifts', 'Open gifts page');
			openBtn.href = base + 'gifts.php' + (code ? ('?code=' + encodeURIComponent(code)) : '');
		}
		setPickerOpen(false, 'gift');
		renderStats({ views: 0, reactions: {}, my_emoji: '' }, 'gift');
		giftModal.classList.add('is-open');
		giftModal.setAttribute('aria-hidden', 'false');
		giftModal.setAttribute('data-news-id', item.id || '');
		giftModal.setAttribute('data-campaign-id', String(item.campaign_id));
		fetchGiftReactStats(item, true);
	}

	function closeGiftModal() {
		if (!giftModal) return;
		giftModal.classList.remove('is-open');
		giftModal.setAttribute('aria-hidden', 'true');
		setPickerOpen(false, 'gift');
	}

	if (bar) {
		bar.addEventListener('click', function() {
			var item = currentItem();
			if (!item) return;
			if (item.action === 'fbi_migration') {
				if (typeof window.DropOpenFbiMigration === 'function') {
					window.DropOpenFbiMigration();
				}
				return;
			}
			if (item.type === 'gift' && item.campaign_id) {
				openGiftModal(item);
			} else if (item.type === 'news' && item.link) {
				openNewsModal(item);
			} else if (item.openable) {
				openNewsModal(item);
			}
		});
	}

	if (modal) {
		modal.addEventListener('click', function(ev) {
			var t = ev.target;
			if (t && t.getAttribute && t.getAttribute('data-drop-news-close') === '1') {
				closeNewsModal();
				return;
			}
			var addBtn = t.closest ? t.closest('#drop_news_add_btn') : null;
			if (addBtn) {
				setPickerOpen(!(picker && picker.classList.contains('is-open')), 'news');
				return;
			}
			var chip = t.closest ? t.closest('.drop-news-react-chip') : null;
			if (chip) {
				sendReact(chip.getAttribute('data-emoji'), 'news');
				return;
			}
			var emojiBtn = t.closest ? t.closest('.drop-news-emoji') : null;
			if (emojiBtn) {
				sendReact(emojiBtn.getAttribute('data-emoji'), 'news');
			}
		});
	}

	if (giftModal) {
		giftModal.addEventListener('click', function(ev) {
			var t = ev.target;
			if (t && t.getAttribute && t.getAttribute('data-drop-gift-close') === '1') {
				closeGiftModal();
				return;
			}
			var addBtn = t.closest ? t.closest('#drop_gift_add_btn') : null;
			if (addBtn) {
				setPickerOpen(!(giftPicker && giftPicker.classList.contains('is-open')), 'gift');
				return;
			}
			var chip = t.closest ? t.closest('.drop-news-react-chip') : null;
			if (chip) {
				sendReact(chip.getAttribute('data-emoji'), 'gift');
				return;
			}
			var emojiBtn = t.closest ? t.closest('.drop-news-emoji') : null;
			if (emojiBtn) {
				sendReact(emojiBtn.getAttribute('data-emoji'), 'gift');
			}
		});
	}

	document.addEventListener('keydown', function(ev) {
		if (ev.key !== 'Escape') return;
		if (modal && modal.classList.contains('is-open')) closeNewsModal();
		if (giftModal && giftModal.classList.contains('is-open')) closeGiftModal();
	});

	function startRotate() {
		if (msgs.length < 2 || !el) return;
		setInterval(function() {
			idx = (idx + 1) % msgs.length;
			renderTicker(msgs[idx], true);
		}, 5500);
	}

	renderTicker(msgs[0], false);
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', startRotate);
	} else {
		startRotate();
	}
})();
