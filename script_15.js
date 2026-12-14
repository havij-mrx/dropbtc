window.config = {
			general_config: {
				app_id: "19793",
				ext_user_id: "165075",
				subid_1: "Havij_Mrx",
				subid_2: "havijmrx@gmail.com"			},
			style_config: {
				text_color: '#3a3834',
				survey_box: {
					topbar_background_color: '#5f6b52',
					box_background_color: '#f3f1ea',
					rounded_borders: true,
					stars_filled: '#8d866f',
					stars_empty: '#ddd6c8',
					accent_color_small_box: '#5f6b52',
					place_stars_bottom_small_box: true
				}
			},
			script_config: [{
				div_id: 'onerow',
				theme_style: 7,
				order_by: 1,
				display_mode: 3,
				limit_surveys: 8
			}],
			debug: false,
			useIFrame: true,
			iFramePosition: 3,
			functions: {
				count_new_surveys: function() {
					var box = document.getElementById('onerow');
					if (!box) return;
					box.style.height = '168px';
					box.style.maxHeight = '168px';
					box.style.overflow = 'hidden';
					var frame = box.querySelector('iframe');
					if (frame) {
						frame.style.height = '168px';
						frame.style.maxHeight = '168px';
						frame.setAttribute('scrolling', 'no');
					}
				}
			}
		};
