extends CharacterBody2D

@export var speed: float = 190.0
var facing := Vector2.DOWN

func _physics_process(_delta: float) -> void:
	var direction := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	if direction.length() > 0.05:
		facing = direction.normalized()
	velocity = direction * speed
	move_and_slide()
	queue_redraw()

func _draw() -> void:
	# Hand-drawn pixel-art placeholder silhouette; final sprite sheets replace this in the art pass.
	draw_ellipse(Vector2(0, 13), Vector2(10, 4), Color(0.015, 0.018, 0.02, 0.55))
	draw_rect(Rect2(-7, -13, 14, 23), Color("#29343a"))
	draw_rect(Rect2(-6, -18, 12, 10), Color("#c2a184"))
	draw_rect(Rect2(-7, -20, 14, 5), Color("#171c20"))
	draw_rect(Rect2(-5, -4, 4, 12), Color("#4b3430"))
	draw_rect(Rect2(1, -4, 4, 12), Color("#4b3430"))
	draw_rect(Rect2(-6, -15, 3, 3), Color("#20272a"))
