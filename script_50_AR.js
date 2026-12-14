(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	var msg = { // كائن يحتوي على رسائل التنبيه النصية المستخدمة في صفحة الحساب
		referralCopied: "Referral link copied!", // رسالة نجاح نسخ رابط الإحالة
		copyFailed: "Could not copy. Select and copy manually.", // رسالة فشل النسخ التلقائي ومطالبة المستخدم بالنسخ يدوياً
		fillPassword: "Please fill in all password fields!", // رسالة تنبيه لملء جميع حقول كلمة المرور
		passwordChanged: "Password changed!", // رسالة نجاح تغيير كلمة المرور
		changeFailed: "Change failed.", // رسالة فشل التغيير
		invalidResponse: "Invalid server response.", // رسالة استجابة غير صالحة من الخادم
		timeout: "Request timed out. Please try again.", // رسالة انتهاء مهلة الاتصال بالخادم
		enterClientSeed: "Please enter your client seed!", // رسالة مطالبة بإدخال بذرة العميل (Client Seed)
		clientSeedChanged: "Client seed changed!", // رسالة نجاح تغيير بذرة العميل
		enter2fa: "Please enter the 6-digit 2FA code!", // رسالة مطالبة بإدخال رمز التحقق الثنائي المكوّن من 6 أرقام
		faEnabled: "2FA Enabled!", // رسالة نجاح تفعيل المصادقة الثنائية
		faDisabled: "2FA Disabled!", // رسالة نجاح تعطيل المصادقة الثنائية
		failed: "Failed."	}; // رسالة الفشل العامة وإغلاق كائن الرسائل msg

	$('#edit_profile_tab .drop-profile-referral-copy').on('click', async function() { // ربط حدث النقر غير المتزامن على زر نسخ رابط الإحالة في تبويب الملف الشخصي
		var input = document.getElementById('drop_profile_referral_url'); // جلب حقل الإدخال الذي يحتوي على رابط الإحالة
		if (navigator.clipboard && navigator.clipboard.writeText) { // التحقق من دعم المتصفح لواجهة الحافظة الحديثة Clipboard API
			try { // محاولة النسخ عبر واجهة الحافظة الحديثة
				await navigator.clipboard.writeText(input.value); // انتظار نسخ قيمة حقل رابط الإحالة إلى الحافظة
				dropShowAlert(msg.referralCopied, 'success'); // عرض تنبيه بنجاح النسخ
				return; // الخروج من الدالة بعد نجاح النسخ
			} catch (error) { // التقاط الخطأ في حال رفض المتصفح صلاحية النسخ
				// Browsers can expose the clipboard API but deny its use. // تعليق أصلي: قد تعرض المتصفحات واجهة الحافظة لكنها تمنع استخدامها
			} // نهاية كتلة try/catch
		} // نهاية شرط واجهة الحافظة الحديثة
		input.focus(); // التركيز على حقل الرابط كخطة بديلة
		input.select(); // تحديد النص داخل الحقل بالكامل
		var copied = false; // متغير لتتبع نجاح النسخ بالطريقة القديمة
		try { copied = document.execCommand('copy'); } catch (error) { /* Keep the URL selected for manual copy. */ } // محاولة تنفيذ أمر النسخ القديم مع إبقاء الرابط محدداً للنسخ اليدوي عند الفشل
		if (copied) this.focus(); // إعادة التركيز إلى زر النسخ إذا نجحت العملية
		dropShowAlert(copied ? msg.referralCopied : msg.copyFailed, copied ? 'success' : 'error'); // عرض تنبيه النجاح أو الفشل حسب نتيجة النسخ
	}); // نهاية مستمع النقر على زر نسخ رابط الإحالة

	function dropCollect2faCode($group) { // دالة لجمع الأرقام الستة لرمز المصادقة الثنائية من مربعات الإدخال
		var code = ''; // متغير نصي لتجميع الرمز
		$group.find('.drop-2fa-code-box').each(function() { // المرور على كل مربع إدخال داخل المجموعة
			code += String($(this).val() || ''); // إضافة قيمة المربع الحالي إلى النص
		}); // نهاية حلقة each
		return code.replace(/[^0-9]/g, '').slice(0, 6); // إزالة أي محارف غير رقمية والاقتصار على أول 6 أرقام فقط
	} // نهاية دالة dropCollect2faCode

	function dropBind2faCodeBoxes($group) { // دالة لربط سلوك التنقل واللصق التلقائي بين خانات رمز 2FA الست
		var $inputs = $group.find('.drop-2fa-code-box'); // جلب جميع مربعات إدخال الرمز داخل المجموعة
		$inputs.off('.drop2fa'); // إزالة المستمعات السابقة بالمساحة الاسمية drop2fa لمنع التكرار
		$inputs.on('input.drop2fa', function() { // الاستماع لإدخال رقم في أي مربع
			this.value = this.value.replace(/[^0-9]/g, '').slice(0, 1); // السماح برقم واحد فقط في الخانة ومسح غير الأرقام
			var idx = $inputs.index(this); // معرفة ترتيب الخانة الحالية
			if (this.value && idx < $inputs.length - 1) { // إذا تم إدخال رقم ولم تكن الخانة الأخيرة
				$inputs.eq(idx + 1).focus(); // نقل التركيز تلقائياً إلى الخانة التالية
			} // نهاية شرط الانتقال للخانة التالية
		}); // نهاية مستمع input
		$inputs.on('keydown.drop2fa', function(e) { // الاستماع لضغط الأزرار في لوحة المفاتيح
			var idx = $inputs.index(this); // معرفة ترتيب الخانة الحالية
			if (e.key === 'Backspace' && !this.value && idx > 0) { // إذا ضغط المستخدم Backspace على خانة فارغة ولم تكن الأولى
				$inputs.eq(idx - 1).focus(); // الرجوع بالتركيز إلى الخانة السابقة
			} // نهاية شرط Backspace
		}); // نهاية مستمع keydown
		$inputs.on('paste.drop2fa', function(e) { // الاستماع لعملية اللصق داخل أي خانة
			var pasteData = (e.originalEvent.clipboardData || window.clipboardData).getData('text'); // قراءة النص الملصوق من الحافظة
			pasteData = String(pasteData || '').replace(/[^0-9]/g, '').slice(0, 6); // تنقية النص للإبقاء على أول 6 أرقام فقط
			if (pasteData.length > 1) { // إذا كان الملصوق أكثر من رقم واحد
				e.preventDefault(); // منع اللصق الافتراضي داخل خانة واحدة
				$inputs.each(function(index) { this.value = pasteData.charAt(index); }); // توزيع الأرقام الستة على الخانات بالترتيب
				$inputs.eq(Math.min(pasteData.length, $inputs.length - 1)).focus(); // نقل التركيز إلى آخر خانة ممتلئة أو الخانة الأخيرة
			} // نهاية شرط تعدد الأرقام الملصوقة
		}); // نهاية مستمع paste
	} // نهاية دالة dropBind2faCodeBoxes

	// Submit from the action button or the keyboard through the same existing request. // الإرسال من زر الإجراء أو عبر لوحة المفاتيح (Enter) باستخدام نفس دالة الطلب
	function onProfileSubmit(buttonId, submit) { // دالة مساعدة تربط إرسال النموذج المحيط بزر معين بدالة المعالجة submit
		var $button = $('#' + buttonId); // جلب عنصر الزر بالمعرّف buttonId
		$button.closest('form').on('submit', function(event) { // الاستماع لحدث إرسال النموذج الأب لهذا الزر
			event.preventDefault(); // منع إعادة تحميل الصفحة عند إرسال النموذج
			if (!$button.prop('disabled')) submit.call($button[0]); // تنفيذ دالة الإرسال مع تمرير الزر كسياق this إذا لم يكن الزر معطلاً
		}); // نهاية مستمع submit
	} // نهاية دالة onProfileSubmit

	onProfileSubmit('drop_change_password_btn', function() { // ربط نموذج تغيير كلمة المرور بدالة المعالجة
		var oldP = $('#drop_old_password').val(); // قراءة كلمة المرور القديمة
		var newP = $('#drop_new_password').val(); // قراءة كلمة المرور الجديدة
		var confP = $('#drop_confirm_password').val(); // قراءة تأكيد كلمة المرور الجديدة
		if (!oldP || !newP || !confP) { dropShowAlert(msg.fillPassword, 'error'); return; } // التحقق من امتلاء الحقول الثلاثة وإلا عرض تنبيه خطأ والخروج
		var $btn = $(this).prop('disabled', true).attr('aria-busy', 'true'); // تعطيل الزر ووضع سمة aria-busy أثناء الطلب
		$.ajax({ // إرسال طلب AJAX لتغيير كلمة المرور
			url: BASE_URL + 'process.php', // رابط ملف المعالجة process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=change_password&old_password=' + encodeURIComponent(oldP) + '&new_password=' + encodeURIComponent(newP) + '&confirm_password=' + encodeURIComponent(confP), // البيانات المرسلة مشفرة
			success: function(out) { // عند استلام رد الخادم
				var obj; // متغير للرد المحلل
				try { obj = JSON.parse(out); } catch (e) { dropShowAlert(msg.invalidResponse, 'error'); return; } // تحليل JSON أو عرض رسالة استجابة غير صالحة والخروج
				dropShowAlert(obj.mes || (obj.ret == 1 ? msg.passwordChanged : msg.changeFailed), obj.ret == 1 ? 'success' : 'error'); // عرض رسالة النجاح أو الفشل
				if (obj.ret == 1) { // إذا نجح تغيير كلمة المرور
					$('#drop_old_password, #drop_new_password, #drop_confirm_password').val(''); // تفريغ جميع حقول كلمة المرور
				} // نهاية شرط النجاح
			}, // نهاية دالة success
			error: function() { dropShowAlert(msg.timeout, 'error'); }, // عرض تنبيه انتهاء المهلة عند فشل الاتصال
			complete: function() { $btn.prop('disabled', false).removeAttr('aria-busy'); } // إعادة تفعيل الزر وإزالة aria-busy بعد انتهاء الطلب
		}); // نهاية $.ajax
	}); // نهاية معالج تغيير كلمة المرور

	onProfileSubmit('drop_change_client_seed_btn', function() { // ربط نموذج تغيير بذرة العميل (Client Seed) بدالة المعالجة
		var seed = $('#drop_client_seed').val().trim(); // قراءة قيمة البذرة وإزالة المسافات الزائدة
		if (!seed) { dropShowAlert(msg.enterClientSeed, 'error'); return; } // التحقق من عدم فراغ الحقل وإلا عرض تنبيه خطأ
		var $btn = $(this).prop('disabled', true).attr('aria-busy', 'true'); // تعطيل الزر ووضع علامة الانشغال
		$.ajax({ // إرسال طلب AJAX لتغيير بذرة العميل
			url: BASE_URL + 'process.php', // رابط process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=change_client_seed&client_seed=' + encodeURIComponent(seed), // إرسال إجراء change_client_seed وقيمة البذرة مشفرة
			success: function(out) { // عند استلام الرد
				var obj; // متغير للرد المحلل
				try { obj = JSON.parse(out); } catch (e) { dropShowAlert(msg.invalidResponse, 'error'); return; } // تحليل الرد إلى JSON
				dropShowAlert(obj.mes || (obj.ret == 1 ? msg.clientSeedChanged : msg.changeFailed), obj.ret == 1 ? 'success' : 'error'); // عرض رسالة النجاح أو الفشل
			}, // نهاية دالة success
			error: function() { dropShowAlert(msg.timeout, 'error'); }, // عرض رسالة انتهاء المهلة عند فشل الشبكة
			complete: function() { $btn.prop('disabled', false).removeAttr('aria-busy'); } // إعادة تفعيل الزر بعد انتهاء الطلب
		}); // نهاية $.ajax
	}); // نهاية معالج تغيير بذرة العميل

	onProfileSubmit('drop_enable_2fa_btn', function() { // ربط نموذج تفعيل المصادقة الثنائية (2FA)
		var code = dropCollect2faCode($('#drop_enable_2fa_code')); // تجميع رمز الـ 6 أرقام من مربعات التفعيل
		if (code.length !== 6) { dropShowAlert(msg.enter2fa, 'error'); return; } // التحقق من اكتمال 6 أرقام وإلا عرض تنبيه خطأ
		var $btn = $(this).prop('disabled', true).attr('aria-busy', 'true'); // تعطيل الزر أثناء الإرسال
		$.ajax({ // إرسال طلب AJAX لتفعيل 2FA
			url: BASE_URL + 'process.php', // رابط process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=enable_2fa_code&enable_2fa_code=' + encodeURIComponent(code), // إرسال إجراء التفعيل والرمز المكون من 6 أرقام
			success: function(out) { // عند استلام الرد
				var obj; // متغير للرد المحلل
				try { obj = JSON.parse(out); } catch (e) { dropShowAlert(msg.invalidResponse, 'error'); return; } // تحليل JSON أو عرض خطأ
				dropShowAlert(obj.mes || (obj.ret == 1 ? msg.faEnabled : msg.failed), obj.ret == 1 ? 'success' : 'error'); // عرض رسالة النتيجة
				if (obj.ret == 1) { // إذا تم تفعيل المصادقة الثنائية بنجاح
					setTimeout(function() { window.location.reload(); }, 500); // إعادة تحميل الصفحة بعد 500 مللي ثانية لتحديث واجهة حالة 2FA
				} // نهاية شرط النجاح
			}, // نهاية دالة success
			error: function() { dropShowAlert(msg.timeout, 'error'); }, // عرض رسالة انتهاء المهلة عند فشل الاتصال
			complete: function() { $btn.prop('disabled', false).removeAttr('aria-busy'); } // إعادة تفعيل الزر بعد الانتهاء
		}); // نهاية $.ajax
	}); // نهاية معالج تفعيل 2FA

	onProfileSubmit('drop_disable_2fa_btn', function() { // ربط نموذج تعطيل المصادقة الثنائية (2FA)
		var code = dropCollect2faCode($('#drop_disable_2fa_code')); // تجميع رمز الـ 6 أرقام من مربعات التعطيل
		if (code.length !== 6) { dropShowAlert(msg.enter2fa, 'error'); return; } // التحقق من اكتمال 6 أرقام وإلا عرض تنبيه خطأ
		var $btn = $(this).prop('disabled', true).attr('aria-busy', 'true'); // تعطيل الزر أثناء الإرسال
		$.ajax({ // إرسال طلب AJAX لتعطيل 2FA
			url: BASE_URL + 'process.php', // رابط process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=disable_2fa_code&disable_2fa_code=' + encodeURIComponent(code), // إرسال إجراء التعطيل والرمز المكون من 6 أرقام
			success: function(out) { // عند استلام الرد
				var obj; // متغير للرد المحلل
				try { obj = JSON.parse(out); } catch (e) { dropShowAlert(msg.invalidResponse, 'error'); return; } // تحليل JSON أو عرض خطأ
				dropShowAlert(obj.mes || (obj.ret == 1 ? msg.faDisabled : msg.failed), obj.ret == 1 ? 'success' : 'error'); // عرض رسالة النتيجة
				if (obj.ret == 1) { // إذا تم تعطيل المصادقة الثنائية بنجاح
					setTimeout(function() { window.location.reload(); }, 500); // إعادة تحميل الصفحة بعد 500 مللي ثانية لتحديث واجهة حالة 2FA
				} // نهاية شرط النجاح
			}, // نهاية دالة success
			error: function() { dropShowAlert(msg.timeout, 'error'); }, // عرض رسالة انتهاء المهلة عند فشل الاتصال
			complete: function() { $btn.prop('disabled', false).removeAttr('aria-busy'); } // إعادة تفعيل الزر بعد الانتهاء
		}); // نهاية $.ajax
	}); // نهاية معالج تعطيل 2FA

	var TOKEN_SYM = "BTC"; // رمز العملة المعروض بجانب إحصائيات الحساب
	var OTPAUTH_URL = "otpauth:\/\/totp\/Havij_Mrx@dropbtc.io?secret=5ZOTJEGQTEWG7TAF"; // رابط TOTP الخاص بالمصادقة الثنائية لتوليد رمز QR لتطبيقات المصادقة
	var ENABLE_2FA = false; // متغير يوضح هل المصادقة الثنائية مفعّلة حالياً للمستخدم أم لا

	function initDrop2faUi() { // دالة لتهيئة مربعات إدخال 2FA ورسم رمز QR للتفعيل
		$('.drop-2fa-code-group').each(function() { // المرور على كل مجموعة مربعات 2FA في الصفحة
			dropBind2faCodeBoxes($(this)); // ربط أحداث الإدخال والتنقل واللصق عليها
		}); // نهاية حلقة المجموعات
		if (!ENABLE_2FA && typeof QRCode !== 'undefined' && $('#drop_two_factor_qrcode').length && !$('#drop_two_factor_qrcode').data('qr-ready')) { // التحقق من أن 2FA معطلة وتوفر مكتبة QRCode والحاوية وعدم رسم الرمز مسبقاً
			$('#drop_two_factor_qrcode').empty().data('qr-ready', 1); // تفريغ الحاوية ووضع علامة qr-ready لمنع تكرار الرسم
			new QRCode('drop_two_factor_qrcode', { // إنشاء رمز QR جديد داخل العنصر #drop_two_factor_qrcode
				text: OTPAUTH_URL, // النص المشفر داخل رمز QR (رابط otpauth)
				width: 180, // عرض الصورة 180 بكسل
				height: 180, // ارتفاع الصورة 180 بكسل
				colorDark: '#000000', // لون مربعات الرمز (أسود)
				colorLight: '#ffffff', // لون الخلفية (أبيض)
				correctLevel: QRCode.CorrectLevel.H // أعلى مستوى تصحيح للأخطاء (Level H)
			}); // نهاية إنشاء QRCode
			$('#drop_two_factor_qrcode').removeAttr('title'); // إزالة سمة title التلقائية التي تضيفها مكتبة QRCode
		} // نهاية شرط رسم رمز QR
	} // نهاية دالة initDrop2faUi

	function refreshAccountTab() { // دالة لتحديث إحصائيات الحساب وتهيئة واجهة 2FA عند فتح تبويب الحساب
		if (!$('#edit_profile_tab').length) return; // الخروج إذا لم يوجد تبويب الملف الشخصي
		var sel = '#acct_stat_balance, #acct_stat_claims, #acct_stat_claimed, #acct_stat_wagered, #acct_stat_referrals, #acct_stat_commissions'; // محدد جميع خانات إحصائيات الحساب الست
		if (typeof DropSetSkel === 'function') { // إذا توفرت دالة هيكل التحميل DropSetSkel
			DropSetSkel(sel, 88, 14); // عرض هيكل تحميل مؤقت بأبعاد 88×14 في خانات الإحصائيات
		} // نهاية شرط هيكل التحميل
		if (typeof DropFetchUserSnapshot !== 'function') return; // الخروج إذا لم تتوفر دالة جلب لقطة المستخدم
		DropFetchUserSnapshot(function(obj) { // جلب أحدث بيانات المستخدم من الخادم
			if (!obj) { // إذا فشل الجلب أو عاد فارغاً
				if (typeof DropRestoreSkel === 'function') DropRestoreSkel(sel); // استعادة القيم السابقة قبل هيكل التحميل
				return; // الخروج
			} // نهاية شرط الفشل
			$(sel).removeData('drop-prev-html'); // مسح القيم المؤقتة المحفوظة لهيكل التحميل
			$('#acct_stat_balance').text((obj.balance_display || '0') + ' ' + TOKEN_SYM); // عرض الرصيد الحالي مع رمز العملة
			$('#acct_stat_claims').text(Number(obj.claims || 0).toLocaleString('en-US')); // عرض عدد مطالبات الصنبور بتنسيق الآلاف
			$('#acct_stat_claimed').text((obj.amount_claims_display || '0') + ' ' + TOKEN_SYM); // عرض إجمالي المبالغ المطالب بها مع رمز العملة
			$('#acct_stat_wagered').text((obj.wagered_display || '0') + ' ' + TOKEN_SYM); // عرض إجمالي الرهانات مع رمز العملة
			$('#acct_stat_referrals').text(Number(obj.total_referrals || 0).toLocaleString('en-US')); // عرض إجمالي عدد الإحالات بتنسيق الآلاف
			$('#acct_stat_commissions').text((obj.total_referral_commissions_display || '0') + ' ' + TOKEN_SYM); // عرض إجمالي عمولات الإحالة مع رمز العملة
		}); // نهاية استدعاء DropFetchUserSnapshot
		initDrop2faUi(); // تهيئة واجهة 2FA (المربعات ورمز QR)
	} // نهاية دالة refreshAccountTab

	$(document).on('drop:tab-show', function(e, tab) { // الاستماع لحدث التبديل بين التبويبات
		if (tab === 'account') refreshAccountTab(); // تحديث بيانات تبويب الحساب عند فتحه
	}); // نهاية مستمع drop:tab-show

	initDrop2faUi(); // تهيئة واجهة 2FA مباشرة عند تحميل السكربت لأول مرة
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها