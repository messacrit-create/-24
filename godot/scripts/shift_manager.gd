extends Node

signal state_changed

const DIFFICULTIES := {
	"d8m": {"seconds": 480.0, "customers": 8, "sirens": 2, "patience": 52.0, "label": "8 МИНУТ"},
	"d30m": {"seconds": 1800.0, "customers": 20, "sirens": 3, "patience": 78.0, "label": "30 МИНУТ"},
	"d2h": {"seconds": 7200.0, "customers": 46, "sirens": 5, "patience": 120.0, "label": "2 ЧАСА"},
	"d8h": {"seconds": 28800.0, "customers": 96, "sirens": 8, "patience": 240.0, "label": "8 ЧАСОВ"}
}

const MEDICATIONS := [
	{"id":"validol","name":"Валидол 60 мг","dose":"№20 · под язык при болях","doctors":["Вербовская","Громов"],"fake":"Валидол 240 мг · №100","reason":"Завышены дозировка и фасовка: эталон — Валидол 60 мг, №20."},
	{"id":"corvalol","name":"Корвалол, капли 25 мл","dose":"1 флакон · 20 капель на ночь","doctors":["Громов","Вербовская"],"fake":"12 флаконов · по 150 капель","reason":"Превышен допустимый объём: эталон — один флакон, 20 капель."},
	{"id":"analgin","name":"Анальгин 500 мг","dose":"№10 · по 1 таблетке при боли","doctors":["Вербовская","Корнеев"],"fake":"Анальгин 5000 мг · №90","reason":"Поддельная дозировка: эталон — Анальгин 500 мг, №10."},
	{"id":"levomycetin","name":"Левомицетин 250 мг","dose":"№20 · 4 раза в день","doctors":["Корнеев","Сафонова"],"fake":"Левомицетин 2500 мг · №80","reason":"Опасная дозировка: эталон — 250 мг, №20."},
	{"id":"coal","name":"Активированный уголь 250 мг","dose":"№30 · таблетки","doctors":["Сафонова","Вербовская"],"fake":"Раствор · 200 ампул внутривенно","reason":"Неверная лекарственная форма: уголь отпускают в таблетках."},
	{"id":"tramadol","name":"Трамадол 100 мг/мл","dose":"№5 ампул · строгий учёт","doctors":["Сафонова","Корнеев"],"fake":"Трамадол 500 мг/мл · №30","reason":"Грубая подделка строгого учёта: эталон — 100 мг/мл, №5."},
	{"id":"phenazepam","name":"Феназепам 1 мг","dose":"№10 · 1 таблетка перед сном","doctors":["Сафонова","Громов"],"fake":"Феназепам 10 мг · №50","reason":"Десятикратная дозировка: эталон — 1 мг, №10."},
	{"id":"nitro","name":"Нитроглицерин 0,5 мг","dose":"№40 · 1 таблетка под язык","doctors":["Громов","Корнеев"],"fake":"Нитроглицерин 50 мг · №200","reason":"Опасная дозировка: эталон — 0,5 мг, №40."}
]

const DOCTOR_SIGNATURES := {
	"Вербовская": "плавная подпись с длинным подчёркиванием",
	"Корнеев": "три острых пика и перекрестие на конце",
	"Сафонова": "две петли-восьмёрки и точка в конце",
	"Громов": "высокий шпиль и две параллельные черты"
}
const FIRST_NAMES := ["Николай","Виктор","Сергей","Анатолий","Геннадий","Борис","Владимир","Юрий","Валерий","Пётр","Степан","Леонид","Аркадий","Фёдор","Михаил","Григорий","Олег","Роман","Зинаида","Клавдия","Тамара","Валентина","Нина","Раиса","Людмила","Галина","Антонина","Лидия","Таисия","Вера","Зоя","Светлана","Ирина","Ольга"]
const SURNAMES := ["Гусев","Морозов","Ткачук","Зубов","Крюков","Лаптев","Сычёв","Барсуков","Шилов","Жуков","Носов","Ершов","Кротов","Рябов","Копылов","Дроздов","Савчук","Мельник","Грачёв","Быков"]
const FORGE_TYPES := ["signature","wrong_doctor","dose","rx_stamp","doc_stamp"]

