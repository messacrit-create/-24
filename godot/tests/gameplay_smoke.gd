extends SceneTree

func _initialize() -> void:
	call_deferred("_run_tests")

func _check(condition: bool, message: String) -> bool:
	if not condition:
		push_error(message)
		quit(1)
		return false
	return true

func _run_tests() -> void:
	var main_scene := load("res://scenes/main.tscn").instantiate()
	root.add_child(main_scene)
	await process_frame
	var manager = main_scene.shift_manager
	if not _check(manager != null, "Night-shift manager did not initialize"):
		return
	manager.start_shift("d8m", 123456)
	manager._arrive_next()
	if not _check(not manager.current.is_empty(), "Night-shift customer queue did not spawn a visitor"):
		return
	var correct_action := not bool(manager.current.get("forged", false))
	manager.decide(correct_action)
	if not _check(manager.karma == 5, "Correct prescription decision did not award five karma"):
		return
	main_scene.queue_free()
	await process_frame

	var story_scene := load("res://scenes/story.tscn").instantiate()
	root.add_child(story_scene)
	await process_frame
	if not _check(story_scene.stage == 0, "New investigation did not start at stage zero"):
		return

	var sequence: Array = []
	for place in story_scene.PLACES:
		if str(place.get("clue", "")) != "":
			sequence.append(place)
	sequence.sort_custom(func(a, b): return int(a.get("stage", 0)) < int(b.get("stage", 0)))

	for place in sequence:
		if not _check(int(place.stage) == story_scene.stage, "Unexpected clue order at %s" % str(place.id)):
			return
		if place.id == "mirror-square":
			story_scene._travel("otherworld")
		story_scene.current_district = str(place.district)
		story_scene.player_pos = Vector2(place.pos[0], place.pos[1])
		story_scene._open_place(place)
		if not _check(story_scene.modal == "interior", "Could not enter story location: %s" % str(place.id)):
			return
		story_scene._inspect_inside()
		if not _check(story_scene.stage == int(place.stage) + 1, "Clue did not advance story at %s" % str(place.id)):
			return
		if not _check(story_scene.clues.has(str(place.clue)), "Clue missing from journal at %s" % str(place.id)):
			return
		story_scene._close_modal()

	if not _check(story_scene.stage == 15, "Investigation did not reach the final chapter"):
		return
	var final_place: Dictionary = {}
	for place in story_scene.PLACES:
		if place.id == "boundary-chamber":
			final_place = place
			break
	story_scene.current_district = "otherworld"
	story_scene._open_place(final_place)
	story_scene._inspect_inside()
	if not _check(story_scene.modal == "ending", "Final choice panel did not open"):
		return
	story_scene._choose_ending("sealed")
	if not _check(story_scene.ending == "sealed" and story_scene.stage == 16, "Final ending did not save correctly"):
		return

	print("Gameplay smoke test passed: night shift, 15 clues, three seals and final ending.")
	quit(0)
