extends Node2D

const DANIIL_TEXTURE: Texture2D = preload("res://assets/daniil.png")

const DISTRICTS := [
	{"id":"center","name":"ЦЕНТР","unlock":0,"tint":"#455747","spawn":[470,410],"description":"Аптека, продуктовый, остановка и старый клуб."},
	{"id":"residential","name":"ЖИЛМАССИВ","unlock":1,"tint":"#4d584b","spawn":[370,320],"description":"Панельные дворы, квартира Ларисы и отделение милиции."},
	{"id":"industrial","name":"ПРОМЗОНА","unlock":4,"tint":"#514b40","spawn":[300,240],"description":"Котельная, автопарк и гаражный кооператив."},
	{"id":"hospital","name":"БОЛЬНИЧНЫЙ ГОРОДОК","unlock":6,"tint":"#465552","spawn":[500,230],"description":"Больница №13, морг и закрытый архив."},
	{"id":"outskirts","name":"ОКРАИНА","unlock":8,"tint":"#3f5147","spawn":[700,370],"description":"Старая автостанция, лесополоса и насосная."},
	{"id":"otherworld","name":"ВТОРОЙ ЮБИЛЕЙНЫЙ","unlock":12,"tint":"#37354b","spawn":[470,250],"description":"Зеркальная площадь и отражённые здания города."}
]

const QUESTS := [
	"Записка на полях",
	"Чужое время",
	"Голоса за стеной",
	"Последний рейс",
	"Знак на старой фотографии",
	"Провод под землёй",
	"Дело №13",
	"Палата без пациента",
	"Пустая строка",
	"Чёрный архив",
	"Фотография второго города",
	"Найти Ларису",
	"Город наоборот",
	"Аптека без людей",
	"Якорь больницы №13",
	"Последняя дверь"
]

const QUEST_TEXT := [
	"Осмотри аптечную книгу и найди записку, которую Лариса спрятала перед исчезновением.",
	"Проверь чек в продуктовом и поговори с Ниной о ночной покупке.",
	"Найди квартиру Ларисы и узнай, чей голос звучал на диктофоне.",
	"Сверь расписание автобуса с ведомостью ночного рейса.",
	"Попроси Семёна объяснить знак на фотографии старого клуба.",
	"Доберись до котельной и выясни, куда уходит резервный кабель.",
	"Поговори с Кравцовым и получи копию закрытого дела.",
	"Войди в больницу №13 и найди запись о ночном поступлении.",
	"Проверь морг: выясни, почему тело Ларисы не зарегистрировано.",
	"Открой нижний уровень архива и прочитай документы об эксперименте.",
	"Прояви плёнку в гараже Ларисы и найди место последнего перехода.",
	"Доберись до насосной станции. Лариса может быть там.",
	"Перейди во второй Юбилейный и изучи зеркальную площадь.",
	"Осмотри отражённую аптеку и узнай, откуда появился второй город.",
	"Найди схему якоря в отражённой больнице №13.",
	"Вернись к механизму и выбери, какую сторону спасти."
]

