extends Node2D

const TILE := 32

func _ready() -> void:
	queue_redraw()

func _draw() -> void:
	# Worn linoleum floor, painted in a restrained post-Soviet palette.
	for y in range(0, 23):
		for x in range(0, 41):
			var base := Color("#343b3b") if (x + y) % 2 == 0 else Color("#303737")
			draw_rect(Rect2(x * TILE, y * TILE, TILE, TILE), base)
			if (x * 7 + y * 11) % 19 == 0:
				draw_rect(Rect2(x * TILE + 8, y * TILE + 12, 3, 2), Color("#59605a", 0.25))

	# Back wall and side walls.
	draw_rect(Rect2(0, 0, 1280, 70), Color("#252c2d"))
	draw_rect(Rect2(0, 0, 28, 720), Color("#22292a"))
	draw_rect(Rect2(1252, 0, 28, 720), Color("#22292a"))
	draw_rect(Rect2(28, 66, 1224, 5), Color("#6a5a49"))
	for x in range(45, 1240, 110):
		draw_rect(Rect2(x, 15, 2, 42), Color("#414849"))

	# Shelves with medicine boxes and faded labels.
	for shelf_y in [105, 190]:
		draw_rect(Rect2(75, shelf_y, 420, 15), Color("#554b3d"))
		draw_rect(Rect2(75, shelf_y + 15, 420, 5), Color("#211f1b"))
		for i in range(12):
			var c := [Color("#8b8064"), Color("#65746d"), Color("#8b6557"), Color("#777d83")][i % 4]
			draw_rect(Rect2(87 + i * 32, shelf_y - 19, 21, 19), c)
			draw_rect(Rect2(90 + i * 32, shelf_y - 15, 15, 3), Color("#c0b79b", 0.7))

	# Service counter, computer and desk lamp.
	draw_rect(Rect2(680, 295, 430, 92), Color("#4a4035"))
	draw_rect(Rect2(680, 295, 430, 9), Color("#79654b"))
	draw_rect(Rect2(720, 265, 72, 30), Color("#1c2528"))
	draw_rect(Rect2(728, 270, 56, 20), Color("#64736d"))
	draw_rect(Rect2(945, 258, 24, 37), Color("#d0a76b"))
	draw_circle(Vector2(957, 254), 19, Color("#d0a76b", 0.12))

	# Filing cabinet, old fridge, noticeboard and staff door.
	draw_rect(Rect2(1120, 110, 82, 170), Color("#53605d"))
	draw_rect(Rect2(1128, 120, 66, 72), Color("#78827a"))
	draw_rect(Rect2(1128, 202, 66, 68), Color("#394342"))
	draw_rect(Rect2(540, 90, 92, 72), Color("#765b45"))
	draw_rect(Rect2(548, 98, 76, 56), Color("#b2a17c"))
	draw_line(Vector2(560, 110), Vector2(610, 110), Color("#66594a"), 2)
	draw_line(Vector2(560, 121), Vector2(603, 121), Color("#66594a"), 2)
	draw_rect(Rect2(30, 520, 95, 175), Color("#463c33"))
	draw_rect(Rect2(40, 530, 75, 155), Color("#594b3d"))
	draw_circle(Vector2(104, 608), 3, Color("#b99558"))

	# Cold fluorescent pools of light and dark edge falloff.
	draw_rect(Rect2(0, 0, 1280, 720), Color("#071014", 0.12))
	draw_rect(Rect2(0, 0, 1280, 8), Color("#090e10", 0.65))
