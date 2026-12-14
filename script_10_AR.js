// بداية دالة مجهولة تُنفذ فورًا لعزل متغيرات شريط الإعلانات والنوافذ عن النطاق العام[cite: 3]
(function() {
	// تعريف مصفوفة الرسائل التي تتضمن أخبارًا وإشعارات مع معرفاتها وعناوينها وملخصاتها وروابطها[cite: 3]
	var msgs = [{"id":"f57509c3f373acf0b3a01ee1","type":"news","title":"Binance announces post-quantum upgrade for blockchain security","summary":"The plan includes a cold-wallet migration and at least $10 million for blockchain security work.","link":"https:\/\/cointelegraph.com\/news\/binance-announces-post-quantum-upgrade-for-blockchain-security?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"2da6125713cf92e08b64ff37","type":"news","title":"Trump Media transfers $25M to cover margin call on Bitcoin-backed loan: Report","summary":"The company borrowed $450 million through two loans to help retire its outstanding convertible notes, before the financing faced a reported margin call days later.","link":"https:\/\/cointelegraph.com\/news\/trump-media-transfers-25m-to-cover-margin-call-on-bitcoin-backed-loan-report?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"43357809d2756a3edc127054","type":"news","title":"Why Metaplanet might sell Bitcoin to buy back its stock","summary":"Buying back discounted shares could leave Metaplanet with fewer coins in its treasury but more Bitcoin behind each remaining share.","link":"https:\/\/cointelegraph.com\/news\/why-metaplanet-might-sell-bitcoin-to-buy-back-its-stock?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"155fe0e1d5575e19912751b2","type":"news","title":"FinCEN delays MEXC transfer ban by 30 days as exchange seeks resolution","summary":"The US Treasury’s order restricting transfers involving MEXC will now take effect on Jan. 9, 2027, with all other provisions remaining unchanged.","link":"https:\/\/cointelegraph.com\/news\/fincen-delays-mexc-transfer-ban-30-days-exchange-seeks-resolution?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"16018eb7bd8380d9e5bc0d6c","type":"news","title":"Binance warns Chrome flaw could expose Android users’ saved passwords","summary":"Binance urged Android users to update their software, warning that opening a malicious webpage could trigger a Chrome flaw unrelated to its systems.","link":"https:\/\/cointelegraph.com\/news\/binance-warns-chrome-flaw-could-expose-android-users-saved-passwords?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"572ee3d404e8307fc2770f5a","type":"news","title":"‘Memecoins had to walk’ so tokenized RWAs could run: Solana exec","summary":"Memecoin trading proved Solana could support institutional-scale activity, helping attract financial firms, says the Solana Foundation’s Nick Ducoff.","link":"https:\/\/cointelegraph.com\/interview\/memecoins-had-to-walk-so-tokenized-rwas-could-run-solana-exec?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"043a2bf5f6f781689f5ccc23","type":"news","title":"Here’s what happened in crypto today","summary":"Need to know what happened in crypto today? Here is the latest news on daily trends and events impacting Bitcoin price, blockchain, DeFi, Web3 and crypto regulation.","link":"https:\/\/cointelegraph.com\/news\/what-happened-in-crypto-today?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"fdc25b04f9f2c5cafbcd17fa","type":"news","title":"Payward wins conditional OCC approval for US national trust bank","summary":"The conditional approval marks progress toward establishing a federally regulated, bank-level custody offering under OCC oversight.","link":"https:\/\/cointelegraph.com\/news\/payward-wins-conditional-occ-approval-for-us-national-trust-bank?utm_source=rss_feed\u0026utm_medium=rss\u0026utm_campaign=rss_partner_inbound"},{"id":"b72adf798a532925c74729d8","type":"notice","title":"Multiply your BTC up to 4850x.","summary":"","link":""},{"id":"408e8cdb216d811e64bc22ae","type":"notice","title":"Daily Max Win — top 10 highest single game wins today share the jackpot.","summary":"","link":""},{"id":"c5cf7d96c559d14301459e91","type":"notice","title":"Savings: ~4.08% APR interest on your BTC balance (EARN tab).","summary":"","link":""},{"id":"52283e45080ba80a78301031","type":"notice","title":"Invite friends: 50% of faucet claims + 25% of referrals' savings interest.","summary":"","link":""},{"id":"4ebbf8efe2370d9884b1e312","type":"notice","title":"Earn RP on faucet claims \u0026 MULTIPLY — encash from 1,000 RP on REWARDS.","summary":"","link":""}];
	// الخروج مبكرًا إذا كانت مصفوفة msgs غير موجودة أو فارغة[cite: 3]
	if (!msgs || !msgs.length) return;

	// جلب عنصر شريط الإعلانات العام من DOM[cite: 3]
	var bar = document.getElementById('drop_global_announce');
	// جلب عنصر عرض نص الرسالة داخل الشريط من DOM[cite: 3]
	var el = document.getElementById('drop_announce_msg');
	// جلب عنصر نافذة الأخبار المنبثقة من DOM[cite: 3]
	var modal = document.getElementById('drop_news_modal');
	// جلب عنصر نافذة الهدايا المنبثقة من DOM[cite: 3]
	var giftModal = document.getElementById('drop_gift_modal');
	// جلب عنصر منتقي الإيموجي الخاص بنافذة الأخبار من DOM[cite: 3]
	var picker = document.getElementById('drop_news_modal_picker');
	// جلب عنصر منتقي الإيموجي الخاص بنافذة الهدايا من DOM[cite: 3]
	var giftPicker = document.getElementById('drop_gift_modal_picker');
	// تهيئة فهرس الرسالة الحالية المعروضة بالصفر[cite: 3]
	var idx = 0;
	// قائمة الإيموجيات المتاحة للتفاعل مع الأخبار والهدايا[cite: 3]
	var emojis = ['👍', '❤️', '😍', '🔥', '😡', '👏', '🙏', '⚡'];
	// تخزين آخر حالة إحصاءات وتفاعلات خاصة بنافذة الأخبار[cite: 3]
	var lastStats = { views: 0, reactions: {}, my_emoji: '' };
	// تخزين آخر حالة إحصاءات وتفاعلات خاصة بنافذة الهدايا[cite: 3]
	var giftLastStats = { views: 0, reactions: {}, my_emoji: '' };
	// متغير لحفظ المحتوى الافتراضي لأيقونة رأس نافذة الأخبار[cite: 3]
	var newsHeadIconDefault = '';
	// دالة مجهولة تُنفذ فورًا لحفظ الأيقونة الافتراضية لرأس نافذة الأخبار إن وُجدت[cite: 3]
	(function () {
		// تحديد عنصر الأيقونة داخل رأس نافذة الأخبار[cite: 3]
		var hi = document.querySelector('#drop_news_modal .drop-news-modal__head-icon');
		// حفظ HTML الداخلي الافتراضي للأيقونة[cite: 3]
		if (hi) newsHeadIconDefault = hi.innerHTML;
	// نهاية دالة حفظ الأيقونة الافتراضية وتنفيذها فورًا[cite: 3]
	})();
	// دالة ترجمة تبحث في window.DROP_I18N وتعود إلى القيمة البديلة fb أو المفتاح k[cite: 3]
	function dl(k, fb) {
		// إرجاع النص المترجم إذا توفر قاموس الترجمة والمفتاح[cite: 3]
		if (window.DROP_I18N && window.DROP_I18N[k]) return window.DROP_I18N[k];
		// إرجاع القيمة البديلة إن وُجدت وإلا إرجاع اسم المفتاح نفسه[cite: 3]
		return fb || k;
	// نهاية دالة dl[cite: 3]
	}

	// دالة لإرجاع كائن الرسالة الحالي بناءً على الفهرس idx[cite: 3]
	function currentItem() {
		// إرجاع العنصر في الموضع idx أو null إذا كان خارج النطاق[cite: 3]
		return msgs[idx] || null;
	// نهاية دالة currentItem[cite: 3]
	}

	// دالة للتحقق مما إذا كان العنصر قابلًا للفتح عند النقر عليه[cite: 3]
	function itemIsOpenable(item) {
		// إرجاع false إذا كان العنصر فارغًا أو غير معرف[cite: 3]
		if (!item) return false;
		// يكون قابلًا للفتح إذا كان هدية ولها معرف حملة campaign_id[cite: 3]
		if (item.type === 'gift' && item.campaign_id) return true;
		// يكون قابلًا للفتح إذا كان خبرًا وله رابط link[cite: 3]
		if (item.type === 'news' && item.link) return true;
		// يكون قابلًا للفتح إذا كان الإجراء المحدد هو fbi_migration[cite: 3]
		if (item.action === 'fbi_migration') return true;
		// يكون قابلًا للفتح إذا كانت الخاصية openable مفعلة في العنصر[cite: 3]
		if (item.openable) return true;
		// إرجاع false في الحالات الأخرى[cite: 3]
		return false;
	// نهاية دالة itemIsOpenable[cite: 3]
	}

	// دالة لاقتطاع العنوان الطويل للشريط المتحرك بحيث لا يتجاوز 140 حرفًا[cite: 3]
	function truncateTicker(title) {
		// تحويل العنوان إلى نص وضمان عدم كونه null أو undefined[cite: 3]
		title = String(title || '');
		// إذا زاد الطول عن 140 حرفًا يتم اقتطاع أول 137 حرفًا وإضافة ثلاث نقاط[cite: 3]
		if (title.length > 140) return title.slice(0, 137) + '...';
		// إرجاع العنوان كما هو إذا كان طوله ضمن الحد المسموح[cite: 3]
		return title;
	// نهاية دالة truncateTicker[cite: 3]
	}

	// دالة لتعيين نص جسم نافذة الأخبار وتحديد نمط العرض (ترويجي أو معاينة مقال)[cite: 3]
	function setNewsBodyText(text, mode) {
		// جلب عنصر جسم المحتوى داخل نافذة الأخبار[cite: 3]
		var bodyEl = document.getElementById('drop_news_modal_body');
		// جلب عنصر عنوان نافذة الأخبار[cite: 3]
		var titleEl = document.getElementById('drop_news_modal_title');
		// جلب عنصر البطاقة داخل نافذة الأخبار[cite: 3]
		var card = modal ? modal.querySelector('.drop-news-modal__card') : null;
		// الخروج إذا لم يكن عنصر الجسم موجودًا[cite: 3]
		if (!bodyEl) return;
		// تحويل النص إلى سلسلة نصية آمنة[cite: 3]
		var t = String(text || '');
		// حفظ النص الكامل في السمة data-full-body[cite: 3]
		bodyEl.setAttribute('data-full-body', t);
		// تعيين النص الظاهر لعنصر الجسم[cite: 3]
		bodyEl.textContent = t;
		// إزالة فئات النمط السابقة قبل تطبيق النمط الجديد[cite: 3]
		bodyEl.classList.remove('is-article-preview', 'is-promo');
		// التحقق مما إذا كان الوضع ترويجيًا ('promo')[cite: 3]
		if (mode === 'promo') {
			// إضافة فئة النمط الترويجي[cite: 3]
			bodyEl.classList.add('is-promo');
			// إزالة اقتصاص العنوان في الوضع الترويجي إن وُجد عنوان[cite: 3]
			if (titleEl) titleEl.classList.remove('is-clamped');
			// إزالة حالة المعاينة المختصرة عن البطاقة إن وُجدت[cite: 3]
			if (card) card.classList.remove('is-preview');
		// في غير الوضع الترويجي (معاينة مقال إخباري مختصرة يُقرأ كامله عبر الرابط الخارجي)[cite: 3]
		} else {
			// تعليق توضيحي في الكود الأصلي: الأخبار تعرض مقتطفًا قصيرًا فقط والقصة الكاملة عبر الرابط الخارجي[cite: 3]
			bodyEl.classList.add('is-article-preview');
			// إضافة فئة اقتصاص العنوان عند وجود titleEl[cite: 3]
			if (titleEl) titleEl.classList.add('is-clamped');
			// إضافة فئة المعاينة المختصرة للبطاقة عند وجود card[cite: 3]
			if (card) card.classList.add('is-preview');
		// نهاية شرط تحديد نمط العرض[cite: 3]
		}
	// نهاية دالة setNewsBodyText[cite: 3]
	}

	// دالة لتحديث أيقونة رأس نافذة الأخبار بين أيقونة الهدية الترويجية والأيقونة الافتراضية[cite: 3]
	function setNewsHeadIcon(isPromo) {
		// جلب عنصر أيقونة الرأس داخل نافذة الأخبار[cite: 3]
		var hi = document.querySelector('#drop_news_modal .drop-news-modal__head-icon');
		// الخروج إذا لم يكن العنصر موجودًا[cite: 3]
		if (!hi) return;
		// التحقق مما إذا كان العنصر ترويجيًا لإظهار رمز الهدية[cite: 3]
		if (isPromo) {
			// إضافة فئة أيقونة العرض الترويجي[cite: 3]
			hi.classList.add('is-promo-icon');
			// تعيين رمز الهدية كمحتوى للأيقونة[cite: 3]
			hi.innerHTML = '🎁';
		// في الحالة غير الترويجية يتم استعادة الأيقونة الأصلية[cite: 3]
		} else {
			// إزالة فئة أيقونة العرض الترويجي[cite: 3]
			hi.classList.remove('is-promo-icon');
			// استعادة المحتوى الافتراضي للأيقونة إذا كان محفوظًا[cite: 3]
			if (newsHeadIconDefault) hi.innerHTML = newsHeadIconDefault;
		// نهاية شرط ضبط الأيقونة[cite: 3]
		}
	// نهاية دالة setNewsHeadIcon[cite: 3]
	}

	// دالة لعرض الرسالة في الشريط الإعلاني مع إمكانية تطبيق تأثير التلاشي withFade[cite: 3]
	function renderTicker(item, withFade) {
		// الخروج إذا كان العنصر أو عنصر النص أو الشريط غير موجود[cite: 3]
		if (!item || !el || !bar) return;
		// تجهيز العنوان بعد اقتطاعه إذا لزم الأمر[cite: 3]
		var title = truncateTicker(item.title || '');
		// تحديد ما إذا كان العنصر خبرًا ذا رابط[cite: 3]
		var isNews = item.type === 'news' && !!item.link;
		// تحديد ما إذا كان العنصر هدية ذات معرف حملة[cite: 3]
		var isGift = item.type === 'gift' && !!item.campaign_id;
		// تحديد ما إذا كان العنصر قابلًا للفتح[cite: 3]
		var openable = itemIsOpenable(item);
		// دالة داخلية لتطبيق النص وتحديث فئات الشريط وفهرس الرسالة الحالية[cite: 3]
		function apply() {
			// تعيين نص العنوان في عنصر الرسالة[cite: 3]
			el.textContent = title;
			// إزالة فئات النوع والقابلية للفتح السابقة من الشريط[cite: 3]
			bar.classList.remove('is-news', 'is-gift', 'is-notice', 'is-openable');
			// إضافة الفئة المناسبة لنوع الرسالة[cite: 3]
			if (isGift) bar.classList.add('is-gift');
			else if (isNews) bar.classList.add('is-news');
			else bar.classList.add('is-notice');
			// إضافة فئة is-openable إذا كان العنصر قابلًا للفتح[cite: 3]
			if (openable) bar.classList.add('is-openable');
			// تحديث السمة data-announce-idx بالفهرس الحالي[cite: 3]
			bar.setAttribute('data-announce-idx', String(idx));
		// نهاية دالة apply الداخلية[cite: 3]
		}
		// إذا طُلب التلاشي وكانت jQuery متوفرة يتم استخدام fadeOut ثم fadeIn[cite: 3]
		if (withFade && window.jQuery) {
			// تغليف عنصر النص بكائن jQuery[cite: 3]
			var $el = window.jQuery(el);
			// إخفاء العنصر تدريجيًا خلال 400 مللي ثانية ثم تطبيق التحديث وإظهاره تدريجيًا[cite: 3]
			$el.fadeOut(400, function() {
				// تحديث المحتوى والفئات[cite: 3]
				apply();
				// إظهار العنصر تدريجيًا خلال 400 مللي ثانية[cite: 3]
				$el.fadeIn(400);
			// نهاية رد نداء fadeOut[cite: 3]
			});
		// إذا طُلب التلاشي ولم تكن jQuery متوفرة يتم التلاشي عبر opacity وsetTimeout[cite: 3]
		} else if (withFade) {
			// خفض الشفافية إلى 0[cite: 3]
			el.style.opacity = '0';
			// انتظار 350 مللي ثانية ثم تطبيق التحديث وإعادة الشفافية إلى 1[cite: 3]
			setTimeout(function() {
				// تحديث المحتوى والفئات[cite: 3]
				apply();
				// استعادة الشفافية الكاملة[cite: 3]
				el.style.opacity = '1';
			// نهاية دالة المؤقت للتلاشي[cite: 3]
			}, 350);
		// إذا لم يُطلب التلاشي يتم تطبيق التحديث فورًا[cite: 3]
		} else {
			// استدعاء apply مباشرة[cite: 3]
			apply();
		// نهاية شرط التلاشي[cite: 3]
		}
	// نهاية دالة renderTicker[cite: 3]
	}

	// دالة لفتح أو إغلاق منتقي الإيموجي وتحديث حالة زر الإضافة الخاص به[cite: 3]
	function setPickerOpen(open, which) {
		// اختيار المنتقي المناسب حسب النوع ('gift' أو غيره للأخبار)[cite: 3]
		var p = which === 'gift' ? giftPicker : picker;
		// تحديد معرف زر الإضافة المقابل للمنتقي[cite: 3]
		var addId = which === 'gift' ? 'drop_gift_add_btn' : 'drop_news_add_btn';
		// الخروج إذا لم يكن عنصر المنتقي موجودًا[cite: 3]
		if (!p) return;
		// إضافة أو إزالة الفئة is-open على المنتقي حسب قيمة open[cite: 3]
		if (open) p.classList.add('is-open');
		else p.classList.remove('is-open');
		// جلب زر الإضافة لتحديث حالته البصرية أيضًا[cite: 3]
		var addBtn = document.getElementById(addId);
		// إضافة أو إزالة الفئة is-open على زر الإضافة إذا كان موجودًا[cite: 3]
		if (addBtn) {
			// إضافة is-open عند الفتح[cite: 3]
			if (open) addBtn.classList.add('is-open');
			// إزالة is-open عند الإغلاق[cite: 3]
			else addBtn.classList.remove('is-open');
		// نهاية شرط تحديث زر الإضافة[cite: 3]
		}
	// نهاية دالة setPickerOpen[cite: 3]
	}

	// دالة لإرسال تفاعل إيموجي إلى الخادم للخبر أو الهدية الحالية[cite: 3]
	function sendReact(emoji, which) {
		// الخروج إذا لم تكن jQuery متاحة[cite: 3]
		if (!window.jQuery) return;
		// تحديد النافذة المضيفة حسب النوع ('gift' أو 'news')[cite: 3]
		var host = which === 'gift' ? giftModal : modal;
		// الخروج إذا لم تكن النافذة موجودة[cite: 3]
		if (!host) return;
		// قراءة معرف الخبر/العنصر من السمة data-news-id[cite: 3]
		var newsId = host.getAttribute('data-news-id') || '';
		// الخروج إذا كان الإيموجي أو المعرف فارغًا[cite: 3]
		if (!emoji || !newsId) return;
		// تحديد المسار الأساسي للتطبيق من BASE_URL أو استخدام '/' كافتراضي[cite: 3]
		var base = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/');
		// إرسال طلب AJAX من نوع POST إلى process.php لتسجيل التفاعل[cite: 3]
		window.jQuery.ajax({
			// مسار معالجة الطلبات[cite: 3]
			url: base + 'process.php',
			// نوع الطلب POST[cite: 3]
			type: 'POST',
			// نوع الاستجابة المتوقع JSON[cite: 3]
			dataType: 'json',
			// بيانات الطلب متضمنة الإجراء ومعرف العنصر والإيموجي[cite: 3]
			data: {
				action: 'announce_news_react',
				news_id: newsId,
				emoji: emoji
			}
		// معالجة الاستجابة الناجحة للطلب[cite: 3]
		}).done(function(res) {
			// إذا نجحت العملية على الخادم يتم تحديث الإحصاءات وإغلاق المنتقي[cite: 3]
			if (res && res.ret === 1) {
				// إعادة رسم الإحصاءات والتفاعلات المحدثة[cite: 3]
				renderStats(res, which);
				// إغلاق منتقي الإيموجي بعد إرسال التفاعل[cite: 3]
				setPickerOpen(false, which);
			// نهاية شرط نجاح الاستجابة[cite: 3]
			}
		// نهاية معالج done لطلب التفاعل[cite: 3]
		});
	// نهاية دالة sendReact[cite: 3]
	}

	// دالة لعرض إحصاءات المشاهدات وشارات التفاعلات وتحديث أزرار المنتقي[cite: 3]
	function renderStats(payload, which) {
		// تحديد ما إذا كان العرض يخص نافذة الهدايا[cite: 3]
		var isGift = which === 'gift';
		// جلب حاوية الإحصاءات المناسبة لنافذة الهدايا أو الأخبار[cite: 3]
		var box = document.getElementById(isGift ? 'drop_gift_modal_stats' : 'drop_news_modal_stats');
		// الخروج إذا لم تكن الحاوية موجودة[cite: 3]
		if (!box) return;
		// تحديث الكائن المخزن لآخر إحصاءات حسب النوع[cite: 3]
		if (isGift) giftLastStats = payload || giftLastStats;
		else lastStats = payload || lastStats;
		// الحصول على مرجع الإحصاءات المحدث[cite: 3]
		var st = isGift ? giftLastStats : lastStats;
		// تحويل عدد المشاهدات إلى رقم صحيح أو 0 كافتراضي[cite: 3]
		var views = st && st.views != null ? parseInt(st.views, 10) : 0;
		// ضبط عدد المشاهدات إلى 0 إذا كان NaN[cite: 3]
		if (isNaN(views)) views = 0;
		// استخراج قاموس التفاعلات أو استخدام كائن فارغ كافتراضي[cite: 3]
		var reactions = (st && st.reactions && typeof st.reactions === 'object') ? st.reactions : {};
		// استخراج إيموجي المستخدم الحالي إن وُجد[cite: 3]
		var my = st && st.my_emoji ? String(st.my_emoji) : '';
		// تحديد معرف زر الإضافة الخاص بالنافذة[cite: 3]
		var addId = isGift ? 'drop_gift_add_btn' : 'drop_news_add_btn';
		// تحديد محدد أزرار الإيموجي داخل منتقي النافذة[cite: 3]
		var pickerSel = isGift ? '#drop_gift_modal_picker .drop-news-emoji' : '#drop_news_modal_picker .drop-news-emoji';

		// بدء بناء HTML الخاص بالإحصاءات بإضافة عداد المشاهدات[cite: 3]
		var html = '<span class="drop-news-modal__stat" title="Views">👁 ' + views + '</span>';
		// المرور على جميع الإيموجيات المعتمدة لإضافة شريحة لكل إيموجي له عدد أكبر من الصفر[cite: 3]
		emojis.forEach(function(e) {
			// تحويل عدد التفاعلات لهذا الإيموجي إلى رقم صحيح[cite: 3]
			var n = parseInt(reactions[e], 10) || 0;
			// إضافة زر شريحة التفاعل إذا كان العدد أكبر من 0[cite: 3]
			if (n > 0) {
				// إلحاق زر الشريحة مع تمييز تفاعل المستخدم الحالي بفئة is-mine[cite: 3]
				html += '<button type="button" class="drop-news-react-chip' + (my === e ? ' is-mine' : '') + '" data-emoji="' + e + '">' + e + ' ' + n + '</button>';
			// نهاية شرط ظهور شريحة التفاعل[cite: 3]
			}
		// نهاية حلقة الإيموجيات[cite: 3]
		});
		// إلحاق زر '+' لإضافة تفاعل جديد[cite: 3]
		html += '<button type="button" class="drop-news-add-btn" id="' + addId + '" title="Add reaction" aria-label="Add reaction">+</button>';
		// حقن HTML الناتج داخل حاوية الإحصاءات[cite: 3]
		box.innerHTML = html;

		// جلب جميع أزرار الإيموجي داخل المنتقي لتحديث حالة التفعيل[cite: 3]
		var btns = document.querySelectorAll(pickerSel);
		// المرور على أزرار المنتقي وتمييز الإيموجي المختار من قبل المستخدم[cite: 3]
		for (var i = 0; i < btns.length; i++) {
			// الحصول على الزر الحالي[cite: 3]
			var b = btns[i];
			// إضافة is-active إذا طابق إيموجي المستخدم أو إزالتها في غير ذلك[cite: 3]
			if (b.getAttribute('data-emoji') === my) b.classList.add('is-active');
			else b.classList.remove('is-active');
		// نهاية حلقة أزرار المنتقي[cite: 3]
		}
		// تحديث نص تلميح مكافأة التفاعل إذا كانت النافذة خاصة بالهدايا[cite: 3]
		if (isGift) updateGiftReactHint();
	// نهاية دالة renderStats[cite: 3]
	}

	// دالة لجلب إحصاءات وتفاعلات عنصر الأخبار من load.php[cite: 3]
	function fetchNewsDetails(item, countView) {
		// الخروج إذا كان العنصر أو معرفه فارغًا أو لم تتوفر jQuery[cite: 3]
		if (!item || !item.id || !window.jQuery) return;
		// تحديد المسار الأساسي للتطبيق[cite: 3]
		var base = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/');
		// تعليق توضيحي في الكود الأصلي: الإحصاءات والتفاعلات فقط مع بقاء جسم المقال كمقتطف قصير والنص الكامل عبر الرابط الخارجي[cite: 3]
		window.jQuery.ajax({
			// مسار تحميل البيانات[cite: 3]
			url: base + 'load.php',
			// نوع الطلب POST[cite: 3]
			type: 'POST',
			// نوع الاستجابة JSON[cite: 3]
			dataType: 'json',
			// بيانات الاستعلام عن إحصاءات وتفاعلات الخبر[cite: 3]
			data: {
				data: 'announce_news',
				news_id: item.id,
				count_view: countView ? 1 : 0,
				with_body: 0,
				link: '',
				summary: ''
			}
		// معالجة الاستجابة الناجحة لطلب إحصاءات الأخبار[cite: 3]
		}).done(function(res) {
			// تحديث واجهة الإحصاءات عند نجاح الاستجابة[cite: 3]
			if (res && res.ret === 1) renderStats(res, 'news');
		// نهاية معالج done لطلب تفاصيل الأخبار[cite: 3]
		});
	// نهاية دالة fetchNewsDetails[cite: 3]
	}

	// دالة لجلب إحصاءات وتفاعلات عنصر الهدية من load.php[cite: 3]
	function fetchGiftReactStats(item, countView) {
		// الخروج إذا كان العنصر أو معرفه غير موجود أو لم تتوفر jQuery[cite: 3]
		if (!item || !item.id || !window.jQuery) return;
		// تحديد المسار الأساسي للتطبيق[cite: 3]
		var base = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/');
		// إرسال طلب AJAX إلى load.php لجلب إحصاءات وتفاعلات الهدية[cite: 3]
		window.jQuery.ajax({
			// مسار تحميل البيانات[cite: 3]
			url: base + 'load.php',
			// نوع الطلب POST[cite: 3]
			type: 'POST',
			// نوع الاستجابة JSON[cite: 3]
			dataType: 'json',
			// بيانات الطلب الخاصة بالعنصر[cite: 3]
			data: {
				data: 'announce_news',
				news_id: item.id,
				count_view: countView ? 1 : 0,
				with_body: 0,
				link: '',
				summary: ''
			}
		// معالجة الاستجابة الناجحة لطلب إحصاءات الهدية[cite: 3]
		}).done(function(res) {
			// تحديث واجهة الإحصاءات الخاصة بالهدايا عند نجاح الطلب[cite: 3]
			if (res && res.ret === 1) renderStats(res, 'gift');
		// نهاية معالج done لطلب إحصاءات الهدايا[cite: 3]
		});
	// نهاية دالة fetchGiftReactStats[cite: 3]
	}

	// دالة لفتح نافذة الأخبار وتعبئة بياناتها وجلب إحصاءاتها[cite: 3]
	function openNewsModal(item) {
		// الخروج إذا كان العنصر أو نافذة الأخبار غير موجودة[cite: 3]
		if (!item || !modal) return;
		// التحقق مما إذا كان العنصر مقالًا إخباريًا له رابط[cite: 3]
		var isArticle = item.type === 'news' && !!item.link;
		// التحقق مما إذا كان العنصر ترويجيًا قابلًا للفتح[cite: 3]
		var isPromo = !!item.openable;
		// الخروج إذا لم يكن مقالًا ولا عرضًا ترويجيًا قابلًا للفتح[cite: 3]
		if (!isArticle && !isPromo) return;
		// جلب عنصر عنوان نافذة الأخبار[cite: 3]
		var titleEl = document.getElementById('drop_news_modal_title');
		// اختيار عنوان النافذة المخصص إن وُجد وإلا استخدام عنوان العنصر[cite: 3]
		var title = item.modal_title || item.title || '';
		// تعيين نص العنوان في النافذة[cite: 3]
		if (titleEl) titleEl.textContent = title;
		// تحديث أيقونة رأس النافذة حسب كون العنصر ترويجيًا أم لا[cite: 3]
		setNewsHeadIcon(isPromo);
		// تعيين نص الجسم حسب نوع العنصر (ترويجي أو معاينة مقال)[cite: 3]
		if (isPromo) {
			// عرض النص الترويجي الكامل أو الملخص أو العنوان في وضع promo[cite: 3]
			setNewsBodyText(item.body || item.summary || title, 'promo');
		// في حالة المقال الإخباري يتم عرض الملخص/المقتطف فقط[cite: 3]
		} else {
			// قراءة ملخص المقال[cite: 3]
			var teaser = item.summary || '';
			// استخدام نص تلميح مترجم إذا لم يتوفر ملخص[cite: 3]
			if (!teaser) teaser = dl('news.open_full_hint', 'Tap Read full article for the complete story.');
			// تعيين نص المعاينة في وضع article[cite: 3]
			setNewsBodyText(teaser, 'article');
		// نهاية شرط تعيين نص الجسم[cite: 3]
		}
		// جلب رابط قراءة المقال كاملًا داخل نافذة الأخبار[cite: 3]
		var a = document.getElementById('drop_news_modal_link');
		// ضبط رابط وزر قراءة المقال كاملًا إذا كان العنصر موجودًا[cite: 3]
		if (a) {
			// تعيين عنوان URL للرابط[cite: 3]
			a.href = item.link || '#';
			// إظهار الرابط فقط عندما يكون مقالًا إخباريًا وله رابط صالح[cite: 3]
			a.style.display = isArticle && item.link ? 'inline-block' : 'none';
			// تعيين نص الرابط المترجم أو الافتراضي[cite: 3]
			a.textContent = dl('news.read_full', 'Read full article');
		// نهاية شرط إعداد رابط المقال[cite: 3]
		}
		// إغلاق منتقي الإيموجي عند فتح النافذة[cite: 3]
		setPickerOpen(false, 'news');
		// تهيئة عرض الإحصاءات بقيم مبدئية لحين وصول استجابة الخادم[cite: 3]
		renderStats({ views: 0, reactions: {}, my_emoji: '' }, 'news');
		// إظهار نافذة الأخبار بإضافة الفئة is-open[cite: 3]
		modal.classList.add('is-open');
		// تحديث سمة aria-hidden لتوضيح أن النافذة ظاهرة[cite: 3]
		modal.setAttribute('aria-hidden', 'false');
		// حفظ معرف العنصر الحالي على النافذة لاستخدامه في التفاعلات[cite: 3]
		modal.setAttribute('data-news-id', item.id || '');
		// جلب تفاصيل/إحصاءات الخبر واحتساب مشاهدة جديدة[cite: 3]
		fetchNewsDetails(item, true);
	// نهاية دالة openNewsModal[cite: 3]
	}

	// دالة لإغلاق نافذة الأخبار وإعادة ضبط حالتها[cite: 3]
	function closeNewsModal() {
		// الخروج إذا لم تكن نافذة الأخبار موجودة[cite: 3]
		if (!modal) return;
		// إزالة الفئة is-open لإخفاء النافذة[cite: 3]
		modal.classList.remove('is-open');
		// تحديث سمة aria-hidden إلى true[cite: 3]
		modal.setAttribute('aria-hidden', 'true');
		// استعادة أيقونة رأس النافذة الافتراضية[cite: 3]
		setNewsHeadIcon(false);
		// إغلاق منتقي الإيموجي الخاص بنافذة الأخبار[cite: 3]
		setPickerOpen(false, 'news');
	// نهاية دالة closeNewsModal[cite: 3]
	}

	// دالة لتعبئة قائمة المكافآت والمزايا داخل نافذة الهدايا[cite: 3]
	function fillGiftRewards(item) {
		// جلب عنصر قائمة المكافآت داخل نافذة الهدايا[cite: 3]
		var box = document.getElementById('drop_gift_modal_rewards');
		// الخروج إذا لم يكن عنصر القائمة موجودًا[cite: 3]
		if (!box) return;
		// مصفوفة لتجميع أسطر وصف المكافآت[cite: 3]
		var lines = [];
		// استخراج كائن المكافآت rewards من العنصر إن وُجد[cite: 3]
		var r = item && item.rewards ? item.rewards : null;
		// التحقق من وجود قيم للمبلغ أو التسمية القيمية للمكافأة[cite: 3]
		if (r && (r.coin_min_s || r.coin_min != null || r.value_label)) {
			// تحديد رمز العملة/التوكن بأحرف كبيرة[cite: 3]
			var token = (r.token || (typeof KONG_TOKEN !== 'undefined' ? String(KONG_TOKEN) : '')).toString().toUpperCase();
			// استخراج الحد الأدنى للمبلغ كنص[cite: 3]
			var minS = r.coin_min_s ? String(r.coin_min_s) : (r.coin_min != null ? String(r.coin_min) : '');
			// استخراج الحد الأقصى للمبلغ كنص أو مساواته بالحد الأدنى[cite: 3]
			var maxS = r.coin_max_s ? String(r.coin_max_s) : (r.coin_max != null ? String(r.coin_max) : minS);
			// إذا وُجد حد أدنى غير فارغ يتم تنسيق المبلغ الثابت أو العشوائي[cite: 3]
			if (minS !== '') {
				// إذا كان المبلغ ثابتًا (الحد الأقصى فارغ أو مساوٍ للحد الأدنى)[cite: 3]
				if (maxS === '' || maxS === minS) {
					// جلب قالب المبلغ الثابت المترجم أو الافتراضي[cite: 3]
					var amtFixed = dl('gift.campaign.reward_amount_fixed', 'Amount: {AMOUNT} {TOKEN_UPPER}');
					// استبدال العناصر النائبة وإضافة السطر إلى القائمة[cite: 3]
					lines.push(amtFixed
						.replace(/\{AMOUNT\}/g, minS)
						.replace(/\{TOKEN_UPPER\}/g, token));
				// إذا كان المبلغ يتراوح بين حد أدنى وحد أقصى[cite: 3]
				} else {
					// جلب قالب النطاق العشوائي المترجم أو الافتراضي[cite: 3]
					var amtTpl = dl('gift.campaign.reward_amount', 'Random amount: {MIN} – {MAX} {TOKEN_UPPER}');
					// استبدال العناصر النائبة بجميع أشكالها وإضافة السطر إلى القائمة[cite: 3]
					lines.push(amtTpl
						.replace(/\{MIN\}/g, minS)
						.replace(/\{MAX\}/g, maxS)
						.replace(/\{TOKEN_UPPER\}/g, token)
						.replace(/\$\{MIN\}/g, minS)
						.replace(/\$\{MAX\}/g, maxS));
				// نهاية شرط المبلغ الثابت مقابل النطاق[cite: 3]
				}
			// في حال عدم وجود minS ووجود value_label يتم إضافتها مباشرة[cite: 3]
			} else if (r.value_label) {
				// إضافة تسمية القيمة إلى القائمة[cite: 3]
				lines.push(String(r.value_label));
			// نهاية شرط عرض قيمة المكافأة[cite: 3]
			}
		// نهاية شرط وجود بيانات المبلغ[cite: 3]
		}
		// إضافة سطر اللفات المجانية إذا كانت أكبر من الصفر مع توفر قيمة عملة[cite: 3]
		if (r && r.free_spins > 0 && (r.coin_min_s || r.coin_min != null)) {
			// إضافة وصف اللفات المجانية بصيغة المفرد أو الجمع[cite: 3]
			lines.push(String(r.free_spins) + ' Free ' + (Number(r.free_spins) === 1 ? 'Spin' : 'Spins'));
		// نهاية شرط اللفات المجانية[cite: 3]
		}
		// إضافة سطر تعزيز الرهان wager_boost إذا كان متوفرًا[cite: 3]
		if (r && r.wager_boost) {
			// تنسيق نص تعزيز الرهان بالنسبة المئوية وعدد الساعات وإضافته[cite: 3]
			lines.push(dl('gift.campaign.reward_wager_boost', 'Wagered boost: +{PCT}% for {HOURS}h')
				.replace(/\{PCT\}/g, String(r.wager_boost.percent))
				.replace(/\{HOURS\}/g, String(r.wager_boost.hours)));
		// نهاية شرط تعزيز الرهان[cite: 3]
		}
		// إضافة سطر مضاعف الصنبور faucet_multiplier إذا كان متوفرًا[cite: 3]
		if (r && r.faucet_multiplier) {
			// تنسيق نص مضاعف الصنبور بالنسبة المئوية وعدد الساعات وإضافته[cite: 3]
			lines.push(dl('gift.campaign.reward_faucet_multi', 'Faucet multiplier: +{PCT}% for {HOURS}h')
				.replace(/\{PCT\}/g, String(r.faucet_multiplier.percent))
				.replace(/\{HOURS\}/g, String(r.faucet_multiplier.hours)));
		// نهاية شرط مضاعف الصنبور[cite: 3]
		}
		// إضافة سطر تعزيز الاستبيانات survey_boost إذا كان متوفرًا[cite: 3]
		if (r && r.survey_boost) {
			// تنسيق نص تعزيز الاستبيانات بالنسبة المئوية وعدد الساعات وإضافته[cite: 3]
			lines.push(dl('gift.campaign.reward_survey_boost', 'Survey boost: +{PCT}% for {HOURS}h')
				.replace(/\{PCT\}/g, String(r.survey_boost.percent))
				.replace(/\{HOURS\}/g, String(r.survey_boost.hours)));
		// نهاية شرط تعزيز الاستبيانات[cite: 3]
		}
		// إضافة سطر مكافأة التفاعل الإضافية بنسبة 5% قبل المطالبة[cite: 3]
		lines.push(dl('gift.campaign.reward_react_bonus', 'Reaction bonus: +{PCT}% coin if you react before claim')
			.replace(/\{PCT\}/g, '5'));
		// إذا لم تتكون أي أسطر من المكافآت ووجد summary في العنصر يتم تقسيمه إلى أسطر[cite: 3]
		if (!lines.length && item && item.summary) {
			// تقسيم الملخص حسب السطر الجديد وإضافة الأسطر غير الفارغة[cite: 3]
			String(item.summary).split('\n').forEach(function(line) {
				// إضافة السطر بعد إزالة المسافات الزائدة إذا لم يكن فارغًا[cite: 3]
				if (String(line).trim()) lines.push(String(line).trim());
			// نهاية حلقة أسطر الملخص[cite: 3]
			});
		// نهاية شرط الملخص البديل[cite: 3]
		}
		// تحويل مصفوفة الأسطر إلى عناصر قائمة <li> وحقنها في الحاوية[cite: 3]
		box.innerHTML = lines.map(function(t) { return '<li>' + t + '</li>'; }).join('');
	// نهاية دالة fillGiftRewards[cite: 3]
	}

	// دالة لتحديث نص التلميح الخاص بمكافأة التفاعل داخل نافذة الهدايا[cite: 3]
	function updateGiftReactHint() {
		// جلب عنصر التلميح داخل نافذة الهدايا[cite: 3]
		var hint = document.getElementById('drop_gift_modal_hint');
		// الخروج إذا لم يكن عنصر التلميح موجودًا[cite: 3]
		if (!hint) return;
		// التحقق مما إذا كان المستخدم قد سجل تفاعلًا سابقًا[cite: 3]
		var my = giftLastStats && giftLastStats.my_emoji ? String(giftLastStats.my_emoji) : '';
		// إذا تفاعل المستخدم يتم عرض رسالة تفعيل المكافأة وإضافة الفئة is-active[cite: 3]
		if (my) {
			// تعيين نص تفيد بأن التفاعل نشط وسيزيد المكافأة بنسبة 5%[cite: 3]
			hint.textContent = dl(
				'gift.campaign.react_bonus_active',
				'You reacted — claim gets +{PCT}% more coin.'
			).replace(/\{PCT\}/g, '5');
			// تمييز التلميح كنشط[cite: 3]
			hint.classList.add('is-active');
		// إذا لم يتفاعل المستخدم بعد يتم عرض رسالة التحفيز للتفاعل وإزالة is-active[cite: 3]
		} else {
			// تعيين نص يحث المستخدم على اختيار تفاعل قبل المطالبة للحصول على +5%[cite: 3]
			hint.textContent = dl(
				'gift.campaign.react_bonus_hint',
				'Tap a reaction below before claiming to get +{PCT}% more coin.'
			).replace(/\{PCT\}/g, '5');
			// إزالة فئة النشاط من التلميح[cite: 3]
			hint.classList.remove('is-active');
		// نهاية شرط حالة التفاعل[cite: 3]
		}
	// نهاية دالة updateGiftReactHint[cite: 3]
	}

	// دالة لفتح نافذة الهدايا وتعبئة بياناتها وجلب إحصاءاتها[cite: 3]
	function openGiftModal(item) {
		// التحقق من صحة العنصر كهدية ذات campaign_id ومن وجود نافذة الهدايا[cite: 3]
		if (!item || item.type !== 'gift' || !item.campaign_id || !giftModal) return;
		// تعيين عنوان نافذة الهدايا المترجم أو الافتراضي[cite: 3]
		document.getElementById('drop_gift_modal_title').textContent =
			dl('gift.campaign.modal_title', 'Your gift');
		// تعبئة قائمة مكافآت الهدية[cite: 3]
		fillGiftRewards(item);
		// تصفير حالة الإحصاءات السابقة للهدية قبل جلب الجديدة[cite: 3]
		giftLastStats = { views: 0, reactions: {}, my_emoji: '' };
		// تحديث تلميح التفاعل بناءً على الحالة المصفرة[cite: 3]
		updateGiftReactHint();
		// جلب زر/رابط فتح صفحة الهدايا داخل النافذة[cite: 3]
		var openBtn = document.getElementById('drop_gift_modal_open');
		// إعداد نص ورابط صفحة الهدايا مع رمز الهدية إن وُجد[cite: 3]
		if (openBtn) {
			// تحديد المسار الأساسي للتطبيق[cite: 3]
			var base = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/');
			// استخراج رمز الهدية gift_code إن وُجد[cite: 3]
			var code = item.gift_code ? String(item.gift_code) : '';
			// تعيين نص الزر المترجم أو الافتراضي[cite: 3]
			openBtn.textContent = dl('gift.campaign.open_gifts', 'Open gifts page');
			// بناء الرابط إلى gifts.php وإلحاق معامل code المشفر إن وُجد[cite: 3]
			openBtn.href = base + 'gifts.php' + (code ? ('?code=' + encodeURIComponent(code)) : '');
		// نهاية شرط إعداد زر صفحة الهدايا[cite: 3]
		}
		// إغلاق منتقي الإيموجي الخاص بنافذة الهدايا[cite: 3]
		setPickerOpen(false, 'gift');
		// عرض إحصاءات ابتدائية صفرية لنافذة الهدايا[cite: 3]
		renderStats({ views: 0, reactions: {}, my_emoji: '' }, 'gift');
		// إظهار نافذة الهدايا بإضافة الفئة is-open[cite: 3]
		giftModal.classList.add('is-open');
		// ضبط سمة aria-hidden إلى false[cite: 3]
		giftModal.setAttribute('aria-hidden', 'false');
		// حفظ معرف العنصر على نافذة الهدايا[cite: 3]
		giftModal.setAttribute('data-news-id', item.id || '');
		// حفظ معرف الحملة على نافذة الهدايا[cite: 3]
		giftModal.setAttribute('data-campaign-id', String(item.campaign_id));
		// جلب إحصاءات وتفاعلات الهدية واحتساب مشاهدة جديدة[cite: 3]
		fetchGiftReactStats(item, true);
	// نهاية دالة openGiftModal[cite: 3]
	}

	// دالة لإغلاق نافذة الهدايا وإغلاق المنتقي المرتبط بها[cite: 3]
	function closeGiftModal() {
		// الخروج إذا لم تكن نافذة الهدايا موجودة[cite: 3]
		if (!giftModal) return;
		// إزالة الفئة is-open لإخفاء نافذة الهدايا[cite: 3]
		giftModal.classList.remove('is-open');
		// تحديث سمة aria-hidden إلى true[cite: 3]
		giftModal.setAttribute('aria-hidden', 'true');
		// إغلاق منتقي الإيموجي الخاص بنافذة الهدايا[cite: 3]
		setPickerOpen(false, 'gift');
	// نهاية دالة closeGiftModal[cite: 3]
	}

	// ربط مستمع النقر على شريط الإعلانات لفتح النافذة أو الإجراء المناسب للعنصر الحالي[cite: 3]
	if (bar) {
		// تسجيل مستمع حدث النقر على الشريط[cite: 3]
		bar.addEventListener('click', function() {
			// الحصول على العنصر الحالي المعروض[cite: 3]
			var item = currentItem();
			// الخروج إذا لم يكن هناك عنصر حالي[cite: 3]
			if (!item) return;
			// تنفيذ دالة ترحيل FBI إذا كان هذا هو الإجراء المطلوب للعنصر[cite: 3]
			if (item.action === 'fbi_migration') {
				// استدعاء الدالة العامة DropOpenFbiMigration إذا كانت دالة[cite: 3]
				if (typeof window.DropOpenFbiMigration === 'function') {
					// استدعاء DropOpenFbiMigration[cite: 3]
					window.DropOpenFbiMigration();
				// نهاية شرط استدعاء DropOpenFbiMigration[cite: 3]
				}
				// الخروج بعد معالجة إجراء fbi_migration[cite: 3]
				return;
			// نهاية شرط fbi_migration[cite: 3]
			}
			// فتح نافذة الهدايا إذا كان العنصر هدية وله campaign_id[cite: 3]
			if (item.type === 'gift' && item.campaign_id) {
				// استدعاء openGiftModal[cite: 3]
				openGiftModal(item);
			// فتح نافذة الأخبار إذا كان العنصر خبرًا وله رابط[cite: 3]
			} else if (item.type === 'news' && item.link) {
				// استدعاء openNewsModal[cite: 3]
				openNewsModal(item);
			// فتح نافذة الأخبار إذا كان العنصر يحمل خاصية openable[cite: 3]
			} else if (item.openable) {
				// استدعاء openNewsModal[cite: 3]
				openNewsModal(item);
			// نهاية شروط فتح النوافذ عند النقر على الشريط[cite: 3]
			}
		// نهاية مستمع النقر على الشريط[cite: 3]
		});
	// نهاية شرط وجود الشريط bar[cite: 3]
	}

	// ربط مستمع النقر داخل نافذة الأخبار للإغلاق وفتح المنتقي وإرسال التفاعلات[cite: 3]
	if (modal) {
		// تسجيل مستمع حدث النقر على نافذة الأخبار[cite: 3]
		modal.addEventListener('click', function(ev) {
			// الحصول على الهدف الفعلي للنقرة[cite: 3]
			var t = ev.target;
			// إغلاق نافذة الأخبار إذا كان العنصر المنقور يحمل data-drop-news-close="1"[cite: 3]
			if (t && t.getAttribute && t.getAttribute('data-drop-news-close') === '1') {
				// استدعاء closeNewsModal والخروج[cite: 3]
				closeNewsModal();
				return;
			// نهاية شرط زر الإغلاق[cite: 3]
			}
			// التحقق مما إذا تم النقر على زر الإضافة #drop_news_add_btn[cite: 3]
			var addBtn = t.closest ? t.closest('#drop_news_add_btn') : null;
			// عكس حالة فتح/إغلاق منتقي الأخبار والخروج[cite: 3]
			if (addBtn) {
				// تبديل حالة is-open للمنتقي[cite: 3]
				setPickerOpen(!(picker && picker.classList.contains('is-open')), 'news');
				return;
			// نهاية شرط زر الإضافة[cite: 3]
			}
			// التحقق مما إذا تم النقر على شريحة تفاعل قائمة .drop-news-react-chip[cite: 3]
			var chip = t.closest ? t.closest('.drop-news-react-chip') : null;
			// إرسال التفاعل المرتبط بالشريحة والخروج[cite: 3]
			if (chip) {
				// استدعاء sendReact بالإيموجي الموجود في data-emoji[cite: 3]
				sendReact(chip.getAttribute('data-emoji'), 'news');
				return;
			// نهاية شرط شريحة التفاعل[cite: 3]
			}
			// التحقق مما إذا تم النقر على زر إيموجي داخل المنتقي .drop-news-emoji[cite: 3]
			var emojiBtn = t.closest ? t.closest('.drop-news-emoji') : null;
			// إرسال التفاعل المرتبط بزر الإيموجي[cite: 3]
			if (emojiBtn) {
				// استدعاء sendReact بالإيموجي الموجود في data-emoji[cite: 3]
				sendReact(emojiBtn.getAttribute('data-emoji'), 'news');
			// نهاية شرط زر الإيموجي[cite: 3]
			}
		// نهاية مستمع النقر على نافذة الأخبار[cite: 3]
		});
	// نهاية شرط وجود نافذة الأخبار modal[cite: 3]
	}

	// ربط مستمع النقر داخل نافذة الهدايا للإغلاق وفتح المنتقي وإرسال التفاعلات[cite: 3]
	if (giftModal) {
		// تسجيل مستمع حدث النقر على نافذة الهدايا[cite: 3]
		giftModal.addEventListener('click', function(ev) {
			// الحصول على الهدف الفعلي للنقرة[cite: 3]
			var t = ev.target;
			// إغلاق نافذة الهدايا إذا كان العنصر المنقور يحمل data-drop-gift-close="1"[cite: 3]
			if (t && t.getAttribute && t.getAttribute('data-drop-gift-close') === '1') {
				// استدعاء closeGiftModal والخروج[cite: 3]
				closeGiftModal();
				return;
			// نهاية شرط زر الإغلاق[cite: 3]
			}
			// التحقق مما إذا تم النقر على زر الإضافة #drop_gift_add_btn[cite: 3]
			var addBtn = t.closest ? t.closest('#drop_gift_add_btn') : null;
			// عكس حالة فتح/إغلاق منتقي الهدايا والخروج[cite: 3]
			if (addBtn) {
				// تبديل حالة is-open لمنتقي الهدايا[cite: 3]
				setPickerOpen(!(giftPicker && giftPicker.classList.contains('is-open')), 'gift');
				return;
			// نهاية شرط زر الإضافة[cite: 3]
			}
			// التحقق مما إذا تم النقر على شريحة تفاعل قائمة .drop-news-react-chip[cite: 3]
			var chip = t.closest ? t.closest('.drop-news-react-chip') : null;
			// إرسال التفاعل المرتبط بالشريحة لنافذة الهدايا والخروج[cite: 3]
			if (chip) {
				// استدعاء sendReact بالإيموجي المختار[cite: 3]
				sendReact(chip.getAttribute('data-emoji'), 'gift');
				return;
			// نهاية شرط شريحة التفاعل[cite: 3]
			}
			// التحقق مما إذا تم النقر على زر إيموجي داخل منتقي الهدايا .drop-news-emoji[cite: 3]
			var emojiBtn = t.closest ? t.closest('.drop-news-emoji') : null;
			// إرسال التفاعل المرتبط بزر الإيموجي لنافذة الهدايا[cite: 3]
			if (emojiBtn) {
				// استدعاء sendReact بالإيموجي المختار[cite: 3]
				sendReact(emojiBtn.getAttribute('data-emoji'), 'gift');
			// نهاية شرط زر الإيموجي[cite: 3]
			}
		// نهاية مستمع النقر على نافذة الهدايا[cite: 3]
		});
	// نهاية شرط وجود نافذة الهدايا giftModal[cite: 3]
	}

	// إضافة مستمع على مستوى المستند لإغلاق النوافذ المفتوحة عند الضغط على مفتاح Escape[cite: 3]
	document.addEventListener('keydown', function(ev) {
		// تجاهل أي مفتاح غير مفتاح 'Escape'[cite: 3]
		if (ev.key !== 'Escape') return;
		// إغلاق نافذة الأخبار إذا كانت مفتوحة حاليًا[cite: 3]
		if (modal && modal.classList.contains('is-open')) closeNewsModal();
		// إغلاق نافذة الهدايا إذا كانت مفتوحة حاليًا[cite: 3]
		if (giftModal && giftModal.classList.contains('is-open')) closeGiftModal();
	// نهاية مستمع لوحة المفاتيح[cite: 3]
	});

	// دالة لبدء التدوير التلقائي للرسائل في الشريط الإعلاني كل 5.5 ثوانٍ[cite: 3]
	function startRotate() {
		// الخروج إذا كان عدد الرسائل أقل من 2 أو لم يكن عنصر النص موجودًا[cite: 3]
		if (msgs.length < 2 || !el) return;
		// تشغيل مؤقت متكرر كل 5500 مللي ثانية للانتقال إلى الرسالة التالية[cite: 3]
		setInterval(function() {
			// تحديث الفهرس بشكل دائري باستخدام باقي القسمة على طول المصفوفة[cite: 3]
			idx = (idx + 1) % msgs.length;
			// عرض الرسالة الجديدة مع تأثير التلاشي[cite: 3]
			renderTicker(msgs[idx], true);
		// نهاية دالة الفاصل الزمني[cite: 3]
		}, 5500);
	// نهاية دالة startRotate[cite: 3]
	}

	// عرض الرسالة الأولى فورًا دون تأثير تلاشي[cite: 3]
	renderTicker(msgs[0], false);
	// بدء التدوير التلقائي بعد اكتمال تحميل DOM إذا كان لا يزال قيد التحميل، أو تشغيله مباشرة[cite: 3]
	if (document.readyState === 'loading') {
		// انتظار حدث DOMContentLoaded قبل استدعاء startRotate[cite: 3]
		document.addEventListener('DOMContentLoaded', startRotate);
	// إذا كان DOM جاهزًا بالفعل يتم استدعاء startRotate فورًا[cite: 3]
	} else {
		// استدعاء startRotate مباشرة[cite: 3]
		startRotate();
	// نهاية شرط جاهزية المستند[cite: 3]
	}
// نهاية الدالة المجهولة وتنفيذها فورًا[cite: 3]
})();