var rng := RandomNumberGenerator.new()
var difficulty_id := "d8m"
var shift_seconds := 480.0
var customer_target := 8
var patience_limit := 52.0
var elapsed := 0.0
var active := false
var paused := false
var ended := false
var queue: Array[Dictionary] = []
var queue_index := 0
var current: Dictionary = {}
var current_patience := 0.0
var leaving_left := 0.0
var next_arrival := 6.0
var arrival_step := 0.0
var karma := 0
var served := 0
var caught := 0
var fakes_missed := 0
var wrong_rejections := 0
var missed := 0
var siren_times: Array[float] = []
var siren_index := 0
var siren_phase := "off"
var warning_left := 0.0
var siege_left := 0.0
var shutters_closed := false
var torn_medication := ""
var reference_open := false
var message := "Ночная смена начинается. Проверьте первый рецепт."
var message_kind := "info"

func start_shift(id: String = "d8m", seed_value: int = 0) -> void:
	difficulty_id = id if DIFFICULTIES.has(id) else "d8m"
	var cfg: Dictionary = DIFFICULTIES[difficulty_id]
	shift_seconds = cfg.seconds
	customer_target = cfg.customers
	patience_limit = cfg.patience
	rng.seed = seed_value if seed_value != 0 else int(Time.get_unix_time_from_system())
	elapsed = 0.0
	active = true
	paused = false
	ended = false
	queue.clear()
	queue_index = 0
	current.clear()
	current_patience = 0.0
	leaving_left = 0.0
	next_arrival = 6.0
	arrival_step = (shift_seconds * 0.95 - 6.0) / float(customer_target)
	karma = 0
	served = 0
	caught = 0
	fakes_missed = 0
	wrong_rejections = 0
	missed = 0
	siren_times.clear()
	siren_index = 0
	siren_phase = "off"
	warning_left = 0.0
	siege_left = 0.0
	shutters_closed = false
	reference_open = false
	torn_medication = MEDICATIONS[rng.randi_range(0, MEDICATIONS.size() - 1)].id
	_build_queue()
	_build_sirens(int(cfg.sirens))
	_set_message("22:00. В Книге провизора вырван лист: %s. Сличайте подписи и печати." % _med_name(torn_medication), "danger")
	state_changed.emit()

func _build_queue() -> void:
	var forged_count := maxi(2, roundi(float(customer_target) * rng.randf_range(0.40, 0.52)))
	var forged_flags: Array[bool] = []
	for i in range(customer_target):
		forged_flags.append(i < forged_count)
	for i in range(forged_flags.size() - 1, 0, -1):
		var j := rng.randi_range(0, i)
		var temp: bool = forged_flags[i]
		forged_flags[i] = forged_flags[j]
		forged_flags[j] = temp
	var last_med := ""
	for i in range(customer_target):
		var med: Dictionary = MEDICATIONS[rng.randi_range(0, MEDICATIONS.size() - 1)]
		var guard := 0
		while med.id == last_med and guard < 12:
			med = MEDICATIONS[rng.randi_range(0, MEDICATIONS.size() - 1)]
			guard += 1
		last_med = med.id
		var forged: bool = forged_flags[i]
		var doctor: String = med.doctors[rng.randi_range(0, med.doctors.size() - 1)]
		var signature_doctor := doctor
		var dose: String = med.dose
		var rx_stamp := "ДЛЯ РЕЦЕПТОВ"
		var doc_stamp := doctor + " · круглая личная печать"
		var forge_type := "none"
		var reason := "Рецепт подлинный. Все поля совпадают с эталоном."
		var short_reason := "подлинный рецепт"
		if forged:
			forge_type = FORGE_TYPES[rng.randi_range(0, FORGE_TYPES.size() - 1)]
			match forge_type:
				"signature":
					signature_doctor = "неразборчивый росчерк"
					reason = "Подпись не совпадает с образцом врача %s: %s." % [doctor, DOCTOR_SIGNATURES[doctor]]
					short_reason = "поддельная подпись"
				"wrong_doctor":
					var other_doctors: Array = ["Вербовская","Корнеев","Сафонова","Громов"]
					other_doctors.erase(doctor)
					signature_doctor = other_doctors[rng.randi_range(0, other_doctors.size() - 1)]
					reason = "В бланке указан %s, но расписался другой врач — %s." % [doctor, signature_doctor]
					short_reason = "подпись другого врача"
				"dose":
					if med.id == torn_medication:
						forge_type = "signature"
						signature_doctor = "неразборчивый росчерк"
						reason = "Подпись не совпадает с образцом врача %s." % doctor
						short_reason = "поддельная подпись"
					else:
						dose = med.fake
						reason = med.reason
						short_reason = "поддельная дозировка"
				"rx_stamp":
					rx_stamp = "ДЛЯ СПРАВОК"
					reason = "Штамп «ДЛЯ СПРАВОК» не разрешает отпуск лекарства. Нужен «ДЛЯ РЕЦЕПТОВ»."
					short_reason = "неверный штамп назначения"
				"doc_stamp":
					doc_stamp = "квадратная печать / чужая монограмма"
					reason = "Личная печать должна быть круглой и принадлежать врачу, указанному в рецепте."
					short_reason = "неверная личная печать"
		var first_name: String = FIRST_NAMES[rng.randi_range(0, FIRST_NAMES.size() - 1)]
		var surname: String = SURNAMES[rng.randi_range(0, SURNAMES.size() - 1)]
		var initials: Array[String] = ["А", "В", "Г", "Д", "Е", "И", "К", "Л", "М", "Н", "О", "П", "Р", "С", "Т", "Ф"]
		var patient := "%s %s.%s." % [surname, initials[rng.randi_range(0, initials.size() - 1)], initials[rng.randi_range(0, initials.size() - 1)]]
		var visitor_name := "%s %s" % [first_name, surname]
		var palette: Array[String] = ["#394b50","#57443a","#475044","#4d3e50","#6a5540","#344b5a"]
		var clothes_color: String = palette[rng.randi_range(0, palette.size() - 1)]
		var skin_palette: Array[String] = ["#c59b7a", "#a97760", "#d0a58a", "#8d604e", "#d5b39a"]
		var hair_palette: Array[String] = ["#241f1c", "#49372d", "#71614b", "#a08a69", "#343b3c"]
		var hat_palette: Array[String] = ["none", "kepka", "ushanka", "hood", "platok", "petushok"]
		var expression_palette: Array[String] = ["tired", "angry", "shifty", "wide", "dead", "smirk"]
		var hair_style_palette: Array[String] = ["short", "bald", "long", "bob", "curly"]
		var greeting: Array[String] = ["Доброй ночи. Мне бы по рецепту…","Здравствуйте. Врач сказал забрать сегодня.","Долго ещё? На улице холодно.","Тише говорите. Тут стены тонкие."]
		var line: String = greeting[rng.randi_range(0, greeting.size() - 1)]
		queue.append({
			"name": visitor_name,
			"patient": patient,
			"medication": med.name,
			"med_id": med.id,
			"dose": dose,
			"doctor": doctor,
			"signature": signature_doctor,
			"signature_sample": DOCTOR_SIGNATURES[doctor],
			"doc_stamp": doc_stamp,
			"rx_stamp": rx_stamp,
			"forged": forged,
			"forge_type": forge_type,
			"reason": reason,
			"short_reason": short_reason,
			"greeting": line,
			"clothes_color": clothes_color,
			"skin_color": skin_palette[rng.randi_range(0, skin_palette.size() - 1)],
			"hair_color": hair_palette[rng.randi_range(0, hair_palette.size() - 1)],
			"hat_type": hat_palette[rng.randi_range(0, hat_palette.size() - 1)],
			"expression": expression_palette[rng.randi_range(0, expression_palette.size() - 1)],
			"hair_type": hair_style_palette[rng.randi_range(0, hair_style_palette.size() - 1)],
			"age": ["young", "mid", "old"][rng.randi_range(0, 2)],
			"facial": ["none", "stubble", "mustache", "beard"][rng.randi_range(0, 3)],
			"glasses": rng.randf() < 0.22,
			"scar": rng.randf() < 0.12,
			"accent_color": ["#8a2a3a", "#c8b890", "#3a6a7a", "#a08030"][rng.randi_range(0, 3)],
			"patience": patience_limit
		})

