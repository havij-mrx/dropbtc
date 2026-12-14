(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	var DROP_TASK_MENU_VISIBLE = true; // متغير يحدد هل تبويب المهام (tasks) ظاهر ومفعّل في القائمة أم لا
	var DROP_CASHBACK_MENU_VISIBLE = false; // متغير يحدد هل تبويب الاسترداد النقدي (cashback) ظاهر أم مخفي (معطل حالياً)
	var DROP_SURVEY_MENU_VISIBLE = true; // متغير يحدد هل تبويب الاستطلاعات (surveys) ظاهر ومفعّل أم لا
	var DROP_USER_CONTESTS_ENABLED = true; // متغير يحدد هل مسابقات الرهان (contests) مفعّلة للمستخدم أم لا
	var TAB_PANEL = { // كائن يربط اسم كل تبويب بمعرّف (ID) اللوحة الخاصة به في الصفحة
		free_play: 'free_play_tab', // تبويب اللعب المجاني يفتح لوحة free_play_tab
		double_your_btc: 'double_your_btc_tab', // تبويب مضاعفة الرصيد (النرد) يفتح لوحة double_your_btc_tab
		limbo: 'limbo_tab', // تبويب لعبة ليمبو يفتح لوحة limbo_tab
		mines: 'mines_tab', // تبويب لعبة الألغام يفتح لوحة mines_tab
		tower: 'tower_tab', // تبويب لعبة البرج يفتح لوحة tower_tab
		chicken: 'chicken_tab', // تبويب لعبة الدجاجة يفتح لوحة chicken_tab
		keno: 'keno_tab', // تبويب لعبة كينو يفتح لوحة keno_tab
		sicbo: 'sicbo_tab', // تبويب لعبة سيك بو يفتح لوحة sicbo_tab
		plinko: 'plinko_tab', // تبويب لعبة بلينكو يفتح لوحة plinko_tab
		slots: 'slots_tab', // تبويب لعبة السلوتس يفتح لوحة slots_tab
		baccarat: 'baccarat_tab', // تبويب لعبة الباكارات يفتح لوحة baccarat_tab
		blackjack: 'blackjack_tab', // تبويب لعبة البلاك جاك يفتح لوحة blackjack_tab
		contests: 'wager_promotion_tab', // تبويب المسابقات يفتح لوحة wager_promotion_tab
		wager_promotion: 'wager_promotion_tab', // الاسم البديل لتبويب المسابقات يفتح نفس اللوحة wager_promotion_tab
		rewards: 'rewards_tab', // تبويب المكافآت يفتح لوحة rewards_tab
		surveys: 'surveys_tab', // تبويب الاستطلاعات يفتح لوحة surveys_tab
		earn: 'earn_btc_tab', // تبويب الكسب يفتح لوحة earn_btc_tab
		cashback: 'cashback_tab', // تبويب الكاش باك يفتح لوحة cashback_tab
		tasks: 'tasks_tab', // تبويب المهام يفتح لوحة tasks_tab
		refer: 'refer_tab', // تبويب الإحالات يفتح لوحة refer_tab
		faq: 'faq_tab', // تبويب الأسئلة الشائعة يفتح لوحة faq_tab
		payouts: 'payouts_tab', // تبويب المدفوعات يفتح لوحة payouts_tab
		history: 'history_tab', // تبويب السجل يفتح لوحة history_tab
		account: 'edit_profile_tab', // تبويب الحساب يفتح لوحة تعديل الملف الشخصي edit_profile_tab
		edit: 'edit_profile_tab' // الاسم البديل edit يفتح أيضاً لوحة edit_profile_tab
	}; // نهاية كائن TAB_PANEL
	var MULTIPLY_TABS = { // كائن يحدد التبويبات التي تندرج تحت قسم ألعاب المضاعفة (Multiply)
		double_your_btc: true, // لعبة النرد / مضاعفة الرصيد ضمن ألعاب المضاعفة
		limbo: true, // لعبة ليمبو ضمن ألعاب المضاعفة
		mines: true, // لعبة الألغام ضمن ألعاب المضاعفة
		tower: true, // لعبة البرج ضمن ألعاب المضاعفة
		chicken: true, // لعبة الدجاجة ضمن ألعاب المضاعفة
		keno: true, // لعبة كينو ضمن ألعاب المضاعفة
		sicbo: true, // لعبة سيك بو ضمن ألعاب المضاعفة
		plinko: true, // لعبة بلينكو ضمن ألعاب المضاعفة
		slots: true, // لعبة السلوتس ضمن ألعاب المضاعفة
		baccarat: true, // لعبة الباكارات ضمن ألعاب المضاعفة
		blackjack: true // لعبة البلاك جاك ضمن ألعاب المضاعفة
	}; // نهاية كائن MULTIPLY_TABS
	var TAB_NAV = { // كائن يربط كل تبويب بمحدد CSS الخاص برابطه في شريط التنقل
		free_play: '.free_play_link', // رابط اللعب المجاني في القائمة
		double_your_btc: '.double_your_btc_link', // رابط لعبة النرد في القائمة
		limbo: '.limbo_link', // رابط لعبة ليمبو في القائمة
		mines: '.mines_link', // رابط لعبة الألغام في القائمة
		tower: '.tower_link', // رابط لعبة البرج في القائمة
		chicken: '.chicken_link', // رابط لعبة الدجاجة في القائمة
		keno: '.keno_link', // رابط لعبة كينو في القائمة
		sicbo: '.sicbo_link', // رابط لعبة سيك بو في القائمة
		plinko: '.plinko_link', // رابط لعبة بلينكو في القائمة
		slots: '.slots_link', // رابط لعبة السلوتس في القائمة
		baccarat: '.baccarat_link', // رابط لعبة الباكارات في القائمة
		blackjack: '.blackjack_link', // رابط لعبة البلاك جاك في القائمة
		contests: '.wager_promotion_link', // رابط المسابقات في القائمة
		wager_promotion: '.wager_promotion_link', // الرابط البديل للمسابقات في القائمة
		rewards: '.rewards_link', // رابط المكافآت في القائمة
		surveys: '.surveys_link', // رابط الاستطلاعات في القائمة
		earn: '.earn_btc_link', // رابط الكسب في القائمة
		cashback: '.cashback_link', // رابط الكاش باك في القائمة
		tasks: '.tasks_link', // رابط المهام في القائمة
		refer: '.refer_link', // رابط الإحالات في القائمة
		faq: '.faq_link', // رابط الأسئلة الشائعة في القائمة
		payouts: '.payouts_link', // رابط المدفوعات في القائمة
		history: '.history_link', // رابط السجل في القائمة
		account: '.edit_link', // رابط الحساب في القائمة
		edit: '.edit_link' // الرابط البديل لتعديل الحساب في القائمة
	}; // نهاية كائن TAB_NAV
	var activeTab = null; // متغير يحفظ اسم التبويب النشط حالياً
	var lazyLoading = {}; // كائن لتتبع وعود (Promises) التحميل الكسول الجارية لكل لعبة لمنع تكرار الطلب
	var MULTIPLY_PREFETCH_ORDER = [ // مصفوفة تحدد ترتيب التحميل المسبق في الخلفية لألعاب المضاعفة
		'double_your_btc', 'limbo', 'mines', 'tower', 'chicken', // الدفعة الأولى من الألعاب للتحميل المسبق
		'keno', 'sicbo', 'plinko', 'slots', 'baccarat', 'blackjack' // الدفعة الثانية من الألعاب للتحميل المسبق
	]; // نهاية مصفوفة MULTIPLY_PREFETCH_ORDER
	var prefetchQueue = []; // طابور لتخزين أسماء الألعاب المنتظرة للتحميل المسبق
	var prefetchRunning = false; // متغير يحدد هل عملية التحميل المسبق تعمل حالياً أم متوقفة
	var prefetchKickStarted = false; // متغير يتتبع هل تم بدء التحميل المسبق من قبل أم لا
	/* Bump to force re-fetch of lazy boards after UI layout fixes. */ // تعليق أصلي: زيادة هذا الرقم تجبر إعادة جلب لوحات الألعاب بعد إصلاحات الواجهة
	var DROP_LAZY_UI_VER = '20260918f'; // رقم إصدار واجهة الألعاب للتحقق من الحاجة لإعادة تحميل اللوحة أم لا

	function panelId(tab) { // دالة تُرجع معرّف (ID) لوحة التبويب المطلوب
		return TAB_PANEL[tab] || (tab + '_tab'); // إرجاع المعرّف من TAB_PANEL أو تكوينه بإضافة _tab
	} // نهاية دالة panelId

	function normalizeTab(tab) { // دالة لتوحيد أسماء التبويبات والتحقق من صلاحية ظهورها
		tab = tab || 'free_play'; // استخدام free_play كافتراضي إذا لم يُمرر اسم تبويب
		if (tab === 'wager_promotion') return 'contests'; // تحويل wager_promotion إلى contests
		if (tab === 'edit') return 'account'; // تحويل edit إلى account
		if (tab === 'multiply' || tab === 'dice') return 'double_your_btc'; // تحويل multiply أو dice إلى double_your_btc
		if (tab === 'earn_btc' || tab === 'earn_bnb') return 'earn'; // تحويل earn_btc أو earn_bnb إلى earn
		if (tab === 'stats') return 'account'; // تحويل stats إلى account
		if (tab === 'tasks' && !DROP_TASK_MENU_VISIBLE) return 'free_play'; // الرجوع إلى free_play إذا كان تبويب المهام مخفياً
		if (tab === 'surveys' && !DROP_SURVEY_MENU_VISIBLE) return 'free_play'; // الرجوع إلى free_play إذا كان تبويب الاستطلاعات مخفياً
		if (tab === 'cashback' && !DROP_CASHBACK_MENU_VISIBLE) return 'free_play'; // الرجوع إلى free_play إذا كان تبويب الكاش باك مخفياً
		if ((tab === 'contests' || tab === 'wager_promotion') && !DROP_USER_CONTESTS_ENABLED) return 'free_play'; // الرجوع إلى free_play إذا كانت المسابقات معطلة
		return tab; // إرجاع اسم التبويب الموحّد
	} // نهاية دالة normalizeTab

	function syncMultiplySubmenu(tab) { // دالة لمزامنة الحالة النشطة في القائمة الفرعية لألعاب المضاعفة
		$('.drop-multiply-submenu a').removeClass('active'); // إزالة صنف active من جميع روابط القائمة الفرعية للمضاعفة
		$('.drop-multiply-submenu a[data-multiply-tab="' + tab + '"]').addClass('active'); // إضافة صنف active للرابط المطابق للتبويب الحالي
	} // نهاية دالة syncMultiplySubmenu

	function syncBottomNav(requested, tab) { // دالة لمزامنة شريط التنقل السفلي (للهاتف) مع التبويب المفتوح
		if (!$('#drop_bottom_nav').length) return; // الخروج إذا لم يكن شريط التنقل السفلي موجوداً في الصفحة
		var key = 'free_play'; // متغير لتحديد المفتاح النشط في الشريط السفلي
		if (MULTIPLY_TABS[tab]) { // إذا كان التبويب الحالي إحدى ألعاب المضاعفة
			key = 'games'; // تفعيل أيقونة الألعاب (games)
		} else if (requested === 'tasks' || tab === 'tasks') { // إذا كان المطلوب أو الحالي هو المهام
			key = 'tasks'; // تفعيل أيقونة المهام
		} else if (tab === 'rewards') { // إذا كان التبويب هو المكافآت
			key = 'rewards'; // تفعيل أيقونة المكافآت
		} else if (tab === 'earn') { // إذا كان التبويب هو الكسب
			key = 'earn'; // تفعيل أيقونة الكسب
		} else if (tab === 'refer') { // إذا كان التبويب هو الإحالات
			key = 'refer'; // تفعيل أيقونة الإحالات
		} else if (tab === 'free_play') { // إذا كان التبويب هو اللعب المجاني
			key = 'free_play'; // تفعيل أيقونة اللعب المجاني
		} else { // لأي تبويب آخر غير ممثل في الشريط السفلي
			key = ''; // عدم تفعيل أي أيقونة
		} // نهاية شروط تحديد المفتاح
		$('#drop_bottom_nav .drop-bottom-nav__item').removeClass('is-active'); // إزالة التمييز is-active من جميع عناصر الشريط السفلي
		if (key) { // إذا تم تحديد مفتاح نشط
			$('#drop_bottom_nav .drop-bottom-nav__item[data-bottom-tab="' + key + '"]').addClass('is-active'); // إضافة is-active للعنصر المطابق للمفتاح
		} // نهاية شرط وجود مفتاح
	} // نهاية دالة syncBottomNav

	window.DropSkelHtml = function(width, height) { // دالة عامة تُنشئ كود HTML لعنصر تحميل هيكلي (Skeleton) بعرض وارتفاع محددين
		width = width || 72; // استخدام العرض 72 بكسل كقيمة افتراضية
		height = height || 14; // استخدام الارتفاع 14 بكسل كقيمة افتراضية
		return '<span class="drop-skel" style="width:' + width + 'px;height:' + height + 'px;" aria-hidden="true"></span>'; // إرجاع وسم span ممثل لهيكل التحميل
	}; // نهاية دالة DropSkelHtml

	window.DropSetSkel = function(sel, width, height) { // دالة عامة لاستبدال محتوى عناصر محددة بهيكل تحميل مؤقت
		var $el = $(sel); // جلب العناصر المطابقة للمحدد sel
		if (!$el.length) return; // الخروج إذا لم توجد عناصر مطابقة
		$el.each(function() { // المرور على كل عنصر تم العثور عليه
			var $t = $(this); // تغليف العنصر الحالي بكائن jQuery
			if (!$t.data('drop-prev-html')) { // إذا لم يتم حفظ المحتوى الأصلي للعنصر مسبقاً
				$t.data('drop-prev-html', $t.html()); // حفظ المحتوى HTML الأصلي داخل data في العنصر
			} // نهاية شرط حفظ المحتوى الأصلي
			$t.html(DropSkelHtml(width, height)); // استبدال محتوى العنصر بهيكل التحميل
		}); // نهاية حلقة each
	}; // نهاية دالة DropSetSkel

	window.DropRestoreSkel = function(sel) { // دالة عامة لاستعادة المحتوى الأصلي للعناصر بعد انتهاء التحميل
		$(sel).each(function() { // المرور على كل عنصر مطابق للمحدد sel
			var $t = $(this); // تغليف العنصر الحالي بكائن jQuery
			var prev = $t.data('drop-prev-html'); // قراءة المحتوى الأصلي المحفوظ مسبقاً
			if (prev !== undefined) { // إذا وُجد محتوى أصلي محفوظ
				$t.html(prev); // إعادة وضع المحتوى الأصلي داخل العنصر
				$t.removeData('drop-prev-html'); // حذف البيانات المؤقتة بعد الاستعادة
			} // نهاية شرط وجود المحتوى الأصلي
		}); // نهاية حلقة each
	}; // نهاية دالة DropRestoreSkel

	/** Sync wager progress cards (faucet full + multiply compact). */ // تعليق توثيقي: مزامنة بطاقات تقدم الرهان (الكاملة للصنبور والمصغرة للمضاعفة)
	window.DropUpdateWagerProgress = function(wp) { // دالة عامة لتحديث واجهة بطاقات تقدم الرهان والمستويات
		if (!wp || typeof wp !== 'object') return; // الخروج إذا لم تكن بيانات التقدم wp كائناً صالحاً
		var pct = parseInt(wp.pct, 10); // استخراج النسبة المئوية للتقدم وتحويلها لعدد صحيح
		if (isNaN(pct)) pct = 0; // جعل النسبة 0 إذا لم تكن رقماً صالحاً
		pct = Math.max(0, Math.min(100, pct)); // حصر النسبة المئوية بين 0 و 100
		var tipLeft = parseInt(wp.tip_left, 10); // استخراج موضع المؤشر الأفقي (tip_left) وتحويله لعدد صحيح
		if (isNaN(tipLeft)) tipLeft = pct; // استخدام النسبة المئوية كقيمة افتراضية إذا لم يتوفر tip_left
		tipLeft = Math.max(4, Math.min(96, tipLeft)); // حصر موضع المؤشر بين 4% و 96% كي لا يخرج عن الحواف
		var wagered = (wp.wagered_display != null) ? String(wp.wagered_display) : '0'; // النص المعروض للمبلغ المراهن به أو '0'
		var target = (wp.target_display != null) ? String(wp.target_display) : '0'; // النص المعروض للهدف المطلوب أو '0'
		var current = (wp.current_level_name != null) ? String(wp.current_level_name) : ''; // اسم المستوى الحالي
		var next = (wp.next_level_name != null) ? String(wp.next_level_name) : ''; // اسم المستوى التالي
		var axisEnd = (wp.axis_end != null) ? String(wp.axis_end) : (next || 'Max'); // نص نهاية المحور (المستوى التالي أو Max)
		var hasNext = !!parseInt(wp.has_next, 10); // متغير منطقي يوضح هل يوجد مستوى تالٍ أم وصل المستخدم للحد الأقصى
		var wageredUnits = (wp.wagered_units != null) ? parseInt(wp.wagered_units, 10) : 0; // قيمة الرهان بالوحدات الرقمية

		$('.drop-wager-progress-card').each(function() { // المرور على جميع بطاقات تقدم الرهان في الصفحة
			var $card = $(this); // تغليف البطاقة الحالية بكائن jQuery
			var isFaucet = $card.hasClass('drop-wp-faucet') || $card.attr('data-wp-variant') === 'faucet'; // تحديد هل البطاقة هي نسخة الصنبور الكاملة أم لا
			$card.attr('data-wagered-units', isNaN(wageredUnits) ? 0 : wageredUnits); // تحديث سمة data-wagered-units على البطاقة
			$card.attr('data-has-next', hasNext ? '1' : '0'); // تحديث سمة data-has-next إلى '1' أو '0'
			$card.find('.drop-wp-wagered').text(wagered); // تحديث نص المبلغ المراهن به
			$card.find('.drop-wp-pct').text(pct + '%'); // تحديث نص النسبة المئوية
			$card.find('.drop-wp-fill').css('width', pct + '%'); // تحديث عرض شريط التعبئة حسب النسبة المئوية

			$card.find('.drop-wp-tip').css('left', tipLeft + '%'); // تحريك مؤشر النسبة على الشريط إلى الموضع tipLeft
			$card.find('.drop-wp-current-level').text(current); // تحديث نص اسم المستوى الحالي
			$card.find('.drop-wp-axis-end').text(hasNext ? axisEnd : 'Max'); // تحديث نص نهاية المحور بالمستوى التالي أو 'Max'
			if (isFaucet) { // إذا كانت البطاقة من نوع الصنبور الكامل
				$card.find('.drop-wp-target').text(hasNext ? target : wagered); // تحديث الهدف المطلوب أو عرض المبلغ المراهن به عند الوصول للحد الأقصى
				if (hasNext) { // إذا كان هناك مستوى تالٍ
					$card.find('.drop-wp-title .drop-wp-arrow').text('→'); // وضع سهم يشير للمستوى التالي
					$card.find('.drop-wp-title .drop-wp-next-level').text(next); // عرض اسم المستوى التالي
				} else { // إذا وصل المستخدم لأعلى مستوى
					$card.find('.drop-wp-title .drop-wp-arrow').text('·'); // وضع نقطة فاصلة بدلاً من السهم
					$card.find('.drop-wp-title .drop-wp-next-level').text('Max'); // عرض كلمة Max للدلالة على الحد الأقصى
				} // نهاية شرط وجود مستوى تالٍ
			} // نهاية شرط نوع البطاقة isFaucet
		}); // نهاية المرور على البطاقات
	}; // نهاية دالة DropUpdateWagerProgress

	/** Debounced refresh after bets (balance updates). */ // تعليق توثيقي: تحديث مؤجّل (Debounced) بعد الرهانات عند تغير الرصيد
	var wagerProgressRefreshTimer = null; // مؤقت لتأجيل طلب تحديث لقطة المستخدم ومنع تكراره السريع
	var applyingUserSnapshot = false; // علم يمنع حلقة التحديث المتكررة أثناء تطبيق بيانات اللقطة
	window.DropScheduleWagerProgressRefresh = function() { // دالة عامة لجدولة تحديث تقدم الرهان بعد مهلة قصيرة
		if (applyingUserSnapshot) return; // التوقف إذا كنا حالياً بصدد تطبيق بيانات اللقطة لمنع التكرار
		if (!$('.drop-wager-progress-card').length) return; // التوقف إذا لم توجد بطاقات تقدم الرهان في الصفحة
		if (wagerProgressRefreshTimer) clearTimeout(wagerProgressRefreshTimer); // إلغاء المؤقت السابق إن وُجد لتجميع التحديثات المتتالية
		wagerProgressRefreshTimer = setTimeout(function() { // ضبط مؤقت جديد للتنفيذ بعد 280 مللي ثانية
			wagerProgressRefreshTimer = null; // تفريغ مرجع المؤقت عند التنفيذ
			if (typeof DropFetchUserSnapshot === 'function') { // التحقق من وجود دالة جلب لقطة المستخدم
				DropFetchUserSnapshot(null); // استدعاء الدالة لجلب أحدث بيانات المستخدم والرصيد والتقدم
			} // نهاية شرط وجود الدالة
		}, 280); // الانتظار 280 مللي ثانية قبل الجلب
	}; // نهاية دالة DropScheduleWagerProgressRefresh

	/** Highlight current faucet level row + apply active faucet multi to payout. */ // تعليق توثيقي: تمييز صف مستوى الصنبور الحالي وتطبيق مضاعف الصنبور على العائد
	window.DropUpdateFaucetLevelTable = function(userLevel, faucetMulti) { // دالة عامة لتحديث جدول مستويات الصنبور وتمييز مستوى المستخدم الحالي
		var $rows = $('#free_play_payout_table .drop-faucet-level-row'); // جلب جميع صفوف جدول مستويات الصنبور
		if (!$rows.length) return; // الخروج إذا لم يوجد جدول المستويات
		userLevel = parseInt(userLevel, 10) || 1; // تحويل مستوى المستخدم لعدد صحيح أو 1 كافتراضي
		faucetMulti = parseFloat(faucetMulti); // تحويل مضاعف الصنبور لعدد عشري
		if (isNaN(faucetMulti) || faucetMulti < 1) faucetMulti = 1; // ضمان أن المضاعف لا يقل عن 1
		var sym = (typeof TOKEN_SYMBOL !== 'undefined' && TOKEN_SYMBOL) ? TOKEN_SYMBOL : ''; // جلب رمز العملة TOKEN_SYMBOL إن وُجد
		var fmt = (typeof formatTokenAmount === 'function') ? formatTokenAmount : function(u) { return String(u); }; // استخدام دالة تنسيق المبالغ أو التحويل النصي البسيط

		$rows.each(function() { // المرور على كل صف من صفوف مستويات الصنبور
			var $row = $(this); // تغليف الصف الحالي بكائن jQuery
			var lvl = parseInt($row.attr('data-level'), 10) || 0; // قراءة رقم المستوى الخاص بالصف
			var baseUnits = parseInt($row.attr('data-reward-units'), 10) || 0; // قراءة المكافأة الأساسية بالوحدات لهذا المستوى
			var name = $row.attr('data-level-name') || ''; // قراءة اسم المستوى من سمة data-level-name
			var isCurrent = (lvl === userLevel); // التحقق هل هذا الصف يطابق المستوى الحالي للمستخدم
			var style = isCurrent ? { 'font-weight': '700', background: '#fff8c6' } : { 'font-weight': '', background: '' }; // تحديد تنسيق الخط العريض والخلفية الصفراء للصف الحالي فقط
			$row.find('.drop-faucet-level-name, .drop-faucet-level-payout').css(style); // تطبيق التنسيق على خليتي اسم المستوى وقيمة العائد
			$row.find('.drop-faucet-level-name').html( // تحديث محتوى خلية اسم المستوى
				$('<div/>').text(name).html() + (isCurrent ? ' <i class="fa fa-check"></i>' : '') // تشفير الاسم بأمان وإضافة علامة صح بجانب المستوى الحالي
			); // نهاية تحديث خلية الاسم
			var payoutHtml = fmt(baseUnits); // تنسيق قيمة المكافأة الأساسية
			if (isCurrent && faucetMulti > 1.000001) { // إذا كان هذا هو المستوى الحالي وهناك مضاعف نشط أكبر من 1
				var boosted = Math.round(baseUnits * faucetMulti); // حساب المكافأة المضاعفة وتقريبها لأقرب عدد صحيح
				var multiLabel = String(Math.round(faucetMulti * 100) / 100).replace(/\.?0+$/, ''); // تنسيق نص المضاعف بإزالة الأصفار الزائدة بعد الفاصلة
				payoutHtml = fmt(boosted) + // وضع قيمة المكافأة بعد المضاعفة
					' <span style="color:#2e7d32;font-weight:700;">(x' + multiLabel + ')</span>'; // إضافة شارة خضراء توضح قيمة المضاعف (مثال: x2)
			} // نهاية شرط المضاعف النشط
			$row.find('.drop-faucet-level-payout').html(payoutHtml + (sym ? (' ' + sym) : '')); // وضع قيمة العائد النهائية متبوعة برمز العملة في خلية العائد
		}); // نهاية المرور على صفوف الجدول
	}; // نهاية دالة DropUpdateFaucetLevelTable

	function applySnapshotUi(obj) { // دالة داخلية لتطبيق بيانات لقطة المستخدم على جميع عناصر الواجهة
		if (!obj) return; // الخروج إذا كان الكائن فارغاً
		applyingUserSnapshot = true; // تفعيل العلم لمنع إعادة تشغيل تحديث الرهان أثناء تطبيق البيانات
		try { // بدء كتلة try لضمان إعادة ضبط العلم في finally مهما حدث
			if (obj.balance !== undefined && typeof dropUpdateBalance === 'function') { // التحقق من توفر الرصيد ودالة تحديثه
				dropUpdateBalance(obj.balance); // تحديث رصيد المستخدم في الواجهة
			} // نهاية شرط تحديث الرصيد
			if (obj.reward_points !== undefined && typeof dropUpdateRewardPoints === 'function') { // التحقق من توفر نقاط المكافآت ودالة تحديثها
				dropUpdateRewardPoints(obj.reward_points); // تحديث نقاط المكافآت في الواجهة
			} // نهاية شرط تحديث نقاط المكافآت
			if (obj.active_boosts && typeof DropRenderBoostSlots === 'function') { // التحقق من توفر المعززات النشطة ودالة عرضها
				DropRenderBoostSlots(obj.active_boosts); // عرض خانات المعززات النشطة
			} // نهاية شرط المعززات النشطة
			if (obj.wager_progress && typeof DropUpdateWagerProgress === 'function') { // التحقق من توفر بيانات تقدم الرهان
				DropUpdateWagerProgress(obj.wager_progress); // تحديث بطاقات تقدم الرهان
			} // نهاية شرط تقدم الرهان
			if (obj.wp_faucet && typeof DropUpdateStatsWp === 'function') { // التحقق من توفر بيانات إحصائيات الصنبور
				DropUpdateStatsWp(obj.wp_faucet); // تحديث إحصائيات تقدم الرهان في لوحة الصنبور
			} // نهاية شرط إحصائيات الصنبور
			if (typeof DropSyncGlobalWagerBoost === 'function') { // التحقق من وجود دالة مزامنة معزز الرهان العام
				DropSyncGlobalWagerBoost(obj.global_wager_boost || { active: 0 }); // مزامنة حالة معزز الرهان العام أو تمرير حالة غير نشطة
			} // نهاية شرط معزز الرهان العام
			var faucetMulti = 1; // القيمة الافتراضية لمضاعف الصنبور هي 1
			if (obj.active_boosts && obj.active_boosts.faucet_multiplier) { // التحقق من وجود معزز لمضاعفة الصنبور ضمن المعززات النشطة
				faucetMulti = parseFloat(obj.active_boosts.faucet_multiplier.multiplier) || 1; // قراءة قيمة المضاعف أو اعتماد 1 كافتراضي
			} // نهاية شرط مضاعف الصنبور
			if (typeof DropUpdateFaucetLevelTable === 'function') { // التحقق من وجود دالة تحديث جدول مستويات الصنبور
				DropUpdateFaucetLevelTable(obj.user_level, faucetMulti); // تحديث جدول المستويات بالمستوى والمضاعف الحاليين
			} // نهاية شرط تحديث جدول المستويات
		} finally { // كتلة تُنفّذ دائماً بعد try
			applyingUserSnapshot = false; // إعادة ضبط العلم إلى false بعد الانتهاء
		} // نهاية كتلة try/finally
	} // نهاية دالة applySnapshotUi

	/** Fresh balance / RP / stats for SPA tab refresh. */ // تعليق توثيقي: جلب أحدث رصيد ونقاط وإحصائيات عند تحديث تبويب التطبيق الأحادي (SPA)
	window.DropFetchUserSnapshot = function(done) { // دالة عامة لجلب لقطة بيانات المستخدم من الخادم وتطبيقها
		return $.ajax({ // إرسال طلب AJAX وإرجاع كائن Promise الخاص به
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php', // عنوان الطلب load.php مسبوقاً بـ BASE_URL
			type: 'POST', // نوع الطلب POST
			data: 'data=user_snapshot', // بيانات الطلب لجلب لقطة المستخدم
			success: function(out) { // دالة تُنفّذ عند نجاح الطلب
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null; // محاولة تحليل JSON باستخدام الدالة المخصصة dropParseJson إن وُجدت
				if (!obj) { // إذا لم يتم التحليل بعد
					try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) { obj = null; } // محاولة تحويل النص إلى كائن JSON بأمان
				} // نهاية شرط التحليل البديل
				if (!obj || obj.ret != 1) { // التحقق من فشل الرد أو عدم عودة ret == 1
					if (done) done(null); // استدعاء دالة رد النداء done بقيمة null
					return; // الخروج من الدالة
				} // نهاية شرط التحقق من صحة الرد
				applySnapshotUi(obj); // تطبيق بيانات اللقطة على واجهة المستخدم
				if (done) done(obj); // استدعاء دالة رد النداء done وتمرير الكائن لها
			}, // نهاية دالة success
			error: function() { // دالة تُنفّذ عند فشل طلب AJAX
				if (done) done(null); // استدعاء دالة رد النداء done بقيمة null
			} // نهاية دالة error
		}); // نهاية إعدادات طلب AJAX
	}; // نهاية دالة DropFetchUserSnapshot

	function ensureStylesheet(href) { // دالة لضمان تحميل ملف تنسيق CSS خارجي مرة واحدة فقط
		if (!href) return; // الخروج إذا كان الرابط فارغاً
		var abs = href; // تخزين الرابط للمقارنة
		var found = false; // متغير لتتبع هل الملف محمّل مسبقاً أم لا
		$('link[rel="stylesheet"]').each(function() { // فحص جميع وسوم link الخاصة بالتنسيقات في الصفحة
			if (this.href === abs || this.getAttribute('href') === href) { // إذا تطابق الرابط المطلق أو النسبي
				found = true; // وضع علامة بأنه موجود بالفعل
				return false; // إيقاف حلقة البحث
			} // نهاية شرط المطابقة
		}); // نهاية حلقة الفحص
		if (found) return; // الخروج إذا كان ملف CSS محمّلاً مسبقاً
		var link = document.createElement('link'); // إنشاء عنصر link جديد
		link.rel = 'stylesheet'; // تعيين العلاقة كـ stylesheet
		link.type = 'text/css'; // تحديد نوع الملف text/css
		link.href = href; // تعيين رابط ملف التنسيق
		document.head.appendChild(link); // إلحاق العنصر برأس الصفحة head
	} // نهاية دالة ensureStylesheet

	function loadScriptOnce(src) { // دالة لتحميل ملف JavaScript خارجي مرة واحدة فقط وإرجاع Promise
		return $.Deferred(function(def) { // إنشاء وإرجاع كائن Deferred كـ Promise
			if (!src) { // إذا كان مصدر السكربت فارغاً
				def.resolve(); // إنهاء الوعد فوراً بالنجاح
				return; // الخروج
			} // نهاية شرط فراغ المصدر
			var exists = false; // علم لتتبع هل السكربت محمّل مسبقاً
			$('script[src]').each(function() { // فحص جميع وسوم script ذات السمة src في الصفحة
				if (this.src === src || this.getAttribute('src') === src) { // إذا تطابق المسار مع السكربت المطلوب
					exists = true; // تعيين أنه موجود مسبقاً
					return false; // إيقاف حلقة البحث
				} // نهاية شرط التطابق
			}); // نهاية حلقة البحث
			if (exists) { // إذا كان السكربت محمّلاً مسبقاً
				def.resolve(); // إنهاء الوعد فوراً دون إعادة التحميل
				return; // الخروج
			} // نهاية شرط الوجود المسبق
			var el = document.createElement('script'); // إنشاء عنصر script جديد
			el.src = src; // تعيين مصدر الملف
			el.async = false; // تعطيل التحميل غير المتزامن للحفاظ على ترتيب التنفيذ
			el.onload = function() { def.resolve(); }; // إنهاء الوعد عند اكتمال تحميل السكربت
			el.onerror = function() { def.resolve(); }; // إنهاء الوعد أيضاً عند الخطأ حتى لا تتوقف سلسلة التحميل
			document.head.appendChild(el); // إضافة السكربت إلى رأس الصفحة head
		}).promise(); // إرجاع الوعد (Promise)
	} // نهاية دالة loadScriptOnce

	function ensureInlineStyle(cssText, gameKey) { // دالة لحقن أو تحديث تنسيقات CSS المضمنة الخاصة بلعبة معينة في head
		cssText = $.trim(cssText || ''); // إزالة المسافات الزائدة من نص CSS
		if (!cssText) return; // الخروج إذا كان نص CSS فارغاً
		var id = 'drop-lazy-style-' + (gameKey || 'game'); // تكوين معرّف فريد لوسم style الخاص باللعبة
		var existing = document.getElementById(id); // البحث عن وسم style موجود مسبقاً بنفس المعرّف
		if (existing) { // إذا وُجد الوسم مسبقاً
			existing.textContent = cssText; // تحديث محتواه النصي بالتنسيقات الجديدة
			return; // الخروج
		} // نهاية شرط الوجود المسبق
		var el = document.createElement('style'); // إنشاء عنصر style جديد
		el.type = 'text/css'; // تحديد النوع text/css
		el.id = id; // تعيين المعرّف الفريد للعنصر
		el.setAttribute('data-drop-lazy-style', gameKey || '1'); // إضافة سمة بيانات تميّز اللعبة المالكة للتنسيق
		el.textContent = cssText; // وضع نص CSS داخل الوسم
		document.head.appendChild(el); // إلحاق عنصر style في رأس الصفحة head
	} // نهاية دالة ensureInlineStyle

	/** // بداية تعليق توثيقي: شرح آلية حقن لوحة اللعبة المحملة كسولياً
	 * Inject lazy board HTML into .drop-lazy-board-slot (or legacy full-panel placeholder). // حقن HTML اللوحة داخل .drop-lazy-board-slot أو حاوية اللوحة الكاملة
	 * Board responses are .game_content + <style> + <script>; styles go to <head>. // استجابات اللوحة تحتوي على .game_content ووسوم style وscript؛ تُنقل التنسيقات إلى <head>
	 * Scripts run in document order (Chicken: globals → chicken.js → UI). // وتُنفّذ السكربتات بترتيب ظهورها في المستند
	 */ // نهاية التعليق التوثيقي
	function injectLazyGameHtml($target, html) { // دالة لتحليل وحقن كود HTML والأنماط والسكربتات الخاصة بلوحة اللعبة
		var scriptJobs = []; // مصفوفة لتخزين مهام السكربتات (الخارجية والمضمنة) لتنفيذها بالترتيب
		var styleChunks = []; // مصفوفة لتجميع كتل تنسيقات <style> المستخرجة
		var gameKey = $target.attr('data-drop-lazy-game') // قراءة مفتاح اللعبة من العنصر الهدف
			|| $target.closest('[data-drop-lazy-game]').attr('data-drop-lazy-game') // أو من أقرب عنصر أب يحمل السمة data-drop-lazy-game
			|| ''; // أو نص فارغ كقيمة احتياطية

		html = String(html || '').replace(/<link\b[^>]*>/gi, function(tag) { // البحث عن وسوم <link> في HTML وإزالتها بعد تحميلها
			var m = tag.match(/href=["']([^"']+)["']/i); // استخراج قيمة الرابط href من وسم link
			if (m) ensureStylesheet(m[1]); // تحميل ملف CSS عبر ensureStylesheet إذا وُجد الرابط
			return ''; // إزالة وسم <link> من نص HTML
		}); // نهاية استبدال وسوم <link>
		html = html.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, function(full, css) { // البحث عن وسوم <style> المضمنة واستخراج محتواها
			styleChunks.push(css); // إضافة محتوى CSS إلى مصفوفة styleChunks
			return ''; // إزالة وسم <style> من نص HTML
		}); // نهاية استبدال وسوم <style>
		html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, function(full, attrs, code) { // البحث عن وسوم <script> واستخراجها دون تنفيذها مباشرة مع HTML
			var srcM = attrs.match(/\bsrc=["']([^"']+)["']/i); // التحقق مما إذا كان السكربت خارجياً عبر سمة src
			if (srcM) { // إذا كان السكربت خارجياً
				scriptJobs.push({ type: 'ext', src: srcM[1] }); // إضافته كـ مهمة خارجية (ext)
			} else if ($.trim(code)) { // وإلا إذا كان سكربت مضمّناً يحتوي على كود غير فارغ
				scriptJobs.push({ type: 'inline', code: code }); // إضافته كـ مهمة مضمنة (inline)
			} // نهاية شرط نوع السكربت
			return ''; // إزالة وسم <script> من نص HTML
		}); // نهاية استبدال وسوم <script>

		if (styleChunks.length) { // إذا تم استخراج تنسيقات CSS مضمنة
			ensureInlineStyle(styleChunks.join('\n'), gameKey); // دمجها وحقنها في رأس الصفحة head
		} // نهاية شرط حقن التنسيقات

		var $nodes = $($.parseHTML(html, document, false)); // تحويل نص HTML النظيف إلى عقد DOM عبر jQuery بدون تنفيذ سكربتات
		var $root = $nodes.filter('.game_content').first(); // البحث عن العنصر الجذري .game_content في المستوى الأعلى
		if (!$root.length) { // إذا لم يُعثر عليه في المستوى الأعلى
			$root = $nodes.find('.game_content').first(); // البحث عنه داخل الأبناء
		} // نهاية شرط البحث في الأبناء
		if (!$root.length) { // إذا لم يُعثر على .game_content
			$root = $nodes.filter('.page_tabs').first(); // البحث عن .page_tabs في المستوى الأعلى
		} // نهاية شرط البحث عن .page_tabs
		if (!$root.length) { // إذا لم يُعثر عليه في المستوى الأعلى
			$root = $nodes.find('.page_tabs').first(); // البحث عن .page_tabs داخل الأبناء
		} // نهاية شرط البحث في الأبناء

		var $panel = $target.closest('.page_tabs'); // جلب لوحة التبويب الأب (.page_tabs) المحيطة بالعنصر الهدف
		if ($root.length) { // إذا تم العثور على العنصر الجذري للوحة اللعبة
			$target.replaceWith($root); // استبدال حاوية التحميل المؤقتة بعنصر اللعبة الجذري
			if ($panel.length) { // إذا كانت اللوحة الأب موجودة
				$panel.attr('data-drop-lazy-game', gameKey); // تثبيت مفتاح اللعبة على اللوحة
				$panel.attr('data-drop-loaded', '1'); // وضع علامة بأن اللوحة تم تحميلها بالكامل
				$panel.attr('data-drop-ui-ver', DROP_LAZY_UI_VER); // تسجيل رقم إصدار الواجهة المحمّل
				$panel.removeClass('drop-lazy-game'); // إزالة صنف التحميل الكسول
			} else { // في حال استبدال اللوحة نفسها بالكامل (لا يوجد أب .page_tabs)
				$root.attr('data-drop-lazy-game', gameKey); // تثبيت مفتاح اللعبة على العنصر الجذري
				$root.attr('data-drop-loaded', '1'); // وضع علامة اكتمال التحميل
				$root.attr('data-drop-ui-ver', DROP_LAZY_UI_VER); // تسجيل رقم إصدار الواجهة
				$root.removeClass('drop-lazy-game'); // إزالة صنف التحميل الكسول
				$panel = $root; // اعتبار العنصر الجذري هو اللوحة
			} // نهاية شرط وجود اللوحة الأب
		} else { // في حال لم يحتوِ الرد على .game_content أو .page_tabs
			$target.html(html); // وضع HTML مباشرة داخل العنصر الهدف
			if ($panel.length) { // إذا كانت اللوحة الأب موجودة
				$panel.attr('data-drop-loaded', '1'); // وضع علامة اكتمال التحميل
				$panel.attr('data-drop-ui-ver', DROP_LAZY_UI_VER); // تسجيل رقم إصدار الواجهة
				$panel.removeClass('drop-lazy-game'); // إزالة صنف التحميل الكسول
			} // نهاية شرط وجود اللوحة الأب
			$root = $target; // اعتبار العنصر الهدف هو الجذر
		} // نهاية شرط وجود $root

		$panel.children('.drop-tools-pending').children('.drop-game-tools').appendTo($root.find('.drop-tools-mount')); // نقل أدوات اللعبة المنتظرة إلى موضعها داخل اللوحة المحقونة
		if ($root[0]) $root[0].dispatchEvent(new CustomEvent('drop:board-mounted', { bubbles: true })); // إطلاق حدث مخصص drop:board-mounted لإبلاغ السكربتات بتركيب اللوحة
		var chain = $.Deferred().resolve().promise(); // إنشاء سلسلة وعود تبدأ بحالة مكتملة لتنفيذ السكربتات بالتسلسل
		$.each(scriptJobs, function(_, job) { // المرور على كل مهمة سكربت بالترتيب
			chain = chain.then(function() { // ربط كل مهمة بانتهاء المهمة التي تسبقها
				if (job.type === 'ext') { // إذا كانت المهمة سكربتاً خارجياً
					return loadScriptOnce(job.src); // تحميله وانتظار اكتماله قبل الانتقال للتالي
				} // نهاية شرط السكربت الخارجي
				try { // تنفيذ الكود المضمن في النطاق العام داخل كتلة try
					$.globalEval(job.code); // تنفيذ كود السكربت المضمن عالمياً
				} catch (err) { // التقاط أي خطأ برمجي أثناء تنفيذ السكربت
					if (window.console && console.error) { // التحقق من توفر وحدة التحكم console.error
						console.error('Drop lazy game script error:', err); // طباعة الخطأ في وحدة التحكم دون تعطيل باقي التطبيق
					} // نهاية شرط console.error
				} // نهاية كتلة try/catch
				return $.Deferred().resolve().promise(); // إرجاع وعد مكتمل للانتقال للمهمة التالية
			}); // نهاية chain.then
		}); // نهاية حلقة scriptJobs
		return chain.then(function() { return $panel.length ? $panel : $root; }); // إرجاع وعد يكتمل بعد تنفيذ جميع السكربتات مع إرجاع عنصر اللوحة
	} // نهاية دالة injectLazyGameHtml

	function showTabChrome(tab, $panel) { // دالة لإظهار لوحة التبويب المحددة وتحديث القوائم ورابط المتصفح
		$('.page_tabs').hide().removeClass('drop-tab-active').css('display', ''); // إخفاء جميع لوحات التبويبات وإزالة صنف النشاط منها
		$panel.addClass('drop-tab-active').css('display', 'block'); // تفعيل وإظهار اللوحة المطلوبة

		$('#landing_nav_tabs > li, .top-bar-section ul.tabs > li').removeClass('active'); // إزالة صنف active من جميع عناصر شريط التنقل العلوي
		$('.new_dropdown').removeClass('active'); // إزالة صنف active من القوائم المنسدلة
		if (MULTIPLY_TABS[tab]) { // إذا كان التبويب من ألعاب المضاعفة
			$('.drop-multiply-dropdown').addClass('active'); // تمييز القائمة المنسدلة لألعاب المضاعفة كنشطة
			syncMultiplySubmenu(tab); // مزامنة العنصر النشط في القائمة الفرعية للمضاعفة
		} // نهاية شرط ألعاب المضاعفة
		var sel = TAB_NAV[tab]; // جلب محدد CSS لرابط التبويب في القائمة
		if (sel) { // إذا وُجد المحدد
			var $a = $(sel).first(); // جلب أول عنصر مطابق للمحدد
			var $li = $a.closest('li'); // جلب عنصر القائمة <li> المحيط بالرابط
			if ($li.hasClass('new_dropdown') || $a.closest('.dropdown-content').length) { // إذا كان الرابط داخل قائمة منسدلة
				$li.closest('.new_dropdown').addClass('active'); // تفعيل القائمة المنسدلة الأب
				if (!$li.hasClass('new_dropdown')) { // إذا لم يكن $li نفسه هو القائمة المنسدلة
					$li = $a.closest('.new_dropdown'); // جلب عنصر القائمة المنسدلة الأب
					if ($li.length) $li.addClass('active'); // إضافة صنف active له إن وُجد
				} // نهاية شرط التحقق من $li
			} else if (!MULTIPLY_TABS[tab]) { // وإلا إذا لم يكن من ألعاب المضاعفة
				$li.addClass('active'); // إضافة صنف active لعنصر القائمة مباشرة
			} // نهاية شرط القائمة المنسدلة
		} // نهاية شرط وجود المحدد

		var root = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/').replace(/\/?$/, '/'); // تجهيز المسار الجذري مع ضمان وجود شرطة مائلة في نهايته
		var url = root + (tab === 'free_play' ? '#' : ('#' + tab)); // بناء الرابط الجديد مع الهاش المناسب للتبويب
		if (history.replaceState) { // التحقق من دعم المتصفح لواجهة history.replaceState
			history.replaceState(null, '', url); // تحديث شريط العنوان بدون إعادة تحميل الصفحة أو إضافة سجل جديد
		} else { // خطة بديلة للمتصفحات القديمة
			window.location.hash = tab === 'free_play' ? '#' : ('#' + tab); // تغيير الهاش مباشرة في عنوان المتصفح
		} // نهاية شرط history.replaceState
	} // نهاية دالة showTabChrome

	/** Force every Multiply board back to MANUAL BET (stops autobet + clears leaked UI). */ // تعليق توثيقي: إجبار كل لوحات المضاعفة على العودة لوضع الرهان اليدوي وإيقاف الرهان التلقائي
	function resetMultiplyBetModes() { // دالة لإعادة ضبط أوضاع الرهان في ألعاب المضاعفة إلى الوضع اليدوي
		$(document).trigger('drop:reset-bet-mode'); // إطلاق حدث مخصص لإبلاغ سكربتات الألعاب بإعادة الضبط وإيقاف الرهان التلقائي
		$('.game_content.drop-mode-manual .auto_bet_element').hide(); // إخفاء عناصر الرهان التلقائي في اللوحات ذات الوضع اليدوي
		$('.game_content.drop-mode-manual .manual_bet_element').show(); // إظهار عناصر الرهان اليدوي
		$('.game_content.drop-mode-manual [id$="_auto_betting_button"], .game_content.drop-mode-manual [id$="_stop_auto_betting"]').hide(); // إخفاء أزرار بدء وإيقاف الرهان التلقائي ذات البادئات المخصصة
		$('.game_content.drop-mode-manual #auto_betting_button, .game_content.drop-mode-manual #stop_auto_betting').hide(); // إخفاء أزرار بدء وإيقاف الرهان التلقائي ذات المعرفات القياسية
		$('.game_content.drop-mode-manual [id$="_autobet_results_box"], .game_content.drop-mode-manual #autobet_results_box').hide(); // إخفاء صناديق نتائج الرهان التلقائي
	} // نهاية دالة resetMultiplyBetModes

	function resetOutdatedLazyPanel($panel) { // دالة لإعادة تهيئة اللوحة الكسولة إذا كان إصدار واجهتها قديماً
		var gameKey = $panel.attr('data-drop-lazy-game'); // قراءة مفتاح اللعبة من اللوحة
		if (!gameKey) return; // الخروج إذا لم تكن لوحة تحميل كسول
		if ($panel.attr('data-drop-ui-ver') === DROP_LAZY_UI_VER) return; // الخروج إذا كان إصدار اللوحة مطابقاً للإصدار الحالي
		$('#drop-lazy-style-' + gameKey).remove(); // إزالة تنسيقات CSS القديمة الخاصة بهذه اللعبة
		$panel.find('.drop-tools-mount > .drop-game-tools').appendTo($panel.children('.drop-tools-pending')); // إعادة أدوات اللعبة إلى حاوية الانتظار لحمايتها من الحذف
		$panel.children('.game_content').remove(); // إزالة محتوى اللعبة المباشر القديم
		$panel.find('.game_content').remove(); // إزالة أي محتوى لعبة قديم متداخل
		if (!$panel.children('.drop-lazy-board-slot').length && !$panel.find('.drop-lazy-board-slot').length) { // إذا لم توجد حاوية مكانية للتحميل الكسول
			$panel.append( // إضافة حاوية تحميل مؤقتة جديدة داخل اللوحة
				'<div class="drop-lazy-board-slot" data-drop-lazy-game="' + gameKey + '">' + // وسم الحاوية المكانية مع مفتاح اللعبة
				'<div class="drop-lazy-loading center" style="padding:36px 16px;color:#333;">' + // حاوية رسالة التحميل
				'<p class="bold" style="margin:0 0 8px;">Loading game…</p></div></div>' // نص جاري تحميل اللعبة
			); // نهاية الإلحاق
		} // نهاية شرط إنشاء الحاوية المكانية
		$panel.removeAttr('data-drop-loaded').attr('data-drop-ui-ver', '').addClass('drop-lazy-game'); // إعادة ضبط سمات اللوحة لتصبح جاهزة لإعادة التحميل
		delete lazyLoading[gameKey]; // حذف أي حالة تحميل عالقة لهذا المفتاح
	} // نهاية دالة resetOutdatedLazyPanel

	function panelNeedsLazy($panel) { // دالة تتحقق مما إذا كانت اللوحة بحاجة إلى تحميل كسول الآن
		if (!$panel.length) return false; // إرجاع false إذا لم توجد اللوحة
		resetOutdatedLazyPanel($panel); // التحقق أولاً من قدم الإصدار وإعادة تهيئته إن لزم
		return $panel.attr('data-drop-loaded') !== '1' && ( // إرجاع true إذا لم تُحمّل اللوحة بعد وكانت تحمل صنفاً أو حاوية كسولة
			$panel.hasClass('drop-lazy-game') || $panel.find('.drop-lazy-board-slot').length > 0 // التحقق من الصنف أو الحاوية المكانية
		); // نهاية التعبير المنطقي
	} // نهاية دالة panelNeedsLazy

	/** // بداية تعليق توثيقي: توثيق معاملات دالة lazyLoadGamePanel
	 * @param {object} [opts] // كائن خيارات اختياري
	 * @param {boolean} [opts.silent] — background prefetch: no spinner/error UI on hidden tabs // عند التفعيل (تحميل مسبق بالخلفية): لا يعرض مؤشر تحميل أو رسالة خطأ
	 */ // نهاية التعليق التوثيقي
	function lazyLoadGamePanel(tab, $panel, opts) { // دالة لتحميل لوحة اللعبة كسولياً عبر AJAX وحقنها في الصفحة
		opts = opts || {}; // استخدام كائن فارغ إذا لم تُمرر خيارات
		var silent = !!opts.silent; // تحويل خيار الصمت إلى قيمة منطقية
		var gameKey = $panel.attr('data-drop-lazy-game') || tab; // تحديد مفتاح اللعبة من السمة أو من اسم التبويب
		if (lazyLoading[gameKey]) { // إذا كان هناك طلب تحميل جارٍ بالفعل لهذه اللعبة
			return lazyLoading[gameKey]; // إرجاع الوعد الجاري لتجنب طلبات مكررة
		} // نهاية شرط الطلب الجاري
		if ($panel.attr('data-drop-loaded') === '1') { // إذا كانت اللوحة محملة بالفعل
			return $.Deferred().resolve($panel).promise(); // إرجاع وعد مكتمل فوراً باللوحة
		} // نهاية شرط اكتمال التحميل مسبقاً
		var $slot = $panel.children('.drop-lazy-board-slot').first(); // البحث عن حاوية التحميل الكسول المباشرة
		if (!$slot.length) { // إذا لم توجد كابن مباشر
			$slot = $panel.find('.drop-lazy-board-slot').first(); // البحث عنها في الأحفاد
		} // نهاية شرط البحث في الأحفاد
		var $target = $slot.length ? $slot : $panel; // اعتماد الحاوية المكانية كهدف أو اللوحة كاملة كاحتياط
		if (!silent) { // إذا لم يكن التحميل صامتاً في الخلفية
			$target.html( // عرض مؤشر التحميل الهيكلي داخل الهدف
				'<div class="drop-lazy-loading center" style="padding:36px 16px;color:#333;">' + // حاوية رسالة التحميل
				'<p class="bold" style="margin:0 0 8px;">Loading game…</p>' + // نص جاري تحميل اللعبة
				(typeof DropSkelHtml === 'function' ? DropSkelHtml(220, 14) + '<br>' + DropSkelHtml(160, 14) : '') + // إضافة خطوط هيكل تحميل إذا توفرت الدالة
				'</div>' // إغلاق حاوية التحميل
			); // نهاية وضع HTML التحميل
		} // نهاية شرط العرض المرئي للتحميل
		if ($slot.length) { // إذا وُجدت الحاوية المكانية
			$slot.attr('data-drop-lazy-game', gameKey); // تثبيت مفتاح اللعبة عليها
		} // نهاية شرط الحاوية المكانية
		lazyLoading[gameKey] = $.ajax({ // إرسال طلب AJAX لجلب كود اللعبة وحفظ الوعد في lazyLoading
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php', // عنوان الطلب load.php
			type: 'POST', // نوع الطلب POST
			data: 'data=drop_game_panel&game=' + encodeURIComponent(gameKey) // تمرير نوع البيانات واسم اللعبة مشفراً
		}).then(function(out) { // معالجة الاستجابة عند نجاح الاتصال
			var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null; // محاولة تحليل الاستجابة عبر dropParseJson
			if (!obj) { // إذا لم تنجح المحاولة الأولى
				try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) { obj = null; } // تحليل النص إلى JSON بأمان
			} // نهاية التحليل البديل
			if (!obj || obj.ret != 1 || !obj.html) { // التحقق من عدم صحة الرد أو غياب HTML اللوحة
				if (!silent) { // إذا لم يكن التحميل صامتاً
					$target.html('<div class="drop-lazy-error center bold" style="padding:40px 16px;color:#c0392b;">Failed to load game. Please retry.</div>'); // عرض رسالة خطأ للمستخدم
				} // نهاية شرط الخطأ المرئي
				delete lazyLoading[gameKey]; // إزالة حالة التحميل من الخريطة
				return $.Deferred().reject().promise(); // رفض الوعد للإشارة إلى فشل التحميل
			} // نهاية شرط التحقق من صحة الرد
			if (!$target.closest('body').length) { // إذا تغير العنصر الهدف من DOM أثناء انتظار الطلب
				$slot = $panel.find('.drop-lazy-board-slot').first(); // إعادة البحث عن الحاوية المكانية
				$target = $slot.length ? $slot : $panel; // تحديث العنصر الهدف
			} // نهاية شرط التحقق من وجود الهدف في الصفحة
			if ($panel.attr('data-drop-loaded') === '1') { // إذا تم تحميل اللوحة أثناء انتظار هذا الطلب
				delete lazyLoading[gameKey]; // حذف سجل التحميل
				return $panel; // إرجاع اللوحة المحملة
			} // نهاية شرط التحقق المزدوج
			return injectLazyGameHtml($target, obj.html); // حقن كود اللعبة والأنماط والسكربتات وإرجاع الوعد
		}).then(function($root) { // عند نجاح الحقن وتنفيذ السكربتات
			delete lazyLoading[gameKey]; // تنظيف سجل التحميل الجاري
			return $root; // إرجاع عنصر اللوحة الجاهز
		}, function() { // عند فشل أي مرحلة في سلسلة الوعود
			delete lazyLoading[gameKey]; // تنظيف سجل التحميل الجاري
			if (!silent && $panel.attr('data-drop-loaded') !== '1') { // إذا كان التحميل مرئياً ولم تُحمّل اللوحة
				$target.html('<div class="drop-lazy-error center bold" style="padding:40px 16px;color:#c0392b;">Failed to load game. Please retry.</div>'); // عرض رسالة خطأ للمستخدم
			} // نهاية شرط رسالة الخطأ
			return $.Deferred().reject().promise(); // إرجاع وعد مرفوض
		}); // نهاية سلسلة .then
		return lazyLoading[gameKey]; // إرجاع الوعد الخاص بتحميل اللعبة
	} // نهاية دالة lazyLoadGamePanel

	function enqueueMultiplyPrefetch(preferFirst) { // دالة لإضافة ألعاب المضاعفة إلى طابور التحميل المسبق مع إعطاء الأولوية للعبة محددة
		var ordered = MULTIPLY_PREFETCH_ORDER.slice(); // نسخ مصفوفة الترتيب الافتراضي للألعاب
		if (preferFirst && MULTIPLY_TABS[preferFirst]) { // إذا وُجدت لعبة مفضلة للتحميل أولاً وكانت من ألعاب المضاعفة
			ordered = [preferFirst].concat(ordered.filter(function(k) { return k !== preferFirst; })); // وضعها في بداية المصفوفة وإزالتها من موقعها الأصلي
		} // نهاية شرط التفضيل
		$.each(ordered, function(_, key) { // المرور على جميع الألعاب بالترتيب الجديد
			if (prefetchQueue.indexOf(key) !== -1) return; // تخطي اللعبة إذا كانت موجودة بالفعل في الطابور
			var $p = $('#' + panelId(key)); // جلب لوحة اللعبة
			if (!panelNeedsLazy($p) && !lazyLoading[key]) return; // تخطيها إذا كانت محملة مسبقاً أو قيد التحميل
			prefetchQueue.push(key); // إضافتها إلى طابور التحميل المسبق
		}); // نهاية حلقة ordered
		if (preferFirst && MULTIPLY_TABS[preferFirst]) { // إذا كانت هناك لعبة مفضلة وموجودة بالفعل في الطابور في موقع متأخر
			var qi = prefetchQueue.indexOf(preferFirst); // إيجاد موقعها داخل الطابور
			if (qi > 0) { // إذا لم تكن في أول الطابور
				prefetchQueue.splice(qi, 1); // سحبها من موقعها الحالي
				prefetchQueue.unshift(preferFirst); // وضعها في مقدمة الطابور
			} // نهاية شرط إعادة الترتيب
		} // نهاية شرط التحقق من الأولوية في الطابور
		runMultiplyPrefetchQueue(); // تشغيل معالج طابور التحميل المسبق
	} // نهاية دالة enqueueMultiplyPrefetch

	function runMultiplyPrefetchQueue() { // دالة لمعالجة طابور التحميل المسبق لعبة تلو الأخرى بالتتابع
		if (prefetchRunning) return; // الخروج إذا كانت المعالجة تعمل بالفعل
		prefetchRunning = true; // تعيين حالة التشغيل إلى true
		function next() { // دالة داخلية متكررة لسحب وتحميل اللعبة التالية من الطابور
			while (prefetchQueue.length) { // طالما توجد ألعاب في الطابور
				var key = prefetchQueue.shift(); // سحب اسم اللعبة الأولى من الطابور
				var $p = $('#' + panelId(key)); // جلب عنصر اللوحة الخاصة بها
				if (!$p.length || $p.attr('data-drop-loaded') === '1') { // إذا لم توجد اللوحة أو كانت محملة بالفعل
					continue; // الانتقال فوراً للعبة التالية في الحلقة
				} // نهاية شرط التخطي
				if (lazyLoading[key] && activeTab === key) { // إذا كانت اللعبة قيد التحميل حالياً وهي التبويب النشط
					lazyLoading[key].always(function() { setTimeout(next, 80); }); // انتظار انتهاء تحميلها ثم المتابعة بعد 80 مللي ثانية
					return; // التوقف مؤقتاً لحين انتهاء التحميل الجاري
				} // نهاية شرط التحميل الجاري للتبويب النشط
				lazyLoadGamePanel(key, $p, { silent: activeTab !== key }).always(function() { // تحميل اللعبة بصمت إذا لم تكن هي النشطة حالياً
					setTimeout(next, 120); // الانتظار 120 مللي ثانية بعد الانتهاء ثم تحميل اللعبة التالية
				}); // نهاية استدعاء lazyLoadGamePanel
				return; // الخروج من الدالة انتظاراً لاكتمال الطلب الحالي
			} // نهاية حلقة while
			prefetchRunning = false; // عند فراغ الطابور، إعادة ضبط حالة التشغيل إلى false
		} // نهاية دالة next
		next(); // بدء معالجة أول عنصر في الطابور
	} // نهاية دالة runMultiplyPrefetchQueue

	/** Warm Multiply boards in background (idle after SPA paint, or when entering Multiply). */ // تعليق توثيقي: تجهيز لوحات المضاعفة في الخلفية عند الخمول أو عند دخول قسم المضاعفة
	function kickMultiplyPrefetch(preferFirst) { // دالة لبدء التحميل المسبق لألعاب المضاعفة
		prefetchKickStarted = true; // تسجيل أن التحميل المسبق قد بدأ
		enqueueMultiplyPrefetch(preferFirst || null); // جدولة الألعاب في الطابور مع تمرير اللعبة المفضلة إن وُجدت
	} // نهاية دالة kickMultiplyPrefetch

	function multiplyStickyOffset() { // دالة لحساب الارتفاع العلوي الثابت (شريط التنقل + شريط الإعلانات) لتصحيح التمرير
		var topbar = 45; // القيمة الافتراضية لارتفاع الشريط العلوي بالبكسل
		var announce = 0; // القيمة الافتراضية لارتفاع شريط الإعلان العام
		try { // محاولة قراءة القيم الفعلية من متغيرات CSS
			var cs = window.getComputedStyle(document.documentElement); // جلب الأنماط المحسوبة للعنصر الجذري
			topbar = parseFloat(cs.getPropertyValue('--drop-topbar-h')) || 45; // قراءة متغير ارتفاع الشريط العلوي
			announce = parseFloat(cs.getPropertyValue('--drop-announce-h')) || 0; // قراءة متغير ارتفاع شريط الإعلان
		} catch (e) {} // تجاهل أي خطأ إن لم يدعم المتصفح ذلك
		return topbar + announce + 16; // إرجاع مجموع الارتفاعات مضافاً إليه هامش 16 بكسل
	} // نهاية دالة multiplyStickyOffset

	/** Scroll How to play into view (below sticky header) after switching a Multiply game. */ // تعليق توثيقي: تمرير الصفحة لوضع شريط "كيفية اللعب" أسفل الرأس الثابت بعد التبديل للعبة مضاعفة
	function scrollMultiplyHowtoIntoView(tab, attempt) { // دالة لتمرير الصفحة بسلاسة إلى شريط How to play الخاص باللعبة
		attempt = attempt || 0; // رقم محاولة الانتظار (يبدأ من 0)
		if (!MULTIPLY_TABS[tab] || activeTab !== tab) return; // الخروج إذا لم يكن التبويب من ألعاب المضاعفة أو تغيّر التبويب النشط
		var $panel = $('#' + panelId(tab)); // جلب لوحة اللعبة الحالية
		var $howto = $panel.find('.drop-howto-bar').first(); // البحث عن أول شريط drop-howto-bar داخل اللوحة
		if (!$howto.length || !$howto.offset() || !$panel.is(':visible')) { // إذا لم يظهر الشريط أو اللوحة بعد
			if (attempt < 12) { // المحاولة حتى 12 مرة بحد أقصى
				setTimeout(function() { scrollMultiplyHowtoIntoView(tab, attempt + 1); }, 80); // إعادة المحاولة بعد 80 مللي ثانية
			} // نهاية شرط الحد الأقصى للمحاولات
			return; // الخروج انتظاراً للمحاولة التالية
		} // نهاية شرط عدم الجاهزية
		var y = $howto.offset().top - multiplyStickyOffset(); // حساب موضع التمرير الرأسي مطروحاً منه ارتفاع الأشرطة الثابتة
		if (y < 0) y = 0; // منع التمرير لقيمة سالبة
		$('html, body').stop(true).animate({ scrollTop: y }, 220); // تحريك التمرير بسلاسة إلى الموضع y خلال 220 مللي ثانية
	} // نهاية دالة scrollMultiplyHowtoIntoView

	window.DropSwitchPageTabs = function(tab) { // الدالة العامة الرئيسية للتبديل بين تبويبات الصفحة بنظام SPA
		var requested = tab || 'free_play'; // حفظ الاسم الأصلي المطلوب للتبويب قبل التوحيد
		tab = normalizeTab(tab); // توحيد اسم التبويب والتحقق من صلاحية ظهوره
		var pid = panelId(tab); // الحصول على معرّف اللوحة المقابلة
		var $panel = $('#' + pid); // جلب عنصر اللوحة من الصفحة
		if (!$panel.length) { // إذا لم تُوجد اللوحة في الصفحة
			if (tab !== 'free_play' && $('#free_play_tab').length) { // إذا لم يكن التبويب هو free_play وكانت لوحة free_play موجودة
				return DropSwitchPageTabs('free_play'); // التبديل الاحتياطي إلى تبويب اللعب المجاني
			} // نهاية شرط الرجوع للعب المجاني
			return false; // إرجاع false للدلالة على عدم العثور على اللوحة
		} // نهاية شرط عدم وجود اللوحة

		var needsLazy = panelNeedsLazy($panel); // التحقق مما إذا كانت اللوحة تحتاج إلى تحميل كسول
		showTabChrome(tab, $panel); // إظهار اللوحة وتحديث القوائم ورابط الصفحة فوراً
		syncBottomNav(requested, tab); // مزامنة شريط التنقل السفلي

		var changed = (activeTab !== tab); // التحقق هل تغير التبويب فعلاً عن التبويب النشط السابق
		activeTab = tab; // تحديث التبويب النشط إلى التبويب الجديد

		if (changed) { // إذا تغيّر التبويب
			resetMultiplyBetModes(); // إعادة ضبط ألعاب المضاعفة إلى الوضع اليدوي وإيقاف أي رهان تلقائي
		} // نهاية شرط تغيّر التبويب

		if (MULTIPLY_TABS[tab]) { // إذا كان التبويب الجديد لعبة من ألعاب المضاعفة
			kickMultiplyPrefetch(tab); // بدء/توجيه التحميل المسبق مع إعطاء الأولوية لهذه اللعبة
		} // نهاية شرط ألعاب المضاعفة

		if (needsLazy) { // إذا كانت اللوحة تحتاج إلى تحميل كسول
			lazyLoadGamePanel(tab, $panel, { silent: false }).then(function() { // تحميل اللوحة مع إظهار مؤشر التحميل ثم تنفيذ التالي عند الانتهاء
				var $fresh = $('#' + pid); // إعادة جلب اللوحة المحدّثة بعد الاستبدال
				if ($fresh.length && activeTab === tab) { // التأكد من وجودها وأن المستخدم ما زال على نفس التبويب
					showTabChrome(tab, $fresh); // إعادة تأكيد ظهور اللوحة الجديدة وتحديث حالتها
					syncBottomNav(requested, tab); // إعادة مزامنة الشريط السفلي
					resetMultiplyBetModes(); // إعادة ضبط أوضاع الرهان للوحة الجديدة
					$(document).trigger('drop:tab-show', [tab]); // إطلاق حدث drop:tab-show لإبلاغ باقي الوحدات بظهور التبويب
					scrollMultiplyHowtoIntoView(tab); // تمرير الصفحة إلى شريط How to play إن أمكن
				} // نهاية شرط البقاء على نفس التبويب
			}); // نهاية .then بعد التحميل الكسول
			if (MULTIPLY_TABS[tab]) { // أثناء انتظار التحميل إذا كان التبويب لعبة مضاعفة
				scrollMultiplyHowtoIntoView(tab); // محاولة التمرير لشريط How to play
			} // نهاية شرط ألعاب المضاعفة
			return true; // إرجاع true للدلالة على نجاح بدء التبديل
		} // نهاية شرط needsLazy

		if (changed) { // إذا كانت اللوحة محمّلة مسبقاً وتغيّر التبويب
			$(document).trigger('drop:tab-show', [tab]); // إطلاق حدث drop:tab-show
			if (tab === 'tasks' && typeof window.DropRefreshTasksPanel === 'function') { // إذا كان التبويب هو المهام وتوفرت دالة التحديث
				window.DropRefreshTasksPanel(); // تحديث لوحة المهام تلقائياً
			} // نهاية شرط لوحة المهام
		} // نهاية شرط تغيّر التبويب
		if (MULTIPLY_TABS[tab]) { // إذا كان التبويب من ألعاب المضاعفة
			scrollMultiplyHowtoIntoView(tab); // تمرير الصفحة إلى شريط How to play
		} // نهاية شرط ألعاب المضاعفة
		return true; // إرجاع true للدلالة على نجاح التبديل
	}; // نهاية دالة DropSwitchPageTabs

	/* Entering FREE faucet or any MULTIPLY game → refresh progress + level. */ // تعليق توثيقي: عند دخول الصنبور أو أي لعبة مضاعفة يتم تحديث التقدم والمستوى
	$(document).on('drop:tab-show', function(e, tab) { // الاستماع لحدث ظهور التبويب drop:tab-show
		tab = normalizeTab(tab); // توحيد اسم التبويب
		if (tab === 'free_play' || MULTIPLY_TABS[tab]) { // إذا كان التبويب هو الصنبور أو إحدى ألعاب المضاعفة
			DropFetchUserSnapshot(null); // جلب أحدث لقطة لبيانات المستخدم وتحديث الواجهة
		} // نهاية شرط التبويبات المستهدفة
	}); // نهاية مستمع حدث drop:tab-show

	function tabFromHash() { // دالة لاستخراج اسم التبويب من جزء الهاش (#) في رابط المتصفح
		var h = (window.location.hash || '#').replace(/^#/, ''); // قراءة الهاش وإزالة علامة # من بدايته
		if (!h) return 'free_play'; // إرجاع free_play إذا كان الهاش فارغاً
		/* Keep raw hash so DropSwitchPageTabs can sync bottom-nav (e.g. tasks vs rewards). */ // تعليق أصلي: الاحتفاظ بالهاش الخام لتتمكن DropSwitchPageTabs من مزامنة الشريط السفلي بدقة
		return h; // إرجاع قيمة الهاش كما هي
	} // نهاية دالة tabFromHash

	/* #deposit / #withdraw deep links (deposit.php / withdraw.php redirect here). */ // تعليق توثيقي: الروابط العميقة #deposit و#withdraw لفتح نافذتي الإيداع والسحب
	function dwModalFromHash() { // دالة لتحديد معرّف نافذة الإيداع أو السحب بناءً على الهاش
		var h = (window.location.hash || '').replace(/^#/, '').toLowerCase(); // قراءة الهاش وإزالة # وتحويله لأحرف صغيرة
		if (h === 'deposit') return 'myModal16'; // إذا كان الهاش deposit تُرجع معرّف نافذة الإيداع myModal16
		if (h === 'withdraw') return 'myModal15'; // إذا كان الهاش withdraw تُرجع معرّف نافذة السحب myModal15
		return null; // إرجاع null في الحالات الأخرى
	} // نهاية دالة dwModalFromHash

	function openDwModal(modalId) { // دالة لفتح نافذة الإيداع أو السحب بالمعرّف المحدد
		if (typeof window.DropOpenReveal === 'function') { // التحقق من وجود دالة فتح النوافذ العامة DropOpenReveal
			window.DropOpenReveal(modalId); // استدعاؤها لفتح النافذة المطلوبة
		} // نهاية شرط وجود الدالة
	} // نهاية دالة openDwModal

	function bindSpaNav() { // دالة لربط أحداث النقر على جميع روابط التنقل الداخلية بنظام SPA
		var map = { // خريطة تربط محدد CSS لكل رابط باسم التبويب المقابل له
			'.free_play_link': 'free_play', // ربط رابط اللعب المجاني بتبويب free_play
			'.double_your_btc_link': 'double_your_btc', // ربط رابط النرد بتبويب double_your_btc
			'.limbo_link': 'limbo', // ربط رابط ليمبو بتبويب limbo
			'.mines_link': 'mines', // ربط رابط الألغام بتبويب mines
			'.tower_link': 'tower', // ربط رابط البرج بتبويب tower
			'.chicken_link': 'chicken', // ربط رابط الدجاجة بتبويب chicken
			'.keno_link': 'keno', // ربط رابط كينو بتبويب keno
			'.sicbo_link': 'sicbo', // ربط رابط سيك بو بتبويب sicbo
			'.plinko_link': 'plinko', // ربط رابط بلينكو بتبويب plinko
			'.slots_link': 'slots', // ربط رابط السلوتس بتبويب slots
			'.baccarat_link': 'baccarat', // ربط رابط الباكارات بتبويب baccarat
			'.blackjack_link': 'blackjack', // ربط رابط البلاك جاك بتبويب blackjack
			'.wager_promotion_link': 'contests', // ربط رابط المسابقات بتبويب contests
			'.rewards_link': 'rewards', // ربط رابط المكافآت بتبويب rewards
			'.surveys_link': 'surveys', // ربط رابط الاستطلاعات بتبويب surveys
			'.earn_btc_link': 'earn', // ربط رابط الكسب بتبويب earn
			'.cashback_link': 'cashback', // ربط رابط الكاش باك بتبويب cashback
			'.tasks_link': 'tasks', // ربط رابط المهام بتبويب tasks
			'.refer_link': 'refer', // ربط رابط الإحالات بتبويب refer
			'.faq_link': 'faq', // ربط رابط الأسئلة الشائعة بتبويب faq
			'.payouts_link': 'payouts', // ربط رابط المدفوعات بتبويب payouts
			'.history_link': 'history', // ربط رابط السجل بتبويب history
			'.edit_link': 'account' // ربط رابط الحساب بتبويب account
		}; // نهاية خريطة الروابط
		$.each(map, function(sel, tab) { // المرور على كل زوج (محدد، تبويب) في الخريطة
			$(document).on('click', sel, function(e) { // ربط حدث النقر المفوض على المستند لكل محدد
				e.preventDefault(); // منع السلوك الافتراضي للرابط (تجنب إعادة تحميل الصفحة)
				DropSwitchPageTabs(tab); // التبديل إلى التبويب المطلوب
				if (!MULTIPLY_TABS[tab]) { // إذا لم يكن التبويب من ألعاب المضاعفة
					$('html, body').animate({ scrollTop: 0 }, 150); // التمرير إلى أعلى الصفحة خلال 150 مللي ثانية
				} // نهاية شرط عدم كون التبويب لعبة مضاعفة
			}); // نهاية مستمع النقر
		}); // نهاية حلقة الخريطة
		$(document).on('click', '.drop_multiply_game_link', function(e) { // ربط النقر على روابط ألعاب المضاعفة الموحدة
			e.preventDefault(); // منع الانتقال الافتراضي للرابط
			var tab = $(this).attr('data-multiply-tab') || 'double_your_btc'; // قراءة اسم اللعبة من السمة data-multiply-tab أو استخدام النرد افتراضياً
			DropSwitchPageTabs(tab); // التبديل إلى تبويب اللعبة المحددة
		}); // نهاية مستمع روابط ألعاب المضاعفة
		$('#logo_span_container').on('click', function(e) { // ربط النقر على شعار الموقع
			e.preventDefault(); // منع السلوك الافتراضي
			DropSwitchPageTabs('free_play'); // العودة إلى تبويب اللعب المجاني الرئيسي
			$('html, body').animate({ scrollTop: 0 }, 200); // التمرير لأعلى الصفحة خلال 200 مللي ثانية
		}); // نهاية مستمع النقر على الشعار
	} // نهاية دالة bindSpaNav

	function syncTopbarOffset() { // دالة لمزامنة متغيرات CSS الخاصة بارتفاع الشريط العلوي وشريط الإعلان
		var $fixed = $('.drop-app-topbar.fixed, .large-12.fixed').first(); // جلب أول شريط علوي ثابت في الصفحة
		if (!$fixed.length) return; // الخروج إذا لم يوجد شريط علوي ثابت
		var h = (window.innerWidth > 768) ? 45 : ($fixed.outerHeight() || 45); // اعتماد 45 بكسل على الشاشات الكبيرة أو الارتفاع الفعلي للشريط على الجوال
		document.documentElement.style.setProperty('--drop-topbar-h', h + 'px'); // تحديث متغير CSS --drop-topbar-h في جذر المستند
		/* Keep --drop-announce-h in sync with the fixed ticker when present. */ // تعليق أصلي: إبقاء متغير ارتفاع الإعلان متزامناً مع الشريط الإخباري الثابت عند وجوده
		var $announce = $('.drop-global-announce').first(); // جلب شريط الإعلان العام إن وُجد
		if ($announce.length && $announce.is(':visible')) { // التحقق من وجود شريط الإعلان وظهوره
			var ah = Math.round($announce.outerHeight() || 0); // حساب ارتفاعه الفعلي مقرباً لأقرب عدد صحيح
			if (ah > 0) { // إذا كان الارتفاع أكبر من صفر
				document.documentElement.style.setProperty('--drop-announce-h', ah + 'px'); // تحديث متغير CSS --drop-announce-h
			} // نهاية شرط الارتفاع الموجب
		} // نهاية شرط شريط الإعلان
		/* // بداية تعليق أصلي: سبب عدم ضبط marginTop بالبكسل مباشرة
		 * Do NOT set marginTop in px here. Inline px used to wipe the initial // لا تضبط marginTop بالبكسل هنا لأن ذلك يمسح معادلة calc الابتدائية
		 * calc(topbar + announce) right after ready/resize → content jumps up // مما يسبب قفز المحتوى للأعلى تحت شريط الإشعارات
		 * under the notification bar. CSS !important calc owns the offset. // معادلة CSS المزودة بـ !important هي المسؤولة عن الإزاحة
		 */ // نهاية التعليق الأصلي
		var el = document.getElementById('top_margin_dep_withdraw_buttons'); // جلب عنصر هامش أزرار الإيداع والسحب
		if (el && el.style) { // التحقق من وجود العنصر وخاصية style
			el.style.marginTop = ''; // تفريغ أي marginTop مضمّن لتطبيق قاعدة CSS calc
			el.style.paddingTop = '0'; // ضبط paddingTop على 0
		} // نهاية شرط العنصر
	} // نهاية دالة syncTopbarOffset

	function startJackpotCountdown() { // دالة لتشغيل مؤقت العد التنازلي للجائزة الكبرى (Jackpot) حتى منتصف الليل UTC
		var $el = $('#drop_jackpot_timer'); // جلب عنصر مؤقت الجائزة الكبرى
		if (!$el.length) return; // الخروج إذا لم يوجد المؤقت في الصفحة
		function msToMidnight() { // دالة داخلية لحساب الثواني المتبقية حتى منتصف الليل بتوقيت UTC
			var now = new Date(); // الحصول على التاريخ والوقت الحالي
			var end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0)); // تحديد منتصف ليل اليوم التالي بتوقيت UTC
			return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000)); // حساب الفرق بالثواني مع ضمان عدم النزول عن صفر
		} // نهاية دالة msToMidnight
		function tick() { // دالة داخلية لتحديث عرض الساعات والدقائق والثواني كل ثانية
			var sec = msToMidnight(); // جلب إجمالي الثواني المتبقية
			var h = Math.floor(sec / 3600); // حساب عدد الساعات المتبقية
			var m = Math.floor((sec % 3600) / 60); // حساب عدد الدقائق المتبقية
			var s = sec % 60; // حساب عدد الثواني المتبقية
			function p(n) { return (n < 10 ? '0' : '') + n; } // دالة مساعدة لإضافة صفر يسار الأرقام الأقل من 10
			$('#drop_jp_h').text(p(h)); // تحديث عنصر الساعات
			$('#drop_jp_m').text(p(m)); // تحديث عنصر الدقائق
			$('#drop_jp_s').text(p(s)); // تحديث عنصر الثواني
		} // نهاية دالة tick
		tick(); // تنفيذ التحديث الأول فوراً دون انتظار ثانية
		setInterval(tick, 1000); // تكرار استدعاء دالة tick كل 1000 مللي ثانية (كل ثانية)
	} // نهاية دالة startJackpotCountdown

	function canonicalizeSpaUrl() { // دالة لتوحيد صيغة رابط المتصفح ليتوافق مع مسار SPA والهاش
		if (!history.replaceState) return; // الخروج إذا لم يدعم المتصفح history.replaceState
		var root = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/').replace(/\/?$/, '/'); // تجهيز المسار الجذري مع شرطة مائلة في نهايته
		var hash = window.location.hash || '#'; // قراءة الهاش الحالي أو استخدام '#'
		if (hash === '') hash = '#'; // ضمان وجود '#' إذا كان الهاش نصاً فارغاً
		var clean = root + (hash.charAt(0) === '#' ? hash : ('#' + hash)); // بناء الرابط الموحّد النهائي
		try { // محاولة استبدال الرابط بأمان
			if (window.location.href !== clean) { // إذا اختلف الرابط الحالي عن الصيغة الموحّدة
				history.replaceState(null, '', clean); // تحديث الرابط في شريط العنوان دون إعادة التحميل
			} // نهاية شرط اختلاف الرابط
		} catch (e) {} // تجاهل أي استثناء أمني محتمل من المتصفح
	} // نهاية دالة canonicalizeSpaUrl

	$(function() { // دالة تُنفّذ عند اكتمال تحميل شجرة المستند (DOM Ready)
		if (!$('#main_content .page_tabs').length) return; // الخروج إذا لم توجد تبويبات صفحات داخل #main_content
		$('.page_tabs').hide().css('display', ''); // إخفاء جميع لوحات التبويبات مبدئياً وتنظيف نمط العرض
		canonicalizeSpaUrl(); // توحيد صيغة رابط الصفحة
		bindSpaNav(); // ربط جميع روابط التنقل بنظام التبديل السلس
		syncTopbarOffset(); // ضبط إزاحة الشريط العلوي وشريط الإعلان
		startJackpotCountdown(); // بدء عداد الجائزة الكبرى
		$(window).on('resize', syncTopbarOffset); // إعادة ضبط الإزاحة عند تغيير حجم نافذة المتصفح
		/* After any bet/claim that updates balance → refresh wager progress. */ // تعليق توثيقي: بعد أي رهان أو مطالبة تحدث الرصيد يتم تحديث تقدم الرهان
		if (typeof window.dropUpdateBalance === 'function' && !window.dropUpdateBalance._wpHooked) { // التحقق من وجود دالة تحديث الرصيد وعدم ربطها مسبقاً
			var _dropUpdateBalanceOrig = window.dropUpdateBalance; // حفظ نسخة من دالة تحديث الرصيد الأصلية
			window.dropUpdateBalance = function(unitsOrDisplay) { // تغليف الدالة الأصلية بدالة جديدة لإضافة التحديث التلقائي للتقدم
				_dropUpdateBalanceOrig(unitsOrDisplay); // استدعاء الدالة الأصلية لتحديث الرصيد كالمعتاد
				if (typeof DropScheduleWagerProgressRefresh === 'function') { // التحقق من وجود دالة جدولة تحديث تقدم الرهان
					DropScheduleWagerProgressRefresh(); // جدولة تحديث تقدم الرهان
				} // نهاية شرط الدالة
			}; // نهاية تغليف الدالة
			window.dropUpdateBalance._wpHooked = true; // وضع علامة لمنع تغليف الدالة أكثر من مرة
		} // نهاية شرط تغليف dropUpdateBalance
		var dwModal = dwModalFromHash(); // capture before tab switch rewrites the hash // التقاط نافذة الإيداع/السحب من الهاش قبل أن يقوم التبديل بإعادة كتابة الهاش
		if (!DropSwitchPageTabs(tabFromHash())) { // التبديل إلى التبويب المحدد في الهاش عند فتح الصفحة
			DropSwitchPageTabs('free_play'); // في حال فشل التبديل يُفتح تبويب free_play كافتراضي
		} // نهاية شرط التبديل الابتدائي
		if (dwModal) { // إذا طلب الهاش فتح نافذة الإيداع أو السحب
			openDwModal(dwModal); // فتح النافذة المطلوبة
		} // نهاية شرط نافذة الإيداع/السحب
		$(window).on('hashchange', function() { // الاستماع لتغيّر الهاش في رابط المتصفح (مثل أزرار الرجوع والأمام)
			var dw = dwModalFromHash(); // التحقق من وجود طلب فتح نافذة إيداع أو سحب في الهاش الجديد
			if (!DropSwitchPageTabs(tabFromHash())) { // التبديل للتبويب الموافق للهاش الجديد
				DropSwitchPageTabs('free_play'); // الرجوع إلى free_play إذا تعذّر التبديل
			} // نهاية شرط التبديل عند تغير الهاش
			if (dw) { // إذا تضمن الهاش الجديد إيداعاً أو سحباً
				openDwModal(dw); // فتح النافذة المطلوبة
			} // نهاية شرط نافذة الإيداع/السحب
		}); // نهاية مستمع hashchange
		/* Background-warm Multiply boards after first paint (even from FREE). */ // تعليق توثيقي: تجهيز لوحات ألعاب المضاعفة في الخلفية بعد الرسم الأول للصفحة
		function idlePrefetch() { // دالة لبدء التحميل المسبق في وقت خمول المتصفح
			if (prefetchKickStarted && MULTIPLY_TABS[activeTab]) return; // الخروج إذا كان التحميل المسبق قد بدأ بالفعل على لعبة مضاعفة
			kickMultiplyPrefetch(MULTIPLY_TABS[activeTab] ? activeTab : 'double_your_btc'); // بدء التحميل المسبق مع تفضيل اللعبة النشطة أو double_your_btc
		} // نهاية دالة idlePrefetch
		if (window.requestIdleCallback) { // التحقق من دعم المتصفح لدالة requestIdleCallback
			window.requestIdleCallback(idlePrefetch, { timeout: 2000 }); // تنفيذ التحميل المسبق في وقت الخمول أو بحد أقصى خلال ثانيتين
		} else { // خطة بديلة للمتصفحات التي لا تدعم requestIdleCallback
			setTimeout(idlePrefetch, 900); // تنفيذ التحميل المسبق بعد 900 مللي ثانية
		} // نهاية شرط requestIdleCallback
	}); // نهاية دالة جاهزية المستند (DOM Ready)
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها