extends Node2D

const TILE_W := 64.0
const TILE_H := 32.0
const MAP_RADIUS := 15

func _ready() -> void:
	queue_redraw()

func _draw() -> void:
	# Isometric floor plane: worn linoleum, uneven seams and scattered stains.
	for ix in range(-MAP_RADIUS, MAP_RADIUS + 1):
		for iy in range(-MAP_RADIUS, MAP_RADIUS + 1):
			var center := _iso(Vector2(ix, iy))
			var tile_color := Color("#343b3b") if (ix + iy) % 2 == 0 else Color("#303737")
			_poly([
				center + Vector2(0, -TILE_H * 0.5),
				center + Vector2(TILE_W * 0.5, 0),
				center + Vector2(0, TILE_H * 0.5),
				center + Vector2(-TILE_W * 0.5, 0)
			], tile_color)
			if (ix * 13 + iy * 7) % 23 == 0:
				draw_line(center + Vector2(-8, 2), center + Vector2(2, 5), Color("#69706a", 0.25), 1.0)

	# Back wall, faded plaster and cold fluorescent strips.
	_poly([Vector2(640, 72), Vector2(1120, 312), Vector2(1120, 344), Vector2(640, 104)], Color("#252c2d"))
	_poly([Vector2(160, 312), Vector2(640, 72), Vector2(640, 104), Vector2(160, 344)], Color("#202728"))
	for i in range(8):
		var p := Vector2(245 + i * 105, 154 + i * 52)
		draw_line(p, p + Vector2(56, 28), Color("#56605e", 0.65), 3.0)

	# Medicine shelves along the rear-left wall.
	for i in range(5):
		var p := Vector2(310 + i * 64, 250 + i * 32)
		_prism(p, 26, 18, 30, Color("#6a5a46"), Color("#40372e"), Color("#514537"))
		for j in range(3):
			draw_rect(Rect2(p.x - 19 + j * 13, p.y - 20, 9, 12), [Color("#8b8064"), Color("#65746d"), Color("#8b6557")][(i + j) % 3])

	# Main service counter and computer terminal.
	_prism(Vector2(775, 435), 120, 48, 34, Color("#79654b"), Color("#40372f"), Color("#514438"))
	draw_rect(Rect2(748, 380, 42, 27), Color("#1b2528"))
	draw_rect(Rect2(752, 384, 34, 18), Color("#64736d"))
	draw_rect(Rect2(830, 383, 10, 28), Color("#c59a5d"))
	draw_circle(Vector2(835, 379), 22, Color("#d0a76b", 0.10))

	# Medicine refrigerator, filing cabinet and staff-room door.
	_prism(Vector2(1005, 340), 36, 34, 92, Color("#78827a"), Color("#46504d"), Color("#59635e"))
	draw_rect(Rect2(988, 275, 34, 38), Color("#aab0a2", 0.65))
	draw_rect(Rect2(990, 318, 30, 4), Color("#313a39"))
	_prism(Vector2(520, 365), 42, 30, 52, Color("#765b45"), Color("#49392f"), Color("#5b4638"))
	draw_rect(Rect2(502, 326, 35, 29), Color("#b2a17c"))
	draw_line(Vector2(508, 336), Vector2(530, 336), Color("#66594a"), 2)
	draw_line(Vector2(508, 344), Vector2(528, 344), Color("#66594a"), 2)

	# Light pools and moody vignette.
	draw_circle(Vector2(760, 420), 185, Color("#d6c18a", 0.035))
	draw_rect(Rect2(0, 0, 1280, 720), Color("#071014", 0.10))

func _iso(tile: Vector2) -> Vector2:
	return Vector2(640.0 + (tile.x - tile.y) * TILE_W * 0.5, 350.0 + (tile.x + tile.y) * TILE_H * 0.5)

func _poly(points: Array[Vector2], color: Color) -> void:
	draw_colored_polygon(PackedVector2Array(points), color)

func _prism(center: Vector2, width: float, depth: float, height: float, top: Color, left: Color, right: Color) -> void:
	var l := center + Vector2(-width, 0)
	var t := center + Vector2(0, -depth * 0.5)
	var r := center + Vector2(width, 0)
	var b := center + Vector2(0, depth * 0.5)
	var drop := Vector2(0, height)
	_poly([l, b, b + drop, l + drop], left)
	_poly([r, b, b + drop, r + drop], right)
	_poly([l, t, r, b], top)
