extends Node2D

@onready var player: CharacterBody2D = $Player
var hud: CanvasLayer
var prompt_label: Label
var message_label: Label
var message_timer: Timer

var interactables: Array[Dictionary] = [
	{"name": "Журнал смены", "position": Vector2(520, 345), "text": "В журнале отмечены три странных ночных вызова. Последняя запись сделана чужим почерком."},
	{"name": "Компьютер аптеки", "position": Vector2(770, 394), "text": "Старый компьютер загружен. В истории заказов обнаружен препарат, которого нет в каталоге."},
	{"name": "Холодильник", "position": Vector2(1005, 300), "text": "Холодильник гудит. На внутренней стороне дверцы приклеена записка: «Не открывай после трёх»."}
]
var nearby_index := -1

func _ready() -> void:
	_build_hud()
	_show_message("02:17. Ночная смена началась. Осмотрись и проверь аптеку.")

func _process(_delta: float) -> void:
	_update_interaction_target()
	if Input.is_action_just_pressed("interact"):
		_interact()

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

	var panel := ColorRect.new()
	panel.position = Vector2(18, 16)
	panel.size = Vector2(430, 82)
	panel.color = Color(0.035, 0.045, 0.047, 0.90)
	hud.add_child(panel)

	var title := Label.new()
	title.position = Vector2(34, 22)
	title.text = "АПТЕКА №24  /  НОЧНАЯ СМЕНА"
	title.add_theme_color_override("font_color", Color("#d5c7a6"))
	title.add_theme_font_size_override("font_size", 17)
	hud.add_child(title)

	var subtitle := Label.new()
	subtitle.position = Vector2(34, 51)
	subtitle.text = "Даниил  •  Юбилейный  •  02:17"
	subtitle.add_theme_color_override("font_color", Color("#9ba5a0"))
	subtitle.add_theme_font_size_override("font_size", 14)
	hud.add_child(subtitle)

	prompt_label = Label.new()
	prompt_label.position = Vector2(470, 560)
	prompt_label.size = Vector2(340, 32)
	prompt_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	prompt_label.add_theme_color_override("font_color", Color("#e0c58e"))
	prompt_label.add_theme_font_size_override("font_size", 17)
	prompt_label.visible = false
	hud.add_child(prompt_label)

	var message_panel := ColorRect.new()
	message_panel.position = Vector2(260, 610)
	message_panel.size = Vector2(760, 56)
	message_panel.color = Color(0.025, 0.032, 0.034, 0.92)
	hud.add_child(message_panel)

	message_label = Label.new()
	message_label.position = Vector2(280, 620)
	message_label.size = Vector2(720, 38)
	message_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	message_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	message_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	message_label.add_theme_color_override("font_color", Color("#e0d4b8"))
	message_label.add_theme_font_size_override("font_size", 15)
	hud.add_child(message_label)

	var controls := Label.new()
	controls.position = Vector2(20, 680)
	controls.text = "WASD / стрелки — движение     E — взаимодействие"
	controls.add_theme_color_override("font_color", Color("#c2b89e"))
	controls.add_theme_font_size_override("font_size", 13)
	hud.add_child(controls)

func _show_message(message: String) -> void:
	message_label.text = message
