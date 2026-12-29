extends Node2D

@onready var player: CharacterBody2D = $Player
var hud: CanvasLayer
var shift_manager
var prompt_label: Label
var message_label: Label
var title_clock: Label
var customer_label: Label
var portrait
var stats_label: Label
var siren_label: Label
var reference_panel: ColorRect
var reference_label: Label
var action_buttons: Array[Button] = []

var interactables: Array[Dictionary] = [
	{"name": "Журнал смены", "position": Vector2(600, 230), "text": "В журнале отмечены три странных ночных вызова. Последняя запись сделана чужим почерком."},
	{"name": "Компьютер аптеки", "position": Vector2(820, 550), "text": "Старый компьютер загружен. В истории заказов обнаружен препарат, которого нет в каталоге."},
	{"name": "Холодильник", "position": Vector2(1180, 550), "text": "Холодильник гудит. На внутренней стороне дверцы приклеена записка: «Не открывай после трёх»."}
]
var nearby_index := -1

func _ready() -> void:
	_build_hud()
	shift_manager = preload("res://scripts/shift_manager.gd").new()
	add_child(shift_manager)
	shift_manager.state_changed.connect(_refresh_shift_hud)
	shift_manager.start_shift("d8m")
	_refresh_shift_hud()

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("story"):
		get_tree().change_scene_to_file("res://scenes/story.tscn")
		return
	_update_interaction_target()
	if Input.is_action_just_pressed("interact"):
		_interact()
	if Input.is_action_just_pressed("serve"):
		shift_manager.decide(true)
	if Input.is_action_just_pressed("reject"):
		shift_manager.decide(false)
	if Input.is_action_just_pressed("book"):
		shift_manager.toggle_book()
	if Input.is_action_just_pressed("shutters"):
		shift_manager.toggle_shutters()
	if Input.is_action_just_pressed("pause"):
		shift_manager.toggle_pause()
	_refresh_shift_hud()

func _update_interaction_target() -> void:
	nearby_index = -1
	var best_distance := 78.0
	for i in range(interactables.size()):
		var distance: float = player.global_position.distance_to(interactables[i]["position"])
		if distance < best_distance:
			best_distance = distance
			nearby_index = i
	if nearby_index >= 0:
		prompt_label.text = "E  —  " + str(interactables[nearby_index]["name"])
		prompt_label.visible = true
	else:
		prompt_label.visible = false

func _interact() -> void:
	if nearby_index < 0:
		_show_message("Здесь ничего интересного. Подойди ближе к предметам.")
		return
	_show_message(str(interactables[nearby_index]["text"]))