func _build_sirens(count: int) -> void:
	for i in range(count):
		var t := shift_seconds * rng.randf_range(0.30, 0.80)
		siren_times.append(t)
	siren_times.sort()

func _process(delta: float) -> void:
	if not active or paused or ended:
		return
	elapsed = minf(shift_seconds, elapsed + delta)
	if not current.is_empty():
		if leaving_left > 0.0:
			leaving_left = maxf(0.0, leaving_left - delta)
			if leaving_left <= 0.0:
				current.clear()
				state_changed.emit()
		elif current_patience > 0.0:
			current_patience = maxf(0.0, current_patience - delta)
			if current_patience <= 0.0:
				missed += 1
				karma -= 5
				_resolve("Посетитель не дождался и ушёл. −5 кармы.", "bad")
	elif queue_index < queue.size() and elapsed >= next_arrival:
		_arrive_next()
	if siren_phase == "off" and siren_index < siren_times.size() and elapsed >= siren_times[siren_index]:
		siren_phase = "warning"
		warning_left = 8.0
		siren_index += 1
		_set_message("СИРЕНА! Немедленно закройте стальные ставни клавишей Q.", "danger")
	elif siren_phase == "warning":
		warning_left = maxf(0.0, warning_left - delta)
		if warning_left <= 0.0:
			if shutters_closed:
				siren_phase = "siege"
				siege_left = 30.0
				_set_message("УДАРЫ ПО СТАВНЯМ. Не открывайте их 30 секунд.", "danger")
			else:
				siren_phase = "breach"
				_finish("Ставни остались открыты. Что-то вошло с улицы.", "taken")
	elif siren_phase == "siege":
		siege_left = maxf(0.0, siege_left - delta)
		if siege_left <= 0.0:
			siren_phase = "off"
			_set_message("Сирена стихла. Ставни выдержали. Можно продолжать смену.", "good")
	if elapsed >= shift_seconds and queue_index >= queue.size() and current.is_empty():
		_finish("06:00. Вы пережили первую ночь в аптеке №24.", "dawn")
	state_changed.emit()

func _arrive_next() -> void:
	if queue_index >= queue.size():
		return
	current = queue[queue_index].duplicate(true)
	queue_index += 1
	current_patience = patience_limit
	next_arrival = 6.0 + arrival_step * float(queue_index)
	_set_message("%s подходит к окошку: «%s»" % [current.name, current.greeting], "info")

func decide(serve: bool) -> void:
	if not active or ended or current.is_empty() or leaving_left > 0.0 or reference_open:
		return
	var forged: bool = current.forged
	if not forged and serve:
		karma += 5
		served += 1
		_resolve("%s: рецепт подлинный, препарат выдан. +5 кармы." % current.name, "good")
	elif forged and not serve:
		karma += 5
		caught += 1
		_resolve("%s: подделка раскрыта. %s +5 кармы." % [current.name, current.short_reason], "good")
	elif forged and serve:
		karma -= 10
		fakes_missed += 1
		_resolve("ОШИБКА: выдали препарат по подделке. %s −10 кармы." % current.reason, "bad")
	else:
		karma -= 5
		wrong_rejections += 1
		_resolve("ОШИБКА: отказали по подлинному рецепту. %s −5 кармы." % current.reason, "bad")

func _resolve(text: String, kind: String) -> void:
	leaving_left = 2.8
	current_patience = 0.0
	_set_message(text, kind)

