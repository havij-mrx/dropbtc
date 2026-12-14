(function($) { // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير jQuery كـ $
	var refreshTimer = null; // مؤقت لجدولة إعادة تحديث قائمة المهام تلقائياً من الخادم
	var tickTimer = null; // مؤقت العد التنازلي بالثواني لمهام التحقق المعلق
	var msg = { // كائن يحتوي على النصوص والرسائل المستخدمة داخل لوحة المهام
		start: "START", // نص زر بدء المهمة
		claim: "CLAIM", // نص زر المطالبة بمكافأة المهمة
		done: "Done", // نص شارة اكتمال المهمة
		cooldown: "On cooldown", // نص شارة فترة التهدئة للمهام المتكررة
		onLogin: "On login", // نص شارة المهام التي تُمنح تلقائياً عند تسجيل الدخول
		verifying: "Verifying…", // نص زر التحقق عندما ينتهي العد التنازلي
		verifyingWait: "Verifying… {SEC}s", // قالب نص زر التحقق مع الثواني المتبقية
		usernamePh: "Your username", // النص التوضيحي لحقل إدخال اسم المستخدم لإثبات المهمة
		spin: "spin", // كلمة لفة بصيغة المفرد
		spins: "spins", // كلمة لفات بصيغة الجمع
		reward: "+{N} {SPIN_LABEL}", // قالب نص مكافأة المهمة (مثال: +2 spins)
		empty: "No tasks available right now.", // رسالة عند عدم وجود مهام متاحة حالياً
		opening: "Opening…", // نص الزر أثناء إرسال طلب بدء المهمة
		startFail: "Start failed.", // رسالة فشل بدء المهمة
		claimFail: "Claim failed.", // رسالة فشل المطالبة بمكافأة المهمة
		claimed: "Claimed!", // رسالة نجاح المطالبة بالمكافأة
		requestFail: "Request failed. Try again.", // رسالة فشل الاتصال بالخادم
		usernameInvalid: "Enter your username."	}; // رسالة تنبيه عند إدخال اسم مستخدم غير صالح أو فارغ وإغلاق كائن msg

	function escapeHtml(s) { // دالة مساعدة لتشفير المحارف الخاصة في HTML لمنع حقن الأكواد (XSS)
		return String(s == null ? '' : s) // تحويل القيمة لنص أو نص فارغ إذا كانت null أو undefined
			.replace(/&/g, '&amp;').replace(/</g, '&lt;') // استبدال & و < بكيانات HTML الآمنة
			.replace(/>/g, '&gt;').replace(/"/g, '&quot;'); // استبدال > و " بكيانات HTML الآمنة
	} // نهاية دالة escapeHtml

	function rewardText(spins) { // دالة لتنسيق نص المكافأة حسب عدد اللفات المجانية
		var label = spins === 1 ? msg.spin : msg.spins; // اختيار المفرد أو الجمع لكلمة لفة
		return String(msg.reward).replace('{N}', String(spins)).replace('{SPIN_LABEL}', label); // استبدال {N} و{SPIN_LABEL} في القالب وإرجاع النص
	} // نهاية دالة rewardText

	function syncFreeSpins(n) { // دالة لمزامنة رصيد اللفات المجانية في جميع عناصر الصفحة وحالة زر اللعب
		n = parseInt(n, 10) || 0; // تحويل عدد اللفات لعدد صحيح أو 0
		$('#drop_tasks_spin_balance').text(n); // تحديث الرصيد في بطاقة المهام
		$('#freespin_balance').text(n); // تحديث الرصيد في قسم اللفات المجانية
		$('#drop_subtab_bonus_spins').text(n); // تحديث الرصيد في شريط التبويب الفرعي للمكافآت
		var $roll = $('#freespin_roll_btn'); // جلب عنصر زر التشغيل للفة المجانية
		if ($roll.length) { // التحقق من وجود الزر
			$roll.prop('disabled', n <= 0); // تعطيل الزر إذا كان الرصيد صفراً أو أقل، وتفعيله إذا كان موجباً
			if (n <= 0) $roll.css('opacity', '0.5'); // خفض شفافية الزر إلى 0.5 عند نفاد الرصيد
			else $roll.css('opacity', ''); // إعادة الشفافية للوضع الافتراضي عند توفر رصيد
		} // نهاية شرط وجود الزر
	} // نهاية دالة syncFreeSpins

	function scheduleRefresh(delayMs) { // دالة لجدولة تحديث لوحة المهام من الخادم بعد مدة محددة
		if (refreshTimer) clearTimeout(refreshTimer); // إلغاء أي مؤقت تحديث سابق لمنع التضارب
		refreshTimer = setTimeout(function() { // ضبط مؤقت جديد
			refreshTimer = null; // تفريغ مرجع المؤقت عند التنفيذ
			if (typeof window.DropRefreshTasksPanel === 'function') { // التحقق من وجود الدالة العامة لتحديث المهام
				window.DropRefreshTasksPanel(); // استدعاء تحديث قائمة المهام
			} // نهاية شرط الدالة العامة
		}, Math.max(1000, delayMs || 31000)); // تنفيذ التحديث بعد مدة لا تقل عن ثانية واحدة (والافتراضي 31 ثانية)
	} // نهاية دالة scheduleRefresh

	function stopWaitTick() { // دالة لإيقاف مؤقت العد التنازلي للثواني
		if (tickTimer) { // إذا كان مؤقت العد يعمل حالياً
			clearInterval(tickTimer); // إيقاف المؤقت المتكرر
			tickTimer = null; // تفريغ المرجع
		} // نهاية شرط وجود المؤقت
	} // نهاية دالة stopWaitTick

	/** Live per-second countdown for soft-verify "Verifying… Ns" (no F5 needed). */ // تعليق توثيقي: عد تنازلي حي كل ثانية لحالة التحقق دون الحاجة لتحديث الصفحة
	function startWaitTick() { // دالة لبدء العد التنازلي الحي لجميع المهام التي حالتها 'started'
		stopWaitTick(); // إيقاف أي عد تنازلي سابق أولاً
		var $rows = $('#drop_tasks_list .drop-task-row[data-status="started"]'); // جلب جميع صفوف المهام التي بدأت وتنتظر التحقق
		if (!$rows.length) return; // الخروج إذا لم توجد مهام قيد الانتظار
		$rows.each(function() { // المرور على كل صف مهمة قيد الانتظار
			var $r = $(this); // تغليف الصف بكائن jQuery
			var rem = parseInt($r.attr('data-wait-remaining'), 10) || 0; // قراءة الثواني المتبقية للانتظار
			if (rem > 0) { // إذا كانت هناك ثوانٍ متبقية
				$r.attr('data-wait-end', String(Date.now() + rem * 1000)); // حساب وحفظ وقت الانتهاء المتوقع بالمللي ثانية
			} else { // إذا لم تكن هناك ثوانٍ متبقية
				$r.removeAttr('data-wait-end'); // إزالة سمة وقت الانتهاء
			} // نهاية شرط الثواني المتبقية
		}); // نهاية حلقة تهيئة الصفوف
		tickTimer = setInterval(function() { // تشغيل مؤقت يتكرر كل ثانية لتحديث العداد
			var needRefresh = false; // علم يشير إلى انتهاء وقت مهمة واحدة على الأقل وضرورة تحديث القائمة
			var anyActive = false; // علم يتحقق مما إذا كانت هناك مهام ما زالت تعد تنازلياً
			$('#drop_tasks_list .drop-task-row[data-status="started"]').each(function() { // المرور على جميع المهام التي حالتها started
				var $r = $(this); // الصف الحالي
				var end = parseInt($r.attr('data-wait-end'), 10) || 0; // قراءة وقت الانتهاء المحفوظ
				if (!end) { // إذا لم يُحسب وقت الانتهاء بعد
					var rem0 = parseInt($r.attr('data-wait-remaining'), 10) || 0; // قراءة الثواني المتبقية
					if (rem0 <= 0) return; // تخطي المهمة إذا انتهت مدتها
					end = Date.now() + rem0 * 1000; // حساب وقت الانتهاء
					$r.attr('data-wait-end', String(end)); // حفظ وقت الانتهاء في السمة
				} // نهاية شرط حساب وقت الانتهاء
				anyActive = true; // توجد مهمة نشطة تعد تنازلياً
				var left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); // حساب الثواني المتبقية بدقة (مع عدم النزول عن صفر)
				$r.attr('data-wait-remaining', String(left)); // تحديث سمة الثواني المتبقية
				var $btn = $r.find('.drop-task-verifying'); // جلب زر حالة التحقق في هذا الصف
				if ($btn.length) { // إذا وُجد الزر
					var label = left > 0 // تحديد النص المناسب للزر
						? String(msg.verifyingWait).replace('{SEC}', String(left)) // عرض الثواني المتبقية إذا كانت أكبر من صفر
						: msg.verifying; // أو عرض "Verifying…" عند وصول العداد للصفر
					$btn.text(label); // تحديث نص الزر
				} // نهاية شرط وجود الزر
				if (left <= 0) needRefresh = true; // طلب تحديث اللوحة من الخادم عند انتهاء العداد
			}); // نهاية حلقة فحص الصفوف
			if (needRefresh) { // إذا انتهى عداد مهمة واحدة على الأقل
				stopWaitTick(); // إيقاف العداد
				if (typeof window.DropRefreshTasksPanel === 'function') { // التحقق من دالة التحديث
					window.DropRefreshTasksPanel(); // جلب الحالة المحدثة من الخادم (لتتحول إلى CLAIM)
				} // نهاية شرط دالة التحديث
			} else if (!anyActive) { // إذا لم تعد هناك أي مهمة نشطة تعد تنازلياً
				stopWaitTick(); // إيقاف المؤقت توفيراً للموارد
			} // نهاية شرط إيقاف أو تحديث العداد
		}, 1000); // تنفيذ الحلقة كل 1000 مللي ثانية (ثانية واحدة)
	} // نهاية دالة startWaitTick

	function buildActions(t) { // دالة لبناء أزرار الإجراءات وحقل الإثبات لكل مهمة بناءً على حالتها وخصائصها
		var status = t.status || 'available'; // حالة المهمة (available / started / claimable / completed / cooldown / completed_today)
		var claimable = !!parseInt(t.claimable, 10); // هل المهمة قابلة للمطالبة الآن
		var daily = !!parseInt(t.daily, 10); // هل المهمة يومية تلقائية
		var waitSec = parseInt(t.wait_seconds, 10) || 0; // مدة الانتظار المطلوبة بالثواني
		var needUser = !!parseInt(t.requires_username, 10) || (!daily && waitSec > 0); // هل تتطلب المهمة إدخال اسم المستخدم كإثبات
		var startUrl = t.start_url || ''; // رابط بدء المهمة الخارجي إن وُجد
		var hasStart = !!startUrl && !daily; // هل المهمة لها زر START يفتح رابطاً
		var waitRemaining = Math.max(0, parseInt(t.wait_remaining, 10) || 0); // الثواني المتبقية من الانتظار إن كانت قد بدأت
		var actions = ''; // متغير لتجميع HTML الأزرار أو الشارات
		var proof = ''; // متغير لتجميع HTML حقل إدخال اسم المستخدم عند الحاجة

		if (status === 'completed_today') { // إذا كانت مهمة يومية ومكتملة اليوم
			actions = ''; // عدم عرض زر إجراء إضافي
		} else if (status === 'completed') { // إذا كانت المهمة مكتملة نهائياً
			actions = '<span class="drop-task-done-label">' + escapeHtml(msg.done) + '</span>'; // عرض شارة "Done"
		} else if (status === 'cooldown') { // إذا كانت المهمة في فترة تهدئة
			actions = '<span class="drop-task-done-label drop-task-cooldown-label"><i class="fa fa-clock-o"></i> ' + escapeHtml(msg.cooldown) + '</span>'; // عرض شارة فترة التهدئة مع أيقونة ساعة
		} else if (daily) { // إذا كانت مهمة يومية لم تكتمل بعد (تُمنح عند الدخول)
			actions = '<span class="drop-task-done-label" style="color:#666;background:#f0f0f0;">' + escapeHtml(msg.onLogin) + '</span>'; // عرض شارة "On login"
		} else if (status === 'started') { // إذا بدأت المهمة وهي حالياً في فترة التحقق/العد التنازلي
			var label = waitRemaining > 0 // اختيار النص حسب الثواني المتبقية
				? String(msg.verifyingWait).replace('{SEC}', String(waitRemaining)) // نص مع العداد
				: msg.verifying; // نص بدون عداد
			actions = '<button type="button" class="drop-task-btn drop-button drop-button--raised drop-button--compact drop-task-verifying" disabled>' + escapeHtml(label) + '</button>'; // زر معطل يعرض حالة التحقق
		} else if (status === 'claimable' || (claimable && status !== 'available')) { // إذا أصبحت المهمة جاهزة للمطالبة
			actions = '<button type="button" class="drop-task-btn drop-button drop-button--raised drop-button--compact drop-task-claim">' + escapeHtml(msg.claim) + '</button>'; // إنشاء زر CLAIM
			if (needUser) { // إذا كانت المهمة تتطلب إثبات اسم المستخدم
				proof = '<div class="drop-task-proof"><input type="text" class="drop-task-username" placeholder="' + escapeHtml(msg.usernamePh) + '" maxlength="64" autocomplete="off"></div>'; // إضافة حقل إدخال اسم المستخدم
			} // نهاية شرط الإثبات
		} else if (hasStart) { // إذا كانت المهمة متاحة ولها رابط بدء
			actions = '<button type="button" class="drop-task-btn drop-button drop-button--raised drop-button--compact drop-task-start" data-start-url="' + escapeHtml(startUrl) + '">' + escapeHtml(msg.start) + '</button>'; // إنشاء زر START مع رابط البدء
		} else if (claimable) { // إذا كانت قابلة للمطالبة مباشرة دون خطوة بدء
			actions = '<button type="button" class="drop-task-btn drop-button drop-button--raised drop-button--compact drop-task-claim">' + escapeHtml(msg.claim) + '</button>'; // إنشاء زر CLAIM
			if (needUser) { // إذا تطلبت اسم مستخدم
				proof = '<div class="drop-task-proof"><input type="text" class="drop-task-username" placeholder="' + escapeHtml(msg.usernamePh) + '" maxlength="64" autocomplete="off"></div>'; // إضافة حقل الإثبات
			} // نهاية شرط الإثبات
		} // نهاية شروط بناء الأزرار حسب الحالة

		return { // إرجاع كائن يحتوي على HTML الأزرار وحقل الإثبات وبيانات مساعدة
			actions: actions, // كود HTML للأزرار أو الشارات
			proof: proof, // كود HTML لحقل الإدخال إن وُجد
			needUser: needUser, // هل يتطلب اسم مستخدم
			waitRemaining: waitRemaining, // الثواني المتبقية
			dailyClaimed: status === 'completed_today', // هل هي مهمة يومية تم تحصيلها اليوم
			done: (status === 'completed' || status === 'cooldown') // هل المهمة منتهية أو في تهدئة
		}; // نهاية الكائن المُرجع
	} // نهاية دالة buildActions

	function renderTasks(list) { // دالة لرسم قائمة بطاقات المهام كاملة داخل #drop_tasks_list
		var $box = $('#drop_tasks_list'); // جلب حاوية قائمة المهام
		if (!$box.length) return; // الخروج إذا لم توجد الحاوية في الصفحة
		if (!list || !list.length) { // إذا كانت قائمة المهام فارغة
			$box.html('<div class="drop-card drop-tasks-empty">' + escapeHtml(msg.empty) + '</div>'); // عرض رسالة عدم وجود مهام متاحة
			return; // الخروج
		} // نهاية شرط فراغ القائمة
		var html = ''; // متغير لتجميع كود HTML لجميع المهام
		var minWait = 0; // متغير لتتبع أقصر مدة انتظار متبقية بين المهام النشطة
		for (var i = 0; i < list.length; i++) { // المرور على كل مهمة في المصفوفة list
			var t = list[i]; // كائن المهمة الحالية
			var code = escapeHtml(t.task_code || ''); // تشفير رمز المهمة
			var name = escapeHtml(t.task_name || ''); // تشفير اسم المهمة
			var desc = escapeHtml(t.task_description || ''); // تشفير وصف المهمة
			var icon = escapeHtml(t.category_icon || 'fa fa-star'); // صنف أيقونة المهمة أو نجمة افتراضياً
			var spins = Math.max(1, parseInt(t.bonus_amount, 10) || 1); // عدد اللفات المجانية كمكافأة (1 على الأقل)
			var daily = !!parseInt(t.daily, 10); // هل هي مهمة يومية
			var status = t.status || 'available'; // حالة المهمة
			var built = buildActions(t); // بناء الأزرار وحقل الإثبات عبر دالة buildActions
			if (status === 'started' && built.waitRemaining > 0) { // إذا كانت المهمة قيد الانتظار ولها مدة متبقية
				if (!minWait || built.waitRemaining < minWait) minWait = built.waitRemaining; // حفظ أقصر مدة انتظار لجدولة التحديث عند انتهائها
			} // نهاية شرط أقصر مدة انتظار
			var rowClass = built.dailyClaimed ? ' is-daily-claimed' : (built.done ? ' is-done' : ''); // تحديد صنف الحالة الإضافي لصف المهمة
			html += '<div class="drop-card drop-task-row' + rowClass + '" data-task-code="' + code + '" data-requires-username="' + (built.needUser ? '1' : '0') + '" data-daily="' + (daily ? '1' : '0') + '" data-status="' + escapeHtml(status) + '" data-wait-remaining="' + built.waitRemaining + '">'; // فتح بطاقة المهمة مع سمات البيانات الخاصة بها
			html += '<div class="drop-task-main">'; // فتح الصف الرئيسي للمهمة
			html += '<span class="drop-task-icon" aria-hidden="true"><i class="' + icon + '"></i></span>'; // أيقونة المهمة
			html += '<div class="drop-task-meta"><div class="drop-task-name">' + name + '</div>'; // حاوية الاسم والوصف مع اسم المهمة
			if (desc) html += '<div class="drop-task-desc">' + desc + '</div>'; // إضافة وصف المهمة إذا كان موجوداً
			html += '</div>'; // إغلاق حاوية الاسم والوصف
			html += '<span class="drop-task-reward' + (built.dailyClaimed ? ' is-dimmed' : '') + '">' + escapeHtml(rewardText(spins)) + '</span>'; // شارة المكافأة (تُخفت إذا كانت يومية ومُطالب بها)
			if (built.actions) { // إذا كانت هناك أزرار أو شارات إجراءات
				html += '<div class="drop-task-actions">' + built.actions + '</div>'; // إضافتها داخل حاوية الإجراءات
			} // نهاية شرط الإجراءات
			html += '</div>'; // إغلاق .drop-task-main
			html += built.proof; // إضافة حقل إثبات اسم المستخدم أسفل الصف الرئيسي إن وُجد
			html += '</div>'; // إغلاق بطاقة المهمة
		} // نهاية حلقة المهام
		$box.html(html); // حقن جميع بطاقات المهام داخل الحاوية
		if (minWait > 0) { // إذا كانت هناك مهمة قيد الانتظار
			startWaitTick(); // تشغيل العداد الحي بالثواني
			scheduleRefresh((minWait + 1) * 1000); // جدولة تحديث القائمة من الخادم بعد انتهاء أقصر انتظار بثانية واحدة
		} else { // إذا لم تكن هناك مهام منتظرة
			stopWaitTick(); // إيقاف العداد الحي
		} // نهاية شرط الانتظار
	} // نهاية دالة renderTasks

	function startTask($row) { // دالة لبدء مهمة عند النقر على زر START
		if (!$row.length || $row.data('starting')) return; // الخروج إذا لم يوجد الصف أو كانت عملية البدء جارية بالفعل
		var code = $row.attr('data-task-code'); // قراءة رمز المهمة
		var $btn = $row.find('.drop-task-start'); // جلب زر START
		$row.data('starting', 1); // وضع علامة starting لمنع النقر المزدوج
		$btn.prop('disabled', true).text(msg.opening); // تعطيل الزر وتغيير نصه إلى "Opening…"
		$.ajax({ // إرسال طلب AJAX لبدء المهمة
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'process.php', // رابط process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=start_task&task_code=' + encodeURIComponent(code), // إرسال الإجراء start_task ورمز المهمة
			success: function(out) { // عند استلام رد الخادم
				var obj; // متغير للرد المحلل
				try { obj = JSON.parse(out); } catch (e) { obj = null; } // تحليل النص إلى كائن JSON
				$row.data('starting', 0); // إزالة علامة starting
				if (!obj || obj.ret != 1) { // إذا فشل بدء المهمة
					$btn.prop('disabled', false).text(msg.start); // إعادة تفعيل الزر واسترجاع نص START
					var mes = (obj && obj.mes) ? obj.mes : msg.startFail; // تحديد رسالة الخطأ
					if (typeof dropShowAlert === 'function') dropShowAlert(mes, 'error'); // عرض تنبيه الخطأ عبر الواجهة
					else alert(mes); // أو عبر alert كبديل
					return; // الخروج
				} // نهاية شرط الفشل
				if (obj.url) { // إذا أعاد الخادم رابط المهمة
					window.open(obj.url, '_blank', 'noopener,noreferrer'); // فتح الرابط في تبويب جديد بأمان
				} // نهاية شرط الرابط
				if (obj.free_spins !== undefined) syncFreeSpins(obj.free_spins); // تحديث رصيد اللفات المجانية إن وُجد في الرد
				if (obj.tasks) { // إذا أعاد الخادم قائمة المهام المحدثة
					renderTasks(obj.tasks); // إعادة رسم قائمة المهام لتظهر حالة "Verifying…" بالعداد
				} else { // إذا لم يعد القائمة كاملة
					var wait = parseInt(obj.wait_seconds, 10) || 30; // أخذ مدة الانتظار أو 30 ثانية كافتراضي
					scheduleRefresh((wait + 1) * 1000); // جدولة تحديث القائمة بعد انتهاء الانتظار
					startWaitTick(); // تشغيل العداد الحي
				} // نهاية شرط obj.tasks
			}, // نهاية دالة success
			error: function() { // عند فشل الاتصال بالخادم
				$row.data('starting', 0); // إزالة علامة starting
				$btn.prop('disabled', false).text(msg.start); // إعادة تفعيل الزر ونصه
				if (typeof dropShowAlert === 'function') dropShowAlert(msg.requestFail, 'error'); // عرض تنبيه فشل الطلب
			} // نهاية دالة error
		}); // نهاية $.ajax
	} // نهاية دالة startTask

	function claimTask($row) { // دالة للمطالبة بمكافأة المهمة عند النقر على زر CLAIM
		if (!$row.length || $row.hasClass('is-done') || $row.data('claiming')) return; // الخروج إذا لم يوجد الصف أو انتهت المهمة أو المطالبة جارية بالفعل
		var code = $row.attr('data-task-code'); // قراءة رمز المهمة
		var needUser = $row.attr('data-requires-username') === '1'; // التحقق مما إذا كانت المهمة تتطلب إدخال اسم المستخدم
		var proof = ''; // متغير لتخزين نص الإثبات (اسم المستخدم)
		if (needUser) { // إذا كان اسم المستخدم مطلوباً
			proof = $.trim($row.find('.drop-task-username').val() || ''); // قراءة قيمة الحقل وإزالة المسافات الزائدة
			if (proof.charAt(0) === '@') proof = $.trim(proof.slice(1)); // إزالة علامة @ من بداية اسم المستخدم إن أدخلها المستخدم
			if (!proof || proof.length > 64 || /[\u0000-\u001F'"\\;`#]|--|\/\*|\*\//.test(proof)) { // التحقق من عدم فراغ الاسم وألا يتجاوز 64 محرفاً وخلوه من المحارف الخطرة أو أنماط SQL
				if (typeof dropShowAlert === 'function') dropShowAlert(msg.usernameInvalid, 'error'); // عرض تنبيه بأن اسم المستخدم غير صالح
				else alert(msg.usernameInvalid); // أو تنبيه المتصفح الافتراضي
				return; // إيقاف المطالبة
			} // نهاية شرط التحقق من اسم المستخدم
		} // نهاية شرط needUser
		$row.data('claiming', 1); // وضع علامة claiming لمنع التكرار
		$row.find('.drop-task-claim').prop('disabled', true).text('…'); // تعطيل زر CLAIM وعرض ثلاث نقاط أثناء الإرسال
		$.ajax({ // إرسال طلب AJAX للمطالبة بالمهمة
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'process.php', // رابط process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=claim_task&task_code=' + encodeURIComponent(code) + '&proof_data=' + encodeURIComponent(proof), // إرسال الإجراء ورمز المهمة وبيانات الإثبات مشفرة
			success: function(out) { // عند استلام رد الخادم
				var obj; // متغير للرد المحلل
				try { obj = JSON.parse(out); } catch (e) { obj = null; } // تحليل النص إلى كائن JSON
				$row.data('claiming', 0); // إزالة علامة claiming
				if (!obj || obj.ret != 1) { // إذا فشلت المطالبة
					$row.find('.drop-task-claim').prop('disabled', false).text(msg.claim); // إعادة تفعيل زر CLAIM ونصه الأصلي
					var mes = (obj && obj.mes) ? obj.mes : msg.claimFail; // تحديد رسالة الخطأ
					if (typeof dropShowAlert === 'function') dropShowAlert(mes, 'error'); // عرض تنبيه الخطأ
					else alert(mes); // أو تنبيه افتراضي
					if (obj && obj.tasks) renderTasks(obj.tasks); // إعادة رسم المهام إذا أُرسلت قائمة محدثة مع الخطأ
					return; // الخروج
				} // نهاية شرط الفشل
				if (obj.free_spins !== undefined) syncFreeSpins(obj.free_spins); // تحديث رصيد اللفات المجانية بالرصيد الجديد
				if (obj.tasks) renderTasks(obj.tasks); // إعادة رسم قائمة المهام لتحديث حالة المهمة المكتملة
				if (typeof dropShowAlert === 'function') dropShowAlert(obj.mes || msg.claimed, 'success'); // عرض تنبيه نجاح المطالبة بالمكافأة
			}, // نهاية دالة success
			error: function() { // عند فشل الاتصال بالخادم
				$row.data('claiming', 0); // إزالة علامة claiming
				$row.find('.drop-task-claim').prop('disabled', false).text(msg.claim); // إعادة تفعيل الزر
				if (typeof dropShowAlert === 'function') dropShowAlert(msg.requestFail, 'error'); // عرض تنبيه فشل الطلب
			} // نهاية دالة error
		}); // نهاية $.ajax
	} // نهاية دالة claimTask

	$(document).on('click', '#drop_tasks_list .drop-task-start', function(e) { // ربط حدث النقر على زر START داخل قائمة المهام
		e.preventDefault(); // منع السلوك الافتراضي للزر
		startTask($(this).closest('.drop-task-row')); // استدعاء دالة بدء المهمة لبطاقة المهمة الأب
	}); // نهاية مستمع النقر على زر START

	$(document).on('click', '#drop_tasks_list .drop-task-claim', function(e) { // ربط حدث النقر على زر CLAIM داخل قائمة المهام
		e.preventDefault(); // منع السلوك الافتراضي للزر
		claimTask($(this).closest('.drop-task-row')); // استدعاء دالة المطالبة بالمهمة لبطاقة المهمة الأب
	}); // نهاية مستمع النقر على زر CLAIM

	window.DropRefreshTasksPanel = function() { // تصدير دالة عامة لتحديث قائمة المهام ورصيد اللفات من الخادم
		$.ajax({ // إرسال طلب AJAX لجلب قائمة المهام الحالية
			url: (typeof BASE_URL !== 'undefined' ? BASE_URL : '/') + 'process.php', // رابط process.php
			type: 'POST', // نوع الطلب POST
			data: 'action=task_list', // الإجراء: جلب قائمة المهام task_list
			success: function(out) { // عند استلام الرد
				var obj; // متغير للرد المحلل
				try { obj = JSON.parse(out); } catch (e) { obj = null; } // تحليل الرد إلى JSON
				if (!obj || obj.ret != 1) return; // الخروج إذا فشل الرد
				if (obj.free_spins !== undefined) syncFreeSpins(obj.free_spins); // مزامنة رصيد اللفات المجانية
				if (obj.tasks) renderTasks(obj.tasks); // إعادة رسم قائمة المهام
			} // نهاية دالة success
		}); // نهاية $.ajax
	}; // نهاية الدالة العامة DropRefreshTasksPanel

	(function initWaitTimers() { // دالة تُنفّذ فوراً لتهيئة مؤقتات الانتظار للمهام المرسومة مسبقاً من الخادم عند تحميل الصفحة
		var minWait = 0; // متغير لتتبع أقصر مدة انتظار متبقية
		$('#drop_tasks_list .drop-task-row[data-status="started"]').each(function() { // فحص كل صف مهمة حالتها started في الصفحة
			var w = parseInt($(this).attr('data-wait-remaining'), 10) || 0; // قراءة الثواني المتبقية من السمة
			if (w > 0 && (!minWait || w < minWait)) minWait = w; // حفظ أقصر مدة انتظار موجبة
		}); // نهاية حلقة الفحص
		if (minWait > 0) { // إذا وُجدت مهام في حالة انتظار عند فتح الصفحة
			startWaitTick(); // تشغيل العداد التنازلي الحي بالثواني
			scheduleRefresh((minWait + 1) * 1000); // جدولة تحديث القائمة بعد انتهاء أقصر مدة انتظار بثانية واحدة
		} // نهاية شرط وجود انتظار
	})(); // نهاية دالة initWaitTimers ذاتية التنفيذ
})(jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن jQuery إليها