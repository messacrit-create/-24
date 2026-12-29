extends CharacterBody2D

const DANIIL_TEXTURE: Texture2D = preload("res://assets/daniil.png")

@export var speed: float = 190.0
@export var movement_bounds := Rect2(Vector2(90, 220), Vector2(1130, 440))
var facing := Vector2.DOWN
var step_cooldown := 0.0

func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST

func _physics_process(delta: float) -> void:
	step_cooldown = maxf(0.0, step_cooldown - delta)
	var input_dir := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	var direction := Vector2(input_dir.x - input_dir.y, (input_dir.x + input_dir.y) * 0.5)
	if direction.length() > 0.05:
		facing = direction.normalized()
		velocity = direction.normalized() * speed
		if step_cooldown <= 0.0:
			AudioManager.play_step()
			step_cooldown = 0.42
	else:
		velocity = Vector2.ZERO
	move_and_slide()
	global_position.x = clampf(global_position.x, movement_bounds.position.x, movement_bounds.end.x)
	global_position.y = clampf(global_position.y, movement_bounds.position.y, movement_bounds.end.y)

func _draw() -> void:
	draw_texture_rect(DANIIL_TEXTURE, Rect2(-16, -36, 32, 48), false)