const PLACES := [
	{"id":"pharmacy","district":"center","name":"АПТЕКА №24","pos":[470,340],"stage":0,"clue":"letter","title":"Записка Ларисы","text":"Под старой аптечной книгой лежит сложенная вчетверо записка: «Не ищи меня в морге. Смотри, кто получает ночные поставки. И не верь голосу за дверью». На полке — журнал поставок с вырванной страницей.","item":"Записка Ларисы","rooms":["Торговый зал","Подсобка","Комната хранения"],"desc":"Зелёный крест над дверью мерцает. В подсобке до сих пор пахнет лекарствами и мокрым картоном."},
	{"id":"shop","district":"center","name":"ПРОДУКТОВЫЙ","pos":[760,255],"stage":1,"clue":"receipt","title":"Чек с неверным временем","text":"Нина достаёт чек и кассовую ленту. Лариса купила батарейки и проявитель после закрытия магазина. На стекле витрины отражалась ещё одна женщина в таком же пальто.","item":"Чек и кассовая лента","rooms":["Торговый зал","Склад"],"desc":"Свет в продуктовом тёплый, но за прилавком Нина выглядит так, будто не спала несколько суток."},
	{"id":"busstop","district":"center","name":"АВТОСТАНЦИЯ","pos":[530,125],"stage":3,"clue":"route","title":"Ведомость ночного рейса","text":"Автобус №13 сделал незарегистрированную остановку у старой автостанции. В списке пассажиров две одинаковые фамилии, а второй билет пробит без оплаты.","item":"Ведомость ночного рейса","rooms":["Павильон расписаний"],"desc":"Табло показывает прибытие автобуса, маршрут которого отменили десять лет назад."},
	{"id":"club","district":"center","name":"СТАРЫЙ КЛУБ","pos":[160,180],"stage":4,"clue":"symbol","title":"Знак старого общества","text":"Семён снимает со стены фотографию открытия клуба. «Это не герб. Так помечали места, где граница тонкая. Больницу строили на старом фундаменте».","item":"Фотография старого клуба","seal":"Печать старого общества","rooms":["Зрительный зал","Кабинет смотрителя"],"desc":"Закрытый клуб с облупившейся вывеской. На стенах висят фотографии людей, которых никто уже не помнит."},
	{"id":"notice","district":"center","name":"ДОСКА ОБЪЯВЛЕНИЙ","pos":[330,270],"stage":0,"clue":"","title":"Объявление","text":"Среди объявлений о ремонте крыши приколота записка: «Кто видел свет в окнах котельной после 02:00 — сообщить мастеру». Внизу нарисован знак старого общества.","item":"","rooms":["Стенд объявлений"],"desc":"Объявления жильцов, долги за отопление и выцветшая схема автобусных маршрутов."},

	{"id":"apartment","district":"residential","name":"КВАРТИРА ЛАРИСЫ · №17","pos":[300,175],"stage":2,"clue":"voice","title":"Голоса за стеной","text":"На диктофоне сохранилась запись: Лариса спорит с кем-то, чей голос в точности повторяет её собственный. В конце записи слышно: «Насосная. Когда часы остановятся».","item":"Диктофон и плёнка","rooms":["Прихожая","Кухня","Комната Ларисы"],"desc":"Квартира опечатана милицией. Окно кухни приоткрыто, а на подоконнике лежит свежая пыль от проявителя.","locked":1},
	{"id":"yard","district":"residential","name":"ДВОР ПАНЕЛЬНОГО ДОМА","pos":[650,330],"stage":2,"clue":"","title":"Тётя Валя","text":"«Я слышала её голос из закрытой квартиры. Потом из подъезда вышла Лариса — и одновременно за окном кто-то помахал ей рукой. Я больше не сплю с выключенным светом».","item":"","rooms":["Подъезд","Детская площадка"],"desc":"Скамейки, бельевые верёвки и окна, в которых иногда загорается свет на пустом этаже.","locked":1},
	{"id":"police","district":"residential","name":"ОТДЕЛЕНИЕ МИЛИЦИИ","pos":[780,145],"stage":6,"clue":"police","title":"Подменённый протокол","text":"Кравцов показывает копию протокола: официально Лариса уехала, но дело закрыли приказом главврача. Подпись внизу — не его.","item":"Копия протокола №13","rooms":["Приёмная","Кабинет участкового","Архив"],"desc":"В коридоре пахнет мокрыми шинелями. На доске дел №13 нет, хотя папка с таким номером лежит на столе.","locked":6},

	{"id":"boiler","district":"industrial","name":"КОТЕЛЬНАЯ №2","pos":[250,185],"stage":5,"clue":"cable","title":"Схема резервного кабеля","text":"Павел показывает кабель, уходящий под бетонный пол. Его тянули к нижнему этажу больницы и записали как ремонт вентиляции. Но вентиляция не потребляет столько электричества.","item":"Схема резервного питания","seal":"Техническая печать","rooms":["Диспетчерская","Машинный зал","Подвал"],"desc":"За железной дорогой гудит котельная. На щите есть линия, которой нет на официальной схеме.","locked":4},
	{"id":"depot","district":"industrial","name":"АВТОПАРК","pos":[670,170],"stage":3,"clue":"","title":"Автопарк","text":"В ремонтной ведомости есть автобус №13, списанный десять лет назад. Его двигатель числится работающим каждую ночь.","item":"","rooms":["Гараж","Комната механиков"],"desc":"В дальнем боксе стоит автобус с закрашенным номером маршрута.","locked":4},
	{"id":"garages","district":"industrial","name":"ГАРАЖНЫЙ КООПЕРАТИВ","pos":[510,390],"stage":10,"clue":"photo","title":"Фотография второго города","text":"На верстаке проявочный бачок и конверт «Даниилу». На плёнке — насосная станция и две фигуры Ларисы. Одна из них смотрит прямо в объектив.","item":"Проявленная фотоплёнка","rooms":["Гараж №13","Смотровая яма"],"desc":"Гараж Ларисы. Увеличитель подключён к аккумулятору, а на стене висит карта подземных коммуникаций.","locked":10},

	{"id":"hospital","district":"hospital","name":"БОЛЬНИЦА №13","pos":[500,165],"stage":7,"clue":"hospital-log","title":"Журнал приёма больницы","text":"Доктор Белова подтверждает: Лариса пришла сама, чтобы остановить эксперимент. Её перевели вниз, в архивный этаж. Для доступа нужны три печати.","item":"Журнал приёма","seal":"Медицинская печать","rooms":["Регистратура","Терапевтическое отделение","Кабинет дежурного врача"],"desc":"Корпус встречает запахом хлорки и закрытыми дверями. На стенде дежурств фамилия Ларисы вписана поверх чужой.","locked":7},
	{"id":"morgue","district":"hospital","name":"ПАТОЛОГОАНАТОМИЧЕСКИЙ КОРПУС","pos":[210,350],"stage":8,"clue":"morgue","title":"Пустая строка морга","text":"Холодильная камера пуста. В журнале одна строка вырезана лезвием. На копии под косым светом проступает штамп «Перевод: нижний уровень». Тела Ларисы здесь не было.","item":"Журнал морга","rooms":["Холодный коридор","Архив морга"],"desc":"В холодильной камере нет тела, но на полу остался след от тяжёлого контейнера.","locked":8},
	{"id":"archive","district":"hospital","name":"ЗАКРЫТЫЙ АРХИВ","pos":[780,350],"stage":9,"clue":"archive","title":"Чёрный архив","text":"Папки описывают эксперимент «Зеркало»: больница удерживала копии людей в соседнем пространстве. Лариса обнаружила, что копии учатся выходить наружу, и заперла проход изнутри.","item":"Дело «Чёрный архив»","rooms":["Читальный зал","Хранилище","Нижний уровень"],"desc":"За стеной архива скрыт служебный этаж, отсутствующий на плане больницы.","locked":9},

	{"id":"station","district":"outskirts","name":"СТАРАЯ АВТОСТАНЦИЯ","pos":[250,185],"stage":3,"clue":"","title":"Старая автостанция","text":"На табло маршрут №13 отмечен как действующий. В диспетчерской лежит копия ведомости с двумя одинаковыми фамилиями.","item":"Копия ведомости","rooms":["Зал ожидания","Диспетчерская"],"desc":"Последний автобус уходит после полуночи, хотя маршрут давно отменён.","locked":8},
	{"id":"pump","district":"outskirts","name":"НАСОСНАЯ СТАНЦИЯ","pos":[700,310],"stage":11,"clue":"truth","title":"Письмо Ларисы","text":"В насосной лежит письмо: «Даниил, я жива, но держу дверь закрытой. Не пытайся заменить меня. Найди три печати и реши, что важнее: вернуть меня любой ценой или не дать второму городу выйти наружу».","item":"Письмо Ларисы","rooms":["Машинный зал","Подземная камера"],"desc":"Заброшенная насосная у лесополосы. Из-под бетонного пола доносится гул, похожий на сердцебиение.","locked":11},

	{"id":"mirror-square","district":"otherworld","name":"ЗЕРКАЛЬНАЯ ПЛОЩАДЬ","pos":[470,175],"stage":12,"clue":"echo","title":"Площадь без теней","text":"Фонари освещают площадь снизу вверх. В луже отражается не Даниил, а человек в аптечном халате. Отражения появились раньше оригиналов.","item":"Мокрая фотография города","rooms":["Площадь","Подземный переход"],"desc":"Тени движутся отдельно от людей, а свет фонарей падает вверх.","locked":12},
	{"id":"duplicate-pharmacy","district":"otherworld","name":"АПТЕКА №24 · ОТРАЖЕНИЕ","pos":[220,350],"stage":13,"clue":"origin","title":"Аптечная книга второго города","text":"На полках стоят пустые банки с именами жителей. Первая запись в книге датирована за три дня до открытия настоящей аптеки. Эксперимент не создал этот мир — он нашёл к нему дверь.","item":"Аптечная книга отражения","rooms":["Торговый зал","Подсобка","Холодная комната"],"desc":"Витрина цела, но внутри нет лекарств. На полках — пустые банки с именами жителей.","locked":13},
	{"id":"echo-hospital","district":"otherworld","name":"КОРПУС №13 · ОТРАЖЕНИЕ","pos":[740,350],"stage":14,"clue":"anchor","title":"Якорь больницы №13","text":"В палате без номера найдена схема якоря. Три печати задают не силу прохода, а направление памяти: что останется по эту сторону, а что будет забыто.","item":"Схема якоря","rooms":["Регистратура","Палата без номера","Зал якоря"],"desc":"Больница построена без окон. На стенах висят таблички с датами, которые ещё не наступили.","locked":14},
	{"id":"boundary-chamber","district":"otherworld","name":"ЗАЛ ГРАНИЦЫ","pos":[470,500],"stage":15,"clue":"","title":"Последняя дверь","text":"Механизм ждёт окончательного решения. На пульте три гнезда печатей и две отметки: «память» и «тишина».","item":"","rooms":["Кольцо отражений","Пульт управления"],"desc":"В центре зала стоит механизм, соединяющий две версии Юбилейного.","locked":15}
]

const RESIDENTS := [
	{"id":"nina","district":"center","name":"Нина","pos":[690,335],"from":7,"to":20,"stage":1,"clue":"receipt","secret":"Лариса купила батарейки и фотопроявитель после закрытия магазина. У витрины стояла женщина в таком же пальто.","color":"#9c4c48"},
	{"id":"misha","district":"center","name":"Миша","pos":[520,165],"from":6,"to":23,"stage":3,"clue":"route","secret":"Он отвёз Ларису к старой автостанции, но в зеркале видел двух пассажиров.","color":"#596e56"},
	{"id":"semyon","district":"center","name":"Семён","pos":[130,235],"from":9,"to":18,"stage":4,"clue":"symbol","secret":"Знак на фотографии клуба — метка старого общества, которое строило больничный корпус до войны.","color":"#75608b"},
	{"id":"valya","district":"residential","name":"Тётя Валя","pos":[370,360],"from":8,"to":21,"stage":2,"clue":"voice","secret":"В ту ночь Лариса разговаривала с собственным голосом. Второй собеседник знал то, чего не мог знать посторонний.","color":"#9a8055"},
	{"id":"kravtsov","district":"residential","name":"Кравцов","pos":[760,230],"from":8,"to":18,"stage":6,"clue":"police","secret":"Дело Ларисы закрыли по распоряжению сверху. В папке осталась копия протокола с чужой подписью.","color":"#6e7c91"},
	{"id":"pavel","district":"industrial","name":"Павел","pos":[300,360],"from":7,"to":19,"stage":5,"clue":"cable","secret":"Он подключал резервный кабель к больничному корпусу, которого нет на генеральном плане.","color":"#4d6c85"},
	{"id":"doctor","district":"hospital","name":"Доктор Белова","pos":[550,255],"from":8,"to":20,"stage":7,"clue":"hospital-log","secret":"Лариса пришла в больницу добровольно, чтобы остановить повторение эксперимента. Её держали не в палате.","color":"#a6b8ad"},
	{"id":"reflection","district":"otherworld","name":"Отражение Ларисы","pos":[520,275],"from":0,"to":24,"stage":12,"clue":"","secret":"«Я не украла её жизнь. Я родилась из каждого раза, когда она смотрела в зеркало и боялась вернуться домой».","color":"#8877a9"}
]

