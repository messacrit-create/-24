extends Node2D

const BACKGROUND: Texture2D = preload("res://assets/pharmacy_background.png")

func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var furniture := StaticBody2D.new()
	furniture.name = "FurnitureCollision"
	add_child(furniture)
	_add_obstacle(furniture, Rect2(0, 0, 1280, 218))
	_add_obstacle(furniture, Rect2(42, 220, 488, 225))
	_add_obstacle(furniture, Rect2(642, 385, 510, 145))
	_add_obstacle(furniture, Rect2(1095, 190, 155, 255))

func _add_obstacle(parent: StaticBody2D, bounds: Rect2) -> void:
	var collision := CollisionShape2D.new()
	var shape := RectangleShape2D.new()
	shape.size = bounds.size
	collision.shape = shape
	collision.position = bounds.position + bounds.size * 0.5
	parent.add_child(collision)

func _draw() -> void:
	draw_texture_rect(BACKGROUND, Rect2(0, 0, 1280, 720), false)
