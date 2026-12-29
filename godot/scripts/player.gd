extends CharacterBody2D

@export var speed: float = 190.0
@export var movement_bounds := Rect2(Vector2(185, 170), Vector2(910, 420))
var facing := Vector2.DOWN

func _physics_process(_delta: float) -> void:
	var input_dir := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	# Convert the input axes to the screen-space axes of the isometric room.
	var direction := Vector2(input_dir.x - input_dir.y, (input_dir.x + input_dir.y) * 0.5)
	if direction.length() > 0.05:
		facing = direction.normalized()
		velocity = direction.normalized() * speed
	else:
		velocity = Vector2.ZERO
	move_and_slide()
	global_position.x = clampf(global_position.x, movement_bounds.position.x, movement_bounds.end.x)
	global_position.y = clampf(global_position.y, movement_bounds.position.y, movement_bounds.end.y)

func _draw() -> void:
	# Temporary pixel-art silhouette until final character sprite sheets are integrated.
	draw_circle(Vector2(0, 13), 8.0, Color(0.015, 0.018, 0.02, 0.55))
	draw_rect(Rect2(-7, -13, 14, 23), Color("#29343a"))
	draw_rect(Rect2(-6, -18, 12, 10), Color("#c2a184"))
	draw_rect(Rect2(-7, -20, 14, 5), Color("#171c20"))
	draw_rect(Rect2(-5, -4, 4, 12), Color("#4b3430"))
	draw_rect(Rect2(1, -4, 4, 12), Color("#4b3430"))
	draw_rect(Rect2(-6, -15, 3, 3), Color("#20272a"))