func toggle_shutters() -> void:
	if not active or ended:
		return
	if shutters_closed:
		if siren_phase == "siege":
			siren_phase = "breach"
			_finish("Вы подняли ставни во время осады. Оно ворвалось внутрь.", "taken")
		else:
			shutters_closed = false
			_set_message("Ставни подняты. За окном снова видна улица.", "info")
	else:
		shutters_closed = true
		if siren_phase == "warning":
			siren_phase = "siege"
			warning_left = 0.0
			siege_left = 30.0
			_set_message("Ставни закрыты. Переждите 30 секунд.", "danger")
		else:
			_set_message("Ставни закрыты.", "info")
	state_changed.emit()

func toggle_book() -> void:
	reference_open = not reference_open
	state_changed.emit()

func toggle_pause() -> void:
	paused = not paused
	_set_message("Пауза." if paused else "Ночная смена продолжается.", "info")
	state_changed.emit()

func _finish(text: String, ending_id: String) -> void:
	ended = true
	active = false
	_set_message(text, "danger" if ending_id == "taken" else "good")
	current.clear()
	state_changed.emit()

func _set_message(text: String, kind: String = "info") -> void:
	message = text
	message_kind = kind

func get_clock() -> String:
	var minutes := mini(480, maxi(0, floori((elapsed / shift_seconds) * 480.0)))
	var hour := (22 + floori(float(minutes) / 60.0)) % 24
	var minute := minutes % 60
	return "%02d:%02d" % [hour, minute]

func get_current_appearance() -> Dictionary:
	return current if not current.is_empty() else {}

func get_current_text() -> String:
	if current.is_empty():
		if ended:
			return "Смена завершена. Нажмите Esc для выхода."
		return "Ожидание посетителя…
Не отходите далеко от окошка."
	return "ПОСЕТИТЕЛЬ: %s
Пациент: %s

ПРЕПАРАТ: %s
Дозировка: %s
Врач: %s
Подпись: %s
Личная печать: %s
Штамп: %s

Осталось терпения: %d сек." % [
		current.name, current.patient, current.medication, current.dose, current.doctor,
		current.signature, current.doc_stamp, current.rx_stamp, ceili(current_patience)
	]

func get_reference_text() -> String:
	var out := "КНИГА ПРОВИЗОРА · ЭТАЛОНЫ\nЛист вырван: %s\n\n" % _med_name(torn_medication)
	out += "ВРАЧИ И ПОДПИСИ:\n"
	for doctor in DOCTOR_SIGNATURES.keys():
		out += "• %s — %s\n" % [doctor, DOCTOR_SIGNATURES[doctor]]
	out += "\nПРЕПАРАТЫ И ДОЗИРОВКИ:\n"
	for med in MEDICATIONS:
		out += "• %s — %s\n" % [med.name, "ЛИСТ ВЫРВАН" if med.id == torn_medication else med.dose]
	out += "\nПРАВИЛО: на рецепте нужны круглая личная печать врача и треугольный штамп «ДЛЯ РЕЦЕПТОВ».\n«ДЛЯ СПРАВОК» — подделка."
	return out

func get_stats_text() -> String:
	return "КАРМА: %d   ВЫДАНО: %d   ПОДДЕЛОК ПОЙМАНО: %d\nОШИБКИ: %d   ПРОПУЩЕНО: %d   ОЧЕРЕДЬ: %d/%d" % [
		karma, served, caught, fakes_missed + wrong_rejections, missed, queue_index, customer_target
	]

func get_siren_text() -> String:
	match siren_phase:
		"warning": return "СИРЕНА · ЗАКРОЙТЕ СТАВНИ (%d)" % ceili(warning_left)
		"siege": return "ОСАДА · НЕ ОТКРЫВАТЬ (%d)" % ceili(siege_left)
		"breach": return "ПРОРЫВ"
		_: return "СТАВНИ: ЗАКРЫТЫ" if shutters_closed else "СТАВНИ: ОТКРЫТЫ"

func _med_name(id: String) -> String:
	for med in MEDICATIONS:
		if med.id == id:
			return med.name
	return "неизвестно"
