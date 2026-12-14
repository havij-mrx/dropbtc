(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	var usersPage = 1; // رقم الصفحة الحالية في جدول المستخدمين المُحالين
	var usersTotalPages = 1; // إجمالي عدد الصفحات في جدول المستخدمين المُحالين
	var usersSort = 'registered_time'; // عمود الترتيب الافتراضي لجدول المُحالين (وقت التسجيل)
	var usersOrder = 'DESC'; // اتجاه الترتيب الافتراضي (تنازلي من الأحدث للأقدم)
	var histPage = 1; // رقم الصفحة الحالية في جدول سجل المطالبة بالعمولات
	var histTotalPages = 1; // إجمالي عدد الصفحات في جدول سجل العمولات
	var sharePage = 1; // رقم الصفحة الحالية في جدول سجل مشاركة العمولات مع الإحالات
	var sharePages = 1; // إجمالي عدد الصفحات في جدول سجل مشاركة العمولات
	var referralsLoaded = false; // متغير منطقي يتتبع هل تم تحميل بيانات تبويب الإحالات الفرعي أم لا
	var overviewHistLoaded = false; // متغير منطقي يتتبع هل تم تحميل سجل العمولات في النظرة العامة أم لا

	var msg = { // كائن يحتوي على جميع النصوص والرسائل المستخدمة داخل تبويب الإحالات
		loading: "Loading…", // نص جاري التحميل
		pageOf: "Page {PAGE} of {TOTAL}", // قالب عرض رقم الصفحة الحالية من الإجمالي
		noHistory: "No claim history yet.", // رسالة عند عدم وجود سجل مطالبات عمولة بعد
		shareEmpty: "No shared commissions yet.", // رسالة عند عدم وجود عمولات مشتركة بعد
		noReferrals: "No referred users yet. Share your link to start earning!", // رسالة عند عدم وجود مستخدمين مُحالين بعد
		failLoad: "Failed to load.", // رسالة فشل تحميل البيانات
		chartEmpty: "No claimed commissions in the last 30 days.", // رسالة عند خلو الرسم البياني من أي عمولات خلال آخر 30 يوماً
		chartUnable: "Unable to load.", // رسالة تعذر تحميل الرسم البياني
		chartLegend: "Last 30 days · <strong>{DAYS}<\/strong> {DAY_LABEL} with claims · hover a bar for full amount", // وسيلة إيضاح أسفل الرسم البياني تعرض عدد الأيام ذات العوائد
		day: "day", // كلمة يوم بصيغة المفرد
		days: "days", // كلمة أيام بصيغة الجمع
		chartAria: "Earnings by date, last 30 days", // وصف قارئ الشاشة (ARIA) للرسم البياني للأرباح
		copied: "Referral link copied!", // رسالة نجاح نسخ رابط الإحالة
		copyFail: "Could not copy. Select and copy manually.", // رسالة فشل النسخ التلقائي
		claimFail: "Claim failed.", // رسالة فشل المطالبة بالعمولة
		claimOk: "Commission claimed!", // رسالة نجاح المطالبة بالعمولة
		timeout: "Request timed out. Please try again.", // رسالة انتهاء مهلة الاتصال مع طلب إعادة المحاولة
		timeoutShort: "Request timed out.", // رسالة مختصرة لانتهاء مهلة الاتصال
		saved: "Saved.", // رسالة نجاح الحفظ
		failed: "Failed.", // رسالة فشل العملية
		invalidResponse: "Invalid server response."	}; // رسالة استجابة غير صالحة من الخادم وإغلاق كائن msg

	function pageInfo(page, total) { // دالة تنسق نص ترقيم الصفحات باستبدال رقم الصفحة والإجمالي
		return String(msg.pageOf).replace('{PAGE}', String(page)).replace('{TOTAL}', String(total)); // استبدال {PAGE} و{TOTAL} في القالب وإرجاع النص
	} // نهاية دالة pageInfo

	function esc(s) { // دالة مساعدة لتشفير النص ضد حقن HTML (XSS) باستخدام عنصر div مؤقت
		return $('<div/>').text(s == null ? '' : String(s)).html(); // وضع القيمة كنص آمن داخل div ثم قراءة HTML المشفّر
	} // نهاية دالة esc

	function shortDateLabel(ymd) { // دالة لاختصار تاريخ بصيغة YYYY-MM-DD إلى صيغة الشهر/اليوم (M/D)
		if (!ymd || typeof ymd !== 'string') return ''; // إرجاع نص فارغ إذا لم يكن التاريخ نصاً صالحاً
		var parts = ymd.split('-'); // تقسيم التاريخ عند علامة '-' إلى سنة وشهر ويوم
		if (parts.length < 3) return ymd; // إرجاع النص كما هو إذا لم يحتوِ على الأجزاء الثلاثة
		return parseInt(parts[1], 10) + '/' + parseInt(parts[2], 10); // إرجاع الشهر واليوم كأرقام بدون أصفار بادئة مفصولين بـ /
	} // نهاية دالة shortDateLabel

	function shortAmountLabel(display, units) { // دالة لاختصار نص المبلغ المعروض فوق عمود الرسم البياني
		var s = (display != null && display !== '') ? String(display) : String(units || 0); // استخدام النص المنسق display إن وُجد أو الوحدات
		if (s.indexOf('.') !== -1) { // إذا احتوى الرقم على فاصلة عشرية
			s = s.replace(/0+$/, '').replace(/\.$/, ''); // حذف الأصفار الزائدة في نهاية الكسر العشري وحذف النقطة إن بقيت وحدها
		} // نهاية شرط الفاصلة العشرية
		if (s.length > 10) s = s.slice(0, 9) + '…'; // قص النص إلى 9 محارف مع علامة حذف إذا تجاوز 10 محارف
		return s; // إرجاع النص المختصر
	} // نهاية دالة shortAmountLabel

	function shouldShowAxisLabel(idx, total) { // دالة تحدد هل يجب إظهار تسمية التاريخ على المحور الأفقي للعمود idx أم إخفاؤها منعاً للتزاحم
		if (total <= 1) return true; // إظهار التسمية دائماً إذا كان هناك عمود واحد أو أقل
		if (idx === 0 || idx === total - 1) return true; // إظهار أول وآخر تاريخ دائماً
		var step = total > 20 ? 5 : (total > 12 ? 3 : 2); // تحديد الفاصل بين التواريخ الظاهرة حسب عدد الأعمدة الكلي
		return (idx % step === 0); // إظهار التسمية فقط عند مضاعفات الفاصل step
	} // نهاية دالة shouldShowAxisLabel

	function renderEarningsChart($el, labels, values, displays) { // دالة لرسم المخطط البياني بالأعمدة لأرباح الإحالات اليومية
		var max = 0; // متغير لتخزين أعلى قيمة ربح يومية لضبط مقياس الارتفاع
		var daysWithEarn = 0; // عداد للأيام التي تحققت فيها أرباح أكبر من صفر
		var n = labels.length; // عدد الأيام (الأعمدة) في المخطط
		for (var i = 0; i < values.length; i++) { // حلقة لحساب القيمة العظمى وعدد الأيام الرابحة
			var v = Number(values[i]) || 0; // تحويل قيمة اليوم إلى رقم
			if (v > max) max = v; // تحديث القيمة العظمى إن وُجدت قيمة أكبر
			if (v > 0) daysWithEarn++; // زيادة عداد الأيام ذات الأرباح
		} // نهاية حلقة الإحصاء
		if (max <= 0) { // إذا كانت جميع القيم صفراً
			$el.html('<div class="drop-refer__chart-empty">' + esc(msg.chartEmpty) + '</div>'); // عرض رسالة عدم وجود عمولات في آخر 30 يوماً
			return; // الخروج دون رسم أعمدة
		} // نهاية شرط خلو الأرباح
		var barsHtml = ''; // متغير لتجميع HTML الأعمدة
		var axisHtml = ''; // متغير لتجميع HTML تسميات المحور الأفقي
		for (var j = 0; j < n; j++) { // حلقة لبناء كل عمود وتسمية المحور الموافقة له
			var val = Number(values[j]) || 0; // قيمة الربح لليوم j
			var pct = val > 0 ? Math.max(8, Math.round((val / max) * 100)) : 0; // حساب ارتفاع العمود كنسبة مئوية (بحد أدنى 8% للقيم الموجبة حتى يظهر بوضوح)
			var amtDisp = (displays && displays[j] != null) ? displays[j] : String(val); // النص المنسق للمبلغ أو القيمة الرقمية
			var tip = esc(labels[j]) + ': ' + esc(amtDisp) + ' ' + (typeof TOKEN_SYMBOL !== 'undefined' ? TOKEN_SYMBOL : ''); // تكوين نص التلميح (tooltip) بالتاريخ والمبلغ والعملة
			var valTag = val > 0 // إظهار قيمة المبلغ المختصرة فوق العمود إذا كانت أكبر من صفر
				? '<span class="drop-refer__bar-val">' + esc(shortAmountLabel(amtDisp, val)) + '</span>' // وسم القيمة المختصرة
				: ''; // نص فارغ للأيام الصفرية
			barsHtml += '<div class="drop-refer__bar-col" title="' + tip + '">' // فتح حاوية العمود مع التلميح title
				+ '<div class="drop-refer__bar-track">' // مسار العمود الرأسي
				+ '<div class="drop-refer__bar' + (val <= 0 ? ' is-zero' : '') + '" style="height:' + (val <= 0 ? 3 : pct) + '%;">' // جسم العمود بارتفاع نسبي أو 3% للقيمة الصفرية
				+ valTag // وضع وسم القيمة داخل العمود
				+ '</div></div></div>'; // إغلاق جسم العمود والمسار والحاوية
			var showLbl = shouldShowAxisLabel(j, n) || val > 0; // إظهار تاريخ المحور إذا كان ضمن التباعد الدوري أو كان يوماً ذا ربح
			axisHtml += '<div class="drop-refer__axis-cell' + (showLbl ? '' : ' is-muted') + '">' // فتح خلية المحور الأفقي
				+ (showLbl ? esc(shortDateLabel(labels[j])) : '&nbsp;') // عرض التاريخ المختصر أو مسافة فارغة للمحافظة على المحاذاة
				+ '</div>'; // إغلاق خلية المحور
		} // نهاية حلقة بناء الأعمدة
		var legend = String(msg.chartLegend) // تجهيز نص وسيلة الإيضاح أسفل المخطط
			.replace('{DAYS}', String(daysWithEarn)) // استبدال {DAYS} بعدد الأيام التي شهدت مطالبات
			.replace('{DAY_LABEL}', daysWithEarn === 1 ? msg.day : msg.days); // استبدال {DAY_LABEL} بالمفرد أو الجمع حسب العدد
		$el.html( // حقن هيكل الرسم البياني الكامل في الحاوية $el
			'<div class="drop-refer__chart-wrap" role="img" aria-label="' + esc(msg.chartAria) + '">' // حاوية المخطط مع وصف الوصولية
			+ '<div class="drop-refer__bars">' + barsHtml + '</div>' // صف الأعمدة
			+ '<div class="drop-refer__axis">' + axisHtml + '</div>' // صف المحور الأفقي للتواريخ
			+ '<div class="drop-refer__chart-legend">' + legend + '</div></div>' // وسيلة الإيضاح وإغلاق الحاوية
		); // نهاية حقن HTML
	} // نهاية دالة renderEarningsChart

	function loadDailyCharts() { // دالة لجلب إحصائيات العمولات اليومية لآخر 30 يوماً من الخادم ورسمها
		var $e = $('#drop_ref_chart_earnings'); // جلب حاوية الرسم البياني
		if (!$e.length) return; // الخروج إذا لم توجد الحاوية في الصفحة
		$e.html('<div class="drop-refer__chart-empty">' + esc(msg.loading) + '</div>'); // عرض رسالة جاري التحميل داخل الحاوية
		$.ajax({ // إرسال طلب AJAX
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php', // رابط ملف load.php
			type: 'POST', // نوع الطلب POST
			data: { data: 'referral_daily_stats', days: 30 }, // طلب إحصائيات الإحالة اليومية لمدة 30 يوماً
			success: function(out) { // عند استلام رد الخادم
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null; // تحليل الرد عبر dropParseJson إن وُجدت
				if (!obj) { try { obj = JSON.parse(out); } catch (err) { obj = null; } } // تحليل JSON احتياطي
				if (!obj || obj.ret != 1) { // إذا فشل الطلب أو لم يرجع ret == 1
					$e.html('<div class="drop-refer__chart-empty">' + esc(msg.chartUnable) + '</div>'); // عرض رسالة تعذر التحميل
					return; // الخروج
				} // نهاية شرط التحقق من الرد
				renderEarningsChart($e, obj.labels || [], obj.earnings || [], obj.earnings_display || []); // استدعاء دالة رسم المخطط بالبيانات المستلمة
			}, // نهاية دالة success
			error: function() { // عند فشل الاتصال بالخادم
				$e.html('<div class="drop-refer__chart-empty">' + esc(msg.chartUnable) + '</div>'); // عرض رسالة تعذر التحميل
			} // نهاية دالة error
		}); // نهاية $.ajax
	} // نهاية دالة loadDailyCharts

	function switchReferSubtab(tab) { // دالة للتبديل بين التبويبين الفرعيين داخل الإحالات (نظرة عامة overview / الإحالات referrals)
		var isOverview = tab !== 'referrals'; // تحديد ما إذا كان المطلوب هو تبويب النظرة العامة
		$('#drop_refer_subtabs .drop-faucet-subtab').removeClass('active').attr('aria-pressed', 'false'); // إلغاء تنشيط جميع أزرار التبويبات الفرعية
		$(isOverview ? '#refer_subtab_overview' : '#refer_subtab_referrals').addClass('active').attr('aria-pressed', 'true'); // تنشيط زر التبويب الفرعي المختار
		$('#refer_panel_overview').toggle(isOverview); // إظهار لوحة النظرة العامة إذا كانت نشطة وإخفاؤها عدا ذلك
		$('#refer_panel_referrals').toggle(!isOverview); // إظهار لوحة قائمة الإحالات والرسوم البيانية عند اختيارها
		if (!isOverview) { // إذا تم الانتقال إلى لوحة الإحالات
			ensureReferralsData(); // التأكد من تحميل جدول المستخدمين والرسوم البيانية
		} // نهاية شرط لوحة الإحالات
	} // نهاية دالة switchReferSubtab

	function ensureReferralsData(force) { // دالة تضمن تحميل بيانات جدول الإحالات والرسوم البيانية مرة واحدة أو عند الإجبار force
		if (referralsLoaded && !force) return; // الخروج إذا حُملت البيانات مسبقاً ولم يُطلب الإجبار
		referralsLoaded = true; // وضع علامة باكتمال بدء التحميل
		loadReferralUsers(1); // تحميل الصفحة الأولى من جدول المستخدمين المُحالين
		loadDailyCharts(); // تحميل الرسم البياني اليومي للأرباح
	} // نهاية دالة ensureReferralsData

	$('#drop_copy_ref_url').on('click', function() { // عند النقر على زر نسخ رابط الإحالة
		var $input = $('#referral_url_input'); // جلب حقل رابط الإحالة
		$input.select(); // تحديد النص داخل الحقل
		try { // محاولة النسخ عبر execCommand
			document.execCommand('copy'); // تنفيذ أمر النسخ إلى الحافظة
			dropShowAlert(msg.copied, 'success'); // عرض تنبيه بنجاح النسخ
		} catch (e) { // في حال فشل النسخ
			dropShowAlert(msg.copyFail, 'error'); // عرض تنبيه بفشل النسخ
		} // نهاية try/catch
	}); // نهاية مستمع زر النسخ

	$('#commission_share').on('input change', function() { // عند تحريك شريط تمرير نسبة مشاركة العمولة
		$('#commission_share_label').text(parseInt($(this).val(), 10) || 0); // تحديث النص الرقمي للنسبة المئوية فوراً أثناء السحب
	}); // نهاية مستمع شريط المشاركة

	$(document).on('click', '#process_claim_commissions', function() { // عند النقر على زر المطالبة بأرباح العمولات المتاحة
		var $btn = $(this); // جلب زر المطالبة
		if ($btn.prop('disabled') || $btn.data('claiming')) return; // الخروج إذا كان الزر معطلاً أو عملية المطالبة جارية بالفعل
		$btn.data('claiming', 1).prop('disabled', true); // وضع علامة claiming وتعطيل الزر لمنع النقر المزدوج
		$.ajax({ // إرسال طلب AJAX للمطالبة بالعمولات
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'process.php', // رابط ملف process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=claim_commissions', // الإجراء: claim_commissions
			success: function(out) { // عند استلام رد الخادم
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null; // تحليل الرد عبر dropParseJson
				if (!obj) { // إذا لم ينجح
					try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) { obj = null; } // محاولة تحويل النص إلى JSON
				} // نهاية التحليل البديل
				if (!obj || parseInt(obj.ret, 10) !== 1) { // إذا فشلت المطالبة من الخادم
					if (typeof dropShowAlert === 'function') { // التحقق من دالة التنبيه
						dropShowAlert((obj && obj.mes) ? obj.mes : msg.claimFail, 'error'); // عرض رسالة الفشل
					} // نهاية شرط التنبيه
					$btn.prop('disabled', false); // إعادة تفعيل الزر
					return; // الخروج
				} // نهاية شرط الفشل
				if (typeof dropShowAlert === 'function') { // التحقق من دالة التنبيه
					dropShowAlert(obj.mes || msg.claimOk, 'success'); // عرض رسالة نجاح المطالبة بالعمولة
				} // نهاية شرط التنبيه
				try { // تحديث عناصر الواجهة بعد المطالبة داخل كتلة try
					if (obj.balance !== undefined && typeof dropUpdateBalance === 'function') { // إذا أعاد الخادم الرصيد بالوحدات
						dropUpdateBalance(obj.balance); // تحديث الرصيد في الواجهة
					} else if (obj.balance_display != null && typeof dropUpdateBalance === 'function') { // أو إذا أعاد الرصيد بصيغة العرض
						dropUpdateBalance(obj.balance_display); // تحديث الرصيد في الواجهة
					} // نهاية شرط تحديث الرصيد
					var zeroDisp = (typeof formatTokenAmount === 'function') ? formatTokenAmount(0) : '0'; // تجهيز قيمة الصفر المنسقة
					$('#available_commission_balance').text( // تحديث رصيد العمولة المتاح للمطالبة
						obj.available_commission_display != null ? obj.available_commission_display : zeroDisp // عرض المتبقي أو الصفر
					); // نهاية تحديث الرصيد المتاح
					if (obj.total_referral_commissions_display != null) { // إذا أعاد الخادم إجمالي العمولات المحصلة
						$('#ref_comm_total').text(obj.total_referral_commissions_display); // تحديث إجمالي العمولات
					} // نهاية شرط إجمالي العمولات
					$btn.prop('disabled', true); // إبقاء زر المطالبة معطلاً لأن الرصيد المتاح أصبح صفراً
					loadCommissionHistory(1); // إعادة تحميل الصفحة الأولى من سجل المطالبات
					if (referralsLoaded) loadDailyCharts(); // تحديث الرسم البياني اليومي إذا كان قد حُمل مسبقاً
				} catch (err) { // في حال حدوث خطأ أثناء تحديث الواجهة
					$btn.prop('disabled', true); // ضمان إبقاء الزر معطلاً
				} // نهاية try/catch
			}, // نهاية دالة success
			error: function() { // عند فشل الاتصال بالخادم
				if (typeof dropShowAlert === 'function') { // التحقق من دالة التنبيه
					dropShowAlert(msg.timeout, 'error'); // عرض رسالة انتهاء المهلة
				} // نهاية شرط التنبيه
				$btn.prop('disabled', false); // إعادة تفعيل الزر ليتمكن المستخدم من المحاولة مجدداً
			}, // نهاية دالة error
			complete: function() { // عند اكتمال الطلب
				$btn.data('claiming', 0); // إزالة علامة جاري المطالبة
			} // نهاية دالة complete
		}); // نهاية $.ajax
	}); // نهاية مستمع زر المطالبة بالعمولات

	$('#auto_claim_commission').on('change', function() { // عند تغيير حالة خيار المطالبة التلقائية بالعمولة
		var val = $(this).is(':checked') ? 1 : 0; // تحويل حالة الاختيار إلى 1 (مفعل) أو 0 (معطل)
		$.ajax({ // إرسال طلب AJAX لحفظ الإعداد
			url: BASE_URL + 'process.php', // رابط process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=change_auto_claim_commission&auto_claim_commission=' + val, // إرسال الإجراء والقيمة الجديدة
			success: function(out) { // عند استلام الرد
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null; // تحليل الرد
				if (!obj) { try { obj = JSON.parse(out); } catch (e) { return; } } // تحليل JSON احتياطي أو الخروج عند الخطأ
				dropShowAlert(obj.mes || (obj.ret == 1 ? msg.saved : msg.failed), obj.ret == 1 ? 'success' : 'error'); // عرض تنبيه الحفظ أو الفشل
			}, // نهاية دالة success
			error: function() { dropShowAlert(msg.timeoutShort, 'error'); } // عرض تنبيه انتهاء المهلة عند الفشل
		}); // نهاية $.ajax
	}); // نهاية مستمع المطالبة التلقائية

	$('#process_save_commission_share').on('click', function() { // عند النقر على زر حفظ نسبة مشاركة العمولة مع الإحالات
		var $btn = $(this).prop('disabled', true); // تعطيل الزر مؤقتاً أثناء الإرسال
		var share = Math.min(100, Math.max(0, parseInt($('#commission_share').val(), 10) || 0)); // قراءة النسبة وحصرها بين 0 و 100
		$('#commission_share').val(share); // تحديث قيمة شريط التمرير بالقيمة المحصورة
		$('#commission_share_label').text(share); // تحديث النص المعروض للنسبة
		$.ajax({ // إرسال طلب AJAX لحفظ النسبة الجديدة
			url: BASE_URL + 'process.php', // رابط process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=change_commission_share&commission_share=' + share, // إرسال الإجراء ونسبة المشاركة
			success: function(out) { // عند استلام الرد
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null; // تحليل الرد عبر dropParseJson
				if (!obj) { // إذا لم ينجح
					try { obj = JSON.parse(out); } catch (e) { // محاولة JSON.parse
						dropShowAlert(msg.invalidResponse, 'error'); // عرض رسالة استجابة غير صالحة
						return; // الخروج
					} // نهاية catch
				} // نهاية التحليل البديل
				dropShowAlert(obj.mes || (obj.ret == 1 ? msg.saved : msg.failed), obj.ret == 1 ? 'success' : 'error'); // عرض رسالة الحفظ أو الفشل
			}, // نهاية دالة success
			error: function() { dropShowAlert(msg.timeoutShort, 'error'); }, // عرض تنبيه انتهاء المهلة عند فشل الشبكة
			complete: function() { $btn.prop('disabled', false); } // إعادة تفعيل زر الحفظ بعد انتهاء الطلب
		}); // نهاية $.ajax
	}); // نهاية مستمع حفظ نسبة المشاركة

	function tableSkeleton(cols, rows) { // دالة مساعدة تُنشئ صفوف تحميل هيكلية لأي جدول بعدد أعمدة cols وصفوف rows
		rows = rows || 5; // عدد الصفوف الافتراضي 5
		var cell = typeof DropSkelHtml === 'function' ? DropSkelHtml(64, 12) : '…'; // استخدام عنصر الهيكل بعرض 64 وارتفاع 12 أو نقاط ثلاث
		var html = ''; // متغير لتجميع HTML الصفوف
		for (var i = 0; i < rows; i++) { // حلقة الصفوف
			html += '<tr class="drop-skel-table-row">'; // فتح صف هيكل التحميل
			for (var c = 0; c < cols; c++) { // حلقة الأعمدة داخل الصف
				html += '<td>' + cell + '</td>'; // إضافة خلية تحتوي على عنصر الهيكل
			} // نهاية حلقة الأعمدة
			html += '</tr>'; // إغلاق الصف
		} // نهاية حلقة الصفوف
		return html; // إرجاع كود HTML للهيكل
	} // نهاية دالة tableSkeleton

	function loadReferralUsers(page) { // دالة لجلب وعرض صفحة محددة من قائمة المستخدمين المُحالين
		usersPage = page || 1; // تعيين رقم الصفحة المطلوبة (1 كافتراضي)
		$('#referral_list_body').html(tableSkeleton(3, 5)); // وضع هيكل تحميل بـ 3 أعمدة و 5 صفوف في الجدول
		$.ajax({ // إرسال طلب AJAX لجلب المستخدمين المُحالين
			url: BASE_URL + 'load.php', // رابط load.php
			type: 'POST', // نوع الطلب POST
			data: { // بيانات الطلب
				data: 'referral_users', // اسم البيانات المطلوبة
				page_id: usersPage, // رقم الصفحة
				sort_by: usersSort, // عمود الفرز الحالي
				sort_order: usersOrder // اتجاه الفرز (ASC أو DESC)
			}, // نهاية كائن البيانات
			success: function(out) { // عند استلام الرد
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null; // تحليل الرد عبر dropParseJson
				if (!obj) { // إذا لم ينجح
					try { obj = JSON.parse(out); } catch (e) { // محاولة تحليل JSON
						$('#referral_list_body').html('<tr><td colspan="3">' + esc(msg.failLoad) + '</td></tr>'); // عرض رسالة فشل التحميل في الجدول
						return; // الخروج
					} // نهاية catch
				} // نهاية التحليل البديل
				usersTotalPages = Math.max(1, parseInt(obj.total_pages, 10) || 1); // تحديث إجمالي صفحات الجدول (على الأقل 1)
				var rows = (obj.data && obj.data.length) ? obj.data : []; // استخراج مصفوفة الصفوف
				if (!rows.length) { // إذا لم توجد إحالات
					$('#referral_list_body').html('<tr><td colspan="3">' + esc(msg.noReferrals) + '</td></tr>'); // عرض رسالة عدم وجود مستخدمين مُحالين
				} else { // إذا وُجدت صفوف
					var html = ''; // متغير لتجميع HTML الصفوف
					rows.forEach(function(r) { // المرور على كل مستخدم مُحال
						html += '<tr>' // فتح صف جديد
							+ '<td>' + esc(r.user_name || '') + '</td>' // عمود اسم المستخدم
							+ '<td>' + esc(r.registered || '') + '</td>' // عمود تاريخ التسجيل
							+ '<td>' + esc(r.last_active || '') + '</td>' // عمود آخر نشاط
							+ '</tr>'; // إغلاق الصف
					}); // نهاية حلقة forEach
					$('#referral_list_body').html(html); // وضع الصفوف في جسم الجدول
				} // نهاية شرط وجود صفوف
				$('#drop_ref_users_page_info').text(pageInfo(usersPage, usersTotalPages)); // تحديث نص رقم الصفحة من الإجمالي
				$('#drop_ref_users_prev').prop('disabled', usersPage <= 1); // تعطيل زر السابق في الصفحة الأولى
				$('#drop_ref_users_next').prop('disabled', usersPage >= usersTotalPages); // تعطيل زر التالي في الصفحة الأخيرة
			}, // نهاية دالة success
			error: function() { // عند فشل الاتصال
				$('#referral_list_body').html('<tr><td colspan="3">' + esc(msg.failLoad) + '</td></tr>'); // عرض رسالة فشل التحميل
			} // نهاية دالة error
		}); // نهاية $.ajax
	} // نهاية دالة loadReferralUsers

	function loadCommissionHistory(page) { // دالة لجلب وعرض سجل مطالبات العمولات
		histPage = page || 1; // تعيين رقم الصفحة المطلوبة
		$('#commission_history_body').html(tableSkeleton(2, 5)); // عرض هيكل تحميل بعمودين و 5 صفوف
		$.ajax({ // إرسال طلب AJAX
			url: BASE_URL + 'load.php', // رابط load.php
			type: 'POST', // نوع الطلب POST
			data: { data: 'commission_history', page_id: histPage }, // طلب سجل العمولات لرقم الصفحة histPage
			success: function(out) { // عند استلام الرد
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null; // تحليل الرد عبر dropParseJson
				if (!obj) { // إذا لم ينجح
					try { obj = JSON.parse(out); } catch (e) { // محاولة تحليل JSON
						$('#commission_history_body').html('<tr><td colspan="2">' + esc(msg.failLoad) + '</td></tr>'); // عرض رسالة فشل التحميل
						return; // الخروج
					} // نهاية catch
				} // نهاية التحليل البديل
				histTotalPages = Math.max(1, parseInt(obj.total_pages, 10) || 1); // تحديث إجمالي عدد صفحات السجل
				var rows = (obj.data && obj.data.length) ? obj.data : []; // استخراج مصفوفة السجل
				if (!rows.length) { // إذا كان السجل فارغاً
					$('#commission_history_body').html('<tr><td colspan="2">' + esc(msg.noHistory) + '</td></tr>'); // عرض رسالة لا يوجد سجل مطالبات بعد
				} else { // إذا وُجدت سجلات
					var html = ''; // متغير لتجميع HTML الصفوف
					rows.forEach(function(r) { // المرور على كل سجل مطالبة
						html += '<tr><td>' + esc(r.time || '') + '</td><td>' + esc(r.amount || '') + '</td></tr>'; // إضافة صف بالوقت والمبلغ
					}); // نهاية حلقة forEach
					$('#commission_history_body').html(html); // وضع الصفوف في جسم جدول السجل
				} // نهاية شرط وجود السجلات
				$('#drop_comm_hist_page_info').text(pageInfo(histPage, histTotalPages)); // تحديث نص ترقيم الصفحة
				$('#drop_comm_hist_prev').prop('disabled', histPage <= 1); // تعطيل زر السابق في الصفحة الأولى
				$('#drop_comm_hist_next').prop('disabled', histPage >= histTotalPages); // تعطيل زر التالي في الصفحة الأخيرة
				overviewHistLoaded = true; // تعيين علم اكتمال تحميل سجل النظرة العامة
			}, // نهاية دالة success
			error: function() { // عند فشل الاتصال
				$('#commission_history_body').html('<tr><td colspan="2">' + esc(msg.failLoad) + '</td></tr>'); // عرض رسالة فشل التحميل
			} // نهاية دالة error
		}); // نهاية $.ajax
	} // نهاية دالة loadCommissionHistory

	function loadShareLog(page) { // دالة لجلب وعرض سجل مشاركة العمولات مع المستخدمين المُحالين
		if (!$('#drop_share_log').length) return; // الخروج إذا لم يوجد قسم سجل المشاركة في الصفحة
		sharePage = page || 1; // تعيين رقم الصفحة المطلوبة
		var pageNow = sharePage; // حفظ رقم الصفحة الحالي محلياً لضمان تطابق العرض عند استلام الرد
		$('#drop_share_body').html(tableSkeleton(5, 4)); // عرض هيكل تحميل بـ 5 أعمدة و 4 صفوف
		$.ajax({ // إرسال طلب AJAX
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'load.php', // رابط load.php
			type: 'POST', // نوع الطلب POST
			data: { data: 'commission_share_log', page_id: pageNow }, // طلب سجل مشاركة العمولات لرقم الصفحة pageNow
			success: function(out) { // عند استلام الرد
				var obj = (typeof dropParseJson === 'function') ? dropParseJson(out) : null; // تحليل الرد عبر dropParseJson
				if (!obj) { // إذا لم ينجح
					try { obj = JSON.parse(out); } catch (e) { // محاولة تحليل JSON
						$('#drop_share_body').html('<tr><td colspan="5">' + esc(msg.failLoad) + '</td></tr>'); // عرض رسالة فشل التحميل
						return; // الخروج
					} // نهاية catch
				} // نهاية التحليل البديل
				if (!obj || parseInt(obj.ret, 10) !== 1) { // التحقق من أن الخادم أعاد رمز النجاح ret == 1
					$('#drop_share_body').html('<tr><td colspan="5">' + esc(msg.failLoad) + '</td></tr>'); // عرض رسالة فشل التحميل
					return; // الخروج
				} // نهاية شرط ret == 1
				sharePages = Math.max(1, parseInt(obj.total_pages, 10) || 1); // تحديث إجمالي صفحات سجل المشاركة
				var rows = (obj.data && obj.data.length) ? obj.data : []; // استخراج صفوف البيانات
				if (!rows.length) { // إذا لم توجد عمولات مشتركة
					$('#drop_share_body').html('<tr><td colspan="5">' + esc(msg.shareEmpty) + '</td></tr>'); // عرض رسالة لا توجد عمولات مشتركة بعد
				} else { // إذا وُجدت بيانات
					var html = ''; // متغير لتجميع HTML الصفوف
					rows.forEach(function(r) { // المرور على كل صف في سجل المشاركة
						html += '<tr>' // فتح صف جدول
							+ '<td class="drop-share-grid__user">' + esc(r.user_name || '') + '</td>' // اسم المستخدم المُحال
							+ '<td>' + esc(r.comm_total || '0') + '</td>' // إجمالي العمولة المتولدة من هذا المستخدم
							+ '<td>' + esc(r.comm_recent || '0') + '</td>' // العمولة الأخيرة من هذا المستخدم
							+ '<td>' + esc(r.share_total || '0') + '</td>' // إجمالي ما تمت مشاركته معه
							+ '<td>' + esc(r.share_recent || '0') + '</td>' // ما تمت مشاركته معه مؤخراً
							+ '</tr>'; // إغلاق الصف
					}); // نهاية حلقة forEach
					$('#drop_share_body').html(html); // وضع الصفوف في جسم جدول سجل المشاركة
				} // نهاية شرط وجود الصفوف
				$('#drop_share_page').text(pageInfo(pageNow, sharePages)); // تحديث نص ترقيم الصفحة
				$('#drop_share_prev').prop('disabled', pageNow <= 1); // تعطيل زر السابق في الصفحة الأولى
				$('#drop_share_next').prop('disabled', pageNow >= sharePages); // تعطيل زر التالي في الصفحة الأخيرة
			}, // نهاية دالة success
			error: function() { // عند فشل الاتصال
				$('#drop_share_body').html('<tr><td colspan="5">' + esc(msg.failLoad) + '</td></tr>'); // عرض رسالة فشل التحميل
			} // نهاية دالة error
		}); // نهاية $.ajax
	} // نهاية دالة loadShareLog

	function refreshReferTab() { // دالة لتحديث جميع إحصائيات وجداول تبويب الإحالات عند فتحه
		if (!$('#refer_tab').length) return; // الخروج إذا لم يوجد تبويب الإحالات
		var sel = '#total_referrals_count, #ref_comm_total, #available_commission_balance'; // محدد البطاقات الرقمية للإحالات
		if (typeof DropSetSkel === 'function') { // إذا توفرت دالة هيكل التحميل
			DropSetSkel('#total_referrals_count', 64, 18); // وضع هيكل تحميل في خانة عدد الإحالات
			DropSetSkel('#ref_comm_total, #available_commission_balance', 88, 14); // وضع هيكل تحميل في خانتي إجمالي العمولات والمتاح
		} // نهاية شرط هيكل التحميل
		if (typeof DropFetchUserSnapshot === 'function') { // إذا توفرت دالة جلب لقطة المستخدم
			DropFetchUserSnapshot(function(obj) { // جلب أحدث بيانات المستخدم من الخادم
				if (!obj) { // إذا فشل الجلب
					if (typeof DropRestoreSkel === 'function') DropRestoreSkel(sel); // استعادة النصوص السابقة
					return; // الخروج
				} // نهاية شرط الفشل
				$(sel).removeData('drop-prev-html'); // مسح البيانات المؤقتة لهيكل التحميل
				$('#total_referrals_count').text(Number(obj.total_referrals || 0).toLocaleString('en-US')); // عرض عدد الإحالات الإجمالي بتنسيق الآلاف
				$('#ref_comm_total').text(obj.total_referral_commissions_display || '0'); // عرض إجمالي عمولات الإحالة
				$('#available_commission_balance').text(obj.available_commission_display || '0'); // عرض رصيد العمولات المتاح للمطالبة
				var avail = parseInt(obj.available_commission_balance, 10) || 0; // تحويل رصيد العمولة المتاح لرقم صحيح
				$('#process_claim_commissions').prop('disabled', avail <= 0); // تعطيل زر المطالبة إذا كان الرصيد المتاح صفراً أو أقل
			}); // نهاية استدعاء DropFetchUserSnapshot
		} // نهاية شرط توفر DropFetchUserSnapshot
		loadCommissionHistory(1); // تحميل الصفحة الأولى من سجل المطالبة بالعمولات
		loadShareLog(1); // تحميل الصفحة الأولى من سجل مشاركة العمولات
		if (referralsLoaded || $('#refer_panel_referrals').is(':visible')) { // إذا كانت لوحة قائمة الإحالات ظاهرة أو حُملت سابقاً
			ensureReferralsData(true); // إعادة تحديث قائمة المستخدمين والرسوم البيانية أيضاً
		} // نهاية شرط تحديث لوحة الإحالات
	} // نهاية دالة refreshReferTab

	$('#drop_refer_subtabs').on('click', '.drop-faucet-subtab', function() { // عند النقر على أحد أزرار التبويبات الفرعية للإحالات
		switchReferSubtab($(this).data('refer-tab') === 'referrals' ? 'referrals' : 'overview'); // التبديل إلى التبويب الفرعي المطابق (referrals أو overview)
	}); // نهاية مستمع التبويبات الفرعية

	$('.drop_ref_sort').on('click', function() { // عند النقر على أحد أزرار فرز جدول المستخدمين المُحالين
		var sort = $(this).data('sort'); // قراءة اسم العمود المراد الفرز حسبه
		if (usersSort === sort) { // إذا كان الجدول مفروزاً بالفعل بنفس العمود
			usersOrder = (usersOrder === 'DESC') ? 'ASC' : 'DESC'; // عكس اتجاه الفرز بين تنازلي وتصاعدي
		} else { // إذا كان عموداً جديداً
			usersSort = sort; // تعيين عمود الفرز الجديد
			usersOrder = 'DESC'; // بدء الفرز بالاتجاه التنازلي
		} // نهاية شرط عمود الفرز
		$('.drop_ref_sort').removeClass('active').attr('aria-pressed', 'false'); // إزالة التمييز النشط من جميع أزرار الفرز
		$(this).addClass('active').attr('aria-pressed', 'true'); // تمييز زر الفرز المضغوط كـ نشط
		loadReferralUsers(1); // إعادة تحميل الصفحة الأولى بالفرز الجديد
	}); // نهاية مستمع أزرار الفرز

	$('#drop_ref_users_prev').on('click', function() { // عند النقر على زر السابق في جدول المستخدمين المُحالين
		if (usersPage > 1) loadReferralUsers(usersPage - 1); // الانتقال للصفحة السابقة إذا لم نكن في الصفحة الأولى
	}); // نهاية مستمع السابق للمستخدمين
	$('#drop_ref_users_next').on('click', function() { // عند النقر على زر التالي في جدول المستخدمين المُحالين
		if (usersPage < usersTotalPages) loadReferralUsers(usersPage + 1); // الانتقال للصفحة التالية إذا لم نكن في الصفحة الأخيرة
	}); // نهاية مستمع التالي للمستخدمين
	$('#drop_comm_hist_prev').on('click', function() { // عند النقر على زر السابق في جدول سجل العمولات
		if (histPage > 1) loadCommissionHistory(histPage - 1); // الانتقال للصفحة السابقة
	}); // نهاية مستمع السابق لسجل العمولات
	$('#drop_comm_hist_next').on('click', function() { // عند النقر على زر التالي في جدول سجل العمولات
		if (histPage < histTotalPages) loadCommissionHistory(histPage + 1); // الانتقال للصفحة التالية
	}); // نهاية مستمع التالي لسجل العمولات
	$('#drop_share_prev').on('click', function() { // عند النقر على زر السابق في جدول سجل مشاركة العمولات
		if (sharePage > 1) loadShareLog(sharePage - 1); // الانتقال للصفحة السابقة
	}); // نهاية مستمع السابق لسجل المشاركة
	$('#drop_share_next').on('click', function() { // عند النقر على زر التالي في جدول سجل مشاركة العمولات
		if (sharePage < sharePages) loadShareLog(sharePage + 1); // الانتقال للصفحة التالية
	}); // نهاية مستمع التالي لسجل المشاركة

	$(document).on('drop:tab-show', function(e, tab) { // الاستماع لحدث التبديل بين تبويبات الصفحة
		if (tab === 'refer') refreshReferTab(); // تحديث تبويب الإحالات بالكامل عند الانتقال إليه
	}); // نهاية مستمع drop:tab-show
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها