import type { GuideConfig } from './config';

export const guideLanguages = [
	{ code: 'en', name: 'English', dir: 'ltr' },
	{ code: 'fa', name: 'فارسی', dir: 'rtl' },
	{ code: 'ru', name: 'Русский', dir: 'ltr' },
	{ code: 'es', name: 'Español', dir: 'ltr' },
	{ code: 'it', name: 'Italiano', dir: 'ltr' }
] as const;

type Strings = Record<string, string>;

// Use **bold** for UI labels. {name}, {host}, {n}, {total} are filled in at render time.
// Each step needs `<id>_title` and `<id>_body`.
const en: Strings = {
	title: 'Join me on Delta Chat',
	title_named: '{name} invited you to Delta Chat',
	intro: 'Follow these {total} short steps to create your profile and send a message. It takes about two minutes.',
	step: 'Step {n} of {total}',
	next: 'Next',
	back: 'Back',
	someone: 'your friend',
	broken: 'This guide link is broken or incomplete. Ask the sender for a new one.',

	install_title: 'Install Delta Chat',
	install_body: 'Get the free app for your phone.',
	open_title: 'Open Delta Chat',
	open_body: 'Find **Delta Chat** in your app list and tap it.',
	new_title: 'Start a new profile',
	new_body: 'Tap **Create New Profile**. No phone number or email address needed.',
	other_title: 'Use {host}',
	other_body: 'Tap **Use Other Server**.',
	scan_title: 'Scan the server code',
	scan_body: 'Tap **Scan Invitation Code** and scan the code shown on {host}.',
	mm_title: 'Get an account on {host}',
	mm_body: 'Open {host} in your browser and tap **Create New Account**. Then tap **Open DeltaChat**, or scan the QR code, or copy the link into Delta Chat.',
	check_title: 'Check the server',
	check_body: 'Below your name it says **Using …@{host}**. The random name before @ is normal and made for you.',
	name_title: 'Choose your name',
	name_body: 'Type the name {name} will see. You can also tap the camera to add a photo.',
	create_title: 'Create your profile',
	create_body: 'Tap **Agree & Create Profile**. Your chat list opens and your profile is ready.',
	connect_title: 'Message {name}',
	connect_body: 'On this phone, tap **Open invite**. Delta Chat asks “Chat with {name}?”. Tap **OK**.',
	paste_title: 'Button didn’t work?',
	paste_body: 'Tap **Copy invite link**. In Delta Chat, tap the QR icon at the top, then the **⋮** menu and **Paste from Clipboard**.',
	done_title: 'You’re all set',
	done_body: 'Say hi to {name}! Your messages are end-to-end encrypted.',

	open_server: 'Open {host}',
	open_invite: 'Open invite',
	copy_invite: 'Copy invite link',
	copied: 'Copied',

	c_title: 'Create a guide',
	c_intro: 'Make a short link that walks a friend through joining Delta Chat and messaging you.',
	c_invite: 'Your invite link',
	c_invite_hint: 'In Delta Chat, tap the QR icon, then **Copy** the invite link and paste it here.',
	c_name: 'Your name (optional)',
	c_lang: 'Guide language',
	c_server: 'Use a custom server',
	c_server_addr: 'Server address',
	c_madmail: 'This is a Madmail server',
	c_create: 'Create link',
	c_result: 'Your guide link',
	c_copy: 'Copy link',
	c_preview: 'Open guide',
	c_bad_invite: 'That doesn’t look like a Delta Chat invite link.',
	c_bad_server: 'Enter a server address like chat.example.org.'
};

const fa: Strings = {
	title: 'در دلتاچت به من بپیوند',
	title_named: '{name} شما را به دلتاچت دعوت کرده است',
	intro: 'این {total} مرحلهٔ کوتاه را دنبال کنید تا پروفایل بسازید و پیام بفرستید. حدود دو دقیقه طول می‌کشد.',
	step: 'مرحلهٔ {n} از {total}',
	next: 'بعدی',
	back: 'قبلی',
	someone: 'دوست شما',
	broken: 'این لینک راهنما خراب یا ناقص است. از فرستنده لینک تازه بخواهید.',

	install_title: 'دلتاچت را نصب کنید',
	install_body: 'برنامهٔ رایگان را برای گوشی خود دریافت کنید.',
	open_title: 'دلتاچت را باز کنید',
	open_body: '**Delta Chat** را در فهرست برنامه‌ها پیدا کنید و روی آن بزنید.',
	new_title: 'یک پروفایل تازه بسازید',
	new_body: 'روی **Create New Profile** بزنید. به شماره تلفن یا ایمیل نیازی نیست.',
	other_title: 'استفاده از {host}',
	other_body: 'روی **Use Other Server** بزنید.',
	scan_title: 'کد سرور را اسکن کنید',
	scan_body: 'روی **Scan Invitation Code** بزنید و کدی را که در {host} نمایش داده می‌شود اسکن کنید.',
	mm_title: 'روی {host} حساب بگیرید',
	mm_body: '{host} را در مرورگر باز کنید و روی **Create New Account** بزنید. سپس روی **Open DeltaChat** بزنید، یا کد QR را اسکن کنید، یا لینک را در دلتاچت جای‌گذاری کنید.',
	check_title: 'سرور را بررسی کنید',
	check_body: 'زیر نام شما نوشته شده **Using …@{host}**. نام تصادفی پیش از @ عادی است و برای شما ساخته شده.',
	name_title: 'نام خود را انتخاب کنید',
	name_body: 'نامی را بنویسید که {name} می‌بیند. می‌توانید روی دوربین بزنید و عکس هم بگذارید.',
	create_title: 'پروفایل خود را بسازید',
	create_body: 'روی **Agree & Create Profile** بزنید. فهرست گفتگوها باز می‌شود و پروفایل شما آماده است.',
	connect_title: 'به {name} پیام دهید',
	connect_body: 'روی همین گوشی، روی **باز کردن دعوت** بزنید. دلتاچت می‌پرسد «Chat with {name}?». روی **OK** بزنید.',
	paste_title: 'دکمه کار نکرد؟',
	paste_body: 'روی **کپی لینک دعوت** بزنید. در دلتاچت روی آیکون QR در بالا، سپس منوی **⋮** و **Paste from Clipboard** بزنید.',
	done_title: 'همه چیز آماده است',
	done_body: 'به {name} سلام کنید! پیام‌های شما سرتاسر رمزنگاری شده‌اند.',

	open_server: 'باز کردن {host}',
	open_invite: 'باز کردن دعوت',
	copy_invite: 'کپی لینک دعوت',
	copied: 'کپی شد',

	c_title: 'ساخت راهنما',
	c_intro: 'یک لینک کوتاه بسازید که دوستتان را برای پیوستن به دلتاچت و پیام دادن به شما راهنمایی کند.',
	c_invite: 'لینک دعوت شما',
	c_invite_hint: 'در دلتاچت روی آیکون QR بزنید، لینک دعوت را **کپی** کنید و اینجا بگذارید.',
	c_name: 'نام شما (اختیاری)',
	c_lang: 'زبان راهنما',
	c_server: 'استفاده از سرور سفارشی',
	c_server_addr: 'آدرس سرور',
	c_madmail: 'این یک سرور Madmail است',
	c_create: 'ساخت لینک',
	c_result: 'لینک راهنمای شما',
	c_copy: 'کپی لینک',
	c_preview: 'باز کردن راهنما',
	c_bad_invite: 'این شبیه لینک دعوت دلتاچت نیست.',
	c_bad_server: 'آدرس سرور را مانند chat.example.org وارد کنید.'
};

