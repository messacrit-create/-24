extends Node2D

@onready var player: CharacterBody2D = $Player
var hud: CanvasLayer

func _ready() -> void:
	_build_hud()

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("interact"):
		_show_message("Ночная смена продолжается. Осмотрите аптеку и проверьте журнал.")

func _build_hud() -> void:
	hud = CanvasLayer.new()
	add_child(hud)

	var panel := ColorRect.new()
	panel.position = Vector2(18, 16)
	panel.size = Vector2(430, 82)
	panel.color = Color(0.035, 0.045, 0.047, 0.88)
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

	var controls := Label.new()
	controls.position = Vector2(20, 678)
	controls.text = "WASD / стрелки — движение     E — осмотреться"
	controls.add_theme_color_override("font_color", Color("#c2b89e"))
	controls.add_theme_font_size_override("font_size", 14)
	hud.add_child(controls)

func _show_message(message: String) -> void:
	var note := Label.new()
	note.position = Vector2(350, 610)
	note.size = Vector2(580, 48)
	note.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	note.text = message
	note.add_theme_color_override("font_color", Color("#e0d4b8"))
	note.add_theme_font_size_override("font_size", 16)
	hud.add_child(note)
	get_tree().create_timer(3.0).timeout.connect(note.queue_free)
