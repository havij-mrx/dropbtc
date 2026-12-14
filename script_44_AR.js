(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	var secondsLeft = 14016; // عدد الثواني المتبقية على انتهاء جولة المسابقة الأسبوعية الحالية
	var msgUser = "USER"; // عنوان عمود اسم المستخدم في جدول الفائزين
	var msgAmountWon = "AMOUNT WON"; // عنوان عمود قيمة الجائزة المربوحة
	var msgWagered = "WAGERED"; // عنوان عمود إجمالي المراهنات لمسابقة الرهان
	var msgRefWagered = "REF. WAGERED"; // عنوان عمود إجمالي مراهنات الإحالات لمسابقة الإحالة
	var msgEmptyWeek = "No entries yet this week."; // رسالة تُعرض عند عدم وجود مشاركات هذا الأسبوع
	var msgEmptyRound = "No winner data for this round."; // رسالة تُعرض عند عدم وجود بيانات فائزين لجولة سابقة
	var msgNoData = "No contest data available."; // رسالة تُعرض عند تعذر جلب بيانات المسابقة
	var msgLoadMore = "Load more"; // نص زر عرض المزيد من الصفوف المخفية
	var msgPrevTitleTpl = "CONTEST {RANGE} WINNERS"; // قالب عنوان قسم فائزي الجولات السابقة
	var contestPreviewRows = 10; // عدد الصفوف الظاهرة مبدئياً قبل الضغط على زر "عرض المزيد"

	function renderCountdown() { // دالة لحساب وعرض الأيام والساعات والدقائق والثواني المتبقية في العداد
		var s = Math.max(0, secondsLeft); // ضمان عدم نزول الثواني المتبقية عن الصفر
		$('#cd_days').text(Math.floor(s / 86400)); // حساب وعرض عدد الأيام المتبقية (اليوم = 86400 ثانية)
		$('#cd_hours').text(Math.floor((s % 86400) / 3600)); // حساب وعرض الساعات المتبقية بعد الأيام
		$('#cd_minutes').text(Math.floor((s % 3600) / 60)); // حساب وعرض الدقائق المتبقية بعد الساعات
		$('#cd_seconds').text(s % 60); // حساب وعرض الثواني المتبقية
	} // نهاية دالة renderCountdown
	renderCountdown(); // تحديث العداد فوراً عند تحميل السكربت
	setInterval(function() { if (secondsLeft > 0) { secondsLeft--; renderCountdown(); } }, 1000); // إنقاص ثانية واحدة وإعادة رسم العداد كل 1000 مللي ثانية طالما لم يصل للصفر

	function rankClass(i) { // دالة تُرجع صنف CSS الخاص بلون وتنسيق صف المتصدر حسب ترتيبه (بدءاً من 0)
		if (i === 0) return 'wager_rank_1'; // تنسيق خاص للمركز الأول
		if (i === 1 || i === 2) return 'wager_rank_2_3'; // تنسيق خاص للمركزين الثاني والثالث
		if (i === 3 || i === 4 || i === 5) return 'wager_rank_4_5_6'; // تنسيق خاص للمراكز الرابع والخامس والسادس
		return 'wager_rank_7_8_9_10'; // تنسيق خاص للمركز السابع فما بعد
	} // نهاية دالة rankClass

	function contestSkeletonHtml(rows) { // دالة لإنشاء كود HTML لهيكل التحميل المؤقت (Skeleton) لجدول المسابقة
		rows = rows || 10; // استخدام 10 صفوف كعدد افتراضي
		var html = ''; // متغير لتجميع HTML الصفوف
		for (var i = 0; i < rows; i++) { // حلقة لإنشاء عدد rows من صفوف التحميل
			html += '<div class="drop-skel-contest-row" aria-hidden="true">' + // فتح صف الهيكل وإخفاؤه عن قارئات الشاشة
				'<span class="drop-skel drop-skel-rank"></span>' + // عنصر هيكل لخانة الترتيب
				'<span class="drop-skel drop-skel-user"></span>' + // عنصر هيكل لخانة المستخدم
				'<span class="drop-skel drop-skel-amt"></span>' + // عنصر هيكل لخانة المبلغ المراهن به
				'<span class="drop-skel drop-skel-prize"></span>' + // عنصر هيكل لخانة الجائزة
				'</div>'; // إغلاق صف الهيكل
		} // نهاية الحلقة التكرارية
		return html; // إرجاع HTML هيكل التحميل
	} // نهاية دالة contestSkeletonHtml

	function winnersSkeletonHtml(wagerLabel) { // دالة لإنشاء هيكل التحميل المؤقت لجدول الفائزين السابقين مع ترويسة الأعمدة
		var header = '<div class="large-12 small-12 columns center lottery_winner_table_box_container effect2">' + // فتح حاوية ترويسة الجدول
			'<div class="font_bold large-1 small-1 columns center lottery_winner_table_box lottery_winner_table_first_last_cell gold">#</div>' + // عمود الترتيب
			'<div class="font_bold large-4 small-4 columns center lottery_winner_table_box lottery_winner_table_second_cell gold">' + msgUser + '</div>' + // عمود اسم المستخدم
			'<div class="font_bold large-3 small-3 columns center lottery_winner_table_box lottery_winner_table_third_cell gold">' + msgAmountWon + '</div>' + // عمود المبلغ المربوح
			'<div class="font_bold large-4 small-4 columns center lottery_winner_table_box lottery_winner_table_first_last_cell gold">' + wagerLabel + '</div>' + // عمود الرهان بالتسمية الممررة
			'</div>'; // إغلاق الترويسة
		return header + contestSkeletonHtml(5); // إرجاع الترويسة متبوعة بـ 5 صفوف هيكل تحميل
	} // نهاية دالة winnersSkeletonHtml

	function contestUserParts(e) { // دالة لفصل أيقونة المستخدم/البوت عن اسمه وإعداد سمة title للتلميح
		var plain = (e && e.user_name) ? String(e.user_name) : ''; // قراءة اسم المستخدم المجرد
		var raw = (e && e.user_name_html) ? String(e.user_name_html) : ''; // قراءة HTML الاسم إن وُجد (قد يحتوي على أيقونة)
		var icon = ''; // متغير لتخزين HTML الأيقونة
		var name = plain || '—'; // الاسم الافتراضي المعروض
		if (raw) { // إذا توفر HTML مخصص للاسم
			var m = raw.match(/^(<img\b[^>]*>|<span\b[^>]*class="[^"]*contest-bot-icon-spacer[^"]*"[^>]*><\/span>)/i); // البحث عن صورة أو عنصر فاصل الأيقونة في بداية النص
			if (m) { // إذا وُجدت أيقونة في البداية
				icon = m[1]; // فصل الأيقونة
				name = raw.slice(m[0].length) || name; // استخراج الاسم المتبقي بعد الأيقونة
			} else { // إذا لم توجد أيقونة في البداية
				name = raw; // استخدام raw كاسم كامل
			} // نهاية شرط الأيقونة
		} // نهاية شرط raw
		return { // إرجاع كائن بأجزاء المستخدم الجاهزة للعرض
			plain: plain, // الاسم النصي المجرد
			icon: icon, // HTML الأيقونة
			name: name, // HTML الاسم
			titleAttr: plain ? (' title="' + plain.replace(/"/g, '&quot;') + '"') : '' // سمة title مشفرة لإظهار الاسم الكامل عند التمرير بالماوس
		}; // نهاية الكائن المُرجع
	} // نهاية دالة contestUserParts

	function contestMoreClass(i) { // دالة تضيف صنف إخفاء للصفوف التي تتجاوز الحد المعاين contestPreviewRows
		return i >= contestPreviewRows ? ' drop-contest-more-hidden' : ''; // إرجاع صنف الإخفاء إذا كان الفهرس 10 فأكثر
	} // نهاية دالة contestMoreClass
	function contestLoadMoreBtn(total) { // دالة تنشئ زر "Load more" إذا كان إجمالي الصفوف أكبر من عدد المعاينة
		if (!total || total <= contestPreviewRows) return ''; // عدم إنشاء زر إذا كان العدد 10 أو أقل
		return '<div class="drop-contest-load-more-wrap">' + // فتح حاوية الزر
			'<button type="button" class="drop-contest-load-more drop-button drop-button--raised drop-button--secondary">' + msgLoadMore + '</button>' + // زر عرض المزيد
			'</div>'; // إغلاق حاوية الزر
	} // نهاية دالة contestLoadMoreBtn

	function leaderboardHtml(list, wagerKey) { // دالة لبناء HTML جدول المتصدرين الأسبوعي الحالي
		if (!list || list.length === 0) { // إذا كانت القائمة فارغة
			return '<div class="contest_empty_row">' + msgEmptyWeek + '</div>'; // إرجاع رسالة عدم وجود مشاركات هذا الأسبوع
		} // نهاية شرط فراغ القائمة
		var html = ''; // متغير لتجميع HTML الصفوف
		for (var i = 0; i < list.length; i++) { // المرور على كل متسابق في القائمة
			var e = list[i]; // كائن بيانات المتسابق الحالي
			var rc = rankClass(i); // صنف التنسيق الخاص بترتيب هذا الصف
			var u = contestUserParts(e); // استخراج أجزاء اسم وأيقونة المتسابق
			html += '<div class="large-12 small-12 columns center ' + rc + '_container' + contestMoreClass(i) + '">' + // فتح صف المتصدر وإخفائه إن تجاوز أول 10
				'<div class="large-1 small-1 columns center wager_table_cell ' + rc + ' lottery_winner_table_first_last_cell"><p class="wager_rank">' + (i + 1) + '</p></div>' + // عمود رقم الترتيب
				'<div class="large-11 small-11 columns"><div class="row">' + // حاوية الأعمدة المتبقية
				'<div class="large-4 small-4 columns wager_table_cell ' + rc + ' contest-user-cell lottery_winner_table_second_cell"' + u.titleAttr + '>' + // عمود المستخدم مع تلميح الاسم
				u.icon + '<span class="contest-user-name">' + u.name + '</span></div>' + // الأيقونة والاسم
				'<div class="large-4 small-4 columns center wager_table_cell ' + rc + ' lottery_winner_table_second_cell">' + e[wagerKey] + '</div>' + // عمود قيمة الرهان
				'<div class="large-4 small-4 columns center wager_table_cell ' + rc + ' lottery_winner_table_first_last_cell">' + e.reward + ' ' + TOKEN_SYMBOL + '</div>' + // عمود الجائزة مع رمز العملة
				'</div></div></div>'; // إغلاق الصف والحاويات
		} // نهاية حلقة المتصدرين
		return html + contestLoadMoreBtn(list.length); // إرجاع الصفوف مع زر عرض المزيد إن لزم
	} // نهاية دالة leaderboardHtml

	function winnersHtml(list, wagerKey, wagerLabel) { // دالة لبناء HTML جدول الفائزين لجولة سابقة معينة
		var header = '<div class="large-12 small-12 columns center lottery_winner_table_box_container effect2">' + // بناء ترويسة الجدول
			'<div class="font_bold large-1 small-1 columns center lottery_winner_table_box lottery_winner_table_first_last_cell gold">#</div>' + // عمود #
			'<div class="font_bold large-4 small-4 columns center lottery_winner_table_box lottery_winner_table_second_cell gold">' + msgUser + '</div>' + // عمود المستخدم
			'<div class="font_bold large-3 small-3 columns center lottery_winner_table_box lottery_winner_table_third_cell gold">' + msgAmountWon + '</div>' + // عمود المبلغ المربوح
			'<div class="font_bold large-4 small-4 columns center lottery_winner_table_box lottery_winner_table_first_last_cell gold">' + wagerLabel + '</div>' + // عمود قيمة الرهان بالتسمية المناسبة
			'</div>'; // إغلاق الترويسة
		if (!list || list.length === 0) { // إذا لم توجد بيانات فائزين لتلك الجولة
			return header + '<div class="contest_empty_row">' + msgEmptyRound + '</div>'; // إرجاع الترويسة مع رسالة عدم توفر بيانات فائزين
		} // نهاية شرط فراغ القائمة
		var html = header; // البدء بالترويسة
		for (var i = 0; i < list.length; i++) { // المرور على كل فائز في الجولة
			var e = list[i]; // كائن بيانات الفائز الحالي
			var u = contestUserParts(e); // استخراج أجزاء الاسم والأيقونة
			html += '<div class="large-12 small-12 columns center lottery_winner_table_box_container effect2' + contestMoreClass(i) + '">' + // فتح صف الفائز وإخفائه إن تجاوز أول 10
				'<div class="large-1 small-1 columns center lottery_winner_table_box lottery_winner_table_first_last_cell">' + (i + 1) + '</div>' + // عمود الترتيب
				'<div class="large-4 small-4 columns lottery_winner_table_box lottery_winner_table_second_cell contest-user-cell"' + u.titleAttr + '>' + // عمود المستخدم
				u.icon + '<span class="contest-user-name">' + u.name + '</span></div>' + // الأيقونة والاسم
				'<div class="large-3 small-3 columns center lottery_winner_table_box lottery_winner_table_third_cell">' + e.reward + ' ' + TOKEN_SYMBOL + '</div>' + // عمود الجائزة المكتسبة
				'<div class="large-4 small-4 columns center lottery_winner_table_box lottery_winner_table_first_last_cell">' + e[wagerKey] + '</div>' + // عمود قيمة الرهان
				'</div>'; // إغلاق الصف
		} // نهاية حلقة الفائزين
		return html + contestLoadMoreBtn(list.length); // إرجاع الترويسة والصفوف مع زر عرض المزيد إن لزم
	} // نهاية دالة winnersHtml

	function loadContest(weekOffset, done) { // دالة لجلب بيانات المسابقة من الخادم لإزاحة أسبوع محددة (0 للحالي، 1 للأسبوع الماضي، إلخ)
		$.ajax({ // إرسال طلب AJAX
			url: BASE_URL + 'load.php', // رابط ملف load.php
			type: 'POST', // نوع الطلب POST
			data: 'data=contest_data&week_offset=' + encodeURIComponent(weekOffset), // تمرير نوع البيانات وإزاحة الأسبوع
			success: function(out) { // عند استلام رد الخادم
				var obj; // متغير للرد المحلل
				try { obj = JSON.parse(out); } catch (e) { if (done) done(null); return; } // تحليل JSON وإرسال null عند الخطأ
				if (done) done(obj.ret == 1 ? obj : null); // تمرير الكائن إلى done إذا نجح الطلب (ret == 1) أو null عند الفشل
			}, // نهاية دالة success
			error: function() { if (done) done(null); } // تمرير null إلى done عند فشل الاتصال
		}); // نهاية $.ajax
	} // نهاية دالة loadContest

	var prevOffset = 1; // إزاحة الأسبوع الحالي المعروض في أرشيف الجولات السابقة (يبدأ من الأسبوع الماضي = 1)
	var archiveRequestId = 0; // عداد تسلسلي لطلبات الأرشيف لمنع عرض رد قديم إذا نقر المستخدم بسرعة بين الجولات
	function setPrevRoundTitle(range) { // دالة لتحديث عنوان جولة الفائزين السابقة بالتاريخ
		var title = String(msgPrevTitleTpl).replace('{RANGE}', range || ''); // استبدال {RANGE} بنطاق التاريخ
		$('#prev_contest_round_title').text(title.replace(/\s+/g, ' ').trim()); // تنظيف المسافات الزائدة وعرض العنوان
	} // نهاية دالة setPrevRoundTitle
	function loadPrevWinners() { // دالة لتحميل وعرض جدول فائزي الجولة السابقة الموافقة لقيمة prevOffset
		var requestId = ++archiveRequestId; // زيادة رقم الطلب وحفظه محلياً للمقارنة لاحقاً
		$('#newer_wagering_contest_winners_link').prop('disabled', prevOffset <= 1); // تعطيل زر الجولة الأحدث إذا كنا في أحدث جولة منتهية (prevOffset <= 1)
		setPrevRoundTitle(''); // مسح عنوان الجولة السابقة مؤقتاً أثناء التحميل
		$('#contest_winner_table_user_list').html(winnersSkeletonHtml(msgWagered)); // عرض هيكل التحميل لقائمة فائزي الرهان
		$('#contest_winner_table_referrer_list').html(winnersSkeletonHtml(msgRefWagered)); // عرض هيكل التحميل لقائمة فائزي الإحالات
		loadContest(prevOffset, function(obj) { // جلب بيانات الجولة السابقة من الخادم
			if (requestId !== archiveRequestId) return; // تجاهل الاستجابة إذا كان المستخدم قد طلب جولة أخرى بعدها
			var data = obj && obj.data || {}; // استخراج كائن البيانات أو كائن فارغ
			setPrevRoundTitle(obj && obj.week_range); // تحديث عنوان الجولة بنطاق تاريخها
			$('#contest_winner_table_user_list').html(winnersHtml(data.wagering_contest, 'wagered_amount', msgWagered)); // رسم جدول فائزي الرهان
			$('#contest_winner_table_referrer_list').html(winnersHtml(data.referral_contest, 'total_wagered', msgRefWagered)); // رسم جدول فائزي الإحالات
		}); // نهاية استدعاء loadContest
	} // نهاية دالة loadPrevWinners

	function refreshContestsTab() { // دالة لتحديث كامل بيانات تبويب المسابقات عند فتحه
		if (!$('#wager_promotion_tab').length) return; // الخروج إذا لم يوجد تبويب المسابقات في الصفحة
		prevOffset = 1; // إعادة ضبط أرشيف الجولات السابقة إلى الأسبوع الماضي مباشرة
		var personalSel = '#personal_wager_for_contest, #ref_wager_for_contest'; // محدد أرقام رهان المستخدم الشخصي ورهان إحالاته
		if (typeof DropSetSkel === 'function') { // إذا توفرت دالة هيكل التحميل
			DropSetSkel(personalSel, 88, 14); // وضع هيكل تحميل مكان إحصائيات المستخدم الشخصية
		} // نهاية شرط هيكل التحميل
		$('#wager_promotion_wager_contest, #wager_promotion_ref_contest').html(contestSkeletonHtml(10)); // وضع هياكل تحميل لعشرة صفوف في جدولي الأسبوع الحالي
		if (typeof DropFetchUserSnapshot === 'function') { // إذا توفرت دالة جلب لقطة المستخدم
			DropFetchUserSnapshot(function(obj) { // جلب إحصائيات المستخدم الحالية
				if (!obj) { // إذا فشل الجلب
					if (typeof DropRestoreSkel === 'function') DropRestoreSkel(personalSel); // استعادة النصوص السابقة
					return; // الخروج
				} // نهاية شرط الفشل
				$(personalSel).removeData('drop-prev-html'); // مسح البيانات المؤقتة لهيكل التحميل
				$('#personal_wager_for_contest').text(obj.wagered_this_week_display || '0'); // عرض إجمالي رهان المستخدم هذا الأسبوع
				$('#ref_wager_for_contest').text(obj.referral_wagered_this_week_display || '0'); // عرض إجمالي رهان إحالاته هذا الأسبوع
			}); // نهاية استدعاء DropFetchUserSnapshot
		} // نهاية شرط توفر DropFetchUserSnapshot
		loadContest(0, function(obj) { // جلب بيانات مسابقة الأسبوع الحالي (week_offset = 0)
			if (!obj) { // إذا فشل الجلب
				$('#wager_promotion_wager_contest, #wager_promotion_ref_contest').html('<div class="contest_empty_row">' + msgNoData + '</div>'); // عرض رسالة عدم توفر بيانات المسابقة
				return; // الخروج
			} // نهاية شرط الفشل
			$('#contest_week_range').text(obj.week_range || ''); // عرض نطاق تاريخ الأسبوع الحالي
			$('#wager_promotion_wager_contest').html(leaderboardHtml(obj.data.wagering_contest, 'wagered_amount')); // رسم لوحة متصدري الرهان
			$('#wager_promotion_ref_contest').html(leaderboardHtml(obj.data.referral_contest, 'total_wagered')); // رسم لوحة متصدري الإحالات
		}); // نهاية استدعاء loadContest للأسبوع الحالي
		loadPrevWinners(); // تحميل بيانات الفائزين في الجولة السابقة
	} // نهاية دالة refreshContestsTab

	$('#older_wagering_contest_winners_link').on('click', function() { prevOffset++; loadPrevWinners(); }); // عند النقر على زر الجولة الأقدم: زيادة الإزاحة وتحميلها
	$('#newer_wagering_contest_winners_link').on('click', function() { // عند النقر على زر الجولة الأحدث
		if (prevOffset > 1) { prevOffset--; loadPrevWinners(); } // إنقاص الإزاحة وتحميلها بشرط ألا تقل عن 1
	}); // نهاية مستمع الجولة الأحدث

	function switchContestLiveTab(tab) { // دالة للتبديل بين التبويبين الفرعيين لمسابقة الأسبوع الحالي (الرهان / الإحالات)
		var isWager = tab === 'wager'; // التحقق هل التبويب المطلوب هو الرهان
		$('#drop_contest_live_subtabs .drop-faucet-subtab').removeClass('active'); // إزالة التمييز النشط من جميع التبويبات الفرعية الحالية
		$(isWager ? '#contest_live_tab_wager' : '#contest_live_tab_referral').addClass('active'); // تفعيل التبويب الفرعي المختار
		$('#contest_live_panel_wager').toggle(isWager); // إظهار أو إخفاء لوحة مسابقة الرهان
		$('#contest_live_panel_referral').toggle(!isWager); // إظهار أو إخفاء لوحة مسابقة الإحالات
	} // نهاية دالة switchContestLiveTab
	$('#drop_contest_live_subtabs').on('click', '.drop-faucet-subtab', function() { // ربط النقر على التبويبات الفرعية للمسابقة الحالية
		switchContestLiveTab($(this).data('contest-tab') === 'referral' ? 'referral' : 'wager'); // التبديل بناءً على سمة data-contest-tab
	}); // نهاية مستمع التبويبات الفرعية الحالية

	$('#wager_promotion_tab').on('click', '.drop-contest-load-more', function() { // ربط النقر على زر "Load more" لإظهار جميع الصفوف المخفية في الجدول
		var $host = $(this).closest('#wager_promotion_wager_contest, #wager_promotion_ref_contest, #contest_winner_table_user_list, #contest_winner_table_referrer_list'); // البحث عن حاوية الجدول المباشرة
		if (!$host.length) { // إذا لم يُعثر عليها بشكل مباشر
			$host = $(this).closest('.contest_live_panel, #contest_winner_table_user_list, #contest_winner_table_referrer_list'); // البحث عن حاوية أوسع
		} // نهاية شرط البحث الاحتياطي
		$host.find('.drop-contest-more-hidden').removeClass('drop-contest-more-hidden'); // إزالة صنف الإخفاء عن جميع الصفوف المتبقية لإظهارها
		$(this).closest('.drop-contest-load-more-wrap').remove(); // إزالة زر "Load more" بعد عرض جميع الصفوف
	}); // نهاية مستمع زر عرض المزيد

	$('#drop_contest_prev_subtabs').on('click', '.drop-faucet-subtab', function() { // ربط النقر على التبويبات الفرعية لأرشيف الفائزين السابقين
		$('#drop_contest_prev_subtabs .drop-faucet-subtab').removeClass('active'); // إزالة صنف active من جميع التبويبات الفرعية للأرشيف
		$(this).addClass('active'); // تمييز التبويب المضغوط كـ نشط
		var isWager = this.id === 'contest_winner_table_user'; // التحقق مما إذا كان التبويب المختار هو فائزي الرهان
		$('#contest_winner_table_user_list').toggle(isWager); // إظهار أو إخفاء قائمة فائزي الرهان
		$('#contest_winner_table_referrer_list').toggle(!isWager); // إظهار أو إخفاء قائمة فائزي الإحالات
	}); // نهاية مستمع تبويبات الأرشيف

	$(document).on('drop:tab-show', function(e, tab) { // الاستماع لحدث التبديل بين تبويبات الصفحة
		if (tab === 'contests') refreshContestsTab(); // تحديث بيانات تبويب المسابقات بالكامل عند فتحه
	}); // نهاية مستمع drop:tab-show
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها