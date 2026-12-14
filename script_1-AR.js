// تغليف الكود داخل دالة تُنفّذ فورياً (IIFE) وتستقبل مكتبة jQuery كمعامل ($)
// الهدف: عزل المتغيرات عن النطاق العام (Global Scope) وتجنب تعارض الرمز $ مع مكتبات أخرى
(function($) {
	// تفعيل الوضع الصارم في جافاسكربت لاكتشاف الأخطاء الشائعة ومنع الممارسات غير الآمنة
	'use strict';

	// كائن لتخزين إعدادات اختصارات لوحة المفاتيح لكل لعبة بشكل منفصل (مفتاح اللعبة: كائن الإعدادات)
	var profiles = {};

	/**
	 * دالة لتحديد مفتاح اللعبة النشطة حالياً بناءً على عنوان الصفحة (URL Hash)
	 */
	function activeGameKey() {
		// قراءة الجزء الذي يلي علامة # في الرابط وإزالة علامة # من البداية
		var hash = String(window.location.hash || '').replace(/^#/, '');
		// إذا كان الرابط فارغاً أو يشير إلى multiply أو dice، نُرجع اسم اللعبة الافتراضي 'double_your_btc'
		if (!hash || hash === 'multiply' || hash === 'dice') return 'double_your_btc';
		// غير ذلك، نُرجع اسم اللعبة الموجود في الهاش كما هو
		return hash;
	}

	/**
	 * دالة للتحقق مما إذا كان العنصر الذي يقف عليه المؤشر هو حقل إدخال قيمة الرهان (Stake Input)
	 */
	function isStakeInput(el) {
		// إذا لم يكن هناك عنصر أو لم يكن من نوع <input> نُرجع false
		if (!el || el.tagName !== 'INPUT') return false;
		// السماح فقط لحقول النصوص أو الأرقام أو التي لم يُحدد نوعها (رفض checkbox أو button مثلاً)
		if (el.type && el.type !== 'text' && el.type !== 'number' && el.type !== '') return false;
		// تحويل العنصر إلى كائن jQuery لسهولة التعامل معه
		var $el = $(el);
		// إذا كان الحقل يحمل الكلاس drop-kb-stake أو السمة data-drop-kb-stake نُرجع true فوراً
		if ($el.hasClass('drop-kb-stake') || $el.data('dropKbStake')) return true;
		// جلب معرّف العنصر (id) وتحويله لنص
		var id = String(el.id || '');
		// التحقق بواسطة تعبير نمطي (Regex) أو أسماء محددة مما إذا كان الـ id خاصاً بحقل الرهان
		return /(_stake|_bet_amount|autobet_base_bet)$/.test(id)
			|| id === 'double_your_btc_stake'
			|| id === 'limbo_stake'
			|| id === 'autobet_base_bet'
			|| id === 'chicken_bet_amount';
	}

	/**
	 * دالة مساعدة للنقر برمجياً على زر محدد بشرط أن يكون موجوداً ومفعّلاً وظاهراً في الصفحة
	 */
	function clickIfEnabled(sel) {
		// البحث عن العنصر باستخدام المحدد (Selector)
		var $b = $(sel);
		// إذا لم يُعثر على العنصر، أو كان معطلاً (disabled)، أو مخفياً، نُرجع false ولا ننقر
		if (!$b.length || $b.is(':disabled') || !$b.is(':visible')) return false;
		// تنفيذ حدث النقر على الزر
		$b.trigger('click');
		// إرجاع true للدلالة على نجاح النقر
		return true;
	}

	/**
	 * دالة لتحويل النص المالي/الرقمي إلى رقم عشري (Float) مع إزالة الفواصل
	 */
	function parseAmt(v) {
		// إزالة أي فواصل (,) من النص ثم تحويله لرقم عشري، وإذا فشل التحويل نُرجع 0
		return parseFloat(String(v).replace(/,/g, '')) || 0;
	}

	// مصفوفة تحتوي على جدول الاختصارات الافتراضي الذي يظهر في نافذة المساعدة
	var DEFAULT_HELP = [
		['A', 'Halve bet amount'],   // تقسيم قيمة الرهان على 2
		['S', 'Double bet amount'],  // مضاعفة قيمة الرهان × 2
		['D', 'Min bet amount'],     // تعيين الحد الأدنى للرهان
		['F', 'Max bet amount'],     // تعيين الحد الأقصى للرهان
		['Enter', 'Place bet']       // تنفيذ الرهان
	];

	/**
	 * دالة لفتح نافذة المساعدة المنبثقة وعرض اختصارات اللعبة المحددة أو الحالية
	 */
	function openHelp(gameKey) {
		// جلب ملف تعريف اللعبة المطلوبة، أو اللعبة النشطة حالياً، أو null إذا لم يوجد
		var p = profiles[gameKey] || profiles[activeGameKey()] || null;
		// استخدام قائمة المساعدة الخاصة باللعبة إن وجدت، وإلا استخدام القائمة الافتراضية
		var rows = (p && p.help) ? p.help : DEFAULT_HELP;
		// استخدام النص الترحيبي الخاص باللعبة إن وجد، وإلا استخدام النص الافتراضي
		var intro = (p && p.intro) ? p.intro : 'Click inside the bet amount box, then use these shortcuts.';
		// وضع النص الترحيبي داخل العنصر المخصص له في النافذة
		$('#drop_kb_intro').text(intro);
		// استهداف جسم الجدول داخل نافذة المساعدة وتفريغه من أي صفوف سابقة
		var $tb = $('#drop_kb_table tbody').empty();
		// المرور على جميع صفوف الاختصارات وإضافتها كصفوف HTML داخل الجدول
		for (var i = 0; i < rows.length; i++) {
			$tb.append('<tr><td>' + rows[i][0] + '</td><td>' + rows[i][1] + '</td></tr>');
		}
		// إذا كانت الدالة العامة DropOpenReveal متوفرة (لفتح نوافذ Foundation Reveal)، نستخدمها
		if (typeof window.DropOpenReveal === 'function') {
			window.DropOpenReveal('drop_keyboard_shortcuts_modal');
		} else {
			// وإلا نفتح النافذة والخلفية المعتمة يدوياً عبر إضافة الكلاس 'open'
			$('#drop_keyboard_shortcuts_modal').addClass('open');
			$('.reveal-modal-bg').addClass('open');
		}
	}

	/**
	 * دالة لمعالجة ضغطات المفاتيح عندما يكون المؤشر داخل حقل مبلغ الرهان
	 */
	function handleStakeKeys(e, profile) {
		// قراءة اسم المفتاح المضغوط
		var key = e.key;
		// إذا لم يوجد مفتاح نُرجع false
		if (!key) return false;
		// تحويل الحروف المفردة إلى حروف صغيرة (lowercase) مع الإبقاء على المفاتيح الخاصة مثل 'Enter' كما هي
		var k = key.length === 1 ? key.toLowerCase() : key;
		// تخزين حقل الرهان ككائن jQuery لتمريره للدوال عند الحاجة
		var $stake = $(e.target);

		// حرف A: تنصيف الرهان (منع الكتابة داخل الحقل ثم استدعاء الدالة half)
		if (k === 'a' && profile.half) { e.preventDefault(); profile.half($stake); return true; }
		// حرف S: مضاعفة الرهان
		if (k === 's' && profile.double) { e.preventDefault(); profile.double($stake); return true; }
		// حرف D: أقل رهان (Min)
		if (k === 'd' && profile.min) { e.preventDefault(); profile.min($stake); return true; }
		// حرف F: أقصى رهان (Max)
		if (k === 'f' && profile.max) { e.preventDefault(); profile.max($stake); return true; }
		// حرف H: رهان على High
		if (k === 'h' && profile.betHi) { e.preventDefault(); profile.betHi(); return true; }
		// حرف L: رهان على Low
		if (k === 'l' && profile.betLo) { e.preventDefault(); profile.betLo(); return true; }
		// زر Enter أو المسافة (Space): تنفيذ الرهان العام
		if ((k === 'Enter' || k === ' ') && profile.bet) {
			e.preventDefault();
			profile.bet();
			return true;
		}
		// إذا كانت اللعبة تدعم تعديل الاحتمالات/المضاعف (adjustOdds) وتم ضغط أحد مفاتيح الصف العلوي (q,w,e,r,t,y)
		if (profile.adjustOdds && 'qwerty'.indexOf(k) >= 0) {
			// خريطة تحدد مقدار الزيادة أو النقصان لكل مفتاح
			var map = { q: 1, w: -1, e: 5, r: -5, t: 10, y: -10 };
			if (map[k] != null) {
				e.preventDefault(); // منع كتابة الحرف داخل حقل الرقم
				profile.adjustOdds(map[k]); // استدعاء دالة تعديل الاحتمالات بالقيمة الموافقة
				return true;
			}
		}
		// إذا لم يطابق المفتاح أي اختصار معرف، نُرجع false ليتم التعامل معه بشكل طبيعي (مثل كتابة الأرقام)
		return false;
	}

	/**
	 * دالة لمعالجة اختصارات اللعب العامة (خارج حقول الإدخال) إذا كانت معرفة في ملف اللعبة
	 */
	function handlePlayKeys(e, profile) {
		// إذا لم يكن هناك كائن playKeys في إعدادات اللعبة، نخرج فوراً
		if (!profile.playKeys) return false;
		// تحويل اسم المفتاح إلى أحرف صغيرة
		var k = (e.key || '').toLowerCase();
		// عدم تفعيل الاختصارات إذا كان المستخدم يكتب داخل أي حقل إدخال أو مساحة نصية أو عنصر قابل للتعديل
		if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return false;
		// البحث عن الدالة المرتبطة بالمفتاح المضغوط داخل playKeys
		var fn = profile.playKeys[k];
		// إذا كانت موجودة وهي دالة صالحة، نمنع السلوك الافتراضي وننفذها
		if (typeof fn === 'function') {
			e.preventDefault();
			fn();
			return true;
		}
		return false;
	}

	/**
	 * مستمع عام لحدث الضغط على أي مفتاح في الصفحة (keydown)
	 */
	$(document).on('keydown', function(e) {
		// تجاهل الاختصارات إذا كان المستخدم يضغط Ctrl أو Cmd أو Alt (مثل Ctrl+C للنسخ أو Ctrl+R للتحديث)
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		// تجاهل الاختصارات إذا كانت هناك نافذة منبثقة (Modal) مفتوحة غير نافذة الاختصارات
		if ($('.reveal-modal.open').length && !$('#drop_keyboard_shortcuts_modal.open').length) return;
		// تجاهل الاختصارات أيضاً إذا كانت نافذة الاختصارات نفسها مفتوحة
		if ($('#drop_keyboard_shortcuts_modal.open').length) return;

		// تحديد اللعبة النشطة حالياً وجلب ملف إعداداتها
		var game = activeGameKey();
		var profile = profiles[game];
		// إذا لم يكن لهذه اللعبة اختصارات مسجلة، نتوقف هنا
		if (!profile) return;

		// إذا كان المؤشر داخل حقل الرهان، نوجه الحدث لدالة handleStakeKeys
		if (isStakeInput(e.target)) {
			handleStakeKeys(e, profile);
			return;
		}
		// غير ذلك، نوجه الحدث لدالة اختصارات اللعب العامة handlePlayKeys
		handlePlayKeys(e, profile);
	});

	/**
	 * مستمع للنقر على أي رابط أو زر يحمل الكلاس .drop-kb-link أو السمة [data-drop-kb-help]
	 */
	$(document).on('click', '.drop-kb-link, [data-drop-kb-help]', function(e) {
		e.preventDefault(); // منع الانتقال الافتراضي للرابط (مثل القفز لأعلى الصفحة)
		// قراءة اسم اللعبة من السمة data-drop-kb-help أو استخدام اللعبة النشطة حالياً
		var g = $(this).attr('data-drop-kb-help') || activeGameKey();
		// فتح نافذة المساعدة لتلك اللعبة
		openHelp(g);
	});

	/**
	 * دالة محوّلة: تقبل إما دالة جاهزة أو محدد CSS (Selector) لزر معين
	 * إذا كان المدخل نصاً (Selector)، تُرجع دالة تقوم بالنقر على هذا الزر عند استدعائها
	 */
	function asClick(selOrFn) {
		if (typeof selOrFn === 'function') return selOrFn;
		if (!selOrFn) return null;
		return function() { clickIfEnabled(selOrFn); };
	}

	/**
	 * كشف الواجهة العامة على الكائن window لتتمكن ملفات الألعاب الأخرى من تسجيل اختصاراتها عبر DropKbShortcuts
	 */
	window.DropKbShortcuts = {
		// تسجيل ملف اختصارات كامل ومخصص للعبة معينة
		register: function(gameKey, profile) {
			profiles[gameKey] = profile || {};
		},
		/** طريقة مختصرة وسهلة لربط أزرار (النصف/المضاعفة/الأدنى/الأقصى/الرهان) عبر محددات CSS أو دوال */
		registerSimple: function(gameKey, cfg) {
			cfg = cfg || {};
			// إذا تم تمرير محدد حقل الرهان، نضيف له الكلاس drop-kb-stake ليتعرف عليه السكربت تلقائياً
			if (cfg.stake) $(cfg.stake).addClass('drop-kb-stake');
			// بناء وتخزين ملف التعريف الخاص باللعبة
			profiles[gameKey] = {
				intro: cfg.intro || ('Click inside the bet amount box, then use these shortcuts to play ' + (cfg.label || gameKey) + '.'),
				help: cfg.help || DEFAULT_HELP,
				half: asClick(cfg.half),       // دالة أو زر تقسيم الرهان للنصف
				double: asClick(cfg.double),   // دالة أو زر مضاعفة الرهان
				min: asClick(cfg.min),         // دالة أو زر الحد الأدنى
				max: asClick(cfg.max),         // دالة أو زر الحد الأقصى
				bet: asClick(cfg.bet),         // دالة أو زر بدء الرهان
				betHi: asClick(cfg.betHi),     // دالة أو زر الرهان المرتفع
				betLo: asClick(cfg.betLo),     // دالة أو زر الرهان المنخفض
				adjustOdds: typeof cfg.adjustOdds === 'function' ? cfg.adjustOdds : null, // دالة تعديل الاحتمالات
				playKeys: cfg.playKeys || null // اختصارات اللعب الإضافية
			};
		},
		// إتاحة الدوال المساعدة للاستخدام الخارجي من قبل السكربتات الأخرى
		openHelp: openHelp,
		clickIfEnabled: clickIfEnabled,
		parseAmt: parseAmt
	};
})(jQuery); // تمرير كائن jQuery العالمي إلى داخل الدالة المغلقة