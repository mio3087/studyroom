// UI dictionary. Japanese and English are complete; the other 24 languages
// cover the main labels and fall back to English for the rest.
// Values are aligned with KEYS by position.
export const KEYS = [
  "home","materials","report","rooms","settings","today","tasks","languagesToday","add","search",
  "studying","paused","finished","all","start","record","edit","delete","cancel","save",
  "close","done","minutes","vocab","continueFrom","login","signup","logout","email","password",
  "resetPassword","tagline","materialsEmpty","tasksEmpty","title","language","unit","current","total","finishDate",
  "status","remaining","measuring","again","pause","resume","recordComplete","comment","sharePublic","from",
  "to","amount","time","manualRecord","plan","stop","markComplete","week","month","cumulative",
  "day","prev","next","breakdown","createRoom","join","leave","joined","timeline","like",
  "send","profile","name","country","goal","appColor","background","button","useColor","revert",
  "exportData","importData","backup","restore","invite","copy","copied","focus","pomodoro","timer",
  "stopwatch","calendar","todo","todayOnly","tomorrow","date","period","review","reorder","confirmDelete",
  "hours","andMinutes","onlyMinutes","dailyAmount","weekdays","rest","members","longTerm","worldNow","noRecords",
  "preview","replaceAll","addAsNew","backupFirst","searchCountry","optional","goalHint","commentHint","roomName","roomComment",
] as const;
export type Key = (typeof KEYS)[number];

const ja = [
  "ホーム","教材","レポート","自習室","設定","今日","タスク","今日の言語","追加","検索",
  "学習中","停止","終了","すべて","始める","記録","編集","削除","キャンセル","保存",
  "閉じる","完了","分","単語","続きから","ログイン","新規登録","ログアウト","メール","パスワード",
  "パスワードを忘れた","世界で学ぶ。発見を分かち合う。","教材がまだありません。＋から追加してね。","今日のタスクはまだありません。","題名","言語","単位","現在","全体","終了日",
  "状態","残り","計測中","もう一度読む","一時停止","再開","記録して完了","ひとこと","この記録を公開する","から",
  "まで","進んだ量","時間","手で記録","計画","中止","完了にする","今週","今月","累計",
  "日","前へ","次へ","教材ごと","部屋を作る","入る","出る","参加中","タイムライン","いいね",
  "送る","プロフィール","名前","住んでいる国","目標","アプリカラー","背景","ボタン","この色にする","戻す",
  "書き出し","読み込み","バックアップ","復元","招待","コピー","コピーしたよ","集中","ポモドーロ","タイマー",
  "ストップウォッチ","カレンダー","ToDo","今日だけ","明日","日付指定","期間","復習","並び替え","削除しますか？",
  "時間","＋分","分だけ","1日の量","曜日","休み","参加","長期","いま世界で","記録がまだありません。",
  "確認","全部置き換える","新しく追加する","先にバックアップを保存してね","国を検索","任意","目標（任意）","ひとこと（任意）","部屋の名前","ひとこと（任意）",
];
const en = [
  "Home","Materials","Report","Study rooms","Settings","Today","Tasks","Languages today","Add","Search",
  "Studying","Paused","Finished","All","Start","Record","Edit","Delete","Cancel","Save",
  "Close","Done","min","Vocabulary","Continue","Log in","Sign up","Log out","Email","Password",
  "Forgot password","Learn globally. Share what you discover.","No materials yet. Tap + to add one.","No tasks today yet.","Title","Language","Unit","Current","Total","Finish date",
  "Status","Remaining","Measuring","Read again","Pause","Resume","Record & finish","Comment","Share this record","From",
  "To","Amount","Time","Record by hand","Plan","Stop","Mark complete","This week","This month","Total",
  "Day","Prev","Next","By material","Create room","Join","Leave","Joined","Timeline","Like",
  "Send","Profile","Name","Country","Goal","App color","Background","Button","Use this color","Revert",
  "Export","Import","Backup","Restore","Invite","Copy","Copied","Focus","Pomodoro","Timer",
  "Stopwatch","Calendar","ToDo","Today only","Tomorrow","Pick a date","Period","Review","Reorder","Delete this?",
  "h"," + min","Minutes only","Per day","Weekdays","Rest","members","Long term","Around the world now","No records yet.",
  "Preview","Replace all","Add as new","Save a backup first","Search country","Optional","Goal (optional)","Comment (optional)","Room name","Comment (optional)",
];

// Partial translations (main labels), aligned from the first key.
const partial: Record<string, string[]> = {
  "zh-CN": ["首页","教材","报告","自习室","设置","今天","任务","今日语言","添加","搜索","学习中","暂停","已结束","全部","开始","记录","编辑","删除","取消","保存","关闭","完成","分钟","单词","继续","登录","注册","退出","邮箱","密码","忘记密码","在世界学习，分享发现。","还没有教材，点＋添加。","今天还没有任务。","标题","语言","单位","当前","总共","结束日期","状态","剩余","测量中","再读一遍","暂停","继续","记录并完成","留言","公开这条记录","从","到"],
  "zh-TW": ["首頁","教材","報告","自習室","設定","今天","任務","今日語言","新增","搜尋","學習中","暫停","已結束","全部","開始","記錄","編輯","刪除","取消","儲存","關閉","完成","分鐘","單字","繼續","登入","註冊","登出","信箱","密碼","忘記密碼","在世界學習，分享發現。","還沒有教材，點＋新增。","今天還沒有任務。","標題","語言","單位","目前","總共","結束日期","狀態","剩餘","測量中","再讀一遍","暫停","繼續","記錄並完成","留言","公開這條記錄","從","到"],
  ko: ["홈","교재","리포트","자습실","설정","오늘","작업","오늘의 언어","추가","검색","학습 중","일시정지","종료","전체","시작","기록","편집","삭제","취소","저장","닫기","완료","분","단어","이어서","로그인","회원가입","로그아웃","이메일","비밀번호","비밀번호 찾기","세계에서 배우고 발견을 나눠요.","교재가 아직 없어요. ＋로 추가하세요.","오늘 작업이 아직 없어요.","제목","언어","단위","현재","전체","종료일","상태","남음","측정 중","다시 읽기","일시정지","재개","기록하고 완료","한마디","이 기록 공개하기","부터","까지"],
  es: ["Inicio","Materiales","Informe","Salas","Ajustes","Hoy","Tareas","Idiomas hoy","Añadir","Buscar","Estudiando","Pausado","Terminado","Todo","Empezar","Registrar","Editar","Eliminar","Cancelar","Guardar","Cerrar","Hecho","min","Vocabulario","Continuar","Iniciar sesión","Registrarse","Cerrar sesión","Correo","Contraseña","Olvidé mi contraseña","Aprende en el mundo. Comparte tus descubrimientos.","Aún no hay materiales. Toca + para añadir.","Aún no hay tareas hoy.","Título","Idioma","Unidad","Actual","Total","Fecha de fin","Estado","Restante","Midiendo","Leer otra vez","Pausa","Seguir","Registrar y terminar","Comentario","Compartir este registro","Desde","Hasta"],
  de: ["Start","Materialien","Bericht","Lernräume","Einstellungen","Heute","Aufgaben","Sprachen heute","Hinzufügen","Suchen","Lernen","Pausiert","Fertig","Alle","Starten","Eintragen","Bearbeiten","Löschen","Abbrechen","Speichern","Schließen","Fertig","Min.","Wortschatz","Weiter","Anmelden","Registrieren","Abmelden","E-Mail","Passwort","Passwort vergessen","Lerne weltweit. Teile deine Entdeckungen.","Noch keine Materialien. Tippe auf +.","Heute noch keine Aufgaben.","Titel","Sprache","Einheit","Aktuell","Gesamt","Enddatum","Status","Übrig","Messung läuft","Nochmal lesen","Pause","Weiter","Eintragen & fertig","Kommentar","Diesen Eintrag teilen","Von","Bis"],
  fr: ["Accueil","Matériel","Rapport","Salles","Réglages","Aujourd'hui","Tâches","Langues aujourd'hui","Ajouter","Rechercher","En cours","En pause","Terminé","Tout","Commencer","Noter","Modifier","Supprimer","Annuler","Enregistrer","Fermer","Fait","min","Vocabulaire","Continuer","Se connecter","S'inscrire","Se déconnecter","E-mail","Mot de passe","Mot de passe oublié","Apprends dans le monde. Partage tes découvertes.","Pas encore de matériel. Touche +.","Pas encore de tâches aujourd'hui.","Titre","Langue","Unité","Actuel","Total","Date de fin","État","Restant","Mesure en cours","Relire","Pause","Reprendre","Noter et terminer","Commentaire","Partager cet enregistrement","De","À"],
  it: ["Home","Materiali","Rapporto","Sale studio","Impostazioni","Oggi","Attività","Lingue oggi","Aggiungi","Cerca","In corso","In pausa","Finito","Tutto","Inizia","Registra","Modifica","Elimina","Annulla","Salva","Chiudi","Fatto","min","Vocabolario","Continua","Accedi","Registrati","Esci","Email","Password","Password dimenticata","Impara nel mondo. Condividi le tue scoperte.","Nessun materiale. Tocca + per aggiungere.","Nessuna attività oggi.","Titolo","Lingua","Unità","Attuale","Totale","Data di fine","Stato","Rimanente","Misurazione","Rileggi","Pausa","Riprendi","Registra e finisci","Commento","Condividi questo registro","Da","A"],
  pt: ["Início","Materiais","Relatório","Salas","Ajustes","Hoje","Tarefas","Línguas hoje","Adicionar","Buscar","Estudando","Pausado","Terminado","Tudo","Começar","Registrar","Editar","Excluir","Cancelar","Salvar","Fechar","Pronto","min","Vocabulário","Continuar","Entrar","Cadastrar","Sair","E-mail","Senha","Esqueci a senha","Aprenda no mundo. Compartilhe suas descobertas.","Ainda sem materiais. Toque em +.","Ainda sem tarefas hoje.","Título","Língua","Unidade","Atual","Total","Data de término","Estado","Restante","Medindo","Ler de novo","Pausar","Continuar","Registrar e terminar","Comentário","Compartilhar este registro","De","Até"],
  id: ["Beranda","Materi","Laporan","Ruang belajar","Pengaturan","Hari ini","Tugas","Bahasa hari ini","Tambah","Cari","Belajar","Jeda","Selesai","Semua","Mulai","Catat","Edit","Hapus","Batal","Simpan","Tutup","Selesai","mnt","Kosakata","Lanjut","Masuk","Daftar","Keluar","Email","Kata sandi","Lupa kata sandi","Belajar di dunia. Bagikan penemuanmu.","Belum ada materi. Ketuk + untuk menambah.","Belum ada tugas hari ini.","Judul","Bahasa","Satuan","Saat ini","Total","Tanggal selesai","Status","Sisa","Mengukur","Baca lagi","Jeda","Lanjut","Catat & selesai","Komentar","Bagikan catatan ini","Dari","Sampai"],
  vi: ["Trang chủ","Tài liệu","Báo cáo","Phòng học","Cài đặt","Hôm nay","Nhiệm vụ","Ngôn ngữ hôm nay","Thêm","Tìm","Đang học","Tạm dừng","Đã xong","Tất cả","Bắt đầu","Ghi lại","Sửa","Xóa","Hủy","Lưu","Đóng","Xong","phút","Từ vựng","Tiếp tục","Đăng nhập","Đăng ký","Đăng xuất","Email","Mật khẩu","Quên mật khẩu","Học khắp thế giới. Chia sẻ khám phá của bạn.","Chưa có tài liệu. Nhấn + để thêm.","Hôm nay chưa có nhiệm vụ.","Tiêu đề","Ngôn ngữ","Đơn vị","Hiện tại","Tổng","Ngày kết thúc","Trạng thái","Còn lại","Đang đo","Đọc lại","Tạm dừng","Tiếp tục","Ghi & xong","Bình luận","Chia sẻ bản ghi này","Từ","Đến"],
  th: ["หน้าแรก","สื่อการเรียน","รายงาน","ห้องเรียน","ตั้งค่า","วันนี้","งาน","ภาษาวันนี้","เพิ่ม","ค้นหา","กำลังเรียน","หยุดชั่วคราว","จบแล้ว","ทั้งหมด","เริ่ม","บันทึก","แก้ไข","ลบ","ยกเลิก","บันทึก","ปิด","เสร็จ","นาที","คำศัพท์","ต่อ","เข้าสู่ระบบ","สมัคร","ออกจากระบบ","อีเมล","รหัสผ่าน","ลืมรหัสผ่าน","เรียนรู้ทั่วโลก แบ่งปันการค้นพบ","ยังไม่มีสื่อ แตะ + เพื่อเพิ่ม","วันนี้ยังไม่มีงาน","ชื่อ","ภาษา","หน่วย","ปัจจุบัน","ทั้งหมด","วันสิ้นสุด","สถานะ","เหลือ","กำลังวัด","อ่านอีกครั้ง","หยุด","ต่อ","บันทึกและเสร็จ","ความคิดเห็น","แชร์บันทึกนี้","จาก","ถึง"],
  hi: ["होम","सामग्री","रिपोर्ट","अध्ययन कक्ष","सेटिंग","आज","कार्य","आज की भाषाएँ","जोड़ें","खोजें","पढ़ रहे हैं","रुका हुआ","समाप्त","सब","शुरू करें","रिकॉर्ड","बदलें","हटाएँ","रद्द करें","सहेजें","बंद करें","हो गया","मिनट","शब्दावली","जारी रखें","लॉग इन","साइन अप","लॉग आउट","ईमेल","पासवर्ड","पासवर्ड भूल गए","दुनिया में सीखो। अपनी खोज साझा करो।","अभी कोई सामग्री नहीं। + दबाएँ।","आज कोई कार्य नहीं।","शीर्षक","भाषा","इकाई","वर्तमान","कुल","समाप्ति तिथि","स्थिति","शेष","माप रहे हैं","फिर पढ़ें","रोकें","जारी रखें","रिकॉर्ड करके समाप्त","टिप्पणी","यह रिकॉर्ड साझा करें","से","तक"],
  ar: ["الرئيسية","المواد","التقرير","غرف الدراسة","الإعدادات","اليوم","المهام","لغات اليوم","إضافة","بحث","قيد الدراسة","متوقف مؤقتًا","منتهي","الكل","ابدأ","سجّل","تحرير","حذف","إلغاء","حفظ","إغلاق","تم","دقيقة","المفردات","متابعة","تسجيل الدخول","إنشاء حساب","تسجيل الخروج","البريد الإلكتروني","كلمة المرور","نسيت كلمة المرور","تعلّم في العالم. شارك اكتشافاتك.","لا مواد بعد. اضغط + للإضافة.","لا مهام اليوم بعد.","العنوان","اللغة","الوحدة","الحالي","المجموع","تاريخ الانتهاء","الحالة","المتبقي","جارٍ القياس","اقرأ مجددًا","إيقاف مؤقت","استئناف","سجّل وأنهِ","تعليق","شارك هذا السجل","من","إلى"],
  ru: ["Главная","Материалы","Отчёт","Комнаты","Настройки","Сегодня","Задачи","Языки сегодня","Добавить","Поиск","Изучается","Пауза","Завершено","Все","Начать","Записать","Изменить","Удалить","Отмена","Сохранить","Закрыть","Готово","мин","Слова","Продолжить","Войти","Регистрация","Выйти","Эл. почта","Пароль","Забыли пароль","Учись в мире. Делись открытиями.","Пока нет материалов. Нажмите +.","Сегодня пока нет задач.","Название","Язык","Единица","Сейчас","Всего","Дата окончания","Статус","Осталось","Измерение","Читать снова","Пауза","Продолжить","Записать и завершить","Комментарий","Поделиться записью","С","По"],
  nl: ["Home","Materialen","Rapport","Studieruimtes","Instellingen","Vandaag","Taken","Talen vandaag","Toevoegen","Zoeken","Bezig","Gepauzeerd","Klaar","Alles","Start","Vastleggen","Bewerken","Verwijderen","Annuleren","Opslaan","Sluiten","Klaar","min","Woorden","Doorgaan","Inloggen","Aanmelden","Uitloggen","E-mail","Wachtwoord","Wachtwoord vergeten","Leer wereldwijd. Deel je ontdekkingen.","Nog geen materialen. Tik op +.","Nog geen taken vandaag.","Titel","Taal","Eenheid","Huidig","Totaal","Einddatum","Status","Resterend","Meten","Opnieuw lezen","Pauze","Hervatten","Vastleggen & klaar","Reactie","Deel deze registratie","Van","Tot"],
  tr: ["Ana sayfa","Materyaller","Rapor","Çalışma odaları","Ayarlar","Bugün","Görevler","Bugünkü diller","Ekle","Ara","Çalışılıyor","Duraklatıldı","Bitti","Tümü","Başla","Kaydet","Düzenle","Sil","İptal","Kaydet","Kapat","Bitti","dk","Kelime","Devam et","Giriş yap","Kaydol","Çıkış yap","E-posta","Şifre","Şifremi unuttum","Dünyada öğren. Keşiflerini paylaş.","Henüz materyal yok. Eklemek için +.","Bugün henüz görev yok.","Başlık","Dil","Birim","Şu an","Toplam","Bitiş tarihi","Durum","Kalan","Ölçülüyor","Tekrar oku","Duraklat","Devam et","Kaydet ve bitir","Yorum","Bu kaydı paylaş","Başlangıç","Bitiş"],
  pl: ["Start","Materiały","Raport","Pokoje nauki","Ustawienia","Dziś","Zadania","Języki dziś","Dodaj","Szukaj","W trakcie","Wstrzymane","Zakończone","Wszystkie","Start","Zapisz","Edytuj","Usuń","Anuluj","Zapisz","Zamknij","Gotowe","min","Słownictwo","Kontynuuj","Zaloguj się","Zarejestruj się","Wyloguj się","E-mail","Hasło","Zapomniałem hasła","Ucz się na świecie. Dziel się odkryciami.","Brak materiałów. Dotknij +.","Brak zadań na dziś.","Tytuł","Język","Jednostka","Aktualnie","Razem","Data zakończenia","Status","Pozostało","Pomiar","Czytaj ponownie","Pauza","Wznów","Zapisz i zakończ","Komentarz","Udostępnij ten zapis","Od","Do"],
  uk: ["Головна","Матеріали","Звіт","Кімнати","Налаштування","Сьогодні","Завдання","Мови сьогодні","Додати","Пошук","Вивчається","Пауза","Завершено","Усі","Почати","Записати","Редагувати","Видалити","Скасувати","Зберегти","Закрити","Готово","хв","Слова","Продовжити","Увійти","Реєстрація","Вийти","Ел. пошта","Пароль","Забули пароль","Навчайся у світі. Ділися відкриттями.","Поки немає матеріалів. Натисніть +.","Сьогодні поки немає завдань.","Назва","Мова","Одиниця","Зараз","Усього","Дата завершення","Стан","Залишилося","Вимірювання","Читати знову","Пауза","Продовжити","Записати й завершити","Коментар","Поділитися записом","Від","До"],
  fil: ["Home","Mga materyal","Ulat","Mga silid-aralan","Settings","Ngayon","Mga gawain","Mga wika ngayon","Magdagdag","Maghanap","Nag-aaral","Naka-pause","Tapos na","Lahat","Simulan","Itala","I-edit","Burahin","Kanselahin","I-save","Isara","Tapos","min","Bokabularyo","Ipagpatuloy","Mag-log in","Mag-sign up","Mag-log out","Email","Password","Nakalimutan ang password","Matuto sa mundo. Ibahagi ang natuklasan.","Wala pang materyal. I-tap ang +.","Wala pang gawain ngayon.","Pamagat","Wika","Yunit","Kasalukuyan","Kabuuan","Petsa ng pagtatapos","Katayuan","Natitira","Sinusukat","Basahin muli","I-pause","Ipagpatuloy","Itala at tapusin","Komento","Ibahagi ang tala","Mula","Hanggang"],
  ms: ["Laman utama","Bahan","Laporan","Bilik belajar","Tetapan","Hari ini","Tugasan","Bahasa hari ini","Tambah","Cari","Sedang belajar","Jeda","Selesai","Semua","Mula","Rekod","Edit","Padam","Batal","Simpan","Tutup","Selesai","min","Perbendaharaan kata","Teruskan","Log masuk","Daftar","Log keluar","E-mel","Kata laluan","Lupa kata laluan","Belajar di dunia. Kongsi penemuan anda.","Belum ada bahan. Ketik + untuk tambah.","Belum ada tugasan hari ini.","Tajuk","Bahasa","Unit","Semasa","Jumlah","Tarikh tamat","Status","Baki","Mengukur","Baca semula","Jeda","Teruskan","Rekod & selesai","Komen","Kongsi rekod ini","Dari","Hingga"],
  bn: ["হোম","উপকরণ","রিপোর্ট","অধ্যয়ন কক্ষ","সেটিংস","আজ","কাজ","আজকের ভাষা","যোগ করুন","খুঁজুন","পড়ছি","বিরতি","শেষ","সব","শুরু করুন","রেকর্ড","সম্পাদনা","মুছুন","বাতিল","সংরক্ষণ","বন্ধ করুন","হয়ে গেছে","মিনিট","শব্দভাণ্ডার","চালিয়ে যান","লগ ইন","সাইন আপ","লগ আউট","ইমেল","পাসওয়ার্ড","পাসওয়ার্ড ভুলে গেছেন","বিশ্বে শিখুন। আবিষ্কার ভাগ করুন।","এখনো উপকরণ নেই। + চাপুন।","আজ এখনো কাজ নেই।","শিরোনাম","ভাষা","একক","বর্তমান","মোট","শেষের তারিখ","অবস্থা","বাকি","মাপা হচ্ছে","আবার পড়ুন","বিরতি","চালিয়ে যান","রেকর্ড করে শেষ","মন্তব্য","এই রেকর্ড শেয়ার করুন","থেকে","পর্যন্ত"],
  ur: ["ہوم","مواد","رپورٹ","مطالعہ کے کمرے","ترتیبات","آج","کام","آج کی زبانیں","شامل کریں","تلاش کریں","پڑھ رہے ہیں","روکا گیا","ختم","سب","شروع کریں","ریکارڈ","ترمیم","حذف کریں","منسوخ کریں","محفوظ کریں","بند کریں","ہو گیا","منٹ","الفاظ","جاری رکھیں","لاگ ان","سائن اپ","لاگ آؤٹ","ای میل","پاس ورڈ","پاس ورڈ بھول گئے","دنیا میں سیکھیں۔ اپنی دریافتیں بانٹیں۔","ابھی کوئی مواد نہیں۔ + دبائیں۔","آج ابھی کوئی کام نہیں۔","عنوان","زبان","اکائی","موجودہ","کل","اختتامی تاریخ","حالت","باقی","ناپ رہے ہیں","دوبارہ پڑھیں","روکیں","جاری رکھیں","ریکارڈ کر کے ختم","تبصرہ","یہ ریکارڈ شیئر کریں","سے","تک"],
  fa: ["خانه","مواد","گزارش","اتاق‌های مطالعه","تنظیمات","امروز","کارها","زبان‌های امروز","افزودن","جستجو","در حال مطالعه","متوقف","تمام‌شده","همه","شروع","ثبت","ویرایش","حذف","لغو","ذخیره","بستن","تمام شد","دقیقه","واژگان","ادامه","ورود","ثبت‌نام","خروج","ایمیل","گذرواژه","گذرواژه را فراموش کردم","در جهان بیاموز. یافته‌هایت را به اشتراک بگذار.","هنوز ماده‌ای نیست. + را بزن.","امروز هنوز کاری نیست.","عنوان","زبان","واحد","کنونی","مجموع","تاریخ پایان","وضعیت","باقی‌مانده","در حال اندازه‌گیری","دوباره بخوان","مکث","ادامه","ثبت و پایان","نظر","این ثبت را به اشتراک بگذار","از","تا"],
  sw: ["Nyumbani","Nyenzo","Ripoti","Vyumba vya kusoma","Mipangilio","Leo","Kazi","Lugha za leo","Ongeza","Tafuta","Unasoma","Imesimamishwa","Imekwisha","Yote","Anza","Rekodi","Hariri","Futa","Ghairi","Hifadhi","Funga","Imekwisha","dak","Msamiati","Endelea","Ingia","Jisajili","Toka","Barua pepe","Nenosiri","Umesahau nenosiri","Jifunze duniani. Shiriki ugunduzi wako.","Hakuna nyenzo bado. Gusa +.","Hakuna kazi leo bado.","Kichwa","Lugha","Kipimo","Sasa","Jumla","Tarehe ya kumaliza","Hali","Imebaki","Inapima","Soma tena","Sitisha","Endelea","Rekodi & maliza","Maoni","Shiriki rekodi hii","Kutoka","Hadi"],
};

function build(values: string[]): Record<string, string> {
  const d: Record<string, string> = {};
  KEYS.forEach((k, i) => { d[k] = values[i] ?? en[i]; });
  return d;
}

export const UI_LANGS: { code: string; label: string; rtl?: boolean }[] = [
  { code: "ja", label: "日本語" }, { code: "en", label: "English" },
  { code: "zh-CN", label: "简体中文" }, { code: "zh-TW", label: "繁體中文" },
  { code: "ko", label: "한국어" }, { code: "es", label: "Español" },
  { code: "de", label: "Deutsch" }, { code: "fr", label: "Français" },
  { code: "it", label: "Italiano" }, { code: "pt", label: "Português" },
  { code: "id", label: "Bahasa Indonesia" }, { code: "vi", label: "Tiếng Việt" },
  { code: "th", label: "ไทย" }, { code: "hi", label: "हिन्दी" },
  { code: "ar", label: "العربية", rtl: true }, { code: "ru", label: "Русский" },
  { code: "nl", label: "Nederlands" }, { code: "tr", label: "Türkçe" },
  { code: "pl", label: "Polski" }, { code: "uk", label: "Українська" },
  { code: "fil", label: "Filipino" }, { code: "ms", label: "Bahasa Melayu" },
  { code: "bn", label: "বাংলা" }, { code: "ur", label: "اردو", rtl: true },
  { code: "fa", label: "فارسی", rtl: true }, { code: "sw", label: "Kiswahili" },
];

const dicts: Record<string, Record<string, string>> = { ja: build(ja), en: build(en) };
for (const [code, values] of Object.entries(partial)) dicts[code] = build(values);

export function translator(lang: string) {
  const d = dicts[lang] ?? dicts.en;
  return (k: Key) => d[k] ?? dicts.en[k] ?? k;
}
export function detectLang(): string {
  if (typeof navigator === "undefined") return "en";
  const nav = navigator.language || "en";
  if (dicts[nav]) return nav;
  const base = nav.split("-")[0];
  if (base === "zh") return nav.toLowerCase().includes("tw") || nav.toLowerCase().includes("hk") ? "zh-TW" : "zh-CN";
  const found = UI_LANGS.find((l) => l.code.split("-")[0] === base);
  return found ? found.code : "en";
}
export const UNITS = ["page", "chapter", "question", "time", "minute", "word"] as const;
export const unitLabel = (unit: string, lang: string) => {
  const jaU: Record<string, string> = { page: "ページ", chapter: "章", question: "問", time: "回", minute: "分", word: "語" };
  const enU: Record<string, string> = { page: "pages", chapter: "chapters", question: "questions", time: "times", minute: "min", word: "words" };
  return (lang === "ja" ? jaU : enU)[unit] ?? unit;
};
