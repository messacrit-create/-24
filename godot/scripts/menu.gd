extends Control

var rng := RandomNumberGenerator.new()
var rain_positions: Array[Vector2] = []
var rain_speeds: Array[float] = []
var settings_panel: ColorRect
var volume_slider: HSlider

func _ready() -> void:
	rng.seed = 240124
	for i in range(105):
		rain_positions.append(Vector2(rng.randf_range(0.0, 1280.0), rng.randf_range(0.0, 720.0)))
		rain_speeds.append(rng.randf_range(190.0, 420.0))
	_build_ui()
	queue_redraw()

func _process(delta: float) -> void:
	for i in range(rain_positions.size()):
		var p := rain_positions[i]
		p.x -= rain_speeds[i] * delta * 0.10
		p.y += rain_speeds[i] * delta
		if p.y > 730.0:
			p = Vector2(rng.randf_range(0.0, 1280.0), -rng.randf_range(5.0, 150.0))
		rain_positions[i] = p
	queue_redraw()

func _draw() -> void:
	draw_rect(Rect2(0, 0, 1280, 720), Color("#141d21"))
	for y in range(0, 530, 6):
		var shade := Color("#172125") if (y / 6) % 2 == 0 else Color("#192428")
		draw_line(Vector2(0, y), Vector2(1280, y), shade, 6)

	_draw_building(Rect2(-25, 170, 275, 390), Color("#202b2d"), 5, 6)
	_draw_building(Rect2(280, 245, 245, 290), Color("#263032"), 4, 5)
	_draw_building(Rect2(855, 130, 445, 430), Color("#202a2d"), 7, 6)
	_draw_building(Rect2(610, 350, 155, 190), Color("#303735"), 3, 3)

	# Pharmacy sign, faded red cross and cold light in the window.
	draw_rect(Rect2(900, 270, 245, 58), Color("#293432"))
	draw_rect(Rect2(906, 276, 233, 46), Color("#657363"))
	draw_rect(Rect2(919, 283, 31, 31), Color("#d0c4a0"))
	draw_rect(Rect2(931, 287, 7, 23), Color("#9c3d3b"))
	draw_rect(Rect2(923, 295, 23, 7), Color("#9c3d3b"))
	draw_string(ThemeDB.fallback_font, Vector2(962, 305), "АПТЕКА №24", HORIZONTAL_ALIGNMENT_LEFT, 170, 19, Color("#e0d6b8"))
	draw_circle(Vector2(1035, 302), 130, Color("#b7c8a4", 0.045))

	# Wet street and broken reflections.
	draw_rect(Rect2(0, 555, 1280, 165), Color("#252e30"))
	draw_line(Vector2(0, 555), Vector2(1280, 555), Color("#6b7167", 0.5), 3)
	for x in range(0, 1280, 92):
		draw_line(Vector2(x, 615), Vector2(x + 54, 615), Color("#9b9b80", 0.16), 2)
		draw_line(Vector2(x + 22, 668), Vector2(x + 70, 668), Color("#89958b", 0.12), 2)
	for puddle in [Vector2(350, 630), Vector2(720, 680), Vector2(1060, 610)]:
		draw_circle(puddle, 30, Color("#75847b", 0.08))
		draw_line(puddle + Vector2(-22, 0), puddle + Vector2(20, 1), Color("#a5ad9b", 0.18), 2)

	# Street lamp and the falling rain.
	draw_line(Vector2(790, 320), Vector2(790, 555), Color("#171f20"), 7)
	draw_line(Vector2(790, 325), Vector2(830, 325), Color("#171f20"), 5)
	draw_rect(Rect2(824, 320, 16, 8), Color("#c7b17c"))
	draw_circle(Vector2(830, 328), 82, Color("#d6bf86", 0.045))
	for p in rain_positions:
		draw_line(p, p + Vector2(-4, 13), Color("#a4b2ad", 0.34), 1)

func _draw_building(bounds: Rect2, wall: Color, columns: int, rows: int) -> void:
	draw_rect(bounds, wall)
	draw_rect(Rect2(bounds.position.x, bounds.position.y, bounds.size.x, 9), wall.lightened(0.12))
	draw_rect(Rect2(bounds.position.x + 8, bounds.position.y + 10, bounds.size.x - 16, 3), Color("#11191b", 0.75))
	for row in range(rows):
		for column in range(columns):
			var wx := bounds.position.x + 18 + column * 36
			var wy := bounds.position.y + 26 + row * 45
			var lit := (row * 5 + column * 3) % 7 == 0
			var window_color := Color("#777d69") if lit else Color("#2c393a")
			draw_rect(Rect2(wx, wy, 13, 21), Color("#11191a"))
			draw_rect(Rect2(wx + 2, wy + 2, 9, 17), window_color)
			draw_line(Vector2(wx + 6, wy + 2), Vector2(wx + 6, wy + 18), Color("#1b2526"), 1)

