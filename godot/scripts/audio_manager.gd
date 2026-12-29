extends Node

const SAMPLE_RATE := 22050

var ambience_player: AudioStreamPlayer
var effects_player: AudioStreamPlayer
var alarm_player: AudioStreamPlayer
var ambient_stream: AudioStreamWAV
var step_stream: AudioStreamWAV
var shutter_stream: AudioStreamWAV
var siren_stream: AudioStreamWAV
var confirm_stream: AudioStreamWAV
var error_stream: AudioStreamWAV
var ui_stream: AudioStreamWAV

func _ready() -> void:
	ambient_stream = _make_ambient()
	step_stream = _make_step()
	shutter_stream = _make_shutter()
	siren_stream = _make_siren()
	confirm_stream = _make_tone([520.0, 780.0], 0.22)
	error_stream = _make_tone([220.0, 164.0], 0.28)
	ui_stream = _make_tone([740.0], 0.075)

	ambience_player = AudioStreamPlayer.new()
	ambience_player.name = "RoomTone"
	ambience_player.stream = ambient_stream
	ambience_player.volume_db = -29.0
	add_child(ambience_player)
	ambience_player.play()

	effects_player = AudioStreamPlayer.new()
	effects_player.name = "Effects"
	effects_player.volume_db = -12.0
	add_child(effects_player)

	alarm_player = AudioStreamPlayer.new()
	alarm_player.name = "Siren"
	alarm_player.volume_db = -15.0
	add_child(alarm_player)

func play_step() -> void:
	_play_effect(step_stream, -21.0)

func play_shutter() -> void:
	_play_effect(shutter_stream, -9.0)

func play_confirm() -> void:
	_play_effect(confirm_stream, -14.0)

func play_error() -> void:
	_play_effect(error_stream, -13.0)

func play_ui() -> void:
	_play_effect(ui_stream, -20.0)

func play_siren() -> void:
	alarm_player.stop()
	alarm_player.stream = siren_stream
	alarm_player.volume_db = -15.0
	alarm_player.play()

func stop_siren() -> void:
	if alarm_player.playing:
		alarm_player.stop()

func _play_effect(stream: AudioStreamWAV, volume_db: float) -> void:
	effects_player.stop()
	effects_player.stream = stream
	effects_player.volume_db = volume_db
	effects_player.play()

func _stream_from_samples(samples: PackedByteArray, looped: bool = false) -> AudioStreamWAV:
	var stream := AudioStreamWAV.new()
	stream.format = AudioStreamWAV.FORMAT_16_BITS
	stream.mix_rate = SAMPLE_RATE
	stream.stereo = false
	stream.data = samples
	if looped:
		stream.loop_mode = AudioStreamWAV.LOOP_FORWARD
		stream.loop_begin = 0
		stream.loop_end = floori(float(samples.size()) / 2.0)
	return stream

func _make_ambient() -> AudioStreamWAV:
	var count := SAMPLE_RATE * 4
	var data := PackedByteArray()
	data.resize(count * 2)
	var noise := RandomNumberGenerator.new()
	noise.seed = 240124
	for i in range(count):
		var t := float(i) / float(SAMPLE_RATE)
		var hum := sin(TAU * 48.0 * t) * 0.20 + sin(TAU * 96.0 * t) * 0.055 + sin(TAU * 180.0 * t) * 0.018
		var flutter := sin(TAU * 0.25 * t) * 0.025
		var sample := clampf((hum + flutter + noise.randf_range(-0.012, 0.012)) * 0.23, -1.0, 1.0)
		data.encode_s16(i * 2, int(sample * 32767.0))
	return _stream_from_samples(data, true)

func _make_siren() -> AudioStreamWAV:
	var duration := 2.8
	var count := int(SAMPLE_RATE * duration)
	var data := PackedByteArray()
	data.resize(count * 2)
	for i in range(count):
		var t := float(i) / float(SAMPLE_RATE)
		var phase := TAU * (280.0 * t + 120.0 * t * t)
		var envelope := minf(1.0, t * 5.0) * minf(1.0, (duration - t) * 4.0)
		var sample := (sin(phase) * 0.30 + sin(phase * 2.0) * 0.075) * envelope
		data.encode_s16(i * 2, int(clampf(sample, -1.0, 1.0) * 32767.0))
	return _stream_from_samples(data)

func _make_shutter() -> AudioStreamWAV:
	var duration := 0.42
	var count := int(SAMPLE_RATE * duration)
	var data := PackedByteArray()
	data.resize(count * 2)
	var noise := RandomNumberGenerator.new()
	noise.seed = 13
	for i in range(count):
		var t := float(i) / float(SAMPLE_RATE)
		var envelope := exp(-11.0 * t)
		var sample := (sin(TAU * 72.0 * t) * 0.55 + noise.randf_range(-0.45, 0.45) * 0.28) * envelope
		data.encode_s16(i * 2, int(clampf(sample, -1.0, 1.0) * 32767.0))
	return _stream_from_samples(data)

func _make_step() -> AudioStreamWAV:
	var duration := 0.14
	var count := int(SAMPLE_RATE * duration)
	var data := PackedByteArray()
	data.resize(count * 2)
	var noise := RandomNumberGenerator.new()
	noise.seed = 42
	for i in range(count):
		var t := float(i) / float(SAMPLE_RATE)
		var envelope := exp(-32.0 * t)
		var sample := (sin(TAU * 105.0 * t) * 0.35 + noise.randf_range(-0.6, 0.6) * 0.35) * envelope
		data.encode_s16(i * 2, int(clampf(sample, -1.0, 1.0) * 32767.0))
	return _stream_from_samples(data)

func _make_tone(frequencies: Array, duration: float) -> AudioStreamWAV:
	var count := int(SAMPLE_RATE * duration)
	var data := PackedByteArray()
	data.resize(count * 2)
	for i in range(count):
		var t := float(i) / float(SAMPLE_RATE)
		var envelope := minf(1.0, t * 35.0) * minf(1.0, (duration - t) * 9.0)
		var sample := 0.0
		for frequency in frequencies:
			sample += sin(TAU * float(frequency) * t)
		sample = sample / float(maxi(1, frequencies.size())) * 0.22 * envelope
		data.encode_s16(i * 2, int(clampf(sample, -1.0, 1.0) * 32767.0))
	return _stream_from_samples(data)