func _build_hud() -> void:
	hud = CanvasLayer.new()
	add_child(hud)

	var header := ColorRect.new()
	header.position = Vector2(18, 16)
	header.size = Vector2(430, 82)
	header.color = Color(0.035, 0.045, 0.047, 0.94)
	hud.add_child(header)

	var title := Label.new()
	title.position = Vector2(34, 22)
	title.text = "АПТЕКА №24  /  НОЧНАЯ СМЕНА"
	title.add_theme_color_override("font_color", Color("#d5c7a6"))
	title.add_theme_font_size_override("font_size", 17)
	hud.add_child(title)

	title_clock = Label.new()
	title_clock.position = Vector2(34, 51)
	title_clock.size = Vector2(390, 25)
	title_clock.add_theme_color_override("font_color", Color("#9ba5a0"))
	title_clock.add_theme_font_size_override("font_size", 14)
	hud.add_child(title_clock)

	var customer_panel := ColorRect.new()
	customer_panel.position = Vector2(780, 16)
	customer_panel.size = Vector2(482, 365)
	customer_panel.color = Color(0.035, 0.045, 0.047, 0.94)
	hud.add_child(customer_panel)

	var customer_title := Label.new()
	customer_title.position = Vector2(798, 25)
	customer_title.text = "ОКОШКО · ПРОВЕРКА РЕЦЕПТА"
	customer_title.add_theme_color_override("font_color", Color("#d5c7a6"))
	customer_title.add_theme_font_size_override("font_size", 16)
	hud.add_child(customer_title)

	portrait = Control.new()
	portrait.set_script(preload("res://scripts/visitor_portrait.gd"))
	portrait.position = Vector2(798, 62)
	portrait.size = Vector2(78, 100)
	portrait.visible = false
	hud.add_child(portrait)

	customer_label = Label.new()
	customer_label.position = Vector2(888, 58)
	customer_label.size = Vector2(358, 210)
	customer_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	customer_label.add_theme_color_override("font_color", Color("#e1dccb"))
	customer_label.add_theme_font_size_override("font_size", 13)
	hud.add_child(customer_label)

	stats_label = Label.new()
	stats_label.position = Vector2(798, 270)
	stats_label.size = Vector2(448, 45)
	stats_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	stats_label.add_theme_color_override("font_color", Color("#b5aa8f"))
	stats_label.add_theme_font_size_override("font_size", 12)
	hud.add_child(stats_label)

	siren_label = Label.new()
	siren_label.position = Vector2(798, 320)
	siren_label.size = Vector2(448, 28)
	siren_label.add_theme_color_override("font_color", Color("#d79b72"))
	siren_label.add_theme_font_size_override("font_size", 14)
	hud.add_child(siren_label)

	_add_action_button("РАССЛЕДОВАНИЕ  [T]", Vector2(18, 110), func(): get_tree().change_scene_to_file("res://scenes/story.tscn"))
	_add_action_button("ВЫДАТЬ  [F]", Vector2(790, 390), func(): shift_manager.decide(true))
	_add_action_button("ОТКАЗАТЬ  [R]", Vector2(900, 390), func(): shift_manager.decide(false))
	_add_action_button("КНИГА  [B]", Vector2(1020, 390), func(): shift_manager.toggle_book())
	_add_action_button("СТАВНИ  [Q]", Vector2(1130, 390), func(): shift_manager.toggle_shutters())

	prompt_label = Label.new()
	prompt_label.position = Vector2(450, 550)
	prompt_label.size = Vector2(360, 32)
	prompt_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	prompt_label.add_theme_color_override("font_color", Color("#e0c58e"))
	prompt_label.add_theme_font_size_override("font_size", 17)
	prompt_label.visible = false
	hud.add_child(prompt_label)

	var message_panel := ColorRect.new()
	message_panel.position = Vector2(250, 600)
	message_panel.size = Vector2(760, 68)
	message_panel.color = Color(0.025, 0.032, 0.034, 0.94)
	hud.add_child(message_panel)

	message_label = Label.new()
	message_label.position = Vector2(270, 608)
	message_label.size = Vector2(720, 52)
	message_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	message_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	message_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	message_label.add_theme_color_override("font_color", Color("#e0d4b8"))
	message_label.add_theme_font_size_override("font_size", 14)
	hud.add_child(message_label)

	var controls := Label.new()
	controls.position = Vector2(20, 680)
	controls.text = "WASD — движение · E — осмотр · F — выдать · R — отказ · B — книга · Q — ставни · P — пауза · T — расследование"
	controls.add_theme_color_override("font_color", Color("#c2b89e"))
	controls.add_theme_font_size_override("font_size", 12)
	hud.add_child(controls)

	reference_panel = ColorRect.new()
	reference_panel.position = Vector2(240, 135)
	reference_panel.size = Vector2(760, 430)
	reference_panel.color = Color(0.055, 0.065, 0.062, 0.98)
	reference_panel.visible = false
	hud.add_child(reference_panel)

	reference_label = Label.new()
	reference_label.position = Vector2(265, 155)
	reference_label.size = Vector2(710, 390)
	reference_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	reference_label.add_theme_color_override("font_color", Color("#e1d5b9"))
	reference_label.add_theme_font_size_override("font_size", 14)
	reference_panel.add_child(reference_label)

func _add_action_button(caption: String, at: Vector2, callback: Callable) -> void:
	var button := Button.new()
	button.position = at
	button.size = Vector2(104, 34)
	button.text = caption
	button.add_theme_font_size_override("font_size", 11)
	button.add_theme_color_override("font_color", Color("#e2d5b8"))
	button.add_theme_stylebox_override("normal", _button_style(Color("#333a36")))
	button.add_theme_stylebox_override("hover", _button_style(Color("#4b574c")))
	button.add_theme_stylebox_override("pressed", _button_style(Color("#6a5a43")))
	button.pressed.connect(callback)
	hud.add_child(button)
	action_buttons.append(button)

func _button_style(color: Color) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = color
	style.border_color = Color("#74664d")
	style.set_border_width_all(1)
	style.set_content_margin_all(4)
	return style

func _refresh_shift_hud() -> void:
	if shift_manager == null:
		return
	title_clock.text = "Даниил  •  Юбилейный  •  %s" % shift_manager.get_clock()
	customer_label.text = shift_manager.get_current_text()
	var appearance: Dictionary = shift_manager.get_current_appearance()
	portrait.visible = not appearance.is_empty()
	if portrait.visible:
		portrait.set_appearance(appearance)
	stats_label.text = shift_manager.get_stats_text()
	siren_label.text = shift_manager.get_siren_text()
	reference_panel.visible = shift_manager.reference_open
	if shift_manager.reference_open:
		reference_label.text = shift_manager.get_reference_text() + "\n\nB — закрыть книгу"
	message_label.text = shift_manager.message
	match shift_manager.message_kind:
		"good":
			message_label.add_theme_color_override("font_color", Color("#9bd18e"))
		"bad", "danger":
			message_label.add_theme_color_override("font_color", Color("#e08c80"))
		_:
			message_label.add_theme_color_override("font_color", Color("#e0d4b8"))

func _show_message(message: String) -> void:
	message_label.text = message
	message_label.add_theme_color_override("font_color", Color("#e0d4b8"))