var current_district := "center"
var player_pos := Vector2(470, 410)
var minute_accumulator := 0.0
var step_cooldown := 0.0
var stage := 0
var day := 1
var minute := 8 * 60
var money := 35
var energy := 100.0
var clues: Array = []
var items: Array = []
var visited: Array = []
var trust: Dictionary = {}
var inside_place: Dictionary = {}
var nearest: Dictionary = {}
var modal := ""
var notice := "Даниил приехал в Юбилейный. Найди аптеку №24."
var notice_timer := 0.0
var ending := ""

var header_label: Label
var quest_label: Label
var stats_label: Label
var prompt_label: Label
var notice_label: Label
var map_panel: ColorRect
var journal_panel: ColorRect
var inventory_panel: ColorRect
var interior_panel: ColorRect
var dialogue_panel: ColorRect
var ending_panel: ColorRect
var interior_title: Label
var interior_text: Label
var dialogue_title: Label
var dialogue_text: Label
var journal_text: Label
var inventory_text: Label

func _ready() -> void:
	_load_save()
	_build_ui()
	_refresh_ui()
	queue_redraw()

func _process(delta: float) -> void:
	if modal == "":
		var input_dir := Input.get_vector("move_left", "move_right", "move_up", "move_down")
		step_cooldown = maxf(0.0, step_cooldown - delta)
		if input_dir.length() > 0.05:
			var direction := Vector2(input_dir.x - input_dir.y, (input_dir.x + input_dir.y) * 0.5).normalized()
			player_pos += direction * 185.0 * delta
			if step_cooldown <= 0.0:
				AudioManager.play_step()
				step_cooldown = 0.42
			player_pos.x = clampf(player_pos.x, 100.0, 1180.0)
			player_pos.y = clampf(player_pos.y, 100.0, 630.0)
			energy = maxf(0.0, energy - delta * 0.035)
		minute_accumulator += delta * 60.0
		if minute_accumulator >= 1.0:
			var elapsed_minutes := floori(minute_accumulator)
			minute_accumulator -= float(elapsed_minutes)
			minute += elapsed_minutes
			if minute >= 1440:
				minute -= 1440
				day += 1
				energy = minf(100.0, energy + 10.0)
	notice_timer = maxf(0.0, notice_timer - delta)
	_find_nearest()
	_refresh_ui()
	queue_redraw()

func _unhandled_input(event: InputEvent) -> void:
	if not (event is InputEventKey) or not event.pressed or event.echo:
		return
	match event.keycode:
		KEY_E:
			if modal == "interior":
				_inspect_inside()
			elif modal == "":
				_interact()
		KEY_M:
			_toggle_modal("map")
		KEY_J:
			_toggle_modal("journal")
		KEY_I:
			_toggle_modal("inventory")
		KEY_H:
			minute = (minute + 360) % 1440
			day += 1 if minute < 360 else 0
			energy = minf(100.0, energy + 55.0)
			_set_notice("Даниил отдохнул. Прошло шесть часов, силы восстановлены.")
			_save()
		KEY_ESCAPE:
			if modal != "":
				_close_modal()
			else:
				get_tree().change_scene_to_file("res://scenes/menu.tscn")

func _toggle_modal(which: String) -> void:
	if modal == which:
		_close_modal()
		return
	_close_modal()
	modal = which
	match which:
		"map": map_panel.visible = true
		"journal": journal_panel.visible = true
		"inventory": inventory_panel.visible = true
	_refresh_ui()

func _close_modal() -> void:
	modal = ""
	map_panel.visible = false
	journal_panel.visible = false
	inventory_panel.visible = false
	interior_panel.visible = false
	dialogue_panel.visible = false
	ending_panel.visible = false
	inside_place.clear()

func _build_ui() -> void:
	var hud := CanvasLayer.new()
	add_child(hud)

	var header := ColorRect.new()
	header.position = Vector2(16, 14)
	header.size = Vector2(520, 82)
	header.color = Color(0.025, 0.04, 0.035, 0.93)
	hud.add_child(header)
	header_label = _label(header, Vector2(16, 10), Vector2(485, 25), 16, Color("#c7d4a7"))
	quest_label = _label(header, Vector2(16, 39), Vector2(485, 34), 13, Color("#e0d4b8"))

	var stats := ColorRect.new()
	stats.position = Vector2(930, 14)
	stats.size = Vector2(330, 82)
	stats.color = Color(0.025, 0.04, 0.035, 0.93)
	hud.add_child(stats)
	stats_label = _label(stats, Vector2(12, 12), Vector2(306, 60), 13, Color("#b5c09f"))

	prompt_label = Label.new()
	prompt_label.position = Vector2(430, 555)
	prompt_label.size = Vector2(420, 30)
	prompt_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	prompt_label.add_theme_color_override("font_color", Color("#e5c88f"))
	prompt_label.add_theme_font_size_override("font_size", 17)
	hud.add_child(prompt_label)

	notice_label = Label.new()
	notice_label.position = Vector2(230, 635)
	notice_label.size = Vector2(820, 42)
	notice_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	notice_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	notice_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	notice_label.add_theme_color_override("font_color", Color("#e0d4b8"))
	notice_label.add_theme_font_size_override("font_size", 14)
	hud.add_child(notice_label)

	map_panel = _make_panel(hud, Vector2(300, 150), Vector2(680, 420), "КАРТА ЮБИЛЕЙНОГО")
	journal_panel = _make_panel(hud, Vector2(280, 125), Vector2(720, 470), "ДЕЛО ЛАРИСЫ · ЖУРНАЛ УЛИК")
	inventory_panel = _make_panel(hud, Vector2(350, 160), Vector2(580, 400), "РЮКЗАК ДАНИИЛА")
	interior_panel = _make_panel(hud, Vector2(300, 145), Vector2(680, 430), "ОСМОТР ПОМЕЩЕНИЯ")
	dialogue_panel = _make_panel(hud, Vector2(270, 165), Vector2(740, 360), "ДИАЛОГ")
	ending_panel = _make_panel(hud, Vector2(240, 130), Vector2(800, 470), "ПОСЛЕДНЯЯ ДВЕРЬ")

	journal_text = _label(journal_panel, Vector2(22, 58), Vector2(675, 345), 14, Color("#e1d5b9"))
	inventory_text = _label(inventory_panel, Vector2(22, 58), Vector2(535, 280), 14, Color("#e1d5b9"))
	interior_title = _label(interior_panel, Vector2(22, 54), Vector2(635, 32), 16, Color("#d5c7a6"))
	interior_text = _label(interior_panel, Vector2(22, 94), Vector2(635, 250), 14, Color("#e1d5b9"))
	dialogue_title = _label(dialogue_panel, Vector2(22, 54), Vector2(690, 30), 16, Color("#d5c7a6"))
	dialogue_text = _label(dialogue_panel, Vector2(22, 92), Vector2(690, 210), 15, Color("#e1d5b9"))

	_add_button(map_panel, "ЦЕНТР", Vector2(22, 65), Vector2(190, 42), func(): _travel("center"))
	_add_button(map_panel, "ЖИЛМАССИВ", Vector2(238, 65), Vector2(190, 42), func(): _travel("residential"))
	_add_button(map_panel, "ПРОМЗОНА", Vector2(454, 65), Vector2(190, 42), func(): _travel("industrial"))
	_add_button(map_panel, "БОЛЬНИЦА №13", Vector2(22, 125), Vector2(190, 42), func(): _travel("hospital"))
	_add_button(map_panel, "ОКРАИНА", Vector2(238, 125), Vector2(190, 42), func(): _travel("outskirts"))
	_add_button(map_panel, "ВТОРОЙ ЮБИЛЕЙНЫЙ", Vector2(454, 125), Vector2(190, 42), func(): _travel("otherworld"))
	_add_button(map_panel, "ЗАКРЫТЬ · M", Vector2(238, 345), Vector2(190, 42), func(): _close_modal())
	_add_button(journal_panel, "ЗАКРЫТЬ · J", Vector2(260, 410), Vector2(190, 40), func(): _close_modal())
	_add_button(inventory_panel, "ЗАКРЫТЬ · I", Vector2(190, 330), Vector2(190, 40), func(): _close_modal())
	_add_button(interior_panel, "ОСМОТРЕТЬ · E", Vector2(160, 365), Vector2(180, 40), func(): _inspect_inside())
	_add_button(interior_panel, "ВЫЙТИ", Vector2(370, 365), Vector2(180, 40), func(): _close_modal())
	_add_button(dialogue_panel, "ПРОДОЛЖИТЬ", Vector2(270, 295), Vector2(190, 40), func(): _close_modal())
	_add_button(ending_panel, "ЗАПЕЧАТАТЬ ПРОХОД", Vector2(35, 360), Vector2(210, 48), func(): _choose_ending("sealed"))
	_add_button(ending_panel, "ВЕРНУТЬ ЛАРИСУ", Vector2(285, 360), Vector2(210, 48), func(): _choose_ending("rescue"))
	_add_button(ending_panel, "ОСТАТЬСЯ ПО ТУ СТОРОНУ", Vector2(535, 360), Vector2(220, 48), func(): _choose_ending("crossed"))

	for panel in [map_panel, journal_panel, inventory_panel, interior_panel, dialogue_panel, ending_panel]:
		panel.visible = false

func _label(parent: Control, pos: Vector2, dimensions: Vector2, font_size: int, color: Color) -> Label:
	var label := Label.new()
	label.position = pos
	label.size = dimensions
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	label.add_theme_font_size_override("font_size", font_size)
	label.add_theme_color_override("font_color", color)
	parent.add_child(label)
	return label

func _make_panel(parent: Node, pos: Vector2, dimensions: Vector2, heading: String) -> ColorRect:
	var panel := ColorRect.new()
	panel.position = pos
	panel.size = dimensions
	panel.color = Color(0.035, 0.05, 0.045, 0.98)
	parent.add_child(panel)
	var title := Label.new()
	title.position = Vector2(22, 16)
	title.size = Vector2(dimensions.x - 44, 28)
	title.text = heading
	title.add_theme_color_override("font_color", Color("#c7d4a7"))
	title.add_theme_font_size_override("font_size", 17)
	panel.add_child(title)
	return panel

func _add_button(parent: Control, caption: String, pos: Vector2, dimensions: Vector2, action: Callable) -> void:
	var button := Button.new()
	button.position = pos
	button.size = dimensions
	button.text = caption
	button.add_theme_font_size_override("font_size", 12)
	button.add_theme_color_override("font_color", Color("#e1d5b9"))
	var style := StyleBoxFlat.new()
	style.bg_color = Color("#34413a")
	style.border_color = Color("#78846a")
	style.set_border_width_all(1)
	style.set_content_margin_all(4)
	button.add_theme_stylebox_override("normal", style)
	button.pressed.connect(action)
	parent.add_child(button)

func _find_nearest() -> void:
	nearest.clear()
	var best := 82.0
	for p in PLACES:
		if p.district != current_district:
			continue
		var distance := player_pos.distance_to(Vector2(p.pos[0], p.pos[1]))
		if distance < best:
			best = distance
			nearest = {"kind":"place","id":p.id,"name":p.name,"distance":distance}
	var hour := floori(float(minute) / 60.0)
	for n in RESIDENTS:
		if n.district != current_district or hour < n.from or hour >= n.to:
			continue
		var distance := player_pos.distance_to(Vector2(n.pos[0], n.pos[1]))
		if distance < best:
			best = distance
			nearest = {"kind":"resident","id":n.id,"name":n.name,"distance":distance}

func _interact() -> void:
	if nearest.is_empty():
		_set_notice("Подойди ближе к зданию или человеку.")
		return
	if nearest.kind == "place":
		for p in PLACES:
			if p.id == nearest.id:
				_open_place(p)
				return
	else:
		for n in RESIDENTS:
			if n.id == nearest.id:
				_talk_to(n)
				return

func _open_place(place: Dictionary) -> void:
	var required_stage := maxi(int(place.get("locked", 0)), int(place.get("stage", 0)))
	if required_stage > stage:
		_show_dialog(place.name, "Дверь заперта. Сначала продвинь расследование: «%s»." % QUESTS[clampi(required_stage - 1, 0, QUESTS.size() - 1)])
		return
	if place.id == "pump" and stage < 11:
		_show_dialog(place.name, "Дверь не поддаётся. Сначала прояви плёнку в гараже и прочитай письмо из Чёрного архива.")
		return
	inside_place = place.duplicate(true)
	modal = "interior"
	interior_panel.visible = true
	interior_title.text = place.name + " · " + str(place.rooms[0])
	interior_text.text = place.desc + "\n\nПомещения: " + " · ".join(place.rooms) + "\n\nНажми E или «ОСМОТРЕТЬ», чтобы внимательно изучить место."
	_refresh_ui()

func _inspect_inside() -> void:
	if inside_place.is_empty():
		return
	if inside_place.id == "boundary-chamber":
		if stage < 15:
			_show_dialog("Зал границы", "Сначала изучи три отражения и найди схему якоря.")
		else:
			_close_modal()
			ending_panel.visible = true
			modal = "ending"
			_set_notice("Последний выбор изменит судьбу Юбилейного.")
		return
	if inside_place.id == "pump":
		var seals := ["Медицинская печать","Техническая печать","Печать старого общества"]
		var missing: Array[String] = []
		for seal in seals:
			if not items.has(seal):
				missing.append(seal)
		if not missing.is_empty():
			_show_dialog("Три печати", "Механизм не откроется без трёх печатей. Не хватает: " + ", ".join(missing) + ".")
			return
	if inside_place.stage == stage and inside_place.clue != "" and not clues.has(inside_place.clue):
		_add_clue(inside_place)
		return
	if inside_place.id == "pump" and stage >= 11:
		_show_dialog("Насосная · дверь в другой город", "За механизмом открывается проход. Лариса просит не торопиться с решением: сначала нужно понять, что именно живёт по ту сторону. Открой карту и перейди во второй Юбилейный.")
		return
	_show_dialog(inside_place.name, "Ты уже тщательно осмотрел это место. Новых следов пока нет.\n\n" + inside_place.desc)

func _add_clue(place: Dictionary) -> void:
	var clue_id := str(place.clue)
	if clue_id == "" or clues.has(clue_id):
		_show_dialog(place.name, "Здесь больше нет новых улик.")
		return
	clues.append(clue_id)
	AudioManager.play_confirm()
	var item := str(place.get("item", ""))
	if item != "" and not items.has(item):
		items.append(item)
	var seal := str(place.get("seal", ""))
	if seal != "" and not items.has(seal):
		items.append(seal)
	stage = maxi(stage, int(place.get("stage", stage)) + 1)
	visited.append(str(place.get("id", "")))
	_save()
	_close_modal()
	_show_dialog(str(place.get("title", place.get("name", "Новая улика"))), str(place.get("text", "")))
	_set_notice("НОВАЯ УЛИКА: %s" % str(place.get("title", "Неизвестная улика")))

func _talk_to(resident: Dictionary) -> void:
	AudioManager.play_ui()
	var id := str(resident.id)
	var current_trust := int(trust.get(id, 0))
	var body := str(resident.secret)
	if int(resident.stage) == stage and str(resident.clue) != "" and not clues.has(str(resident.clue)):
		clues.append(str(resident.clue))
		stage = maxi(stage, int(resident.stage) + 1)
		trust[id] = mini(3, current_trust + 1)
		_save()
		_set_notice("Новая улика от жителя: %s" % resident.name)
	else:
		trust[id] = mini(3, current_trust + 1)
	_save()
	_show_dialog(str(resident.name), body)

func _travel(id: String) -> void:
	var district: Dictionary = {}
	for d in DISTRICTS:
		if d.id == id:
			district = d
			break
	if district.is_empty():
		return
	if stage < int(district.unlock):
		_set_notice("Район пока закрыт. Продвинь расследование: %s." % QUESTS[clampi(int(district.unlock) - 1, 0, QUESTS.size() - 1)])
		return
	if id == "otherworld":
		for seal in ["Медицинская печать","Техническая печать","Печать старого общества"]:
			if not items.has(seal):
				_set_notice("Во второй город не попасть. Не найдена: %s." % seal)
				return
	current_district = id
	AudioManager.play_ui()
	player_pos = Vector2(district.spawn[0], district.spawn[1])
	minute = (minute + 20) % 1440
	energy = maxf(0.0, energy - 3.0)
	_close_modal()
	_save()
	_set_notice("Ты приехал: %s. %s" % [district.name, district.description])

func _choose_ending(id: String) -> void:
	ending = id
	stage = 16
	AudioManager.play_confirm()
	var title := ""
	var body := ""
	match id:
		"sealed":
			title = "ФИНАЛ · ТИХИЙ ГОРОД"
			body = "Даниил устанавливает три печати. Проход схлопывается, а больничные корпуса впервые за много лет остаются тёмными. Лариса возвращается домой. В городе больше не появляется второе отражение."
		"rescue":
			title = "ФИНАЛ · ВОЗВРАЩЕНИЕ"
			body = "Даниил и Лариса отключают насосы вручную. Коридор рушится за их спинами. Они выбираются наружу на рассвете; второй город остаётся по ту сторону."
		_:
			title = "ФИНАЛ · ПО ТУ СТОРОНУ"
			body = "Даниил занимает место Ларисы у механизма, чтобы она смогла выйти. Дверь закрывается. В окне аптеки №24 теперь иногда виден Даниил — по ту сторону стекла."
	_save()
	ending_panel.visible = false
	modal = ""
	_show_dialog(title, body)

func _show_dialog(title: String, body: String) -> void:
	interior_panel.visible = false
	ending_panel.visible = false
	dialogue_title.text = title
	dialogue_text.text = body
	dialogue_panel.visible = true
	modal = "dialogue"

func _set_notice(text: String) -> void:
	notice = text
	notice_timer = 5.0

func _refresh_ui() -> void:
	var district_name := current_district
	for d in DISTRICTS:
		if d.id == current_district:
			district_name = d.name
			break
	header_label.text = "ЮБИЛЕЙНЫЙ  ·  ДАНИИЛ  ·  ДЕНЬ %d  ·  %s" % [day, _time_text()]
	var quest_name: String = "ФИНАЛ" if stage >= 16 else str(QUESTS[clampi(stage, 0, QUESTS.size() - 1)])
	var quest_body: String = "Расследование завершено." if stage >= 16 else str(QUEST_TEXT[clampi(stage, 0, QUEST_TEXT.size() - 1)])
	quest_label.text = "%s  /  %s\n%s" % [district_name, quest_name, quest_body]
	stats_label.text = "%s\n₽ %d    ЭНЕРГИЯ %d%%\nУЛИКИ %d/15    ПРЕДМЕТЫ %d" % [district_name, money, roundi(energy), clues.size(), items.size()]
	prompt_label.text = "E  —  %s" % nearest.name if not nearest.is_empty() and modal == "" else "WASD — движение · M — карта · J — улики · I — рюкзак · E — осмотр · H — отдых"
	notice_label.text = notice

	var clue_lines := "СОБРАННЫЕ УЛИКИ\n"
	if clues.is_empty():
		clue_lines += "Пока нет ни одной улики."
	else:
		for clue_id in clues:
			for p in PLACES:
				if p.clue == clue_id:
					clue_lines += "• %s\n" % p.title
					break
	journal_text.text = clue_lines + "\nТЕКУЩАЯ ЗАДАЧА\n" + quest_body
	inventory_text.text = "ПРЕДМЕТЫ В РЮКЗАКЕ\n" + ("\n".join(items) if not items.is_empty() else "Пока пусто.") + "\n\nДЕНЬГИ: ₽%d\nЭНЕРГИЯ: %d%%" % [money, roundi(energy)]

func _time_text() -> String:
	return "%02d:%02d" % [floori(float(minute) / 60.0), minute % 60]

func _load_save() -> void:
	var cfg := ConfigFile.new()
	if cfg.load("user://night_pharmacy_story.cfg") != OK:
		return
	stage = int(cfg.get_value("story", "stage", 0))
	day = int(cfg.get_value("story", "day", 1))
	minute = int(cfg.get_value("story", "minute", 480))
	money = int(cfg.get_value("story", "money", 35))
	energy = float(cfg.get_value("story", "energy", 100.0))
	current_district = str(cfg.get_value("story", "district", "center"))
	player_pos = Vector2(float(cfg.get_value("story", "player_x", 470.0)), float(cfg.get_value("story", "player_y", 410.0)))
	var district_valid := false
	for d in DISTRICTS:
		if d.id == current_district:
			district_valid = true
	if not district_valid:
		current_district = "center"
	clues = cfg.get_value("story", "clues", [])
	items = cfg.get_value("story", "items", [])
	visited = cfg.get_value("story", "visited", [])
	trust = cfg.get_value("story", "trust", {})
	ending = str(cfg.get_value("story", "ending", ""))

func _save() -> void:
	var cfg := ConfigFile.new()
	cfg.set_value("story", "stage", stage)
	cfg.set_value("story", "day", day)
	cfg.set_value("story", "minute", minute)
	cfg.set_value("story", "money", money)
	cfg.set_value("story", "energy", energy)
	cfg.set_value("story", "district", current_district)
	cfg.set_value("story", "player_x", player_pos.x)
	cfg.set_value("story", "player_y", player_pos.y)
	cfg.set_value("story", "clues", clues)
	cfg.set_value("story", "items", items)
	cfg.set_value("story", "visited", visited)
	cfg.set_value("story", "trust", trust)
	cfg.set_value("story", "ending", ending)
	cfg.save("user://night_pharmacy_story.cfg")

func _draw() -> void:
	var tint := Color("#455747")
	if current_district == "otherworld":
		tint = Color("#37354b")
	elif current_district == "hospital":
		tint = Color("#465552")
	elif current_district == "industrial":
		tint = Color("#514b40")
	elif current_district == "outskirts":
		tint = Color("#3f5147")
	draw_rect(Rect2(0, 0, 1280, 720), tint)
	# Wet asphalt, cracked road and worn sidewalk.
	draw_rect(Rect2(0, 430, 1280, 170), Color("#343b3a"))
	draw_rect(Rect2(0, 420, 1280, 8), Color("#77786c", 0.28))
	for x in range(0, 1280, 64):
		draw_line(Vector2(x, 435), Vector2(x + 24, 435), Color("#b5a98b", 0.25), 2)
		draw_line(Vector2(x + 14, 510), Vector2(x + 50, 510), Color("#1c2423", 0.22), 2)
	# Puddles and debris.
	for p in [Vector2(145, 470), Vector2(350, 570), Vector2(820, 455), Vector2(1100, 535)]:
		draw_circle(p, 18, Color("#73827c", 0.12))
		draw_line(p + Vector2(-14, 0), p + Vector2(13, 1), Color("#b0bba9", 0.18), 1)
	# Building masses.
	for p in PLACES:
		if p.district != current_district:
			continue
		var pos := Vector2(p.pos[0], p.pos[1])
		var base_color := Color("#5b6258")
		if p.id == "pharmacy" or p.id == "duplicate-pharmacy":
			base_color = Color("#596a57")
		elif p.id == "hospital" or p.id == "echo-hospital":
			base_color = Color("#68756e")
		elif p.id == "club":
			base_color = Color("#66554a")
		elif p.id == "boiler":
			base_color = Color("#625448")
		var rect := Rect2(pos + Vector2(-48, -22), Vector2(96, 58))
		draw_rect(Rect2(rect.position + Vector2(4, 8), rect.size + Vector2(10, 10)), Color("#111719", 0.35))
		draw_rect(rect, base_color)
		draw_rect(Rect2(rect.position.x, rect.position.y, rect.size.x, 7), base_color.lightened(0.16))
		draw_colored_polygon(PackedVector2Array([
			rect.position + Vector2(-6, 0), rect.position + Vector2(10, -18),
			rect.position + Vector2(rect.size.x + 8, -18), rect.position + Vector2(rect.size.x + 2, 0)
		]), Color("#403b35"))
		for wx in [rect.position.x + 14, rect.position.x + 56]:
			draw_rect(Rect2(wx, rect.position.y + 16, 15, 16), Color("#c1b78e", 0.48))
			draw_rect(Rect2(wx + 2, rect.position.y + 18, 11, 12), Color("#7d947d", 0.62))
		draw_rect(Rect2(pos.x - 7, rect.position.y + 34, 14, 24), Color("#282e2b"))
		draw_string(ThemeDB.fallback_font, pos + Vector2(-60, 58), p.name, HORIZONTAL_ALIGNMENT_CENTER, 120, 10, Color("#e0d6bc"))
	# Street lamps with tired sodium glow.
	for lamp in [Vector2(100, 370), Vector2(900, 395), Vector2(1160, 300)]:
		draw_line(lamp, lamp + Vector2(0, 58), Color("#252b28"), 4)
		draw_rect(Rect2(lamp.x - 7, lamp.y - 5, 14, 7), Color("#d4bb80"))
		draw_circle(lamp, 42, Color("#d4bb80", 0.055))
	# Scheduled residents.
	var hour := floori(float(minute) / 60.0)
	for n in RESIDENTS:
		if n.district == current_district and hour >= n.from and hour < n.to:
			_draw_person(Vector2(n.pos[0], n.pos[1]), Color(str(n.color)), false)
	_draw_person(player_pos, Color("#35454a"), true)
	if not nearest.is_empty() and modal == "":
		draw_arc(player_pos, 22, 0, TAU, 28, Color("#d6c18a", 0.65), 2)

func _draw_person(pos: Vector2, coat: Color, is_player: bool) -> void:
	if is_player:
		draw_texture_rect(DANIIL_TEXTURE, Rect2(pos + Vector2(-16, -36), Vector2(32, 48)), false)
		return
	draw_rect(Rect2(pos + Vector2(-9, 12), Vector2(18, 5)), Color(0.01, 0.015, 0.015, 0.5))
	draw_rect(Rect2(pos + Vector2(-8, -2), Vector2(16, 22)), coat)
	draw_rect(Rect2(pos + Vector2(-6, -15), Vector2(12, 14)), Color("#c29a7d"))
	draw_rect(Rect2(pos + Vector2(-7, -18), Vector2(14, 5)), Color("#242624"))
	draw_rect(Rect2(pos + Vector2(-5, 2), Vector2(4, 12)), Color("#4b3830"))
	draw_rect(Rect2(pos + Vector2(1, 2), Vector2(4, 12)), Color("#4b3830"))
	if is_player:
		draw_rect(Rect2(pos + Vector2(-8, -22), Vector2(16, 4)), Color("#171d1f"))
