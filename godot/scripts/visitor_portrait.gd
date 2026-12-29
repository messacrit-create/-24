extends Control

var appearance: Dictionary = {}

func set_appearance(data: Dictionary) -> void:
	appearance = data.duplicate(true)
	queue_redraw()

func _draw() -> void:
	var w := size.x
	var h := size.y
	draw_rect(Rect2(Vector2.ZERO, size), Color("#111719"))
	draw_rect(Rect2(3, 3, w - 6, h - 6), Color("#26302f"))
	draw_rect(Rect2(6, 6, w - 12, h - 12), Color("#1b2425"))

	var coat := Color(str(appearance.get("clothes_color", "#394b50")))
	var skin := Color(str(appearance.get("skin_color", "#bd9077")))
	var hair := Color(str(appearance.get("hair_color", "#332c29")))
	var accent := Color(str(appearance.get("accent_color", "#8a2a3a")))
	var hat := str(appearance.get("hat_type", "none"))
	var expression := str(appearance.get("expression", "tired"))
	var facial := str(appearance.get("facial", "none"))

	# shoulders, worn coat and collar
	draw_rect(Rect2(12, 68, 54, 25), coat.darkened(0.35))
	draw_rect(Rect2(17, 63, 44, 27), coat)
	draw_rect(Rect2(34, 62, 10, 25), coat.lightened(0.08))
	draw_rect(Rect2(27, 60, 9, 12), Color("#c7b99b"))
	draw_rect(Rect2(40, 60, 9, 12), Color("#c7b99b"))
	draw_rect(Rect2(37, 70, 4, 17), accent.darkened(0.1))
	draw_rect(Rect2(37, 78, 4, 3), Color("#c3a36b"))

	# neck and ears
	draw_rect(Rect2(33, 48, 13, 16), skin.darkened(0.12))
	draw_rect(Rect2(23, 31, 5, 12), skin)
	draw_rect(Rect2(51, 31, 5, 12), skin)

	# head silhouette
	draw_rect(Rect2(27, 19, 25, 34), skin)
	draw_rect(Rect2(30, 15, 19, 4), skin)
	draw_rect(Rect2(29, 48, 21, 4), skin.darkened(0.12))
	draw_rect(Rect2(28, 29, 2, 12), skin.darkened(0.08))
	draw_rect(Rect2(50, 29, 2, 12), skin.darkened(0.08))

	# hair and sideburns
	if str(appearance.get("hair_type", "short")) != "bald":
		draw_rect(Rect2(26, 16, 27, 8), hair)
		draw_rect(Rect2(25, 20, 4, 12), hair)
		draw_rect(Rect2(50, 20, 4, 12), hair)
		if str(appearance.get("hair_type", "short")) in ["long", "bob"]:
			draw_rect(Rect2(25, 28, 4, 21), hair)
			draw_rect(Rect2(50, 28, 4, 21), hair)
		if str(appearance.get("hair_type", "short")) == "curly":
			for p in [Vector2(27, 17), Vector2(34, 14), Vector2(43, 14), Vector2(50, 17)]:
				draw_rect(Rect2(p, Vector2(5, 5)), hair.lightened(0.06))

	# headwear makes silhouettes distinct
	match hat:
		"kepka":
			draw_rect(Rect2(25, 14, 30, 6), Color("#363b37"))
			draw_rect(Rect2(31, 10, 22, 7), Color("#4c5148"))
			draw_rect(Rect2(49, 16, 10, 3), Color("#4c5148"))
		"ushanka":
			draw_rect(Rect2(25, 13, 29, 9), Color("#55463a"))
			draw_rect(Rect2(23, 18, 5, 15), Color("#55463a"))
			draw_rect(Rect2(51, 18, 5, 15), Color("#55463a"))
			draw_rect(Rect2(28, 13, 22, 3), Color("#8a765e"))
		"hood":
			draw_rect(Rect2(22, 16, 35, 29), coat.darkened(0.22))
			draw_rect(Rect2(26, 19, 27, 30), skin)
		"platok":
			draw_rect(Rect2(25, 13, 29, 8), accent.darkened(0.1))
			draw_rect(Rect2(25, 18, 5, 16), accent)
			draw_rect(Rect2(50, 18, 5, 16), accent)
		"petushok":
			draw_rect(Rect2(26, 14, 28, 6), Color("#282b32"))
			draw_rect(Rect2(31, 9, 20, 7), Color("#9b3435"))
			draw_rect(Rect2(49, 15, 9, 3), Color("#282b32"))

	# eyes and brows
	var eye := Color("#272a28")
	var brow := Color("#43352f")
	if expression == "dead":
		draw_rect(Rect2(31, 32, 6, 2), eye)
		draw_rect(Rect2(43, 32, 6, 2), eye)
	else:
		draw_rect(Rect2(31, 31, 6, 3), brow)
		draw_rect(Rect2(43, 31, 6, 3), brow)
		draw_rect(Rect2(32, 33, 4, 2), eye)
		draw_rect(Rect2(44, 33, 4, 2), eye)
		draw_rect(Rect2(33, 33, 1, 1), Color("#d9d3bb"))
		draw_rect(Rect2(45, 33, 1, 1), Color("#d9d3bb"))
	if expression == "angry":
		draw_line(Vector2(30, 29), Vector2(38, 31), brow, 2)
		draw_line(Vector2(42, 31), Vector2(50, 29), brow, 2)
	elif expression == "tired":
		draw_rect(Rect2(30, 36, 8, 1), Color("#806b61"))
		draw_rect(Rect2(42, 36, 8, 1), Color("#806b61"))

	# nose, mouth and facial details
	draw_rect(Rect2(38, 35, 3, 8), skin.darkened(0.18))
	draw_rect(Rect2(35, 45, 10, 2), Color("#65443e"))
	if expression == "smirk":
		draw_rect(Rect2(40, 45, 7, 2), Color("#6f3f3b"))
	if facial in ["stubble", "mustache", "beard"]:
		draw_rect(Rect2(30, 46, 22, 5), hair.darkened(0.05))
	if facial == "beard":
		draw_rect(Rect2(31, 48, 20, 8), hair)
	if bool(appearance.get("glasses", false)):
		draw_rect(Rect2(29, 30, 10, 7), Color("#a7b0a1", 0.18))
		draw_rect(Rect2(42, 30, 10, 7), Color("#a7b0a1", 0.18))
		draw_rect(Rect2(39, 32, 3, 1), Color("#a7b0a1"))
	if bool(appearance.get("scar", false)):
		draw_line(Vector2(48, 37), Vector2(44, 42), Color("#8c514b"), 2)
	if str(appearance.get("age", "mid")) == "old":
		draw_line(Vector2(29, 40), Vector2(34, 41), Color("#80675b"), 1)
		draw_line(Vector2(45, 41), Vector2(50, 40), Color("#80675b"), 1)

	# vignette, scanline and portrait border
	draw_rect(Rect2(5, 5, w - 10, 1), Color("#8c927f", 0.3))
	draw_rect(Rect2(5, h - 6, w - 10, 1), Color("#090d0e", 0.8))
	draw_rect(Rect2(2, 2, w - 4, h - 4), Color("#bca77d", 0.22), false, 1.0)
