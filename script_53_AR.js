(function($){ // بداية دالة تُنفّذ فوراً (IIFE) لعزل النطاق وتمرير window.jQuery كـ $
	function dropSetDepositNetwork(net) { // دالة لضبط عنوان الإيداع والتحذير ورمز QR بناءً على شبكة الإيداع المختارة
		var $m = $('#myModal16'); // جلب عنصر نافذة الإيداع (#myModal16)
		if (!$m.length) return; // الخروج إذا لم تكن نافذة الإيداع موجودة في الصفحة
		net = (net || 'BSC').toUpperCase(); // تحويل اسم الشبكة إلى أحرف كبيرة مع استخدام 'BSC' كقيمة افتراضية
		var addr = '', warn = ''; // تعريف متغيرين لتخزين عنوان الإيداع ونص التحذير الخاص بالشبكة
		if (net === 'BSC') { // إذا كانت الشبكة المختارة هي BSC
			addr = $m.attr('data-deposit-bsc') || ''; // قراءة عنوان إيداع BSC من سمة data-deposit-bsc أو نص فارغ
			warn = $m.attr('data-warn-bsc') || ''; // قراءة نص التحذير الخاص بشبكة BSC من سمة data-warn-bsc
		} else if (net === 'LEGACY') { // وإلا إذا كانت الشبكة المختارة هي LEGACY
			addr = $m.attr('data-deposit-legacy') || ''; // قراءة عنوان إيداع Legacy من سمة data-deposit-legacy
			warn = $m.attr('data-warn-legacy') || ''; // قراءة نص التحذير الخاص بشبكة Legacy
		} else { // لأي شبكة أخرى (مثل SEGWIT)
			addr = $m.attr('data-deposit-segwit') || ''; // قراءة عنوان إيداع SegWit من سمة data-deposit-segwit
			warn = $m.attr('data-warn-segwit') || ''; // قراءة نص التحذير الخاص بشبكة SegWit
		} // نهاية شروط تحديد الشبكة
		var empty = "Generating address..."; // نص بديل يُعرض عندما لا يكون عنوان الإيداع متاحاً بعد
		$('#drop_deposit_warn').text(warn); // وضع نص التحذير الخاص بالشبكة في عنصر #drop_deposit_warn
		$('#main_deposit_address').val(addr !== '' ? addr : empty); // وضع العنوان في حقل #main_deposit_address أو وضع عبارة "Generating address..." إن كان فارغاً
		var $qr = $('#main_deposit_address_qr_code'); // جلب العنصر الحاوي لصورة رمز الاستجابة السريعة QR
		if (addr !== '') { // إذا توفر عنوان إيداع فعلي
			$qr.html('<img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&amp;data=' + encodeURIComponent(addr) + '" alt="Deposit QR" width="150" height="150">'); // توليد وعرض صورة QR بحجم 150×150 بكسل تحتوي على العنوان مشفراً
		} else { // إذا كان العنوان غير متاح
			$qr.html('<span class="drop-deposit-qr-empty">QR unavailable</span>'); // عرض رسالة تفيد بأن رمز QR غير متاح حالياً
		} // نهاية شرط توفر العنوان لرمز QR
		window.dropDepositNetwork = net; // حفظ اسم الشبكة النشطة حالياً في المتغير العام window.dropDepositNetwork
	} // نهاية دالة dropSetDepositNetwork
	$(document).on('change', '#drop_deposit_network', function() { // الاستماع لتغيير خيار الشبكة من القائمة المنسدلة #drop_deposit_network
		dropSetDepositNetwork($(this).val()); // تحديث العنوان والتحذير ورمز QR وفق القيمة الجديدة المختارة
	}); // نهاية مستمع تغيير الشبكة
	$(document).on('click', 'a[href="#myModal16"], .deposit_modal_link, .drop-open-deposit', function() { // الاستماع للنقر على أي رابط أو زر يفتح نافذة الإيداع
		setTimeout(function(){ dropSetDepositNetwork($('#drop_deposit_network').val() || 'BSC'); }, 0); // تأجيل فوري (0 مللي ثانية) لضبط بيانات الشبكة المختارة أو BSC عند فتح النافذة
	}); // نهاية مستمع النقر على أزرار فتح الإيداع
})(window.jQuery); // نهاية الدالة ذاتية التنفيذ وتمرير كائن window.jQuery إليها