const ru: Strings = {
	title: 'Присоединяйся ко мне в Delta Chat',
	title_named: '{name} приглашает вас в Delta Chat',
	intro: 'Выполните {total} коротких шагов, чтобы создать профиль и написать сообщение. Это займёт около двух минут.',
	step: 'Шаг {n} из {total}',
	next: 'Далее',
	back: 'Назад',
	someone: 'вашему другу',
	broken: 'Ссылка на руководство повреждена или неполная. Попросите отправителя прислать новую.',

	install_title: 'Установите Delta Chat',
	install_body: 'Скачайте бесплатное приложение для телефона.',
	open_title: 'Откройте Delta Chat',
	open_body: 'Найдите **Delta Chat** в списке приложений и нажмите на него.',
	new_title: 'Создайте новый профиль',
	new_body: 'Нажмите **Create New Profile**. Номер телефона и email не нужны.',
	other_title: 'Используйте {host}',
	other_body: 'Нажмите **Use Other Server**.',
	scan_title: 'Отсканируйте код сервера',
	scan_body: 'Нажмите **Scan Invitation Code** и отсканируйте код с {host}.',
	mm_title: 'Получите аккаунт на {host}',
	mm_body: 'Откройте {host} в браузере и нажмите **Create New Account**. Затем нажмите **Open DeltaChat**, отсканируйте QR-код или вставьте ссылку в Delta Chat.',
	check_title: 'Проверьте сервер',
	check_body: 'Под вашим именем написано **Using …@{host}**. Случайное имя перед @ — это нормально, оно создано для вас.',
	name_title: 'Выберите имя',
	name_body: 'Введите имя, которое увидит {name}. Можно нажать на камеру и добавить фото.',
	create_title: 'Создайте профиль',
	create_body: 'Нажмите **Agree & Create Profile**. Откроется список чатов — профиль готов.',
	connect_title: 'Напишите {name}',
	connect_body: 'На этом телефоне нажмите **Открыть приглашение**. Delta Chat спросит «Chat with {name}?». Нажмите **OK**.',
	paste_title: 'Кнопка не сработала?',
	paste_body: 'Нажмите **Скопировать ссылку**. В Delta Chat нажмите значок QR вверху, затем меню **⋮** и **Paste from Clipboard**.',
	done_title: 'Всё готово',
	done_body: 'Поздоровайтесь с {name}! Ваши сообщения защищены сквозным шифрованием.',

	open_server: 'Открыть {host}',
	open_invite: 'Открыть приглашение',
	copy_invite: 'Скопировать ссылку',
	copied: 'Скопировано',

	c_title: 'Создать руководство',
	c_intro: 'Создайте короткую ссылку, которая поможет другу присоединиться к Delta Chat и написать вам.',
	c_invite: 'Ваша ссылка-приглашение',
	c_invite_hint: 'В Delta Chat нажмите значок QR, **скопируйте** ссылку-приглашение и вставьте её сюда.',
	c_name: 'Ваше имя (необязательно)',
	c_lang: 'Язык руководства',
	c_server: 'Использовать свой сервер',
	c_server_addr: 'Адрес сервера',
	c_madmail: 'Это сервер Madmail',
	c_create: 'Создать ссылку',
	c_result: 'Ваша ссылка на руководство',
	c_copy: 'Скопировать',
	c_preview: 'Открыть руководство',
	c_bad_invite: 'Это не похоже на ссылку-приглашение Delta Chat.',
	c_bad_server: 'Введите адрес сервера, например chat.example.org.'
};

