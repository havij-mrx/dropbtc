(function($) {
	function faqT(key, fb) {
		if (typeof window.dl === 'function') {
			var t = window.dl(key, fb);
			if (t && t !== key) return t;
		}
		return fb || key;
	}
	function bindFaqAccordion() {
		var $tab = $('#faq_tab');
		if (!$tab.length || $tab.data('drop-faq-bound')) return;
		$tab.data('drop-faq-bound', 1);

		$tab.on('submit', '#contact_form', function(e) {
			e.preventDefault();
			var $btn = $('#contact_form_button');
			var name = $.trim($('#contact_form_name').val() || '');
			var email = $.trim($('#contact_form_email').val() || '');
			var message = $.trim($('#contact_form_message').val() || '');
			var $err = $('#contact_form_error');
			var $ok = $('#contact_form_success');
			var sendLabel = faqT('faq.contact_send', 'SEND');
			var sendingLabel = faqT('faq.contact_sending', 'SENDING…');

			$err.hide().html('');
			$ok.hide().html('');
			$('#contact_form_name, #contact_form_email, #contact_form_message').removeClass('input-error');

			if (!name) {
				$err.show().html(faqT('faq.err_name', 'Please enter your name'));
				$('#contact_form_name').addClass('input-error');
				return;
			}
			if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
				$err.show().html(faqT('faq.err_email', 'Invalid email address entered'));
				$('#contact_form_email').addClass('input-error');
				return;
			}
			if (message.length < 10) {
				$err.show().html(faqT('faq.err_message_min', 'Message must be atleast 10 characters'));
				$('#contact_form_message').addClass('input-error');
				return;
			}
			if (message.length > 400) {
				$err.show().html(faqT('faq.err_message_max', 'Message cannot exceed 400 characters'));
				$('#contact_form_message').addClass('input-error');
				return;
			}

			var subject = faqT('faq.subject_prefix', 'FAQ Contact: ') + name;
			var body = faqT('faq.message_name_prefix', 'Name: ') + name + '\n\n' + message;
			var base = (typeof BASE_URL !== 'undefined' ? BASE_URL : '/');

			$btn.attr('disabled', true).text(sendingLabel);
			$.ajax({
				url: base + 'process.php',
				type: 'POST',
				data: {
					action: 'send_message',
					email: email,
					subject: subject,
					message: body
				}
			}).done(function(out) {
				var obj = null;
				try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (err) {}
				if (obj && String(obj.ret) === '1') {
					$ok.show().html(obj.mes || faqT('faq.ok_sent', 'Message sent successfully!'));
					$('#contact_form_message').val('');
				} else {
					$err.show().html((obj && obj.mes) ? obj.mes : faqT('faq.err_send_fail', 'Failed to send message.'));
				}
			}).fail(function() {
				$err.show().html(faqT('faq.err_network', 'Network error. Please try again.'));
			}).always(function() {
				$btn.attr('disabled', false).text(sendLabel);
			});
		});
	}
	$(bindFaqAccordion);
})(jQuery);