func _build_ui() -> void:
	var title := Label.new()
	title.position = Vector2(78, 105)
	title.size = Vector2(660, 68)
	title.text = "АПТЕКА №24"
	title.add_theme_font_size_override("font_size", 48)
	title.add_theme_color_override("font_color", Color("#e0d4b8"))
	add_child(title)

	var subtitle := Label.new()
	subtitle.position = Vector2(84, 177)
	subtitle.size = Vector2(650, 34)
	subtitle.text = "ЮБИЛЕЙНЫЙ  ·  НОЧНАЯ СМЕНА"
	subtitle.add_theme_font_size_override("font_size", 18)
	subtitle.add_theme_color_override("font_color", Color("#9eaa9b"))
	add_child(subtitle)

	_add_menu_button("НОЧНАЯ СМЕНА", Vector2(82, 300), func(): _launch("res://scenes/main.tscn"))
	_add_menu_button("ПРОДОЛЖИТЬ РАССЛЕДОВАНИЕ", Vector2(82, 352), func(): _launch("res://scenes/story.tscn"))
	_add_menu_button("НОВОЕ РАССЛЕДОВАНИЕ", Vector2(82, 404), _new_story)
	_add_menu_button("НАСТРОЙКИ", Vector2(82, 456), _toggle_settings)
	_add_menu_button("ВЫХОД", Vector2(82, 508), func(): get_tree().quit())

	var version := Label.new()
	version.position = Vector2(84, 672)
	version.text = "GODOT EDITION  ·  4.0.0  ·  ЮБИЛЕЙНЫЙ"
	version.add_theme_font_size_override("font_size", 12)
	version.add_theme_color_override("font_color", Color("#79847e"))
	add_child(version)

	settings_panel = ColorRect.new()
	settings_panel.position = Vector2(520, 245)
	settings_panel.size = Vector2(500, 250)
	settings_panel.color = Color(0.035, 0.05, 0.048, 0.98)
	add_child(settings_panel)

	var settings_title := Label.new()
	settings_title.position = Vector2(28, 22)
	settings_title.text = "НАСТРОЙКИ ЗВУКА"
	settings_title.add_theme_font_size_override("font_size", 19)
	settings_title.add_theme_color_override("font_color", Color("#d5c7a6"))
	settings_panel.add_child(settings_title)

	var volume_label := Label.new()
	volume_label.position = Vector2(32, 80)
	volume_label.text = "ОБЩАЯ ГРОМКОСТЬ"
	volume_label.add_theme_font_size_override("font_size", 14)
	volume_label.add_theme_color_override("font_color", Color("#b7c0ad"))
	settings_panel.add_child(volume_label)

	volume_slider = HSlider.new()
	volume_slider.position = Vector2(32, 112)
	volume_slider.size = Vector2(430, 30)
	volume_slider.min_value = 0
	volume_slider.max_value = 100
	volume_slider.step = 1
	var master_bus := AudioServer.get_bus_index("Master")
	volume_slider.value = clampf(db_to_linear(AudioServer.get_bus_volume_db(master_bus)) * 100.0, 0.0, 100.0)
	volume_slider.value_changed.connect(_set_volume)
	settings_panel.add_child(volume_slider)

	var close_button := Button.new()
	close_button.position = Vector2(155, 178)
	close_button.size = Vector2(190, 42)
	close_button.text = "ГОТОВО"
	close_button.pressed.connect(_toggle_settings)
	settings_panel.add_child(close_button)
	settings_panel.visible = false

func _add_menu_button(caption: String, at: Vector2, callback: Callable) -> void:
	var button := Button.new()
	button.position = at
	button.size = Vector2(390, 44)
	button.text = caption
	button.add_theme_font_size_override("font_size", 15)
	button.add_theme_color_override("font_color", Color("#e0d4b8"))
	var normal := StyleBoxFlat.new()
	normal.bg_color = Color(0.035, 0.055, 0.055, 0.92)
	normal.border_color = Color("#6d786a")
	normal.set_border_width_all(1)
	normal.set_content_margin_all(6)
	button.add_theme_stylebox_override("normal", normal)
	var hover := StyleBoxFlat.new()
	hover.bg_color = Color("#3d4a42")
	hover.border_color = Color("#c0ad80")
	hover.set_border_width_all(1)
	button.add_theme_stylebox_override("hover", hover)
	button.pressed.connect(callback)
	add_child(button)

func _launch(scene_path: String) -> void:
	AudioManager.play_ui()
	get_tree().change_scene_to_file(scene_path)

func _new_story() -> void:
	var cfg := ConfigFile.new()
	cfg.set_value("story", "stage", 0)
	cfg.set_value("story", "day", 1)
	cfg.set_value("story", "minute", 480)
	cfg.set_value("story", "money", 35)
	cfg.set_value("story", "energy", 100.0)
	cfg.set_value("story", "district", "center")
	cfg.set_value("story", "player_x", 470.0)
	cfg.set_value("story", "player_y", 410.0)
	cfg.set_value("story", "clues", [])
	cfg.set_value("story", "items", [])
	cfg.set_value("story", "visited", [])
	cfg.set_value("story", "trust", {})
	cfg.set_value("story", "ending", "")
	cfg.save("user://night_pharmacy_story.cfg")
	_launch("res://scenes/story.tscn")

func _toggle_settings() -> void:
	settings_panel.visible = not settings_panel.visible
	AudioManager.play_ui()

func _set_volume(value: float) -> void:
	var bus := AudioServer.get_bus_index("Master")
	AudioServer.set_bus_mute(bus, value <= 0.1)
	if value > 0.1:
		AudioServer.set_bus_volume_db(bus, linear_to_db(value / 100.0))