const es: Strings = {
	title: 'Únete a mí en Delta Chat',
	title_named: '{name} te invitó a Delta Chat',
	intro: 'Sigue estos {total} pasos cortos para crear tu perfil y enviar un mensaje. Tarda unos dos minutos.',
	step: 'Paso {n} de {total}',
	next: 'Siguiente',
	back: 'Atrás',
	someone: 'tu amigo',
	broken: 'Este enlace de guía está roto o incompleto. Pide uno nuevo a quien te lo envió.',

	install_title: 'Instala Delta Chat',
	install_body: 'Descarga la app gratuita para tu teléfono.',
	open_title: 'Abre Delta Chat',
	open_body: 'Busca **Delta Chat** en tu lista de apps y tócala.',
	new_title: 'Crea un perfil nuevo',
	new_body: 'Toca **Create New Profile**. No necesitas número de teléfono ni correo.',
	other_title: 'Usa {host}',
	other_body: 'Toca **Use Other Server**.',
	scan_title: 'Escanea el código del servidor',
	scan_body: 'Toca **Scan Invitation Code** y escanea el código que muestra {host}.',
	mm_title: 'Consigue una cuenta en {host}',
	mm_body: 'Abre {host} en el navegador y toca **Create New Account**. Luego toca **Open DeltaChat**, escanea el código QR o pega el enlace en Delta Chat.',
	check_title: 'Revisa el servidor',
	check_body: 'Debajo de tu nombre dice **Using …@{host}**. El nombre aleatorio antes de @ es normal y se creó para ti.',
	name_title: 'Elige tu nombre',
	name_body: 'Escribe el nombre que verá {name}. También puedes tocar la cámara para añadir una foto.',
	create_title: 'Crea tu perfil',
	create_body: 'Toca **Agree & Create Profile**. Se abre tu lista de chats y tu perfil está listo.',
	connect_title: 'Escribe a {name}',
	connect_body: 'En este teléfono, toca **Abrir invitación**. Delta Chat pregunta “Chat with {name}?”. Toca **OK**.',
	paste_title: '¿No funcionó el botón?',
	paste_body: 'Toca **Copiar enlace**. En Delta Chat, toca el icono QR arriba, luego el menú **⋮** y **Paste from Clipboard**.',
	done_title: '¡Listo!',
	done_body: '¡Saluda a {name}! Tus mensajes están cifrados de extremo a extremo.',

	open_server: 'Abrir {host}',
	open_invite: 'Abrir invitación',
	copy_invite: 'Copiar enlace',
	copied: 'Copiado',

	c_title: 'Crear una guía',
	c_intro: 'Crea un enlace corto que guíe a un amigo para unirse a Delta Chat y escribirte.',
	c_invite: 'Tu enlace de invitación',
	c_invite_hint: 'En Delta Chat, toca el icono QR, **copia** el enlace de invitación y pégalo aquí.',
	c_name: 'Tu nombre (opcional)',
	c_lang: 'Idioma de la guía',
	c_server: 'Usar un servidor propio',
	c_server_addr: 'Dirección del servidor',
	c_madmail: 'Es un servidor Madmail',
	c_create: 'Crear enlace',
	c_result: 'Tu enlace de guía',
	c_copy: 'Copiar enlace',
	c_preview: 'Abrir guía',
	c_bad_invite: 'Eso no parece un enlace de invitación de Delta Chat.',
	c_bad_server: 'Escribe una dirección como chat.example.org.'
};

const it: Strings = {
	title: 'Unisciti a me su Delta Chat',
	title_named: '{name} ti ha invitato su Delta Chat',
	intro: 'Segui questi {total} brevi passaggi per creare il tuo profilo e inviare un messaggio. Ci vogliono circa due minuti.',
	step: 'Passaggio {n} di {total}',
	next: 'Avanti',
	back: 'Indietro',
	someone: 'il tuo amico',
	broken: 'Questo link guida è rotto o incompleto. Chiedine uno nuovo a chi te l’ha inviato.',

	install_title: 'Installa Delta Chat',
	install_body: 'Scarica l’app gratuita per il tuo telefono.',
	open_title: 'Apri Delta Chat',
	open_body: 'Trova **Delta Chat** nell’elenco delle app e toccala.',
	new_title: 'Crea un nuovo profilo',
	new_body: 'Tocca **Create New Profile**. Non servono numero di telefono né email.',
	other_title: 'Usa {host}',
	other_body: 'Tocca **Use Other Server**.',
	scan_title: 'Scansiona il codice del server',
	scan_body: 'Tocca **Scan Invitation Code** e scansiona il codice mostrato su {host}.',
	mm_title: 'Ottieni un account su {host}',
	mm_body: 'Apri {host} nel browser e tocca **Create New Account**. Poi tocca **Open DeltaChat**, scansiona il codice QR o incolla il link in Delta Chat.',
	check_title: 'Controlla il server',
	check_body: 'Sotto il tuo nome c’è scritto **Using …@{host}**. Il nome casuale prima di @ è normale ed è creato per te.',
	name_title: 'Scegli il tuo nome',
	name_body: 'Scrivi il nome che vedrà {name}. Puoi anche toccare la fotocamera per aggiungere una foto.',
	create_title: 'Crea il tuo profilo',
	create_body: 'Tocca **Agree & Create Profile**. Si apre l’elenco delle chat e il tuo profilo è pronto.',
	connect_title: 'Scrivi a {name}',
	connect_body: 'Su questo telefono tocca **Apri invito**. Delta Chat chiede “Chat with {name}?”. Tocca **OK**.',
	paste_title: 'Il pulsante non ha funzionato?',
	paste_body: 'Tocca **Copia link**. In Delta Chat tocca l’icona QR in alto, poi il menu **⋮** e **Paste from Clipboard**.',
	done_title: 'Tutto pronto',
	done_body: 'Saluta {name}! I tuoi messaggi sono cifrati end-to-end.',

	open_server: 'Apri {host}',
	open_invite: 'Apri invito',
	copy_invite: 'Copia link',
	copied: 'Copiato',

	c_title: 'Crea una guida',
	c_intro: 'Crea un link breve che guida un amico a unirsi a Delta Chat e a scriverti.',
	c_invite: 'Il tuo link di invito',
	c_invite_hint: 'In Delta Chat tocca l’icona QR, **copia** il link di invito e incollalo qui.',
	c_name: 'Il tuo nome (facoltativo)',
	c_lang: 'Lingua della guida',
	c_server: 'Usa un server personalizzato',
	c_server_addr: 'Indirizzo del server',
	c_madmail: 'È un server Madmail',
	c_create: 'Crea link',
	c_result: 'Il tuo link guida',
	c_copy: 'Copia link',
	c_preview: 'Apri guida',
	c_bad_invite: 'Non sembra un link di invito di Delta Chat.',
	c_bad_server: 'Inserisci un indirizzo come chat.example.org.'
};

const dictionaries: Record<string, Strings> = { en, fa, ru, es, it };

export function translator(lang: string) {
	const dict = dictionaries[lang] ?? en;
	return (key: string, vars: Record<string, string | number> = {}) =>
		(dict[key] ?? en[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ''));
}

/** Escapes HTML, then turns **text** into <strong>text</strong>. */
export function rich(text: string): string {
	const escaped = text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
	return escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

export type GuideStep = {
	id: string;
	/** Include this step for the given config. */
	when: (config: GuideConfig) => boolean;
	/** Screenshot shown in the phone frame. */
	image: string;
	/** Tap hand position as [x%, y%] of the screenshot. */
	tap?: [number, number];
	/** Highlight box [x%, y%, width%, height%] of the screenshot. */
	highlight?: [number, number, number, number];
	/** White phone background, for web pages and store listings. */
	light?: boolean;
	/** Action buttons shown under the text. */
	actions?: 'stores' | 'server' | 'invite' | 'copy';
};

const custom = (config: GuideConfig) => Boolean(config.s);
const madmail = (config: GuideConfig) => Boolean(config.s && config.m);
const chatmail = (config: GuideConfig) => Boolean(config.s && !config.m);

/**
 * Step registry, in order. Mirrors the "Introduction to Delta Chat" and
 * "Using a custom server" lessons. To extend the guide, add a step here and its
 * strings to every dictionary above. Optional steps can be enabled per link through `config.e`.
 */
export const guideSteps: GuideStep[] = [
	{ id: 'install', when: () => true, image: '/screens/google-play.png', light: true, actions: 'stores' },
	// Madmail: the server page opens Delta Chat directly.
	{ id: 'mm', when: madmail, image: '/screens/madmail-setup.png', tap: [35, 56.5], light: true, actions: 'server' },
	{ id: 'open', when: (c) => !madmail(c), image: '/screens/launcher.png', tap: [31, 30] },
	{ id: 'new', when: (c) => !madmail(c), image: '/screens/welcome.png', tap: [50, 72] },
	// Other chatmail server: pick it from the profile screen.
	{ id: 'other', when: chatmail, image: '/screens/profile.png', tap: [50, 41] },
	{ id: 'scan', when: chatmail, image: '/screens/other-server.png', tap: [50, 47] },
	{ id: 'name', when: () => true, image: '/screens/profile.png', tap: [38, 15] },
	{ id: 'check', when: custom, image: '/screens/madmail-open.png', highlight: [33.4, 19.9, 29, 4.2] },
	{ id: 'create', when: () => true, image: '/screens/profile.png', tap: [50, 34] },
	{ id: 'connect', when: (c) => Boolean(c.i), image: '/screens/friends-bob-confirm.png', tap: [83, 51], actions: 'invite' },
	{ id: 'paste', when: (c) => Boolean(c.i), image: '/screens/friends-link-bob-menu.png', tap: [77, 6], actions: 'copy' },
	{ id: 'done', when: () => true, image: '/screens/friends-bob-chat.png' }
];

export function stepsFor(config: GuideConfig): GuideStep[] {
	return guideSteps.filter((step) => step.when(config) || config.e?.includes(step.id));
}
