(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	var currentTaskCode = ''; // متغير لتخزين رمز المهمة المفتوحة حالياً في نافذة تقديم الإثبات
	var encashPriceUnits = 10; // قيمة كل نقطة مكافآت (RP) بالوحدات الصغرى عند تحويلها إلى عملة
	var encashMinPoints = 1000; // الحد الأدنى لعدد نقاط المكافآت المسموح بتحويله في المرة الواحدة (1000 نقطة)
	var unitFactor = 10000000000; // معامل التحويل من الوحدات الصغرى إلى العملة الكاملة (10 أس 10)
	var decimals = 10; // عدد الخانات العشرية المعروضة بعد الفاصلة
	var msgEncashMinTpl = "Minimum {MIN} RP have to be exchanged at one time"; // قالب رسالة التنبيه عند محاولة استبدال أقل من الحد الأدنى للنقاط
	var msgOkEncash = "Encash successful."; // رسالة نجاح تحويل نقاط المكافآت إلى رصيد
	var msgErrEncash = "Encash failed."; // رسالة فشل تحويل نقاط المكافآت
	var msgOkRedeem = "Redeem successful."; // رسالة نجاح استبدال منتج أو مكافأة بالنقاط
	var msgErrRedeem = "Redeem failed."; // رسالة فشل استبدال المنتج
	var msgTimeout = "Request timed out. Please try again."; // رسالة انتهاء مهلة الاتصال بالخادم
	var msgInvalid = "Invalid server response."; // رسالة استجابة غير صالحة من الخادم

	function formatRpCoins(units) { // دالة لتحويل الوحدات الصغرى إلى نص عشري منسق بـ 10 خانات عشرية
		var n = parseFloat(units) / unitFactor; // قسمة الوحدات على معامل التحويل unitFactor
		if (isNaN(n)) n = 0; // جعل القيمة 0 إذا لم تكن رقماً صالحاً
		return n.toFixed(decimals); // إرجاع الرقم مقرباً إلى 10 منازل عشرية كنص
	} // نهاية دالة formatRpCoins

	function updateEncashTotal() { // دالة لحساب وعرض المقابل المالي لعدد نقاط المكافآت المُدخل
		var pts = parseInt($('#encash_points_number').val(), 10) || 0; // قراءة عدد النقاط المُدخل وتحويله لعدد صحيح أو 0
		$('#reward_points_redeem_price').text(formatRpCoins(pts * encashPriceUnits)); // ضرب النقاط في سعر النقطة وعرض المبلغ المنسق في العنصر المخصص
	} // نهاية دالة updateEncashTotal

	$('#encash_points_number').on('input keyup change', updateEncashTotal); // تحديث المقابل المالي فورياً عند الكتابة أو التغيير في حقل عدد النقاط

	$('#rewards_tab .reward_category_name').on('click', function() { // ربط حدث النقر على عناوين فئات المكافآت لفتحها وإغلاقها (أكورديون)
		var $details = $(this).next('.reward_category_details'); // جلب حاوية تفاصيل الفئة التي تلي العنوان مباشرة
		$(this).attr('aria-expanded', !$details.is(':visible')); // تحديث سمة الوصولية aria-expanded بعكس حالة الظهور الحالية
		var $icon = $(this).find('.toggle_down_up'); // جلب أيقونة السهم داخل عنوان الفئة
		$details.slideToggle(150, function() { // فتح أو إغلاق التفاصيل بحركة انزلاق خلال 150 مللي ثانية
			$icon.toggleClass('fa-arrow-down fa-arrow-up'); // تبديل اتجاه أيقونة السهم بين الأسفل والأعلى بعد انتهاء الحركة
		}); // نهاية دالة slideToggle
	}); // نهاية مستمع النقر على فئات المكافآت

	$('.drop_task_info_btn').on('click', function() { // عند النقر على زر معلومات المهمة
		dropShowAlert($(this).data('task-desc') || '', 'success'); // عرض وصف المهمة المخزن في data-task-desc داخل تنبيه للمستخدم
	}); // نهاية مستمع زر معلومات المهمة

	$('.drop_rp_info_btn').on('click', function() { // عند النقر على زر معلومات منتج المكافآت
		dropShowAlert($(this).data('product-desc') || '', 'success'); // عرض وصف المنتج المخزن في data-product-desc داخل تنبيه للمستخدم
	}); // نهاية مستمع زر معلومات المنتج

	function openProofModal(code, name) { // دالة لفتح نافذة تقديم إثبات تنفيذ مهمة محددة
		currentTaskCode = code; // حفظ رمز المهمة الحالية في المتغير المشترك
		$('#drop_task_proof_title').text('SUBMIT PROOF — ' + name); // تحديث عنوان النافذة باسم المهمة
		$('#drop_task_proof_data').val(''); // تفريغ حقل إدخال نص الإثبات
		$('#drop_task_proof_modal').show().css({ // إظهار النافذة وتوسيطها أفقياً بوضع ثابت فوق الصفحة
			position: 'fixed', top: '20%', left: '50%', transform: 'translateX(-50%)', 'z-index': 10000 // خصائص التموضع في المنتصف وفوق باقي العناصر
		}); // نهاية ضبط الأنماط وإظهار النافذة
	} // نهاية دالة openProofModal
	function closeProofModal() { // دالة لإغلاق نافذة تقديم إثبات المهمة
		$('#drop_task_proof_modal').hide(); // إخفاء عنصر النافذة
		currentTaskCode = ''; // تفريغ رمز المهمة الحالية
	} // نهاية دالة closeProofModal

	$('.drop_task_submit_btn').on('click', function() { // عند النقر على زر تقديم إثبات المهمة
		if ($(this).is('[disabled]')) return; // الخروج إذا كان الزر معطلاً (مثلاً في حالة قيد المراجعة)
		openProofModal($(this).data('task-code'), $(this).data('task-name')); // فتح نافذة الإثبات وتمرير رمز واسم المهمة
	}); // نهاية مستمع زر تقديم الإثبات
	$('#drop_task_proof_modal .close-reveal-modal').on('click', closeProofModal); // ربط زر الإغلاق داخل نافذة الإثبات بدالة الإغلاق

	$('#drop_task_proof_send').on('click', function() { // عند النقر على زر إرسال إثبات المهمة
		var proof = $('#drop_task_proof_data').val().trim(); // قراءة نص الإثبات وإزالة المسافات الزائدة
		if (!currentTaskCode) return; // الخروج إذا لم يكن هناك رمز مهمة محدد
		if (!proof) { dropShowAlert('Please provide proof details!', 'error'); return; } // التحقق من عدم فراغ الإثبات وإلا عرض تنبيه خطأ
		var $btn = $(this).prop('disabled', true); // تعطيل زر الإرسال لمنع التكرار أثناء الطلب
		$.ajax({ // إرسال طلب AJAX لحفظ إثبات المهمة
			url: BASE_URL + 'process.php', // رابط ملف المعالجة process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=submit_task_proof&task_code=' + encodeURIComponent(currentTaskCode) + '&proof_data=' + encodeURIComponent(proof) + '&proof_type=text', // إرسال الإجراء ورمز المهمة ونص الإثبات ونوعه مشفراً
			success: function(out) { // عند استلام رد الخادم
				var obj; // متغير لتخزين الرد المحلل
				try { obj = JSON.parse(out); } catch (e) { // محاولة تحليل نص الرد كـ JSON
					dropShowAlert('Invalid server response.', 'error'); // عرض رسالة استجابة غير صالحة عند الفشل
					return; // الخروج
				} // نهاية try/catch
				if (obj.ret == 1) { // إذا نجح تقديم الإثبات
					dropShowAlert(obj.mes || 'Proof submitted! Waiting for review.', 'success'); // عرض رسالة نجاح وبانتظار المراجعة
					$('.drop_task_submit_btn[data-task-code="' + currentTaskCode + '"]').text('PENDING').attr('disabled', 'disabled').css({ opacity: .6, cursor: 'default' }); // تغيير زر المهمة إلى PENDING وتعطيله وتقليل شفافيته
					closeProofModal(); // إغلاق نافذة الإثبات
				} else { // إذا رفض الخادم الإثبات
					dropShowAlert(obj.mes || 'Submit failed.', 'error'); // عرض رسالة الخطأ القادمة من الخادم
				} // نهاية شرط النجاح
			}, // نهاية دالة success
			error: function() { dropShowAlert('Request timed out. Please try again.', 'error'); }, // عرض تنبيه انتهاء المهلة عند فشل الاتصال
			complete: function() { $btn.prop('disabled', false); } // إعادة تفعيل زر الإرسال بعد انتهاء الطلب
		}); // نهاية $.ajax
	}); // نهاية مستمع إرسال الإثبات

	$('#drop_rp_encash_btn').on('click', function() { // عند النقر على زر تحويل نقاط المكافآت (RP) إلى رصيد نقدي
		var points = parseInt($('#encash_points_number').val(), 10) || 0; // قراءة عدد النقاط المطلوب تحويله كعدد صحيح
		if (points < encashMinPoints) { // التحقق من بلوغ الحد الأدنى (1000 نقطة)
			dropShowAlert(String(msgEncashMinTpl).replace('{MIN}', encashMinPoints.toLocaleString()), 'error'); // عرض رسالة الخطأ مع تنسيق الحد الأدنى بالفواصل
			return; // إيقاف العملية
		} // نهاية شرط الحد الأدنى
		var $btn = $(this).prop('disabled', true); // تعطيل الزر أثناء تنفيذ الطلب
		$.ajax({ // إرسال طلب AJAX لتحويل النقاط إلى رصيد
			url: BASE_URL + 'process.php', // رابط process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=redeem_reward_points_cash&points=' + encodeURIComponent(points), // إرسال الإجراء وعدد النقاط مشفراً
			success: function(out) { // عند استلام رد الخادم
				var obj; // متغير للرد المحلل
				try { obj = JSON.parse(out); } catch (e) { // محاولة تحليل JSON
					dropShowAlert(msgInvalid, 'error'); // عرض رسالة استجابة غير صالحة عند فشل التحليل
					return; // الخروج
				} // نهاية try/catch
				if (obj.ret == 1) { // إذا نجح تحويل النقاط
					if (typeof dropUpdateRewardPoints === 'function' && obj.reward_points !== undefined) { // التحقق من وجود رصيد النقاط الجديد ودالة تحديثه
						dropUpdateRewardPoints(obj.reward_points); // تحديث رصيد نقاط المكافآت في الواجهة
					} // نهاية شرط تحديث النقاط
					if (obj.balance !== undefined) { // إذا أعاد الخادم الرصيد المالي الجديد
						dropUpdateBalance(obj.balance); // تحديث الرصيد المالي في الواجهة
					} // نهاية شرط تحديث الرصيد
					$('#encash_points_number').val(''); // تفريغ حقل عدد النقاط
					updateEncashTotal(); // إعادة تعيين السعر المعروض إلى الصفر
					dropShowAlert(obj.mes || msgOkEncash, 'success'); // عرض رسالة نجاح التحويل
				} else { // إذا فشلت العملية من الخادم
					dropShowAlert(obj.mes || msgErrEncash, 'error'); // عرض رسالة خطأ التحويل
				} // نهاية شرط النجاح
			}, // نهاية دالة success
			error: function() { dropShowAlert(msgTimeout, 'error'); }, // عرض تنبيه انتهاء المهلة عند فشل الشبكة
			complete: function() { $btn.prop('disabled', false); } // إعادة تفعيل الزر بعد انتهاء الطلب
		}); // نهاية $.ajax
	}); // نهاية مستمع زر تحويل النقاط إلى رصيد

	$('.drop_rp_redeem_btn').on('click', function() { // عند النقر على زر استبدال منتج أو مكافأة باستخدام النقاط
		var code = $(this).data('product-code'); // قراءة رمز المنتج من السمة data-product-code
		if (!code) return; // الخروج إذا لم يوجد رمز منتج
		var $btn = $(this).prop('disabled', true); // تعطيل الزر لمنع النقر المزدوج أثناء الطلب
		$.ajax({ // إرسال طلب AJAX لاستبدال المنتج
			url: BASE_URL + 'process.php', // رابط process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=redeem_reward_product&product_code=' + encodeURIComponent(code), // إرسال الإجراء ورمز المنتج مشفراً
			success: function(out) { // عند استلام رد الخادم
				var obj; // متغير للرد المحلل
				try { obj = JSON.parse(out); } catch (e) { // محاولة تحليل JSON
					dropShowAlert(msgInvalid, 'error'); // عرض رسالة استجابة غير صالحة عند الفشل
					return; // الخروج
				} // نهاية try/catch
				if (obj.ret == 1) { // إذا نجح استبدال المنتج
					if (typeof dropUpdateRewardPoints === 'function' && obj.reward_points !== undefined) { // التحقق من رصيد النقاط المحدث
						dropUpdateRewardPoints(obj.reward_points); // تحديث رصيد نقاط المكافآت في الواجهة
					} // نهاية شرط تحديث النقاط
					if (obj.balance !== undefined && obj.reward_type === 'balance') { // إذا كان نوع المكافأة رصيداً وأُعيد الرصيد الجديد
						dropUpdateBalance(obj.balance); // تحديث رصيد العملة في الواجهة
					} // نهاية شرط مكافأة الرصيد
					if (obj.free_spins !== undefined) { // إذا تضمن الرد رصيد لفات مجانية محدثاً
						var spins = parseInt(obj.free_spins, 10) || 0; // تحويل عدد اللفات إلى عدد صحيح
						$('#freespin_balance').text(spins); // تحديث رصيد اللفات في قسم اللفات المجانية
						$('#drop_subtab_bonus_spins').text(spins); // تحديث رصيد اللفات في شريط التبويب الفرعي
						$('#drop_tasks_spin_balance').text(spins); // تحديث رصيد اللفات في لوحة المهام
						var $roll = $('#freespin_roll_btn'); // جلب زر اللفة المجانية
						if ($roll.length) { // إذا وُجد الزر
							$roll.prop('disabled', spins <= 0); // تعطيل الزر إذا كان الرصيد صفراً أو تفعيله إذا كان موجباً
							$roll.css('opacity', spins <= 0 ? '0.5' : ''); // تعديل شفافية الزر حسب توفر اللفات
						} // نهاية شرط زر اللفة
					} // نهاية شرط اللفات المجانية
					if (obj.active_boosts && typeof DropRenderBoostSlots === 'function') { // إذا أعاد الخادم معززات نشطة وتوفرت دالة عرضها
						DropRenderBoostSlots(obj.active_boosts); // تحديث خانات المعززات النشطة في الواجهة
					} // نهاية شرط المعززات النشطة
					dropShowAlert(obj.mes || msgOkRedeem, 'success'); // عرض رسالة نجاح الاستبدال
				} else { // إذا فشل الاستبدال من الخادم
					dropShowAlert(obj.mes || msgErrRedeem, 'error'); // عرض رسالة خطأ الاستبدال
				} // نهاية شرط النجاح
			}, // نهاية دالة success
			error: function() { dropShowAlert(msgTimeout, 'error'); }, // عرض تنبيه انتهاء المهلة عند فشل الاتصال
			complete: function() { $btn.prop('disabled', false); } // إعادة تفعيل الزر بعد انتهاء الطلب
		}); // نهاية $.ajax
	}); // نهاية مستمع زر استبدال المنتج

	function refreshRewardsTab() { // دالة لتحديث رصيد نقاط المكافآت عند فتح تبويب المكافآت
		if (!$('#rewards_tab').length) return; // الخروج إذا لم يوجد تبويب المكافآت في الصفحة
		if (typeof DropSetSkel === 'function') { // إذا توفرت دالة هيكل التحميل
			DropSetSkel('#rewards_tab .user_reward_points', 100, 18); // عرض هيكل تحميل مؤقت مكان رصيد النقاط
		} // نهاية شرط هيكل التحميل
		if (typeof DropFetchUserSnapshot !== 'function') return; // الخروج إذا لم تتوفر دالة جلب لقطة المستخدم
		DropFetchUserSnapshot(function(obj) { // جلب أحدث بيانات المستخدم من الخادم
			if (!obj) { // إذا فشل الجلب
				if (typeof DropRestoreSkel === 'function') { // التحقق من توفر دالة استعادة النص السابق
					DropRestoreSkel('#rewards_tab .user_reward_points'); // استعادة النص السابق قبل هيكل التحميل
				} // نهاية شرط الاستعادة
				return; // الخروج
			} // نهاية شرط الفشل
			$('#rewards_tab .user_reward_points').removeData('drop-prev-html'); // مسح البيانات المؤقتة لهيكل التحميل
			if (typeof dropUpdateRewardPoints === 'function') { // التحقق من توفر دالة تحديث نقاط المكافآت
				dropUpdateRewardPoints(obj.reward_points); // تحديث رصيد النقاط المعروض بالرقم الأحدث
			} // نهاية شرط التحديث
		}); // نهاية استدعاء DropFetchUserSnapshot
	} // نهاية دالة refreshRewardsTab

	$(document).on('drop:tab-show', function(e, tab) { // الاستماع لحدث التبديل بين تبويبات الصفحة
		if (tab === 'rewards') refreshRewardsTab(); // تحديث تبويب المكافآت تلقائياً عند فتحه
	}); // نهاية مستمع drop:tab-show
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها