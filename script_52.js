(function($) {
		if (window.DropHistoryBound) return;
		window.DropHistoryBound = true;

		var state = { type: 'All', page: 1, totalPages: 1, loading: false };
		var i18n = {
			deposit: "Deposit",
			withdraw: "Withdrawal",
			pageOf: "Page {PAGE} \/ {TOTAL}",
			dash: '—'
		};
		var tokenIcon = "https:\/\/dropbtc.io\/assets\/web_assets\/img\/btc.svg";
		var tokenSymbol = "BTC";

		function escHtml(s) {
			return String(s == null ? '' : s)
				.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
				.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
		}

		function statusClass(raw) {
			var s = String(raw || '').toLowerCase();
			if (s === 'completed') return 'is-completed';
			if (s === 'pending' || s === 'processing' || s === 'unconfirmed') return 'is-' + s;
			if (s === 'canceled' || s === 'cancelled') return 'is-canceled';
			return '';
		}

		function renderRows(rows) {
			var html = '';
			for (var i = 0; i < rows.length; i++) {
				var r = rows[i] || {};
				var isDep = String(r.type) === 'Deposit';
				var typeCls = isDep ? 'is-deposit' : 'is-withdraw';
				var typeLabel = isDep ? i18n.deposit : i18n.withdraw;
				var amtCls = typeCls;
				var addrHtml = r.address_url && r.short_address
					? '<a class="drop-history-addr" href="' + escHtml(r.address_url) + '" target="_blank" rel="noopener noreferrer">' + escHtml(r.short_address) + '</a>'
					: escHtml(r.short_address || i18n.dash);
				var txHtml = r.tx_url && r.short_txid
					? '<a class="drop-history-tx" href="' + escHtml(r.tx_url) + '" target="_blank" rel="noopener noreferrer">' + escHtml(r.short_txid) + '</a>'
					: escHtml(i18n.dash);
				var icon = tokenIcon
					? '<img src="' + escHtml(tokenIcon) + '" alt="">'
					: '';
				html += '<tr>'
					+ '<td><span class="drop-history-type ' + typeCls + '">' + escHtml(typeLabel) + '</span></td>'
					+ '<td><span class="drop-history-amount ' + amtCls + '">' + icon + escHtml(r.amount || ('0 ' + tokenSymbol)) + '</span></td>'
					+ '<td><span class="drop-history-status ' + statusClass(r.status_raw || r.status) + '">' + escHtml(r.status || i18n.dash) + '</span></td>'
					+ '<td>' + escHtml(r.datetime || r.time || i18n.dash) + '</td>'
					+ '<td>' + addrHtml + '</td>'
					+ '<td>' + txHtml + '</td>'
					+ '</tr>';
			}
			$('#drop_history_tbody').html(html);
		}

		function updatePager() {
			var info = String(i18n.pageOf)
				.replace('{PAGE}', String(state.page))
				.replace('{TOTAL}', String(Math.max(1, state.totalPages)));
			$('#drop_history_page_info').text(info);
			$('#drop_history_prev').prop('disabled', state.page <= 1 || state.loading);
			$('#drop_history_next').prop('disabled', state.page >= state.totalPages || state.loading);
			$('#drop_history_pager').toggle(state.totalPages > 1);
		}

		function loadHistory(force) {
			if (state.loading && !force) return;
			state.loading = true;
			$('#drop_history_loading').show();
			$('#drop_history_empty').hide();
			$('#drop_history_table_wrap').hide();
			updatePager();

			$.ajax({
				url: (typeof window.dropLoadUrl === 'function')
					? window.dropLoadUrl()
					: (window.location.origin.replace(/\/$/, '') + '/load.php'),
				type: 'GET',
				data: {
					data: 'user_transactions',
					type: state.type,
					page_id: state.page
				},
				success: function(out) {
					var obj;
					try { obj = (typeof out === 'object') ? out : JSON.parse(out); } catch (e) { obj = null; }
					state.loading = false;
					$('#drop_history_loading').hide();
					if (!obj || obj.ret != 1) {
						$('#drop_history_empty').show();
						updatePager();
						return;
					}
					state.totalPages = Math.max(1, parseInt(obj.total_pages, 10) || 1);
					if (state.page > state.totalPages) state.page = state.totalPages;
					var rows = Array.isArray(obj.data) ? obj.data : [];
					if (!rows.length) {
						$('#drop_history_empty').show();
						$('#drop_history_pager').hide();
						return;
					}
					renderRows(rows);
					$('#drop_history_table_wrap').show();
					updatePager();
				},
				error: function() {
					state.loading = false;
					$('#drop_history_loading').hide();
					$('#drop_history_empty').show();
					updatePager();
				}
			});
		}

		window.DropRefreshHistoryPanel = function() {
			state.page = 1;
			loadHistory(true);
		};

		$(document).on('click', '#history_tab .drop-history-filter', function() {
			var type = $(this).attr('data-type') || 'All';
			if (type === state.type) return;
			state.type = type;
			state.page = 1;
			$('#history_tab .drop-history-filter').removeClass('is-active');
			$(this).addClass('is-active');
			loadHistory(true);
		});
		$(document).on('click', '#drop_history_prev', function() {
			if (state.page <= 1 || state.loading) return;
			state.page -= 1;
			loadHistory(true);
		});
		$(document).on('click', '#drop_history_next', function() {
			if (state.page >= state.totalPages || state.loading) return;
			state.page += 1;
			loadHistory(true);
		});
		$(document).on('drop:tab-show', function(_e, tab) {
			if (tab === 'history') {
				loadHistory(true);
			}
		});
	})(jQuery);
