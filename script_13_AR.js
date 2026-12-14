(function () { // بداية دالة تُنفّذ فوراً (IIFE) لعزل متغيرات ودوال حساب المكافآت عن النطاق العام
	var offer = null; // متغير لتخزين تفاصيل عرض المكافأة المتاح للمستخدم حالياً
	var token = "BTC"; // رمز العملة المعروض بجانب مبالغ المكافأة
	var processUrl = "https:\/\/dropbtc.io\/process.php"; // رابط ملف معالجة الطلبات على الخادم
	var fetchedOnce = false; // متغير منطقي يضمن عدم تكرار جلب عرض المكافأة الأولي أكثر من مرة
	var activeState = null; // متغير لحفظ الحالة النشطة لحساب المكافأة لتتبع تغيرها عند الانتهاء أو المصادرة
	var decimals = 10; // عدد الخانات العشرية للعملة (10 خانات)
	var skipConfirm = "Skip this bonus? Your full deposit stays on main. You will not get this offer again."; // نص رسالة التأكيد قبل رفض/تخطي عرض المكافأة
	var scale = Math.pow(10, decimals); // معامل التحويل من العملة الكاملة إلى الوحدات الصغرى (10 أس 10)

	function unitsToDisp(u) { // دالة تحول الوحدات الصحيحة u إلى نص عشري منسق بـ 10 خانات
		u = parseInt(u, 10) || 0; // تحويل القيمة إلى عدد صحيح أو 0
		return (u / scale).toFixed(decimals); // القسمة على معامل التحويل وتقريب الناتج لعشر خانات عشرية
	} // نهاية دالة unitsToDisp
	function dispToUnits(s) { // دالة تحول النص العشري المُدخل إلى وحدات صحيحة
		var n = parseFloat(String(s || '').replace(',', '.')); // استبدال الفاصلة العربية/الأوروبية بنقطة وتحويل النص لعدد عشري
		if (isNaN(n) || n <= 0) return 0; // إرجاع 0 إذا لم يكن رقماً موجباً صالحاً
		return Math.round(n * scale); // ضرب العدد في معامل التحويل وتقريبه لأقرب وحدة صحيحة
	} // نهاية دالة dispToUnits
	function clampX(units) { // دالة تحصر مبلغ المطالبة بالوحدات بين الحد الأدنى والأقصى المسموحين في العرض
		if (!offer) return units; // إرجاع القيمة كما هي إذا لم يتوفر عرض حالياً
		var minU = parseInt(offer.min_amount, 10) || 1; // الحد الأدنى للمطالبة بالوحدات
		var maxU = parseInt(offer.max_amount, 10) || minU; // الحد الأقصى للمطالبة بالوحدات
		if (units < minU) return minU; // رفع القيمة للحد الأدنى إذا كانت أقل منه
		if (units > maxU) return maxU; // خفض القيمة للحد الأقصى إذا تجاوزته
		return units; // إرجاع القيمة المحصورة
	} // نهاية دالة clampX
	function setClaimUnits(units, fromSlider) { // دالة لتحديث حقل الإدخال وشريط التمرير بقيمة المكافأة المختارة بالوحدات
		units = clampX(units); // حصر الوحدات ضمن النطاق المسموح للعرض
		var input = document.getElementById('drop_bonus_claim_amount'); // جلب حقل إدخال مبلغ المطالبة بالمكافأة
		var slider = document.getElementById('drop_bonus_claim_slider'); // جلب شريط التمرير (Slider) للمبلغ
		if (input) input.value = unitsToDisp(units); // تحديث قيمة حقل الإدخال بالنص العشري المنسق
		if (slider && !fromSlider) slider.value = String(units); // تحديث موضع شريط التمرير إذا لم يكن التغيير صادراً منه أصلاً
	} // نهاية دالة setClaimUnits

	function hideFdPromo() { // دالة لإخفاء لافتة ترويج الإيداع الأول عند وجود عرض مكافأة أو حساب مكافأة نشط
		var promo = document.getElementById('drop_fd_match_promo'); // جلب عنصر لافتة الإيداع الأول
		if (promo) promo.style.display = 'none'; // إخفاؤها إن وُجدت
	} // نهاية دالة hideFdPromo

	function paintOffer(o) { // دالة لعرض أو إخفاء تنبيه هدية المكافأة حسب توفر العرض o
		offer = o || null; // حفظ العرض الحالي أو تصفيره
		var el = document.getElementById('drop_bonus_gift_alert'); // جلب عنصر تنبيه هدية المكافأة
		var amt = document.getElementById('drop_bonus_gift_alert_amount'); // جلب عنصر عرض مبلغ المكافأة داخل التنبيه
		if (!el) return; // الخروج إذا لم يوجد عنصر التنبيه في الصفحة
		if (!offer) { // إذا لم يكن هناك عرض مكافأة متاح
			el.style.display = 'none'; // إخفاء تنبيه المكافأة
			return; // الخروج
		} // نهاية شرط عدم وجود عرض
		hideFdPromo(); // إخفاء لافتة ترويج الإيداع الأول لمنع التداخل
		var disp = (offer.amount_display || '0') + ' ' + token; // تجهيز نص المبلغ متبوعاً برمز العملة
		if (amt) amt.textContent = disp; // وضع النص داخل عنصر المبلغ
		el.style.display = ''; // إظهار تنبيه هدية المكافأة
	} // نهاية دالة paintOffer

	function openModal() { // دالة لفتح نافذة شروط ومطالبة حساب المكافأة وتعبئة بيانات العرض بداخلها
		if (!offer) return; // الخروج إذا لم يوجد عرض متاح
		var maxDisp = (offer.max_amount_display || offer.amount_display || '0') + ' ' + token; // نص الحد الأقصى للمكافأة مع العملة
		var minDisp = (offer.min_amount_display || offer.amount_display || '0') + ' ' + token; // نص الحد الأدنى للمكافأة مع العملة
		var introAmt = document.getElementById('drop_bonus_terms_amount_text'); // جلب عنصر النص الترحيبي لمبلغ المكافأة
		if (introAmt) introAmt.textContent = maxDisp; // عرض الحد الأقصى للمبلغ في مقدمة النافذة
		document.getElementById('drop_bonus_min').textContent = minDisp; // عرض الحد الأدنى في الحقل المخصص
		document.getElementById('drop_bonus_max').textContent = maxDisp; // عرض الحد الأقصى في الحقل المخصص
		var minU = parseInt(offer.min_amount, 10) || 1; // الحد الأدنى بالوحدات
		var maxU = parseInt(offer.max_amount, 10) || minU; // الحد الأقصى بالوحدات
		var slider = document.getElementById('drop_bonus_claim_slider'); // جلب شريط تمرير تحديد المبلغ
		if (slider) { // إذا وُجد شريط التمرير
			slider.min = String(minU); // ضبط الحد الأدنى للشريط
			slider.max = String(maxU); // ضبط الحد الأقصى للشريط
			slider.step = '1'; // ضبط خطوة التحريك بوحدة واحدة
			slider.value = String(maxU); // تعيين القيمة الابتدائية على الحد الأقصى
		} // نهاية شرط شريط التمرير
		setClaimUnits(maxU, true); // تعبئة حقل الإدخال بالحد الأقصى
		document.getElementById('drop_bonus_terms_body').textContent = offer.terms_text || ''; // وضع نص شروط وأحكام المكافأة
		document.getElementById('drop_bonus_terms_agree').checked = false; // إلغاء تحديد مربع الموافقة على الشروط مبدئياً
		var d = new Date(); // الحصول على تاريخ اليوم الحالي
		document.getElementById('drop_bonus_claim_date').textContent = 'DATE: ' + (d.getMonth() + 1) + '/' + d.getDate() + '/' + d.getFullYear(); // عرض تاريخ اليوم بصيغة DATE: M/D/YYYY
		var modal = document.getElementById('drop_bonus_terms_modal'); // جلب عنصر نافذة الشروط والمطالبة
		modal.classList.add('open'); // إضافة الصنف open لإظهار النافذة
		modal.scrollTop = 0; // إعادة تمرير النافذة لأعلاها
		document.body.style.overflow = 'hidden'; // منع تمرير الصفحة الخلفية أثناء فتح النافذة
	} // نهاية دالة openModal
	function closeModal() { // دالة لإغلاق نافذة شروط ومطالبة المكافأة
		document.getElementById('drop_bonus_terms_modal').classList.remove('open'); // إزالة الصنف open لإخفاء النافذة
		document.body.style.overflow = ''; // إعادة تمكين التمرير في الصفحة
	} // نهاية دالة closeModal

	window.DropBonusAccount = { // تصدير واجهة برمجية عامة على window باسم DropBonusAccount لإدارة حساب المكافآت
		updateActive: function (balanceDisplay, wagerDisplay, progressPct, endReason, wagerTotal) { // دالة لتحديث لوحة حساب المكافآت النشط وتقدم فك القفل وإظهار تنبيهات انتهاء المكافأة
			var b = parseFloat(balanceDisplay) || 0; // تحويل رصيد المكافأة المعروض إلى رقم عشري
			var total = b > 0 ? Number(wagerTotal) : 0; // إجمالي الرهان المطلوب لفك القفل إذا كان الرصيد موجباً
			if (Number.isFinite(total)) { // التحقق من أن إجمالي الرهان رقم محدود صالح
				var remaining = b > 0 ? Math.round((parseFloat(wagerDisplay) || 0) * UNIT_FACTOR) : 0; // حساب الرهان المتبقي بالوحدات
				total = Math.max(total, remaining); // ضمان ألا يقل الإجمالي عن المتبقي
				var done = total - remaining; // حساب مقدار الرهان المُنجز حتى الآن بالوحدات
				var amount = function (units) { return (units / UNIT_FACTOR).toFixed(DECIMALS); }; // دالة مساعدة لتحويل الوحدات لنص عشري منسق
				document.querySelectorAll('.drop-wallet-panel').forEach(function (panel) { // المرور على جميع لوحات المحفظة في الصفحة
					panel.querySelector('[data-wallet-bonus]').textContent = b > 0 ? balanceDisplay : amount(0); // تحديث رصيد حساب المكافأة
					panel.querySelector('[data-wallet-done]').textContent = amount(done); // تحديث مقدار الرهان المُنجز
					panel.querySelector('[data-wallet-total]').textContent = amount(total); // تحديث إجمالي الرهان المطلوب
					panel.querySelector('[data-wallet-remaining]').textContent = amount(remaining); // تحديث مقدار الرهان المتبقي
					var progress = panel.querySelector('progress'); // جلب شريط التقدم <progress>
					progress.max = total || 1; // ضبط القيمة العظمى للشريط (1 على الأقل لمنع القسمة على صفر)
					progress.value = done; // ضبط القيمة الحالية للشريط بالرهان المُنجز
				}); // نهاية حلقة لوحات المحفظة
			} // نهاية شرط صلاحية total
			if (b > 0) { // إذا كان حساب المكافأة نشطاً وبه رصيد أكبر من صفر
				hideFdPromo(); // إخفاء ترويج الإيداع الأول
				activeState = { bonus_balance_display: balanceDisplay, bonus_wager_remaining_display: wagerDisplay, progress_pct: progressPct }; // حفظ الحالة النشطة الحالية
			} else { // إذا أصبح رصيد المكافأة صفراً
				var wasActive = !!(activeState && parseFloat(activeState.bonus_balance_display) > 0); // التحقق مما إذا كان الحساب نشطاً قبل هذه اللحظة
				activeState = null; // مسح الحالة النشطة
				if (wasActive && typeof window.dropShowAlert === 'function') { // إذا انتقل الحساب من نشط إلى منتهٍ وتوفرت دالة التنبيه
					if (endReason === 'forfeited') { // إذا كان سبب الانتهاء هو مصادرة المكافأة (نفاد الرصيد)
						window.dropShowAlert('Bonus forfeited — bonus account closed (balance reached zero).', 'warning'); // عرض تنبيه تحذيري بإغلاق حساب المكافأة لوصول الرصيد إلى صفر
					} else if (endReason === 'unlocked') { // وإلا إذا كان السبب هو فك قفل المكافأة بنجاح
						window.dropShowAlert('Bonus unlocked — funds moved to your main balance.', 'success'); // عرض تنبيه نجاح بنقل الأموال إلى الرصيد الأساسي
					} // نهاية شرط سبب الانتهاء
				} // نهاية شرط wasActive
			} // نهاية شرط b > 0
		}, // نهاية دالة updateActive
		showOffer: function (o) { paintOffer(o); }, // دالة لعرض تنبيه عرض المكافأة o
		hideOffer: function () { paintOffer(null); }, // دالة لإخفاء تنبيه عرض المكافأة
		applyBetResponse: function (obj) { // دالة لتطبيق حقول المكافأة القادمة من استجابة أي جولة رهان
			if (!obj || typeof obj.bonus_balance_display === 'undefined') return; // الخروج إذا لم تحتوِ الاستجابة على رصيد المكافأة
			var endReason = null; // تحديد سبب انتهاء المكافأة إن وُجد
			if (obj.bonus_forfeited == 1) endReason = 'forfeited'; // إذا تمت مصادرة المكافأة
			else if (obj.bonus_unlocked == 1) endReason = 'unlocked'; // إذا تم فك قفل المكافأة
			this.updateActive( // استدعاء updateActive لتحديث لوحة المحفظة وعرض أي تنبيه
				obj.bonus_balance_display, // الرصيد الجديد للمكافأة
				obj.bonus_wager_remaining_display, // الرهان المتبقي لفك القفل
				typeof obj.bonus_progress_pct !== 'undefined' ? obj.bonus_progress_pct : null, // النسبة المئوية للتقدم إن توفرت
				endReason, // سبب الانتهاء (forfeited / unlocked / null)
				obj.bonus_wager_total // إجمالي الرهان المطلوب
			); // نهاية استدعاء updateActive
		}, // نهاية دالة applyBetResponse
		refresh: function () { // دالة لجلب أحدث حالة وعرض لحساب المكافأة من الخادم
			if (!window.jQuery) return; // الخروج إذا لم تتوفر jQuery
			jQuery.post(processUrl, { action: 'get_bonus_account_offer' }, function (out) { // إرسال طلب POST لجلب عرض وحالة حساب المكافأة
				var o = null; // متغير لتخزين الاستجابة المحللة
				try { o = (typeof out === 'object') ? out : JSON.parse(out); } catch (err) {} // تحليل JSON بأمان
				if (!o || o.ret != 1) return; // الخروج إذا فشل الطلب
				if (o.offer) { // إذا توفر عرض مكافأة جديد للمستخدم
					paintOffer(o.offer); // عرض شريط الهدية الخاص به
				} else { // إذا لم يتوفر عرض
					paintOffer(null); // إخفاء شريط الهدية
				} // نهاية شرط العرض
				if (o.active) { // إذا كان لدى المستخدم حساب مكافأة نشط حالياً
					window.DropBonusAccount.updateActive( // تحديث لوحة حساب المكافأة بالبيانات النشطة
						o.active.bonus_balance_display, // رصيد المكافأة النشط
						o.active.bonus_wager_remaining_display, // الرهان المتبقي
						o.active.progress_pct, null, o.active.bonus_wager_total // نسبة التقدم وإجمالي الرهان المطلوب
					); // نهاية استدعاء updateActive
				} else if (!o.offer) { // إذا لم يكن هناك حساب نشط ولا عرض
					window.DropBonusAccount.updateActive('0.00000000', '0.00000000', 0); // تصفير قيم لوحة حساب المكافأة في الواجهة
				} // نهاية شرط الحساب النشط
			}); // نهاية طلب POST
		} // نهاية دالة refresh
	}; // نهاية كائن window.DropBonusAccount

	var link = document.getElementById('drop_bonus_gift_alert_link'); // جلب رابط/زر فتح نافذة عرض المكافأة في شريط التنبيه
	if (link) link.addEventListener('click', openModal); // ربط النقر عليه بفتح نافذة الشروط والمطالبة
	document.getElementById('drop_bonus_terms_cancel').addEventListener('click', closeModal); // ربط زر الإلغاء بإغلاق النافذة
	document.getElementById('drop_bonus_terms_modal').addEventListener('click', function (e) { // الاستماع للنقر على خلفية نافذة الشروط
		if (e.target === this) closeModal(); // إغلاق النافذة إذا نقر المستخدم على الخلفية خارج مربع المحتوى
	}); // نهاية مستمع خلفية النافذة
	var sliderEl = document.getElementById('drop_bonus_claim_slider'); // جلب عنصر شريط التمرير
	if (sliderEl) { // إذا وُجد الشريط
		sliderEl.addEventListener('input', function () { // الاستماع لتحريك شريط التمرير
			setClaimUnits(parseInt(this.value, 10) || 0, true); // تحديث حقل الإدخال النصي بالوحدات المختارة من الشريط
		}); // نهاية مستمع الشريط
	} // نهاية شرط الشريط
	var claimInput = document.getElementById('drop_bonus_claim_amount'); // جلب حقل إدخال المبلغ النصي
	if (claimInput) { // إذا وُجد الحقل
		claimInput.addEventListener('change', function () { // الاستماع لتغيير القيمة في حقل الإدخال
			setClaimUnits(dispToUnits(this.value), false); // تحويل القيمة لوحدات وحصرها وتحديث الشريط والحقل
		}); // نهاية مستمع حقل الإدخال
	} // نهاية شرط حقل الإدخال

	var declineBtn = document.getElementById('drop_bonus_terms_decline'); // جلب زر رفض/تخطي عرض المكافأة
	if (declineBtn) { // إذا وُجد زر التخطي
		declineBtn.addEventListener('click', function () { // ربط النقر على زر التخطي
			if (!offer) return; // الخروج إذا لم يوجد عرض
			if (!window.confirm(skipConfirm)) return; // طلب تأكيد من المستخدم عبر مربع confirm وإلغاء العملية إن رفض
			var btn = this; // حفظ مرجع الزر
			btn.disabled = true; // تعطيل الزر أثناء الإرسال
			jQuery.ajax({ // إرسال طلب AJAX لرفض عرض المكافأة
				url: processUrl, // رابط process.php
				type: 'POST', // نوع الطلب POST
				data: { action: 'decline_bonus_account', grant_id: offer.grant_id }, // إرسال إجراء التخطي ومعرّف المنحة grant_id
				success: function (out) { // عند استلام الرد
					var obj = null; // متغير للرد المحلل
					try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) {} // تحليل JSON بأمان
					btn.disabled = false; // إعادة تفعيل الزر
					if (!obj || obj.ret != 1) { // إذا فشل طلب التخطي
						window.DropShowToast((obj && obj.mes) ? obj.mes : 'Could not skip', 'error'); // عرض إشعار خطأ
						return; // الخروج
					} // نهاية شرط الفشل
					closeModal(); // إغلاق النافذة
					window.DropBonusAccount.hideOffer(); // إخفاء شريط عرض المكافأة
					if (typeof window.dropShowAlert === 'function') { // إذا توفرت دالة dropShowAlert
						window.dropShowAlert(obj.mes || 'Match skipped', 'success'); // عرض تنبيه بنجاح التخطي
					} else { // خطة بديلة
						window.DropShowToast(obj.mes || 'Match skipped', 'success'); // عرض إشعار Toast بنجاح التخطي
					} // نهاية شرط التنبيه
				}, // نهاية دالة success
				error: function () { // عند فشل الاتصال
					btn.disabled = false; // إعادة تفعيل الزر
					window.DropShowToast('Request failed', 'error'); // عرض إشعار فشل الطلب
				} // نهاية دالة error
			}); // نهاية $.ajax
		}); // نهاية مستمع زر التخطي
	} // نهاية شرط زر التخطي

	if (window.jQuery) { // التحقق من توفر مكتبة jQuery
		jQuery(function () { // عند اكتمال تحميل DOM
			if (fetchedOnce) return; // الخروج إذا تم الجلب الأولي بالفعل
			fetchedOnce = true; // تعيين علم الجلب الأولي
			window.DropBonusAccount.refresh(); // جلب عرض وحالة حساب المكافأة من الخادم
		}); // نهاية DOM Ready

		jQuery(document).ajaxSuccess(function (e, xhr, settings) { // مراقبة نجاح طلبات AJAX لمزامنة حساب المكافأة بعد الرهانات
			try { // كتلة try لمنع تعطل أي سكربت بسبب أخطاء التحليل
				if (!settings || !settings.url || String(settings.url).indexOf('process.php') === -1) return; // تجاهل أي طلب لا يتجه إلى process.php
				var obj = null; // متغير للرد المحلل
				try { obj = (typeof xhr.responseJSON !== 'undefined') ? xhr.responseJSON : JSON.parse(xhr.responseText); } catch (err) { return; } // استخراج كائن JSON من الاستجابة أو الخروج
				if (!obj || obj.ret != 1) return; // تجاهل الاستجابات غير الناجحة
				if (typeof obj.bonus_balance_display !== 'undefined') { // إذا احتوت الاستجابة على رصيد المكافأة المحدث
					window.DropBonusAccount.applyBetResponse(obj); // تطبيقه مباشرة على واجهة حساب المكافأة
					return; // الخروج
				} // نهاية شرط وجود bonus_balance_display
				var data = settings.data || ''; // قراءة بيانات الطلب المُرسل
				if (typeof data === 'string' && data.indexOf('bet_game_') !== -1) { // إذا كان الطلب خاصاً برهان لعبة (bet_game_) ولم يعد رصيد المكافأة في الرد
					window.DropBonusAccount.refresh(); // إعادة جلب حالة حساب المكافأة من الخادم
				} // نهاية شرط bet_game_
			} catch (ignore) {} // تجاهل أي أخطاء صامتة
		}); // نهاية مستمع ajaxSuccess
	} // نهاية شرط توفر jQuery

	document.getElementById('drop_bonus_terms_accept').addEventListener('click', function () { // ربط النقر على زر قبول والمطالبة بالمكافأة
		if (!offer) return; // الخروج إذا لم يوجد عرض متاح
		if (!document.getElementById('drop_bonus_terms_agree').checked) { // التحقق من تحديد المستخدم لمربع الموافقة على الشروط
			window.DropShowToast('Please read and agree to the bonus terms', 'warning'); // تحذير المستخدم بضرورة الموافقة على الشروط أولاً
			return; // إيقاف الإرسال
		} // نهاية شرط الموافقة
		var claimAmt = String(document.getElementById('drop_bonus_claim_amount').value || '').replace(',', '.').trim(); // قراءة مبلغ المطالبة وتوحيد الفاصلة العشرية
		if (!claimAmt || isNaN(parseFloat(claimAmt)) || parseFloat(claimAmt) <= 0) { // التحقق من أن المبلغ رقم صالح أكبر من صفر
			window.DropShowToast('Enter a valid bonus amount to claim', 'error'); // تنبيه المستخدم لإدخال مبلغ صالح
			return; // إيقاف الإرسال
		} // نهاية شرط صحة المبلغ
		var btn = this; // حفظ مرجع زر القبول
		btn.disabled = true; // تعطيل الزر أثناء الإرسال
		jQuery.ajax({ // إرسال طلب AJAX للمطالبة بالمكافأة وإضافتها لحساب المكافأة
			url: processUrl, // رابط process.php
			type: 'POST', // نوع الطلب POST
			data: { // بيانات الطلب
				action: 'claim_bonus_account', // إجراء المطالبة بحساب المكافأة
				grant_id: offer.grant_id, // معرّف منحة العرض
				agree: 1, // تأكيد الموافقة على الشروط
				claim_amount: claimAmt // المبلغ المطلوب تفعيله
			}, // نهاية كائن البيانات
			success: function (out) { // عند استلام الرد
				var obj = null; // متغير للرد المحلل
				try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) {} // تحليل JSON بأمان
				btn.disabled = false; // إعادة تفعيل الزر
				if (!obj || obj.ret != 1) { // إذا فشلت المطالبة بالمكافأة
					window.DropShowToast((obj && obj.mes) ? obj.mes : 'Could not claim bonus', 'error'); // عرض رسالة الخطأ
					return; // الخروج
				} // نهاية شرط الفشل
				closeModal(); // إغلاق نافذة الشروط والمطالبة
				window.DropBonusAccount.hideOffer(); // إخفاء شريط عرض المكافأة
				window.DropBonusAccount.updateActive( // تفعيل وتحديث لوحة حساب المكافأة بالرصيد والرهان المطلوب
					obj.bonus_balance_display, // رصيد المكافأة الجديد
					obj.bonus_wager_remaining_display, // الرهان المتبقي لفك القفل
					typeof obj.bonus_progress_pct !== 'undefined' ? obj.bonus_progress_pct : 0, null, obj.bonus_wager_total // نسبة التقدم وإجمالي الرهان المطلوب
				); // نهاية استدعاء updateActive
				if (typeof obj.balance_display !== 'undefined') { // إذا أعاد الخادم رصيد الحساب الأساسي المحدث
					if (typeof window.updateBalanceDisplays === 'function') { // التحقق من توفر دالة تحديث عرض الرصيد
						window.updateBalanceDisplays(obj.balance_display); // استدعاؤها بالرصيد الجديد
					} else if (jQuery('#balance').length) { // خطة بديلة إذا وُجد عنصر #balance
						jQuery('#balance').html(obj.balance_display); // تحديث نص الرصيد مباشرة
					} // نهاية شرط تحديث الرصيد الأساسي
				} // نهاية شرط balance_display
				if (typeof window.dropShowAlert === 'function') { // إذا توفرت دالة dropShowAlert
					window.dropShowAlert(obj.mes || 'Bonus claimed into your BONUS ACCOUNT', 'success'); // عرض تنبيه نجاح إضافة المكافأة
				} else { // خطة بديلة
					window.DropShowToast(obj.mes || 'Bonus claimed into your BONUS ACCOUNT', 'success'); // عرض إشعار Toast بنجاح الإضافة
				} // نهاية شرط التنبيه
			}, // نهاية دالة success
			error: function () { // عند فشل الاتصال بالخادم
				btn.disabled = false; // إعادة تفعيل الزر
				window.DropShowToast('Request failed', 'error'); // عرض إشعار فشل الطلب
			} // نهاية دالة error
		}); // نهاية $.ajax
	}); // نهاية مستمع زر القبول والمطالبة
})(); // نهاية الدالة ذاتية التنفيذ وتشغيلها مباشرة