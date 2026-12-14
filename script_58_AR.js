(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	/* Do not replace head.php ajaxSetup — a second beforeSend overwrites dropAttachCsrf // تعليق أصلي: لا تستبدل إعدادات ajaxSetup في head.php لأن استدعاء beforeSend ثانٍ يستبدل dropAttachCsrf
	   and breaks object-data POSTs (news react, lang switch, claim_task, …). */ // ويكسر طلبات POST التي ترسل بيانات على شكل كائنات (مثل التفاعل مع الأخبار، تغيير اللغة، المطالبة بالمهام...)
	if (typeof window.dropAttachCsrf !== 'function') { // التحقق من عدم تعريف دالة dropAttachCsrf مسبقاً لتجنب استبدال إعدادات head.php
		window.dropCsrfToken = function() { // تعريف دالة عامة للحصول على رمز الحماية CSRF
			return (typeof CSRF_HASH !== 'undefined' && CSRF_HASH) ? CSRF_HASH : ''; // إرجاع قيمة المتغير العام CSRF_HASH إن وُجد، أو نص فارغ
		}; // نهاية دالة dropCsrfToken
		window.dropAttachCsrf = function(settings) { // تعريف دالة عامة لإرفاق رمز CSRF في بيانات طلبات AJAX
			var token = window.dropCsrfToken(); // جلب رمز CSRF الحالي
			var name = (typeof CSRF_NAME !== 'undefined' && CSRF_NAME) ? CSRF_NAME : 'csrf_test_name'; // جلب اسم حقل CSRF من CSRF_NAME أو استخدام 'csrf_test_name' كافتراضي
			if (!token || !settings) return; // الخروج إذا لم يتوفر الرمز أو إعدادات الطلب
			if (typeof settings.data === 'string') { // إذا كانت البيانات المرسلة في الطلب على شكل نص (Query String)
				var re = new RegExp('(^|&)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '=[^&]*'); // إنشاء تعبير نمطي للبحث عن حقل CSRF في النص بعد هروب المحارف الخاصة
				if (re.test(settings.data)) { // إذا كان اسم الحقل موجوداً بالفعل في النص
					settings.data = settings.data.replace(re, '$1' + name + '=' + encodeURIComponent(token)); // استبدال قيمته القديمة بالرمز الجديد المشفّر
				} else { // إذا لم يكن الحقل موجوداً في النص
					settings.data += (settings.data.length ? '&' : '') + name + '=' + encodeURIComponent(token); // إضافته لنهاية النص مع علامة & عند الحاجة
				} // نهاية شرط وجود الحقل في النص
			} else if (settings.data && typeof settings.data === 'object') { // وإلا إذا كانت البيانات على شكل كائن JavaScript
				settings.data[name] = token; // تعيين قيمة رمز CSRF مباشرة كخاصية داخل الكائن
			} // نهاية شرط نوع البيانات
		}; // نهاية دالة dropAttachCsrf
		$.ajaxSetup({ // ضبط الإعدادات الافتراضية لجميع طلبات jQuery AJAX
			beforeSend: function(xhr, settings) { // دالة تُنفّذ قبل إرسال أي طلب AJAX
				if (settings.type && settings.type.toUpperCase() === 'POST') { // التحقق من أن نوع الطلب هو POST
					window.dropAttachCsrf(settings); // إرفاق رمز CSRF تلقائياً ببيانات الطلب
				} // نهاية شرط نوع الطلب POST
			} // نهاية دالة beforeSend
		}); // نهاية إعدادات $.ajaxSetup
	} // نهاية شرط عدم وجود dropAttachCsrf مسبقاً

	function escapeHtml(s) { // دالة مساعدة لتشفير المحارف الخاصة في HTML لمنع ثغرات XSS
		return String(s == null ? '' : s) // تحويل القيمة إلى نص (أو نص فارغ إذا كانت null أو undefined)
			.replace(/&/g, '&amp;') // استبدال علامة & بكيان &amp;
			.replace(/</g, '&lt;') // استبدال علامة < بكيان &lt;
			.replace(/>/g, '&gt;') // استبدال علامة > بكيان &gt;
			.replace(/"/g, '&quot;'); // استبدال علامة التنصيص " بكيان &quot;
	} // نهاية دالة escapeHtml

	var contestLbCache = null; // متغير لتخزين بيانات لوحة متصدري المسابقة مؤقتاً بعد جلبها
	var contestLbTab = 'wagering'; // متغير يحدد التبويب النشط في لوحة المتصدرين (الرهان wagering أو الإحالات referral)
	var contestLbMyStats = { wagered: '0', referral: '0', user_name: '', wager_rank: '---', referral_rank: '---' }; // كائن يحفظ إحصائيات وترتيب المستخدم الحالي في المسابقة

	function contestLbToken() { // دالة لإرجاع رمز العملة المستخدمة في المسابقة
		return (typeof TOKEN_SYMBOL !== 'undefined' && TOKEN_SYMBOL) ? TOKEN_SYMBOL : ''; // إرجاع TOKEN_SYMBOL إن عُرّف، أو نص فارغ
	} // نهاية دالة contestLbToken

	function contestLbSkeletonHtml(rows) { // دالة لإنشاء كود HTML لهيكل التحميل المؤقت (Skeleton) لجدول المتصدرين
		rows = rows || 10; // استخدام 10 صفوف كعدد افتراضي
		var html = ''; // متغير لتجميع كود HTML الناتج
		for (var i = 0; i < rows; i++) { // حلقة لإنشاء عدد rows من صفوف التحميل
			var cls = i === 0 ? 'drop-skel-jp-row drop-skel-jp-winner' : 'drop-skel-jp-row'; // تمييز الصف الأول بصنف الفائز
			html += '<div class="' + cls + '" aria-hidden="true">' + // فتح عنصر صف الهيكل مع إخفائه عن قارئات الشاشة
				'<span class="drop-skel drop-skel-rank"></span>' + // عنصر هيكل لخانة الترتيب
				'<span class="drop-skel drop-skel-user"></span>' + // عنصر هيكل لخانة اسم المستخدم
				'<span class="drop-skel drop-skel-amt"></span>' + // عنصر هيكل لخانة المبلغ
				'<span class="drop-skel drop-skel-amt" style="width:48px;"></span>' + // عنصر هيكل لخانة الجائزة بعرض 48 بكسل
				'</div>'; // إغلاق عنصر الصف
		} // نهاية الحلقة التكرارية
		return html; // إرجاع كود HTML النهائي للهيكل
	} // نهاية دالة contestLbSkeletonHtml

	function contestLbFindRank(list, userName) { // دالة احتياطية للبحث عن ترتيب المستخدم داخل قائمة المتصدرين بالاسم
		if (!userName || !list || !list.length) return '---'; // إرجاع '---' إذا لم يتوفر اسم المستخدم أو كانت القائمة فارغة
		var name = String(userName).toLowerCase(); // تحويل اسم المستخدم إلى أحرف صغيرة للمقارنة دون حساسية لحالة الأحرف
		for (var i = 0; i < list.length; i++) { // المرور على جميع عناصر القائمة
			if (String(list[i].user_name || '').toLowerCase() === name) { // التحقق من تطابق الاسم
				return String(i + 1); // إرجاع الترتيب (الفهرس + 1) كنص
			} // نهاية شرط التطابق
		} // نهاية حلقة البحث
		return '---'; // إرجاع '---' إذا لم يُعثر على المستخدم في القائمة
	} // نهاية دالة contestLbFindRank

	function renderContestLeaderboardTab() { // دالة لرسم وعرض بيانات تبويب لوحة المتصدرين المحدد حالياً
		var $rows = $('#daily_jackpot_leaderboard_rows'); // جلب حاوية صفوف لوحة المتصدرين
		if (!$rows.length) return; // الخروج إذا لم توجد الحاوية في الصفحة
		var isRef = contestLbTab === 'referral'; // التحقق مما إذا كان التبويب النشط هو مسابقة الإحالات
		var list = []; // مصفوفة لتخزين قائمة المتصدرين للتبويب الحالي
		if (contestLbCache && contestLbCache.data) { // إذا كانت بيانات المسابقة مخزنة في الذاكرة المؤقتة
			list = isRef // اختيار القائمة المناسبة حسب نوع التبويب
				? (contestLbCache.data.referral_contest || []) // قائمة مسابقة الإحالات
				: (contestLbCache.data.wagering_contest || []); // قائمة مسابقة الرهان
		} // نهاية شرط توفر البيانات المخزنة
		var amtKey = isRef ? 'total_wagered' : 'wagered_amount'; // تحديد اسم الحقل الرقمي للمبلغ حسب نوع المسابقة
		var amtLabel = isRef ? 'REF. WAGER' : 'WAGERED'; // تحديد عنوان العمود حسب نوع المسابقة
		var myAmt = isRef ? contestLbMyStats.referral : contestLbMyStats.wagered; // اختيار مبلغ المستخدم الحالي حسب المسابقة
		/* Prefer server rank (works outside top 10); fall back to name match in table */ // تعليق أصلي: تفضيل الترتيب القادم من الخادم (يعمل حتى خارج أول 10)؛ والرجوع لمطابقة الاسم عند غيابه
		var myRank = isRef ? contestLbMyStats.referral_rank : contestLbMyStats.wager_rank; // جلب ترتيب المستخدم من بيانات الخادم
		if (!myRank || myRank === '---') { // إذا لم يتوفر ترتيب من الخادم
			myRank = contestLbFindRank(list, contestLbMyStats.user_name); // البحث عن الترتيب يدوياً في القائمة المعروضة
		} // نهاية شرط الترتيب الاحتياطي
		var token = contestLbToken(); // جلب رمز العملة

		$('#drop_contest_lb_amt_header').text(amtLabel); // تحديث نص رأس عمود المبلغ في الجدول
		$('#drop_contest_lb_stats_label').text(amtLabel); // تحديث نص تسمية إحصائيات المستخدم
		$('.drop-contest-lb-tab').removeClass('is-active').attr('aria-selected', 'false'); // إلغاء تنشيط جميع أزرار تبويبات اللوحة
		$('.drop-contest-lb-tab[data-contest-tab="' + contestLbTab + '"]').addClass('is-active').attr('aria-selected', 'true'); // تنشيط زر التبويب الحالي وتحديث aria-selected

		if (!list.length) { // إذا كانت قائمة المتصدرين فارغة
			$rows.html('<div class="drop-jp-table-row" style="width:260px;margin:auto;padding:12px 0;text-align:center;font-size:12px;color:#666;">No entries yet this week.</div>'); // عرض رسالة عدم وجود مشاركات هذا الأسبوع
		} else { // إذا كانت القائمة تحتوي على مشاركين
			var html = ''; // متغير لتجميع HTML الصفوف
			for (var i = 0; i < list.length; i++) { // المرور على كل مشارك في القائمة
				var e = list[i]; // عنصر المشارك الحالي
				var rank = i + 1; // حساب الترتيب بدءاً من 1
				var label = e.user_name_html || escapeHtml(e.user_name || '—'); // استخدام HTML اسم المستخدم الجاهز أو تشفير الاسم العادي
				var amt = escapeHtml(e[amtKey] || '0'); // تشفير قيمة المبلغ
				var prize = escapeHtml(e.reward || '0') + (token ? (' ' + escapeHtml(token)) : ''); // تشفير قيمة الجائزة وإلحاق رمز العملة إن وُجد
				var plainName = e.user_name || ''; // حفظ الاسم المجرد لاستخدامه في سمة title
				var iconHtml = ''; // متغير لتخزين أيقونة المستخدم/البوت إن وُجدت في بداية الاسم
				var nameHtml = label; // متغير لتخزين HTML الاسم بعد فصل الأيقونة
				if (typeof label === 'string') { // التحقق من أن label نص
					var im = label.match(/^(<img\b[^>]*>|<span\b[^>]*class="[^"]*contest-bot-icon-spacer[^"]*"[^>]*><\/span>)/i); // مطابقة وسم صورة أو span الفاصل الخاص بالأيقونة في بداية النص
					if (im) { // إذا وُجدت أيقونة في البداية
						iconHtml = im[1]; // فصل كود الأيقونة
						nameHtml = label.slice(im[0].length) || escapeHtml(plainName || '—'); // استخراج باقي الاسم بعد الأيقونة
					} // نهاية شرط وجود الأيقونة
				} // نهاية شرط نوع label
				var userCell = iconHtml + '<span class="drop-contest-lb-user-name">' + nameHtml + '</span>'; // تجميع خلية المستخدم من الأيقونة والاسم داخل span
				if (rank === 1) { // إذا كان المشارك في المركز الأول (الفائز)
					html += '<div id="leaderboard_table_winner_row" class="drop-jp-winner-row">' + // فتح صف المركز الأول المميز
						'<div style="width:22px;float:left;text-align:center;"><i class="fa fa-trophy" aria-hidden="true"></i></div>' + // عمود أيقونة الكأس
						'<div class="leaderboard_table_winner_row_columns" style="width:22px;font-size:12px;text-align:left;">' + rank + '</div>' + // عمود رقم الترتيب (1)
						'<div class="leaderboard_table_winner_row_columns drop-contest-lb-user" style="width:120px;font-size:12px;" title="' + escapeHtml(plainName) + '">' + userCell + '</div>' + // عمود اسم المستخدم مع تلميح الاسم الكامل
						'<div class="leaderboard_table_winner_row_columns" style="width:74px;font-size:12px;">' + amt + '</div>' + // عمود المبلغ المراهن به
						'<div class="leaderboard_table_winner_row_columns" style="width:62px;font-size:11px;">' + prize + '</div>' + // عمود الجائزة
						'</div>'; // إغلاق صف المركز الأول
				} else { // لباقي المراكز من الثاني فما بعد
					html += '<div class="drop-jp-table-row">' + // فتح صف جدول عادي
						'<div class="leaderboard_table_columns" style="width:28px;">' + rank + '</div>' + // عمود رقم الترتيب
						'<div class="leaderboard_table_columns drop-contest-lb-user" style="width:120px;" title="' + escapeHtml(plainName) + '">' + userCell + '</div>' + // عمود اسم المستخدم
						'<div class="leaderboard_table_columns" style="width:80px;">' + amt + '</div>' + // عمود المبلغ
						'<div class="leaderboard_table_columns" style="width:72px;font-size:11px;">' + prize + '</div>' + // عمود الجائزة
						'</div>'; // إغلاق الصف العادي
				} // نهاية شرط المركز الأول
			} // نهاية حلقة المشاركين
			$rows.html(html); // حقن جميع الصفوف المبنية داخل الحاوية
		} // نهاية شرط امتلاء القائمة

		$('#daily_jackpot_user_rank').text(myRank); // عرض ترتيب المستخدم الحالي في النافذة
		$('#daily_jackpot_user_wagered').text(myAmt || '0'); // عرض إجمالي رهان المستخدم الحالي في النافذة
		if (!isRef) { // إذا كان التبويب هو مسابقة الرهان (وليس الإحالات)
			$('#daily_jp_user_rank').text(myRank === '---' ? '#---' : ('#' + myRank)); // تحديث شارة ترتيب المستخدم في شريط المسابقة بالصفحة الرئيسية
		} // نهاية شرط !isRef
	} // نهاية دالة renderContestLeaderboardTab

	function loadContestLeaderboard(silent) { // دالة لجلب بيانات لوحة متصدري المسابقة من الخادم
		var $rows = $('#daily_jackpot_leaderboard_rows'); // جلب حاوية صفوف لوحة المتصدرين
		if ($rows.length && !silent) { // إذا وُجدت الحاوية ولم يكن الجلب صامتاً
			$rows.html(contestLbSkeletonHtml(10)); // عرض هيكل التحميل المؤقت لعشرة صفوف
			$('#daily_jackpot_user_rank').html('<span class="drop-skel drop-skel-jp-stats" style="width:36px;height:10px;"></span>'); // عرض هيكل تحميل مكان ترتيب المستخدم
			$('#daily_jackpot_user_wagered').html('<span class="drop-skel drop-skel-jp-stats" style="width:72px;height:10px;"></span>'); // عرض هيكل تحميل مكان مبلغ المستخدم
		} // نهاية شرط العرض المرئي للتحميل
		function applyPayload(obj) { // دالة داخلية لتطبيق البيانات العائدة من الخادم
			contestLbCache = obj; // حفظ البيانات في الذاكرة المؤقتة
			if (obj.week_range) { // إذا ورد نطاق تاريخ الأسبوع
				$('#drop_contest_lb_week_range').text(obj.week_range); // عرضه في عنوان النطاق الأسبوعي
			} // نهاية شرط نطاق الأسبوع
			if (obj.my_wager_rank != null) { // إذا ورد ترتيب المستخدم في الرهان
				contestLbMyStats.wager_rank = String(obj.my_wager_rank); // حفظ الترتيب كنص
			} // نهاية شرط ترتيب الرهان
			if (obj.my_referral_rank != null) { // إذا ورد ترتيب المستخدم في الإحالات
				contestLbMyStats.referral_rank = String(obj.my_referral_rank); // حفظ ترتيب الإحالات كنص
			} // نهاية شرط ترتيب الإحالات
			renderContestLeaderboardTab(); // استدعاء دالة الرسم لعرض البيانات
		} // نهاية دالة applyPayload
		function fail() { // دالة داخلية تُنفّذ عند فشل جلب البيانات
			if ($rows.length && !silent) { // إذا كانت الحاوية موجودة والجلب غير صامت
				$rows.html('<div class="drop-jp-table-row" style="width:260px;margin:auto;padding:12px 0;text-align:center;font-size:12px;color:#666;">Unable to load contest leaderboard.</div>'); // عرض رسالة تعذر تحميل الجدول
				$('#daily_jackpot_user_rank').text('---'); // إعادة ضبط نص الترتيب إلى ---
				$('#daily_jackpot_user_wagered').text('0'); // إعادة ضبط نص المبلغ إلى 0
			} // نهاية شرط عدم الصمت
		} // نهاية دالة fail
		function fetchBoard() { // دالة داخلية ترسل طلب AJAX لجلب بيانات المسابقة
			$.ajax({ // بدء طلب AJAX
				url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php', // عنوان الطلب load.php
				type: 'POST', // نوع الطلب POST
				data: 'data=contest_data&week_offset=0', // طلب بيانات المسابقة للأسبوع الحالي (week_offset=0)
				success: function(out) { // عند نجاح الاتصال
					var obj; // متغير للرد المحلل
					try { obj = JSON.parse(out); } catch (err) { obj = null; } // محاولة تحويل النص إلى كائن JSON
					if (!obj || obj.ret != 1) { // التحقق من عدم صحة الرد أو فشل العملية
						fail(); // تنفيذ دالة الفشل
						return; // الخروج
					} // نهاية شرط التحقق
					applyPayload(obj); // تطبيق البيانات المستلمة
				}, // نهاية دالة success
				error: fail // استدعاء دالة fail عند فشل الاتصال
			}); // نهاية $.ajax
		} // نهاية دالة fetchBoard
		if (typeof DropFetchUserSnapshot === 'function') { // إذا توفرت دالة جلب لقطة المستخدم
			DropFetchUserSnapshot(function(snap) { // جلب لقطة المستخدم أولاً للحصول على إحصائياته الأسبوعية
				if (snap) { // إذا نجح جلب اللقطة
					contestLbMyStats.wagered = snap.wagered_this_week_display || '0'; // تحديث مبلغ رهان المستخدم هذا الأسبوع
					contestLbMyStats.referral = snap.referral_wagered_this_week_display || '0'; // تحديث مبلغ رهان إحالاته هذا الأسبوع
					contestLbMyStats.user_name = snap.user_name || ''; // حفظ اسم المستخدم
				} // نهاية شرط نجاح اللقطة
				fetchBoard(); // ثم جلب لوحة المتصدرين
			}); // نهاية استدعاء DropFetchUserSnapshot
		} else { // إذا لم تتوفر دالة لقطة المستخدم
			fetchBoard(); // جلب لوحة المتصدرين مباشرة
		} // نهاية شرط DropFetchUserSnapshot
	} // نهاية دالة loadContestLeaderboard

	function renderDailyMaxwinWinners(obj) { // دالة لرسم جدول الفائزين بأكبر ربح يومي (Daily Maxwin)
		var $rows = $('#daily_jackpot_winners_rows'); // جلب حاوية صفوف الفائزين
		if (!$rows.length) return; // الخروج إذا لم توجد الحاوية
		var list = (obj && obj.data) ? obj.data : []; // استخراج مصفوفة الفائزين أو استخدام مصفوفة فارغة
		var day = (obj && obj.contest_date) ? String(obj.contest_date) : ''; // استخراج تاريخ المسابقة
		var settled = obj && parseInt(obj.settled, 10) === 1; // التحقق هل تم حسم جوائز اليوم أم ما زالت مباشرة
		var $dayLabel = $('#drop_maxwin_day_label'); // جلب عنصر تسمية اليوم
		if ($dayLabel.length) { // إذا وُجد عنصر التسمية
			if (day) { // إذا وُجد تاريخ
				$dayLabel.text(day + ' UTC' + (settled ? ' · Settled' : ' · Live')); // عرض التاريخ بتوقيت UTC مع حالة المسابقة (محسومة أو مباشرة)
			} else { // إذا لم يوجد تاريخ
				$dayLabel.text(''); // تفريغ التسمية
			} // نهاية شرط التاريخ
		} // نهاية شرط عنصر التسمية
		if (!list.length) { // إذا كانت القائمة فارغة
			$rows.html('<div class="drop-jp-table-row" style="padding:12px 0;text-align:center;font-size:12px;color:#666;">No entries yet today.</div>'); // عرض رسالة عدم وجود مشاركات اليوم
			return; // الخروج
		} // نهاية شرط القائمة الفارغة
		var html = ''; // متغير لتجميع HTML الصفوف
		for (var i = 0; i < list.length; i++) { // المرور على كل فائز في القائمة
			var e = list[i]; // عنصر الفائز الحالي
			if (!e.user_id || parseInt(e.user_id, 10) <= 0) continue; // تخطي السجلات التي لا تحتوي على معرّف مستخدم صالح
			var plainName = e.user_name || e.user_id || '—'; // الاسم المجرد أو معرّف المستخدم
			var label = e.user_name_html || escapeHtml(plainName); // اسم المستخدم بصيغة HTML أو مشفراً
			var rank = e.rank ? String(e.rank) : '1'; // الترتيب أو '1' كافتراضي
			var prize = escapeHtml(e.prize || '0'); // تشفير قيمة الجائزة
			var winAmt = escapeHtml(e.win_amount || '0'); // تشفير قيمة الربح المحقق
			var gameId = parseInt(e.game_id, 10) || 0; // معرّف جولة اللعبة للتحقق من العدالة
			var clickable = gameId > 0; // يكون الصف قابلاً للنقر إذا وُجد معرّف لعبة صالح
			html += '<div class="drop-jp-table-row' + (clickable ? ' is-clickable' : '') + '"' + // فتح صف الجدول مع صنف is-clickable إذا كان قابلاً للنقر
				(clickable ? (' data-game-id="' + gameId + '" title="View bet / Provably Fair"') : '') + '>' + // إضافة data-game-id وتلميح العرض إن كان قابلاً للنقر
				'<div class="leaderboard_table_columns" style="width:28px;">' + escapeHtml(rank) + '</div>' + // عمود الترتيب
				'<div class="leaderboard_table_columns drop-maxwin-user" style="width:120px;" title="' + escapeHtml(plainName) + '">' + label + '</div>' + // عمود اسم المستخدم
				'<div class="leaderboard_table_columns" style="width:110px;">' + winAmt + '</div>' + // عمود مبلغ الربح
				'<div class="leaderboard_table_columns" style="width:100px;">' + prize + '</div>' + // عمود الجائزة
				'</div>'; // إغلاق الصف
		} // نهاية حلقة الفائزين
		if (!html) { // إذا لم يُبنَ أي صف صالح بعد التصفية
			html = '<div class="drop-jp-table-row" style="padding:12px 0;text-align:center;font-size:12px;color:#666;">No entries yet today.</div>'; // عرض رسالة عدم وجود مشاركات اليوم
		} // نهاية شرط !html
		$rows.html(html); // وضع الصفوف في الحاوية
	} // نهاية دالة renderDailyMaxwinWinners

	$(document).on('click', '#daily_jackpot_winners_rows .drop-jp-table-row.is-clickable', function() { // ربط حدث النقر على صفوف الفائزين القابلة للنقر
		var gameId = parseInt($(this).attr('data-game-id'), 10) || 0; // قراءة معرّف اللعبة من السمة data-game-id
		if (!gameId) return; // الخروج إذا لم يوجد معرّف صالح
		if (typeof window.show_bet_info === 'function') { // إذا توفرت دالة عرض تفاصيل الرهان داخل الصفحة
			window.show_bet_info(gameId); // استدعاؤها لعرض تفاصيل الجولة
		} else if (typeof BASE_URL !== 'undefined') { // وإلا إذا توفر BASE_URL
			window.open(BASE_URL + 'provably_fair.php?game_id=' + gameId, '_blank', 'noopener'); // فتح صفحة التحقق من العدالة في تبويب جديد
		} // نهاية شرط طريقة العرض
	}); // نهاية مستمع النقر على صف الفائز

	function loadDailyMaxwinWinners(force) { // دالة لجلب قائمة الفائزين بأكبر ربح يومي من الخادم
		var $rows = $('#daily_jackpot_winners_rows'); // جلب حاوية صفوف الفائزين
		if (!$rows.length) return; // الخروج إذا لم توجد الحاوية
		if (!force && $rows.data('loaded') === 1) return; // عدم إعادة الجلب إذا كانت محملة مسبقاً ولم يُطلب الإجبار force
		$rows.html('<div class="drop-jp-table-row" style="width:260px;margin:auto;padding:12px 0;text-align:center;font-size:12px;color:#666;">Loading…</div>'); // عرض نص جاري التحميل
		$.ajax({ // إرسال طلب AJAX
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php', // عنوان الطلب load.php
			type: 'POST', // نوع الطلب POST
			data: 'data=daily_maxwin_winners', // طلب بيانات الفائزين اليوميين
			success: function(out) { // عند نجاح الاتصال
				var obj; // متغير لتخزين الرد المحلل
				try { obj = JSON.parse(out); } catch (err) { obj = null; } // تحليل نص JSON
				if (!obj || obj.ret != 1) { // التحقق من صحة الرد
					$rows.html('<div class="drop-jp-table-row" style="width:260px;margin:auto;padding:12px 0;text-align:center;font-size:12px;color:#666;">Unable to load winners.</div>'); // عرض رسالة خطأ عند فشل البيانات
					$rows.data('loaded', 0); // تعيين حالة التحميل إلى 0
					return; // الخروج
				} // نهاية شرط التحقق من الرد
				renderDailyMaxwinWinners(obj); // رسم جدول الفائزين
				$rows.data('loaded', 1); // وضع علامة اكتمال التحميل
			}, // نهاية دالة success
			error: function() { // عند فشل الطلب
				$rows.html('<div class="drop-jp-table-row" style="width:260px;margin:auto;padding:12px 0;text-align:center;font-size:12px;color:#666;">Unable to load winners.</div>'); // عرض رسالة تعذر التحميل
				$rows.data('loaded', 0); // تعيين حالة التحميل إلى 0
			} // نهاية دالة error
		}); // نهاية $.ajax
	} // نهاية دالة loadDailyMaxwinWinners

	/* Deposit / Withdraw: mở không có lớp phủ (backdrop). */ // تعليق أصلي: نافذتا الإيداع والسحب تفتحان بدون خلفية مظللة (backdrop)
	var NO_BACKDROP_MODALS = { myModal15: 1, myModal16: 1 }; // خريطة بالنوافذ التي تفتح بدون خلفية مظللة (myModal15 للسحب وmyModal16 للإيداع)

	function dropRevealTopPx() { // دالة لحساب المسافة العلوية بالبكسل لظهور النافذة المنبثقة أسفل الشريط العلوي
		var topbar = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--drop-topbar-h'), 10) || 45; // قراءة ارتفاع الشريط العلوي من متغير CSS
		var announce = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--drop-announce-h'), 10) || 0; // قراءة ارتفاع شريط الإعلان من متغير CSS
		return topbar + announce + 20; // إرجاع مجموع الارتفاعين مضافاً إليه هامش 20 بكسل
	} // نهاية دالة dropRevealTopPx

	function openReveal(id) { // دالة مخصصة لفتح النوافذ المنبثقة بسلاسة بديلاً عن مكتبة Foundation
		var $modal = $('#' + id); // جلب عنصر النافذة المطلوب فتحها
		if (!$modal.length) return; // الخروج إذا لم توجد النافذة
		/* Close others instantly */ // إغلاق أي نوافذ أخرى مفتوحة فوراً
		$('.reveal-modal').not($modal).stop(true, true) // إيقاف أي حركة جارية على النوافذ الأخرى
			.removeClass('open drop-reveal-closing') // إزالة أصناف الفتح والإغلاق
			.hide() // إخفاؤها فوراً
			.css({ opacity: '', top: '', display: '' }); // تنظيف الأنماط المضمنة المؤقتة
		var $bg = $('.reveal-modal-bg').first(); // جلب عنصر الخلفية المظللة الأول
		if (!$bg.length) { // إذا لم يكن موجوداً في الصفحة
			$bg = $('<div class="reveal-modal-bg"></div>').appendTo('body'); // إنشاؤه وإلحاقه بنهاية body
		} // نهاية شرط إنشاء الخلفية
		if (NO_BACKDROP_MODALS[id]) { // إذا كانت النافذة ضمن قائمة النوافذ بدون خلفية مظللة
			$('.reveal-modal-bg').removeClass('open').hide(); // إخفاء الخلفية المظللة
		} else { // للنوافذ العادية التي تحتاج خلفية مظللة
			$('.reveal-modal-bg').not($bg).removeClass('open').hide(); // إخفاء أي خلفيات إضافية زائدة
			$bg.addClass('open').stop(true).css({ display: 'block', opacity: 0 }).animate({ opacity: 1 }, 200); // إظهار الخلفية المظللة بتلاشي تدريجي خلال 200 مللي ثانية
		} // نهاية شرط الخلفية المظللة

		var topEnd = dropRevealTopPx(); // الموضع النهائي من الأعلى عند اكتمال الظهور
		var topStart = Math.max(0, topEnd - 56); // الموضع الابتدائي المرتفع بـ 56 بكسل لصنع حركة انزلاق للأسفل
		var openDisplay = $modal.hasClass('drop-games-modal') ? 'flex' : 'block'; // استخدام flex لنوافذ الألعاب أو block للباقي
		$modal.stop(true, true) // إيقاف أي حركة سابقة على النافذة
			.removeClass('drop-reveal-closing') // إزالة صنف الإغلاق
			.addClass('open') // إضافة صنف الفتح open
			.css({ // ضبط الأنماط الابتدائية قبل الحركة
				display: openDisplay, // نوع العرض
				visibility: 'visible', // جعل الرؤية مرئية
				opacity: 0, // البدء بشفافية 0
				top: topStart + 'px', // البدء من الموضع الأعلى
				left: '50%', // توسيط أفقي عند 50%
				right: 'auto', // إلغاء right
				bottom: 'auto', // إلغاء bottom
				margin: 0, // إلغاء الهوامش
				transform: 'translateX(-50%)', // إزاحة أفقية بنسبة -50% للتوسيط الدقيق
				'-webkit-transform': 'translateX(-50%)' // نفس الإزاحة لمتصفحات WebKit
			}) // نهاية ضبط CSS
			.animate({ opacity: 1, top: topEnd }, 360, 'swing'); // تحريك النافذة لتظهر وتنزل إلى topEnd خلال 360 مللي ثانية

		if (id === 'daily_jackpot_leaderboard_modal') { // إذا كانت النافذة المفتوحة هي لوحة متصدري المسابقة
			contestLbTab = 'wagering'; // تعيين التبويب الافتراضي إلى مسابقة الرهان
			loadContestLeaderboard(); // جلب وعرض بيانات المتصدرين
		} // نهاية شرط لوحة المتصدرين
		if (id === 'daily_jackpot_winners_modal') { // إذا كانت النافذة المفتوحة هي قائمة الفائزين اليوميين
			loadDailyMaxwinWinners(true); // جلب وعرض الفائزين اليوميين مع إجبار التحديث
		} // نهاية شرط الفائزين اليوميين
	} // نهاية دالة openReveal

	function closeReveal() { // دالة لإغلاق أي نافذة منبثقة مفتوحة حالياً
		var wasDeposit = $('#myModal16').hasClass('open'); // التحقق مما إذا كانت نافذة الإيداع هي المفتوحة قبل الإغلاق
		var $open = $('.reveal-modal.open'); // جلب النوافذ المفتوحة حالياً
		var $bg = $('.reveal-modal-bg.open'); // جلب الخلفية المظللة المفتوحة
		$bg.stop(true).animate({ opacity: 0 }, 180, function() { // إخفاء الخلفية المظللة تدريجياً خلال 180 مللي ثانية
			$bg.removeClass('open').hide().css({ opacity: '' }); // إزالة صنف open وإخفاؤها وتنظيف الشفافية
		}); // نهاية حركة إخفاء الخلفية
		if (!$open.length) { // إذا لم تكن هناك نافذة مفتوحة بصنف open
			$('.reveal-modal').stop(true, true).removeClass('open drop-reveal-closing').hide().css({ opacity: '', top: '', display: '' }); // تنظيف وإخفاء جميع النوافذ احتياطياً
			if (wasDeposit) dropCheckDeposit({ silent: true }); // فحص الإيداعات بصمت إذا كانت نافذة الإيداع مفتوحة
			return; // الخروج
		} // نهاية شرط عدم وجود نافذة مفتوحة
		var topEnd = dropRevealTopPx(); // الموضع السفلي الحالي
		var topStart = Math.max(0, topEnd - 56); // الموضع العلوي الذي ستنزلق إليه النافذة عند الاختفاء
		$open.addClass('drop-reveal-closing').stop(true).animate( // إضافة صنف الإغلاق وبدء حركة الاختفاء
			{ opacity: 0, top: topStart }, // تقليل الشفافية لصفر وتحريكها للأعلى
			240, // مدة الحركة 240 مللي ثانية
			'swing', // نوع التدرج الحركي
			function() { // دالة تُنفّذ بعد انتهاء الحركة
				$(this).removeClass('open drop-reveal-closing').hide().css({ opacity: '', top: '', display: '' }); // إخفاء النافذة وتنظيف الأنماط
			} // نهاية callback الإخفاء
		); // نهاية دالة animate
		if (wasDeposit) dropCheckDeposit({ silent: true }); // التحقق من وجود إيداعات جديدة بصمت بعد إغلاق نافذة الإيداع
	} // نهاية دالة closeReveal

	/* Exposed for spa_nav.js.php (#deposit / #withdraw deep links). */ // تعليق توثيقي: إتاحة الدالتين في النطاق العام لاستخدامهما في روابط التنقل العميقة
	window.DropOpenReveal = openReveal; // إتاحة دالة الفتح على window
	window.DropCloseReveal = closeReveal; // إتاحة دالة الإغلاق على window

	/* // بداية تعليق أصلي: سبب تعطيل مستمعات Foundation 4 Reveal
	 * Foundation 4 Reveal (compressed_bottom3.js) also binds [data-reveal-id]. // مكتبة Foundation 4 تربط أيضاً سمة [data-reveal-id]
	 * Its fadeAndPop + toggle_bg fight our fixed modals → no slide, backdrop toggled off. // تأثيراتها تتعارض مع نوافذنا الثابتة فتمنع الانزلاق وتعطل الخلفية
	 * Disable all Foundation reveal handlers; DropOpenReveal owns open/close. // لذلك نعطل مستمعات Foundation ونتولى الفتح والإغلاق عبر DropOpenReveal
	 */ // نهاية التعليق الأصلي
	$(document).off('.fndtn.reveal'); // إزالة مستمعات أحداث reveal الخاصة بمكتبة Foundation من المستند
	$('body').off('keyup.reveal'); // إزالة مستمع زر ESC الخاص بـ Foundation من body

	$(document).on('click.dropRevealOpen', '[data-reveal-id]', function(e) { // ربط النقر على أي عنصر يحمل سمة data-reveal-id لفتح النافذة
		e.preventDefault(); // منع السلوك الافتراضي للرابط أو الزر
		e.stopImmediatePropagation(); // منع باقي المستمعات على نفس العنصر من العمل لمنع التضارب
		var id = $(this).attr('data-reveal-id'); // قراءة معرّف النافذة المطلوب فتحها
		if (id) window.DropOpenReveal(id); // فتح النافذة عبر DropOpenReveal إن وُجد المعرّف
	}); // نهاية مستمع النقر للفتح

	$(document).on('keydown.dropRevealOpen', '[data-reveal-id]', function(e) { // دعم فتح النافذة عبر لوحة المفاتيح (Enter أو Space) للوصولية
		if (e.key === 'Enter' || e.key === ' ') { // التحقق من الضغط على Enter أو مسافة
			e.preventDefault(); // منع التمرير أو السلوك الافتراضي
			e.stopImmediatePropagation(); // إيقاف انتشار الحدث الفوري
			var id = $(this).attr('data-reveal-id'); // قراءة معرّف النافذة
			if (id) window.DropOpenReveal(id); // فتح النافذة
		} // نهاية شرط المفاتيح
	}); // نهاية مستمع لوحة المفاتيح للفتح

	$(document).on('keydown.dropRevealEsc', function(e) { // إغلاق النافذة المنبثقة عند الضغط على زر Escape
		if (e.key === 'Escape' || e.keyCode === 27) { // التحقق من مفتاح Escape
			if ($('.reveal-modal.open').length) closeReveal(); // إغلاق النافذة إذا كانت هناك نافذة مفتوحة
		} // نهاية شرط Escape
	}); // نهاية مستمع زر الهروب

	/* Dismissible promo / gift / slider banners — persist via localStorage. */ // تعليق توثيقي: إدارة إغلاق اللافتات الترويجية وحفظ حالة الإخفاء في localStorage
	(function () { // بداية دالة ذاتية التنفيذ لإدارة إخفاء اللافتات
		var api = window.DropBannerDismiss || {}; // استرجاع الكائن الموجود إن سبق تعريفه أو إنشاء كائن جديد
		api.storageKey = api.storageKey || function (name) { // دالة لبناء مفتاح التخزين المحلي للافتة
			return 'drop_banner_dismiss_' + String(name || ''); // إرجاع المفتاح مسبوقاً ببادئة drop_banner_dismiss_
		}; // نهاية storageKey
		api.isDismissed = api.isDismissed || function (name, version) { // دالة للتحقق مما إذا كان المستخدم قد أغلق اللافتة مسبقاً
			try { // استخدام try لتجنب أخطاء الوصول إلى localStorage في الوضع الخاص
				if (!window.localStorage) return false; // إرجاع false إذا لم يتوفر localStorage
				var stored = localStorage.getItem(this.storageKey(name)); // قراءة القيمة المخزنة للافتة
				if (stored == null || stored === '') return false; // إرجاع false إذا لم تُخزن قيمة
				if (version != null && String(version) !== '') { // إذا كانت اللافتة مرتبطة برقم إصدار محدد
					return stored === String(version); // التحقق من تطابق الإصدار المخزن مع الإصدار الحالي
				} // نهاية شرط الإصدار
				return stored === '1' || !!stored; // إرجاع true إذا كانت القيمة '1' أو غير فارغة
			} catch (e) { // في حال حدوث خطأ في التخزين المحلي
				return false; // افتراض أنها لم تُغلق
			} // نهاية try/catch
		}; // نهاية isDismissed
		api.dismiss = api.dismiss || function (name, version) { // دالة لحفظ حالة إغلاق اللافتة في localStorage
			try { // كتلة try للوصول الآمن للتخزين المحلي
				if (!window.localStorage) return; // الخروج إذا لم يتوفر localStorage
				localStorage.setItem(this.storageKey(name), (version != null && String(version) !== '') ? String(version) : '1'); // حفظ رقم الإصدار أو '1' في التخزين
			} catch (e2) {} // تجاهل أخطاء امتلاء أو حظر التخزين المحلي
		}; // نهاية dismiss
		api.hideEl = function (el) { // دالة لإخفاء عنصر اللافتة بصرياً
			if (!el) return; // الخروج إذا كان العنصر غير موجود
			if (window.jQuery && el.id === 'drop_daily_jackpot') { // إذا كان العنصر هو شريط الجائزة الكبرى اليومية
				window.jQuery(el).slideUp(200); // إخفاؤه بانزلاق للأعلى خلال 200 مللي ثانية
			} else { // لباقي اللافتات
				el.style.display = 'none'; // إخفاؤه فوراً عبر CSS
			} // نهاية شرط نوع العنصر
		}; // نهاية hideEl
		api.applyAll = function () { // دالة لتطبيق الإخفاء على جميع اللافتات المغلقة مسبقاً عند تحميل الصفحة
			var nodes = document.querySelectorAll('[data-drop-dismiss]'); // جلب كل العناصر التي تحمل السمة data-drop-dismiss
			for (var i = 0; i < nodes.length; i++) { // المرور على كل عنصر
				var el = nodes[i]; // العنصر الحالي
				var name = el.getAttribute('data-drop-dismiss') || ''; // قراءة اسم اللافتة
				if (!name) continue; // تخطي العنصر إذا كان الاسم فارغاً
				var ver = el.getAttribute('data-drop-dismiss-version'); // قراءة إصدار اللافتة إن وُجد
				if (this.isDismissed(name, ver)) { // إذا كانت مغلقة مسبقاً بنفس الإصدار
					el.style.display = 'none'; // إخفاء اللافتة فوراً
				} // نهاية شرط الإغلاق المسبق
			} // نهاية الحلقة التكرارية
		}; // نهاية applyAll
		api.bind = function () { // دالة لربط أحداث النقر على أزرار إغلاق اللافتات وتطبيق الحالة
			var self = this; // حفظ مرجع الكائن api
			self.applyAll(); // تطبيق الإخفاء على اللافتات المغلقة مسبقاً
			$(document).off('click.dropBannerDismiss').on('click.dropBannerDismiss', '[data-drop-dismiss] .drop-bar-dismiss, #drop_close_daily_jackpot', function (e) { // ربط النقر على زر الإغلاق داخل أي لافتة
				e.preventDefault(); // منع السلوك الافتراضي
				e.stopPropagation(); // منع انتشار الحدث للعناصر الأب
				var $host = $(this).closest('[data-drop-dismiss]'); // إيجاد عنصر اللافتة الأب الحامل للسمة
				if (!$host.length) return; // الخروج إذا لم يُعثر عليه
				var el = $host.get(0); // استخراج عنصر DOM الأصلي
				var name = el.getAttribute('data-drop-dismiss') || ''; // قراءة اسم اللافتة
				var ver = el.getAttribute('data-drop-dismiss-version'); // قراءة إصدار اللافتة
				self.dismiss(name, ver); // حفظ حالة الإغلاق في localStorage
				self.hideEl(el); // إخفاء اللافتة من الشاشة
			}); // نهاية مستمع النقر
		}; // نهاية bind
		window.DropBannerDismiss = api; // إتاحة الكائن عالمياً باسم DropBannerDismiss
		window.DropBannerDismiss.bind(); // تهيئة وربط اللافتات فوراً
	})(); // نهاية الدالة ذاتية التنفيذ لإدارة اللافتات

	$(document).on('click.dropRevealClose', '.close-reveal-modal, .reveal-modal-bg', function(e) { // ربط النقر على زر إغلاق النافذة × أو الخلفية المظللة لإغلاق النافذة
		e.preventDefault(); // منع السلوك الافتراضي
		e.stopImmediatePropagation(); // إيقاف المستمعات الأخرى
		closeReveal(); // استدعاء دالة إغلاق النافذة
	}); // نهاية مستمع الإغلاق

	/* Deposit / Withdraw không có backdrop: click ra ngoài modal vẫn đóng. */ // تعليق أصلي: الإيداع والسحب بدون خلفية مظللة: النقر خارج النافذة يغلقها أيضاً
	$(document).on('mousedown', function(e) { // الاستماع للنقر بالماوس في أي مكان بالمستند
		var $open = $('#myModal15.open, #myModal16.open'); // التحقق من وجود نافذة السحب أو الإيداع مفتوحة
		if (!$open.length) return; // الخروج إذا لم تكن أي منهما مفتوحة
		if ($(e.target).closest('.reveal-modal, [data-reveal-id]').length) return; // عدم الإغلاق إذا كان النقر داخل النافذة نفسها أو على زر فتحها
		closeReveal(); // إغلاق النافذة عند النقر خارجها
	}); // نهاية مستمع mousedown

	/* ---- Deposit check (RollNest-style, no page reload) ---- */ // تعليق توثيقي: قسم فحص الإيداعات بدون إعادة تحميل الصفحة
	var dropDepositCheckBusy = false; // علم يمنع تداخل طلبي فحص إيداع في نفس الوقت
	var dropDepositCheckLastSilent = 0; // الطابع الزمني لآخر فحص صامت لمنع التكرار المفرط
	var DROP_DEPOSIT_SILENT_COOLDOWN_MS = 30000; // فترة التهدئة بين الفحوصات الصامتة (30 ثانية)
	var dropDepositTurnstileId = null; // معرّف ودجت التحقق Cloudflare Turnstile الخاص بتحديث الإيداع
	var dropDepositTurnstileLoading = false; // علم يشير إلى أن سكربت Turnstile قيد التحميل حالياً

	function dropEnsureTurnstileScript(cb) { // دالة لضمان تحميل سكربت Cloudflare Turnstile مرة واحدة ثم تنفيذ callback
		if (typeof turnstile !== 'undefined') { // إذا كان كائن turnstile محمّلاً وجاهزاً بالفعل
			if (cb) cb(); // تنفيذ الدالة اللاحقة cb إن وُجدت
			return; // الخروج
		} // نهاية شرط الجاهزية المسبقة
		if (dropDepositTurnstileLoading) { // إذا كان السكربت قيد التحميل حالياً من استدعاء سابق
			var tries = 0; // عداد محاولات الانتظار
			var t = setInterval(function() { // بدء مؤقت لفحص الجاهزية كل 100 مللي ثانية
				tries++; // زيادة العداد
				if (typeof turnstile !== 'undefined' || tries > 40) { // التوقف عند جاهزية turnstile أو بعد 4 ثوانٍ (40 محاولة)
					clearInterval(t); // إيقاف المؤقت
					if (cb) cb(); // استدعاء cb
				} // نهاية شرط التوقف
			}, 100); // تكرار كل 100 مللي ثانية
			return; // الخروج
		} // نهاية شرط قيد التحميل
		dropDepositTurnstileLoading = true; // تعيين حالة التحميل إلى true
		var s = document.createElement('script'); // إنشاء عنصر script جديد
		s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; // رابط مكتبة Turnstile بوضع العرض الصريح
		s.async = true; // تحميل غير متزامن
		s.defer = true; // تأجيل التنفيذ
		s.onload = function() { dropDepositTurnstileLoading = false; if (cb) cb(); }; // عند اكتمال التحميل: إنهاء حالة التحميل وتشغيل cb
		s.onerror = function() { dropDepositTurnstileLoading = false; if (cb) cb(); }; // عند فشل التحميل: إنهاء حالة التحميل وتشغيل cb
		document.head.appendChild(s); // إضافة عنصر السكربت إلى head
	} // نهاية دالة dropEnsureTurnstileScript

	function dropResetDepositTurnstile() { // دالة لإعادة تعيين تحدي Turnstile عند فشل المحاولة
		if (dropDepositTurnstileId !== null && typeof turnstile !== 'undefined') { // التحقق من وجود معرّف الودجت وتوفر المكتبة
			try { turnstile.reset(dropDepositTurnstileId); } catch (e) {} // إعادة تعيين الودجت بأمان
		} // نهاية شرط التحقق
	} // نهاية دالة dropResetDepositTurnstile

	function dropRenderDepositTurnstile() { // دالة لعرض ودجت Turnstile داخل لوحة تحديث الإيداع
		var sitekey = $('#myModal16').attr('data-cf-sitekey') || ''; // قراءة مفتاح الموقع sitekey من سمة نافذة الإيداع
		var el = document.getElementById('drop_deposit_update_turnstile'); // جلب العنصر الحاوي لودجت Turnstile
		if (!sitekey || !el) return; // الخروج إذا غاب المفتاح أو العنصر
		dropEnsureTurnstileScript(function() { // التأكد من تحميل سكربت Turnstile أولاً
			if (typeof turnstile === 'undefined') return; // الخروج إذا فشل تحميل المكتبة
			if (dropDepositTurnstileId !== null) { // إذا كان الودجت قد رُسم مسبقاً
				dropResetDepositTurnstile(); // إعادة تعيينه فقط بدلاً من رسمه مجدداً
				return; // الخروج
			} // نهاية شرط الرسم المسبق
			try { // محاولة رسم الودجت داخل الحاوية
				dropDepositTurnstileId = turnstile.render('#drop_deposit_update_turnstile', { sitekey: sitekey }); // رسم Turnstile وحفظ معرّفه
			} catch (e) {} // تجاهل الأخطاء المحتملة أثناء الرسم
		}); // نهاية استدعاء dropEnsureTurnstileScript
	} // نهاية دالة dropRenderDepositTurnstile

	function dropGetDepositTurnstileToken() { // دالة لاسترجاع رمز الاستجابة من ودجت Turnstile
		if (dropDepositTurnstileId === null || typeof turnstile === 'undefined') return ''; // إرجاع نص فارغ إذا لم يكن الودجت جاهزاً
		try { return turnstile.getResponse(dropDepositTurnstileId) || ''; } catch (e) { return ''; } // إرجاع رمز الاستجابة أو نص فارغ
	} // نهاية دالة dropGetDepositTurnstileToken

	function dropShowDepositMainPanel() { // دالة لإظهار اللوحة الرئيسية للإيداع وإخفاء لوحة تحديث TxID
		$('#drop_deposit_update_panel').hide(); // إخفاء لوحة تحديث المعاملة اليدوي
		$('#drop_deposit_main_panel').show(); // إظهار لوحة الإيداع الرئيسية
	} // نهاية دالة dropShowDepositMainPanel

	function dropShowDepositUpdatePanel() { // دالة لإظهار لوحة تحديث معاملة الإيداع عبر TxID
		$('#drop_deposit_main_panel').hide(); // إخفاء لوحة الإيداع الرئيسية
		$('#drop_deposit_update_panel').show(); // إظهار لوحة إدخال TxID
		$('#drop_deposit_update_txid').val(''); // تفريغ حقل إدخال TxID
		dropRenderDepositTurnstile(); // رسم أو إعادة تعيين كابتشا Turnstile
	} // نهاية دالة dropShowDepositUpdatePanel

	function dropCheckDeposit(opts) { // دالة للتحقق من وصول إيداعات جديدة من الخادم
		opts = opts || {}; // كائن خيارات افتراضي فارغ
		var silent = !!opts.silent; // تحديد ما إذا كان الفحص صامتاً (في الخلفية بدون تنبيهات عند عدم وجود إيداع)
		var $btn = opts.$btn || null; // زر الفحص إن وُجد لتعطيله أثناء الطلب
		var now = Date.now(); // الوقت الحالي بالمللي ثانية
		if (silent && dropDepositCheckLastSilent && (now - dropDepositCheckLastSilent) < DROP_DEPOSIT_SILENT_COOLDOWN_MS) { // إذا كان الفحص صامتاً ولم تمر فترة التهدئة (30 ثانية)
			return; // تخطي الفحص لتجنب إرهاق الخادم
		} // نهاية شرط فترة التهدئة
		if (dropDepositCheckBusy) return; // الخروج إذا كان هناك طلب فحص جارٍ حالياً
		dropDepositCheckBusy = true; // تعيين حالة الانشغال إلى true
		if ($btn && $btn.length) $btn.prop('disabled', true); // تعطيل الزر إن وُجد
		$.ajax({ // إرسال طلب AJAX للتحقق من معاملات الإيداع
			url: (typeof window.dropLoadUrl === 'function') ? window.dropLoadUrl() : (BASE_URL + 'load.php'), // تحديد رابط load.php
			type: 'POST', // نوع الطلب POST
			data: (typeof window.dropWithCsrfQuery === 'function') // تجهيز البيانات مع رمز CSRF إذا توفرت الدالة المساعدة
				? window.dropWithCsrfQuery('data=deposit_transactions') // تمرير طلب deposit_transactions مع CSRF
				: 'data=deposit_transactions', // أو تمرير النص مباشرة (وسيتكفل beforeSend بإرفاق CSRF)
			success: function(out) { // عند نجاح الاستلام من الخادم
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null; // تحليل الاستجابة عبر dropParseJson
				if (!obj) { // إذا لم تنجح المحاولة الأولى
					try { obj = JSON.parse(out); } catch (e) { obj = {}; } // محاولة تحليل JSON مباشرة
				} // نهاية التحليل البديل
				if (obj.ret == 1) { // إذا تم رصد وإضافة إيداع جديد بنجاح
					if (obj.balance !== undefined && typeof dropUpdateBalance === 'function') { // التحقق من وجود الرصيد الجديد ودالة تحديثه
						dropUpdateBalance(obj.balance); // تحديث رصيد المستخدم في الواجهة
					} // نهاية شرط تحديث الرصيد
					dropShowAlert(obj.mes || 'Deposit credited!', 'success'); // عرض تنبيه نجاح بإضافة الإيداع
				} else if (!silent) { // إذا لم توجد إيداعات جديدة ولم يكن الفحص صامتاً
					dropShowAlert((obj && obj.mes) ? obj.mes : 'No new deposits yet.', 'success'); // عرض رسالة تفيد بعدم وجود إيداعات جديدة بعد
				} // نهاية شرط النتيجة
				if (silent) dropDepositCheckLastSilent = Date.now(); // تحديث وقت آخر فحص صامت
			}, // نهاية دالة success
			error: function(xhr) { // عند فشل الطلب
				if (!silent) { // عرض خطأ فقط إذا لم يكن الفحص صامتاً
					var msg = 'Could not check deposits. Try again.'; // رسالة الخطأ الافتراضية
					if (xhr && xhr.status === 403) msg = 'Session expired. Please refresh the page and try again.'; // رسالة انتهاء الجلسة عند خطأ 403
					dropShowAlert(msg, 'error'); // عرض تنبيه الخطأ
				} // نهاية شرط عدم الصمت
			}, // نهاية دالة error
			complete: function() { // دالة تُنفّذ دائماً بعد انتهاء الطلب (نجاحاً أو فشلاً)
				dropDepositCheckBusy = false; // تحرير حالة الانشغال
				if ($btn && $btn.length) $btn.prop('disabled', false); // إعادة تفعيل الزر إن وُجد
			} // نهاية دالة complete
		}); // نهاية $.ajax
	} // نهاية دالة dropCheckDeposit
	window.dropCheckDeposit = dropCheckDeposit; // إتاحة دالة فحص الإيداع في النطاق العام

	var dropDepositPollTimer = null; // مرجع مؤقت الفحص الدوري للإيداعات أثناء فتح نافذة الإيداع
	function dropDepositPollStart() { // دالة لبدء الفحص الدوري التلقائي للإيداعات
		if (dropDepositPollTimer) return; // الخروج إذا كان المؤقت يعمل بالفعل
		dropCheckDeposit({ silent: true }); // تنفيذ فحص صامت أولي فوراً
		dropDepositPollTimer = setInterval(function() { // ضبط مؤقت يتكرر كل 30 ثانية
			if (!$('#myModal16').hasClass('open')) { // التحقق من بقاء نافذة الإيداع مفتوحة
				dropDepositPollStop(); // إيقاف الفحص الدوري إذا أُغلقت النافذة
				return; // الخروج
			} // نهاية شرط بقاء النافذة مفتوحة
			dropCheckDeposit({ silent: true }); // تنفيذ فحص إيداع صامت
		}, DROP_DEPOSIT_SILENT_COOLDOWN_MS); // الفترة الزمنية 30000 مللي ثانية
	} // نهاية دالة dropDepositPollStart
	function dropDepositPollStop() { // دالة لإيقاف الفحص الدوري للإيداعات
		if (dropDepositPollTimer) { // إذا كان المؤقت نشطاً
			clearInterval(dropDepositPollTimer); // إيقاف المؤقت
			dropDepositPollTimer = null; // تفريغ المرجع
		} // نهاية شرط وجود المؤقت
	} // نهاية دالة dropDepositPollStop
	$(document).on('click', 'a[data-reveal-id="myModal16"], #deposit_modal_link, .js_open_deposit', function() { // عند النقر على روابط فتح نافذة الإيداع
		setTimeout(dropDepositPollStart, 400); // بدء الفحص الدوري للإيداعات بعد 400 مللي ثانية
	}); // نهاية مستمع النقر لبدء الفحص
	$(document).on('opened.fndtn.reveal', '#myModal16', function() { // عند انطلاق حدث فتح نافذة الإيداع
		dropDepositPollStart(); // بدء الفحص الدوري
	}); // نهاية مستمع الفتح
	$(document).on('closed.fndtn.reveal', '#myModal16', function() { // عند انطلاق حدث إغلاق نافذة الإيداع
		dropDepositPollStop(); // إيقاف الفحص الدوري
	}); // نهاية مستمع الإغلاق

	$(document).on('click', '#copy_deposit_address_btn', function() { // ربط حدث النقر على زر نسخ عنوان الإيداع
		var $addrEl = $('#main_deposit_address'); // جلب عنصر عنوان الإيداع
		var addr = ($addrEl.is('input, textarea') ? $addrEl.val() : $addrEl.text()).trim(); // قراءة العنوان سواء كان حقل إدخال أو نصاً عادياً وإزالة الفراغات
		if (!addr || addr === 'Generating address...') { // التحقق من توفر عنوان فعلي وليس نص جاري التوليد
			dropShowAlert('Deposit address not available yet.', 'error'); // تنبيه المستخدم بأن العنوان غير متاح بعد
			return; // الخروج
		} // نهاية شرط صلاحية العنوان
		function afterCopy() { // دالة تُنفّذ بعد نسخ العنوان
			dropShowAlert('Address copied!', 'success'); // عرض إشعار بنجاح النسخ
			$.ajax({ // إرسال إشعار للخادم بتحديث وقت آخر نسخ للعنوان
				url: (typeof window.dropProcessUrl === 'function') ? window.dropProcessUrl() : (BASE_URL + 'process.php'), // رابط process.php
				type: 'POST', // نوع الطلب POST
				data: (typeof window.dropWithCsrfQuery === 'function') // تجهيز البيانات مع CSRF
					? window.dropWithCsrfQuery('action=update_last_copied') // إجراء update_last_copied
					: 'action=update_last_copied', // النص الاحتياطي
				error: function(){}, // تجاهل الأخطاء الصامتة
				success: function(){} // عدم الحاجة لإجراء عند النجاح
			}); // نهاية طلب AJAX
			dropCheckDeposit({ silent: true }); // تشغيل فحص إيداع صامت مباشرة بعد النسخ
		} // نهاية دالة afterCopy
		if (navigator.clipboard && navigator.clipboard.writeText) { // إذا دعم المتصفح واجهة الحافظة الحديثة Clipboard API
			navigator.clipboard.writeText(addr).then(afterCopy).catch(afterCopy); // نسخ العنوان وتنفيذ afterCopy
		} else { // خطة بديلة للمتصفحات القديمة
			var $tmp = $('<textarea>').val(addr).appendTo('body').select(); // إنشاء عنصر textarea مؤقت ووضع العنوان فيه وتحديده
			document.execCommand('copy'); // تنفيذ أمر النسخ القديم
			$tmp.remove(); // حذف العنصر المؤقت
			afterCopy(); // تنفيذ afterCopy
		} // نهاية شرط واجهة الحافظة
	}); // نهاية مستمع زر نسخ العنوان

	$(document).on('click', '#drop_deposit_open_update', function() { // عند النقر على زر فتح لوحة تحديث الإيداع يدوياً
		dropShowDepositUpdatePanel(); // إظهار لوحة إدخال TxID
	}); // نهاية المستمع

	$(document).on('click', '#drop_deposit_update_back', function() { // عند النقر على زر الرجوع في لوحة تحديث الإيداع
		dropShowDepositMainPanel(); // العودة إلى لوحة الإيداع الرئيسية
	}); // نهاية المستمع

	$(document).on('click', '#drop_deposit_update_submit', function() { // عند النقر على زر إرسال تحديث معاملة الإيداع
		var txid = $.trim($('#drop_deposit_update_txid').val() || ''); // قراءة معرّف المعاملة TxID وتنظيف المسافات
		if (!txid) { // التحقق من عدم ترك الحقل فارغاً
			dropShowAlert('Please enter transaction TxID.', 'error'); // تنبيه المستخدم لإدخال TxID
			return; // الخروج
		} // نهاية شرط TxID
		var captchaToken = dropGetDepositTurnstileToken(); // جلب رمز التحقق من كابتشا Turnstile
		if (!captchaToken) { // إذا لم يتم حل الكابتشا بعد
			dropShowAlert('Please complete the captcha.', 'error'); // مطالبة المستخدم بإكمال الكابتشا
			dropRenderDepositTurnstile(); // التأكد من عرض الكابتشا
			return; // الخروج
		} // نهاية شرط الكابتشا
		var $btn = $(this); // جلب زر الإرسال
		var original = $btn.text(); // حفظ النص الأصلي للزر
		$btn.prop('disabled', true).text('PLEASE WAIT...'); // تعطيل الزر وتغيير نصه أثناء الإرسال
		var depQs = 'action=update_deposit_transaction' // بناء سلسلة الاستعلام المرسلة للخادم: الإجراء
			+ '&txid=' + encodeURIComponent(txid) // إرفاق TxID مشفراً
			+ '&captcha_provider=turnstile' // تحديد مزود الكابتشا
			+ '&cf-turnstile-response=' + encodeURIComponent(captchaToken); // إرفاق رمز استجابة Turnstile مشفراً
		$.ajax({ // إرسال طلب AJAX لتحديث الإيداع
			url: (typeof window.dropProcessUrl === 'function') ? window.dropProcessUrl() : (BASE_URL + 'process.php'), // رابط process.php
			type: 'POST', // نوع الطلب POST
			data: (typeof window.dropWithCsrfQuery === 'function') ? window.dropWithCsrfQuery(depQs) : depQs, // إرفاق CSRF بالبيانات
			success: function(out) { // عند استلام الرد
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null; // تحليل الرد عبر dropParseJson
				if (!obj) { // إذا لم ينجح
					try { obj = JSON.parse(out); } catch (e) { obj = { ret: 0, mes: 'Invalid server response.' }; } // محاولة JSON.parse أو افتراض رد خطأ
				} // نهاية التحليل البديل
				if (obj.ret == 1) { // إذا نجح تحديث الإيداع
					dropShowAlert(obj.mes || 'Deposit updated!', 'success'); // عرض رسالة النجاح
					if (obj.balance !== undefined && typeof dropUpdateBalance === 'function') { // التحقق من الرصيد الجديد
						dropUpdateBalance(obj.balance); // تحديث الرصيد في الواجهة
					} // نهاية شرط الرصيد
					dropShowDepositMainPanel(); // العودة للوحة الإيداع الرئيسية
					closeReveal(); // إغلاق نافذة الإيداع
				} else { // إذا فشل التحديث من الخادم
					dropShowAlert(obj.mes || 'Update deposit failed.', 'error'); // عرض رسالة الخطأ من الخادم
					dropResetDepositTurnstile(); // إعادة تعيين الكابتشا لمحاولة جديدة
				} // نهاية شرط النجاح
			}, // نهاية دالة success
			error: function(xhr) { // عند فشل الاتصال
				var msg = 'Request timed out. Please try again.'; // رسالة انتهاء المهلة الافتراضية
				if (xhr && xhr.status === 403) { // إذا كان الخطأ 403 (انتهاء صلاحية الجلسة/CSRF)
					msg = 'Session expired. Please refresh the page and try again.'; // رسالة تنبيه بتحديث الصفحة
				} // نهاية شرط 403
				dropShowAlert(msg, 'error'); // عرض رسالة الخطأ
				dropResetDepositTurnstile(); // إعادة تعيين الكابتشا
			}, // نهاية دالة error
			complete: function() { // عند اكتمال الطلب
				$btn.prop('disabled', false).text(original); // إعادة تفعيل الزر واسترجاع نصه الأصلي
			} // نهاية دالة complete
		}); // نهاية $.ajax
	}); // نهاية مستمع إرسال تحديث الإيداع

	function dropWithdrawAddrPlaceholder(net) { // دالة تُرجع مثال العنوان المناسب (Placeholder) حسب شبكة السحب المختارة
		net = (net || 'BSC').toUpperCase(); // تحويل اسم الشبكة لأحرف كبيرة مع اعتماد BSC كافتراضي
		if (net === 'SEGWIT') return 'bc1…'; // مثال لعناوين بيتكوين SegWit
		if (net === 'LEGACY') return '1… / 3…'; // مثال لعناوين بيتكوين Legacy
		return '0x…'; // مثال لعناوين شبكة BSC
	} // نهاية دالة dropWithdrawAddrPlaceholder
	function dropApplyWithdrawNetworkUi(opts) { // دالة لتحديث واجهة عنوان السحب بناءً على الشبكة المختارة
		opts = opts || {}; // كائن خيارات افتراضي
		var $net = $('#drop_withdraw_network'); // جلب قائمة اختيار شبكة السحب
		if (!$net.length) return; // الخروج إذا لم توجد القائمة
		var net = ($net.val() || 'BSC').toUpperCase(); // قراءة الشبكة المختارة
		if (!$net.val()) { // إذا لم تكن هناك قيمة محددة
			$net.val('BSC'); // ضبطها افتراضياً على BSC
			net = 'BSC'; // تحديث المتغير إلى BSC
		} // نهاية شرط القيمة الفارغة
		var $addr = $('#withdrawal_address'); // جلب حقل إدخال عنوان السحب
		$addr.attr('placeholder', dropWithdrawAddrPlaceholder(net)); // تحديث النص التوضيحي Placeholder حسب الشبكة
		if (opts.clearMismatch) { // إذا طُلب مسح العنوان غير المطابق للشبكة الجديدة
			var v = ($addr.val() || '').toString().trim(); // قراءة قيمة العنوان الحالية
			if (v !== '') { // إذا لم يكن الحقل فارغاً
				var ok = false; // متغير لتحديد مدى مطابقة العنوان لصيغة الشبكة
				if (net === 'BSC') ok = /^0x[a-fA-F0-9]{40}$/.test(v); // التحقق من صيغة عنوان BSC (0x متبوع بـ 40 محرفاً سداسي عشري)
				else if (net === 'SEGWIT') ok = /^bc1[a-z0-9]{25,90}$/i.test(v); // التحقق من صيغة عنوان SegWit (يبدأ بـ bc1)
				else if (net === 'LEGACY') ok = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(v); // التحقق من صيغة عنوان Legacy (يبدأ بـ 1 أو 3)
				if (!ok) $addr.val(''); // مسح الحقل إذا كان العنوان لا يطابق صيغة الشبكة المختارة
			} // نهاية شرط عدم الفراغ
		} // نهاية شرط clearMismatch
	} // نهاية دالة dropApplyWithdrawNetworkUi
	$(document).on('change', '#drop_withdraw_network', function() { // عند تغيير شبكة السحب من القائمة
		dropApplyWithdrawNetworkUi({ clearMismatch: true }); // تحديث واجهة السحب ومسح العنوان غير المطابق
	}); // نهاية مستمع تغيير الشبكة

	/* Reset deposit panel when opening deposit modal. */ // تعليق توثيقي: إعادة ضبط لوحة الإيداع وحماية حقول السحب من الملء التلقائي عند فتح النافذة
	var _dropOpenRevealOrig = openReveal; // حفظ مرجع دالة openReveal الأصلية لتغليفها
	openReveal = function(id) { // إعادة تعريف openReveal لإضافة منطق مخصص لنافذتي الإيداع والسحب
		if (id === 'myModal16') dropShowDepositMainPanel(); // إذا كانت النافذة هي الإيداع، إظهار اللوحة الرئيسية وإخفاء لوحة TxID
		if (id === 'myModal15') { // إذا كانت النافذة هي السحب
			if (!$('#drop_withdraw_network').val()) { // إذا لم تكن شبكة السحب محددة
				$('#drop_withdraw_network').val('BSC'); // تعيين BSC كافتراضي
			} // نهاية شرط الشبكة
			dropApplyWithdrawNetworkUi(); // تطبيق واجهة شبكة السحب
			/* Strip browser email autofill from wallet address field. */ // تعليق أصلي: إزالة الإكمال التلقائي للبريد الإلكتروني الذي يضعه المتصفح في حقل عنوان المحفظة
			var $addr = $('#withdrawal_address'); // جلب حقل عنوان السحب
			var $amt = $('#withdrawal_amount'); // جلب حقل مبلغ السحب
			var clearAutofill = function() { // دالة داخلية لتنظيف الملء التلقائي للمتصفح
				var v = ($addr.val() || '').toString().trim(); // قراءة قيمة العنوان
				if (v.indexOf('@') !== -1) { // إذا احتوت القيمة على @ (مما يعني أن المتصفح ملأها ببريد إلكتروني)
					$addr.val(''); // تفريغ الحقل فوراً
				} // نهاية شرط البريد الإلكتروني
				$addr.attr('readonly', 'readonly'); // جعل حقل العنوان للقراءة فقط مؤقتاً لمنع الملء التلقائي
				$amt.attr('readonly', 'readonly'); // جعل حقل المبلغ للقراءة فقط مؤقتاً
			}; // نهاية دالة clearAutofill
			clearAutofill(); // تنفيذ التنظيف فوراً
			setTimeout(clearAutofill, 50); // إعادة التنظيف بعد 50 مللي ثانية
			setTimeout(clearAutofill, 300); // إعادة التنظيف بعد 300 مللي ثانية لضمان عدم تدخل المتصفح
			setTimeout(function() { dropApplyWithdrawNetworkUi(); }, 50); // إعادة تطبيق واجهة الشبكة بعد 50 مللي ثانية
		} // نهاية شرط نافذة السحب
		_dropOpenRevealOrig(id); // استدعاء دالة openReveal الأصلية لفتح النافذة فعلياً
	}; // نهاية تغليف openReveal
	window.DropOpenReveal = openReveal; // تحديث المرجع العام window.DropOpenReveal بالنسخة المغلفة الجديدة

	function dropFormatAmount8(n) { // دالة لتنسيق الرقم بثماني خانات عشرية (تنسيق العملات الرقمية)
		var x = parseFloat(n); // تحويل القيمة إلى عدد عشري
		if (isNaN(x) || x < 0) x = 0; // جعل القيمة 0 إذا لم تكن رقماً صالحاً أو كانت سالبة
		return x.toFixed(8); // إرجاع النص مقرباً لـ 8 منازل عشرية
	} // نهاية دالة dropFormatAmount8

	function dropUpdateWithdrawDeducted() { // دالة لحساب وتحديث إجمالي المبلغ المخصوم عند السحب
		var fee = parseFloat($('#myModal15').data('withdraw-fee')) || 0; // قراءة رسوم السحب المخزنة في بيانات النافذة
		var amt = parseFloat($('#withdrawal_amount').val()); // قراءة مبلغ السحب المُدخل
		var deducted = (!isNaN(amt) && amt > 0) ? amt : fee; // استخدام المبلغ المُدخل إن كان موجباً أو عرض الرسوم كحد أدنى
		$('#withdraw_total_deducted').text(dropFormatAmount8(deducted)); // تحديث النص المعروض للمبلغ المخصوم بـ 8 خانات عشرية
	} // نهاية دالة dropUpdateWithdrawDeducted

	$(document).on('input change', '#withdrawal_amount', dropUpdateWithdrawDeducted); // تحديث المبلغ المخصوم تلقائياً عند الكتابة أو التغيير في حقل مبلغ السحب

	$(document).on('click', '#drop_withdraw_all_btn', function(e) { // عند النقر على زر "سحب الكل" (Withdraw All)
		e.preventDefault(); // منع السلوك الافتراضي
		var bal = parseFloat($('#myModal15').data('withdraw-balance')) || 0; // قراءة الرصيد المتاح للسحب من بيانات النافذة
		$('#withdrawal_amount').val(dropFormatAmount8(bal)); // وضع كامل الرصيد منسقاً بـ 8 خانات في حقل المبلغ
		dropUpdateWithdrawDeducted(); // تحديث قيمة المبلغ المخصوم المعروض
	}); // نهاية مستمع زر سحب الكل

	$(document).on('click', '#process_withdraw_button', function() { // عند النقر على زر تنفيذ طلب السحب
		var amount = $('#withdrawal_amount').val(); // قراءة مبلغ السحب
		var address = $('#withdrawal_address').val(); // قراءة عنوان المحفظة المستلمة
		var $btn = $(this); // جلب زر التنفيذ
		$btn.prop('disabled', true); // تعطيل الزر لمنع إرسال طلبات مكررة
		$('#withdraw_message').hide(); // إخفاء أي رسالة خطأ سابقة داخل النافذة
		var net = ($('#drop_withdraw_network').val() || '').toUpperCase(); // قراءة شبكة السحب المختارة
		var payload = 'action=withdraw' // بناء سلسلة البيانات المرسلة: إجراء السحب
			+ '&withdrawal_amount=' + encodeURIComponent(amount) // إرفاق المبلغ مشفراً
			+ '&withdrawal_address=' + encodeURIComponent(address) // إرفاق العنوان مشفراً
			+ '&network=' + encodeURIComponent(net); // إرفاق اسم الشبكة مشفراً
		$.ajax({ // إرسال طلب السحب عبر AJAX
			url: (typeof window.dropProcessUrl === 'function') ? window.dropProcessUrl() : (BASE_URL + 'process.php'), // رابط process.php
			type: 'POST', // نوع الطلب POST
			data: (typeof window.dropWithCsrfQuery === 'function') ? window.dropWithCsrfQuery(payload) : payload, // إرفاق رمز CSRF بالبيانات
			success: function(out) { // عند استلام رد الخادم
				var obj; // متغير للرد المحلل
				try { // محاولة تنظيف وتحليل رد JSON بأمان
					var cleaned = String(out || '').replace(/^\uFEFF/, ''); // إزالة محرف BOM المخفي من بداية النص إن وُجد
					var brace = cleaned.indexOf('{'); // البحث عن أول قوس بداية كائن JSON
					if (brace > 0) cleaned = cleaned.slice(brace); // قص أي نص تحذيري يسبق كائن JSON
					obj = JSON.parse(cleaned); // تحويل النص إلى كائن JSON
				} catch (e) { // إذا فشل تحليل JSON
					dropShowAlert('Invalid server response.', 'error'); // عرض تنبيه استجابة غير صالحة
					return; // الخروج
				} // نهاية try/catch
				if (obj.ret == 1) { // إذا تم تقديم طلب السحب بنجاح
					dropShowAlert(obj.mes || 'Withdrawal submitted.', 'success'); // عرض رسالة نجاح السحب
					closeReveal(); // إغلاق نافذة السحب
					if (obj.balance !== undefined) { // إذا أعاد الخادم الرصيد الجديد بعد الخصم
						dropUpdateBalance(obj.balance); // تحديث الرصيد في الواجهة
						if (typeof formatTokenAmount === 'function') { // إذا توفرت دالة تنسيق العملة
							$('#myModal15').data('withdraw-balance', formatTokenAmount(obj.balance)); // تحديث الرصيد المتاح للسحب داخل بيانات النافذة
						} // نهاية شرط formatTokenAmount
					} // نهاية شرط الرصيد الجديد
				} else { // إذا رفض الخادم طلب السحب
					$('#withdraw_message').css('color', '#c0392b').text(obj.mes || 'Withdrawal failed.').show(); // عرض سبب الرفض باللون الأحمر داخل النافذة
				} // نهاية شرط نتيجة الطلب
			}, // نهاية دالة success
			error: function(xhr) { // عند فشل الاتصال بالخادم
				var msg = 'Request timed out. Please try again.'; // رسالة انتهاء المهلة الافتراضية
				if (xhr && xhr.status === 403) { // إذا كان الخطأ 403
					msg = 'Session expired. Please refresh the page and try again.'; // رسالة انتهاء الجلسة
				} // نهاية شرط 403
				dropShowAlert(msg, 'error'); // عرض تنبيه الخطأ
			}, // نهاية دالة error
			complete: function() { // عند انتهاء الطلب
				$btn.prop('disabled', false); // إعادة تفعيل زر تنفيذ السحب
			} // نهاية دالة complete
		}); // نهاية $.ajax
	}); // نهاية مستمع زر تنفيذ السحب

	$(document).on('click', '.drop-contest-lb-tab', function() { // عند النقر على أحد تبويبي لوحة متصدري المسابقة (رهان / إحالات)
		var tab = $(this).data('contest-tab'); // قراءة اسم التبويب من data-contest-tab
		if (!tab || tab === contestLbTab) return; // الخروج إذا كان فارغاً أو هو التبويب النشط بالفعل
		contestLbTab = tab; // تحديث التبويب النشط
		if (contestLbCache) { // إذا كانت البيانات مخزنة مؤقتاً
			renderContestLeaderboardTab(); // إعادة رسم الجدول مباشرة للتبويب المختار
		} else { // إذا لم تكن البيانات مخزنة بعد
			loadContestLeaderboard(); // جلب البيانات من الخادم
		} // نهاية شرط التخزين المؤقت
	}); // نهاية مستمع تبويبات لوحة المتصدرين

	$(document).on('click', '#daily_jackpot_leaderboard_modal .wager_promotion_link', function() { // عند النقر على رابط صفحة المسابقات داخل نافذة المتصدرين
		closeReveal(); // إغلاق النافذة المنبثقة للسماح بالانتقال لتبويب المسابقات بوضوح
	}); // نهاية مستمع رابط المسابقات

	/* Prefetch weekly wagering rank for the contest banner. */ // تعليق توثيقي: جلب مسبق لترتيب الرهان الأسبوعي لعرضه في شريط المسابقة
	$(function() { // دالة تُنفّذ عند اكتمال تحميل DOM
		dropApplyWithdrawNetworkUi(); // تهيئة واجهة شبكة السحب عند التحميل
		if ($('#drop_daily_jackpot').length) { // إذا كان شريط المسابقة اليومي/الأسبوعي موجوداً في الصفحة
			loadContestLeaderboard(true); // جلب بيانات المسابقة بصمت لتحديث ترتيب المستخدم في الشريط
		} // نهاية شرط وجود الشريط
	}); // نهاية دالة جاهزية المستند (DOM Ready)

})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها