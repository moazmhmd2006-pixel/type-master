import type { Difficulty, Lang, TextItem } from '../lib/types'

type Row = [title: string, lang: Lang, category: string, difficulty: Difficulty, content: string]

// All training texts are original, written for this project (no Lorem Ipsum, no duplicates).
// ASCII punctuation only for English, plain Arabic letters (no diacritics) for Arabic.
const ROWS: Row[] = [
  // ───────────── Arabic · short ─────────────
  ['بداية الطريق', 'ar', 'ar-short', 1, `الكتابة السريعة مهارة تتعلمها بالصبر والتدريب المستمر كل يوم.`],
  ['الصبر مفتاح', 'ar', 'ar-short', 1, `من جد وجد ومن زرع حصد ومن سار على الدرب وصل.`],
  ['العلم نور', 'ar', 'ar-short', 1, `العلم نور والجهل ظلام فاطلب العلم من المهد إلى اللحد.`],
  ['صباح الخير', 'ar', 'ar-short', 1, `صباح الخير يا صديقي وأتمنى لك يوما جميلا مليئا بالنجاح والسعادة.`],
  ['الوقت', 'ar', 'ar-short', 1, `الوقت كالسيف إن لم تقطعه قطعك فاستثمر كل دقيقة في تعلم شيء جديد.`],
  ['الكتاب', 'ar', 'ar-short', 1, `الكتاب خير جليس في الزمان وأفضل رفيق في السفر والحضر.`],
  ['العراق', 'ar', 'ar-short', 1, `العراق بلد الحضارات القديمة وأرض النهرين دجلة والفرات.`],
  ['التدريب', 'ar', 'ar-short', 1, `التدريب اليومي القصير أفضل من تدريب طويل مرة واحدة في الأسبوع.`],
  ['الأصابع', 'ar', 'ar-short', 1, `ضع أصابعك على الصف الأوسط ولا تنظر إلى لوحة المفاتيح أثناء الكتابة.`],

  // ───────────── Arabic · medium ─────────────
  ['أهمية الكتابة باللمس', 'ar', 'ar-medium', 2, `الكتابة باللمس تعني أن تكتب دون أن تنظر إلى المفاتيح، وتعتمد على ذاكرة الأصابع. كلما تدربت أكثر ازدادت سرعتك وقلت أخطاؤك، ووفرت وقتا كبيرا في الدراسة والعمل كل يوم.`],
  ['القراءة', 'ar', 'ar-medium', 2, `القراءة غذاء العقل وبوابة المعرفة، فمن قرأ كثيرا اتسع أفقه وتحسنت لغته وقوي تعبيره. اجعل لنفسك وقتا ثابتا كل يوم للقراءة، ولو كان عشر دقائق فقط قبل النوم.`],
  ['الحياة الجامعية', 'ar', 'ar-medium', 2, `الحياة الجامعية مرحلة مهمة في بناء شخصية الإنسان وتحديد مستقبله. فيها يتعلم الطالب الاعتماد على نفسه، وينظم وقته بين المحاضرات والمراجعة والأنشطة، ويبني صداقات تدوم طويلا.`],
  ['الحاسوب', 'ar', 'ar-medium', 2, `الحاسوب جهاز إلكتروني يستقبل البيانات ويعالجها وفق تعليمات محددة ثم يعرض النتائج. دخل الحاسوب كل مجالات الحياة تقريبا، من التعليم والطب إلى الصناعة والتجارة والترفيه.`],
  ['الصحة تاج', 'ar', 'ar-medium', 2, `الصحة تاج على رؤوس الأصحاء لا يراه إلا المرضى. حافظ على نومك المنتظم، واشرب الماء بكثرة، وتناول طعاما متوازنا، وامش نصف ساعة يوميا، وستشعر بفرق كبير في نشاطك وتركيزك.`],
  ['العمل التطوعي', 'ar', 'ar-medium', 2, `العمل التطوعي يقوي الروابط بين أفراد المجتمع ويزرع روح التعاون والمسؤولية في نفوس الشباب. شارك في حملة لتنظيف الحي أو لمساعدة المحتاجين، وستكتشف متعة العطاء بلا مقابل.`],
  ['اللغة العربية', 'ar', 'ar-medium', 2, `اللغة العربية من أغنى لغات العالم بالمفردات والمعاني، وهي لغة القرآن الكريم والشعر والأدب. والحفاظ عليها واجب علينا جميعا، ويبدأ بحسن استخدامها في الكتابة والحديث اليومي.`],

  // ───────────── Arabic · long ─────────────
  ['بغداد عبر التاريخ', 'ar', 'ar-long', 3, `تأسست مدينة بغداد في القرن الثاني الهجري على ضفاف نهر دجلة، وسرعان ما أصبحت عاصمة الدولة العباسية ومركزا عالميا للعلم والثقافة. ضمت المدينة بيت الحكمة الذي اجتمع فيه العلماء والمترجمون من مختلف الأمم، فترجموا كتب الفلسفة والطب والرياضيات والفلك، وأضافوا إليها اكتشافات جديدة غيرت مسار الحضارة الإنسانية. وما زالت بغداد حتى اليوم تحتفظ بذاكرة عريقة، وأسواقا قديمة، ومقاهي أدبية تجمع الشعراء والكتاب والقراء، وتروي لزوارها حكايات ألف عام.`],
  ['كيف تتعلم مهارة جديدة', 'ar', 'ar-long', 3, `لتتعلم أي مهارة جديدة بنجاح عليك أن تبدأ بهدف واضح وصغير يمكن قياسه، ثم تقسمه إلى خطوات بسيطة تنجزها يوما بعد يوم. خصص وقتا ثابتا للتدريب، وابتعد عن المشتتات مثل الهاتف والإشعارات، وراجع أخطاءك بهدوء بدلا من الغضب منها. لا تقارن نفسك بالآخرين، بل قارن نفسك بما كنت عليه بالأمس. ومع الاستمرار ستلاحظ أن ما كان صعبا في البداية أصبح عادة سهلة، وأن التقدم البطيء المنتظم يتفوق دائما على الحماس المؤقت.`],
  ['الطاقة المتجددة', 'ar', 'ar-long', 3, `تعد الطاقة المتجددة من أهم الحلول لمواجهة التغير المناخي وتقليل الاعتماد على الوقود الأحفوري. فالشمس ترسل إلى الأرض في ساعة واحدة طاقة تكفي حاجة البشر لعام كامل، والرياح تدير توربينات عملاقة تنتج الكهرباء دون دخان أو ضجيج مزعج. وتملك المنطقة العربية مساحات واسعة من الصحارى المشمسة، ما يجعلها مؤهلة لتكون مركزا عالميا لإنتاج الطاقة النظيفة، إذا توفرت الاستثمارات والكفاءات الشابة المدربة على صيانة هذه الأنظمة وتطويرها.`],
  ['رحلة الإنترنت', 'ar', 'ar-long', 3, `بدأ الإنترنت في ستينيات القرن الماضي كشبكة صغيرة تربط عددا قليلا من الجامعات والمراكز البحثية، ثم توسع تدريجيا حتى صار يربط مليارات الأجهزة حول العالم. وبفضل الشبكة العنكبوتية أصبح بإمكان أي طالب أن يتابع محاضرة من جامعة بعيدة، وأن يتواصل مع زملائه في ثوان معدودة. غير أن هذا الانفتاح يحمل مخاطر، مثل انتشار الأخبار الكاذبة وسرقة البيانات، لذلك يحتاج كل مستخدم إلى وعي رقمي يحميه ويجعله أكثر مسؤولية.`],
  ['قيمة العمل الجماعي', 'ar', 'ar-long', 3, `ينجح الفريق حين يعرف كل عضو دوره ويحترم دور غيره، وحين يكون الهدف المشترك أهم من المصلحة الشخصية. والعمل الجماعي لا يعني غياب الخلاف، بل يعني إدارة الخلاف بالحوار والاستماع الجيد. فكر في فريق كرة القدم، فالمهاجم لا يسجل هدفا دون تمريرة من زميله، والحارس لا يحمي المرمى دون دفاع منظم. وهكذا في الشركات والجامعات والمشاريع الصغيرة، فالنتائج الكبيرة تصنعها أيد كثيرة تعمل بانسجام.`],

  // ───────────── English · short ─────────────
  ['Getting Started', 'en', 'en-short', 1, `Practice a little every day and your fingers will learn the keyboard.`],
  ['Home Row', 'en', 'en-short', 1, `Rest your fingers on the home row and keep your eyes on the screen.`],
  ['Quick Fox', 'en', 'en-short', 1, `The quick brown fox jumps over the lazy dog near the quiet river.`],
  ['Morning Routine', 'en', 'en-short', 1, `A good morning starts with a glass of water and a clear plan for the day.`],
  ['Accuracy First', 'en', 'en-short', 1, `Accuracy comes first, speed follows, and both grow with patience.`],
  ['Small Steps', 'en', 'en-short', 1, `Small steps every day lead to big results over time.`],
  ['Reading Habit', 'en', 'en-short', 1, `Reading a few pages each night can change the way you think.`],
  ['Calm Village', 'en', 'en-short', 1, `The sun rose slowly over the hills and the village woke up to a calm, golden day.`],
  ['Teamwork', 'en', 'en-short', 1, `Great teams listen well, share the work, and celebrate every win together.`],

  // ───────────── English · medium ─────────────
  ['Touch Typing', 'en', 'en-medium', 2, `Touch typing means writing without looking at the keys. Each finger is responsible for a small group of letters, and with enough practice your hands move on their own. The result is faster writing, fewer mistakes, and much less strain on your eyes and neck.`],
  ['The Library', 'en', 'en-medium', 2, `A library is more than a room full of books. It is a quiet place where people meet ideas from every century and every corner of the world. Students prepare for exams there, writers search for inspiration, and children discover their first stories.`],
  ['Healthy Habits', 'en', 'en-medium', 2, `Healthy habits are built slowly, not overnight. Start with a regular sleep schedule, add a short walk after lunch, and drink water throughout the day. After a few weeks these small choices become routine, and you will notice more energy and a calmer mind.`],
  ['Time Management', 'en', 'en-medium', 2, `Good time management begins with knowing what matters most. Write down your three main tasks each morning, finish the hardest one first, and take short breaks between sessions. At the end of the day, review what worked so tomorrow can be even more productive.`],
  ['A City at Night', 'en', 'en-medium', 2, `When the sun sets, the city changes its face. Street lamps glow along the river, cafes fill with friendly chatter, and the smell of fresh bread drifts from a small bakery. Everything slows down for an hour, as if the whole town were taking a deep breath.`],
  ['Learning Languages', 'en', 'en-medium', 2, `Learning a new language opens doors to new cultures and careers. Listen every day, speak even when you make mistakes, and read things you truly enjoy. Do not worry about perfect grammar at first, because fluency grows from regular and joyful practice.`],
  ['Climate and Cities', 'en', 'en-medium', 2, `Cities around the world are planting trees, building bike lanes, and switching to clean energy to reduce pollution. These changes help people breathe better air, save money, and enjoy greener streets. Small local actions, repeated by millions, can shape a healthier planet.`],

  // ───────────── English · long ─────────────
  ['The Story of Writing', 'en', 'en-long', 3, `Writing is one of humanity's greatest inventions. More than five thousand years ago, people in Mesopotamia pressed reeds into wet clay to record harvests, trade, and laws. Over the centuries, pictures turned into symbols, and symbols turned into alphabets that anyone could learn. The printing press later carried written ideas to millions of readers, and today keyboards and screens let us publish a thought to the whole world in a single second. Every time we type a sentence, we continue a very old tradition that connects us to scribes, poets, and scientists of the past.`],
  ['Building a Career', 'en', 'en-long', 3, `A strong career is rarely built by luck alone. It grows from curiosity, consistent effort, and the courage to try difficult things. Begin by learning the fundamentals of your field, then look for small projects where you can apply them in real situations. Ask for feedback, and listen carefully even when it is uncomfortable. Find mentors who are a few steps ahead of you, and help people who are a few steps behind. Over many years, these habits create a reputation for reliability, and reputation opens doors that no resume can open by itself.`],
  ['The Power of Sleep', 'en', 'en-long', 3, `Sleep is not wasted time; it is when the brain repairs itself. During deep sleep, the body restores muscles, strengthens the immune system, and clears waste from the nervous system. During dream sleep, memories are sorted and connected, which is why a good night's rest improves learning more than an extra hour of late studying. Adults generally need between seven and nine hours each night. To sleep better, keep a regular schedule, avoid bright screens before bed, and keep your bedroom cool, dark, and quiet.`],
  ['Exploring the Ocean', 'en', 'en-long', 3, `The ocean covers more than seventy percent of our planet, yet most of it remains unexplored. Beneath the waves lie mountain ranges taller than the Alps, valleys deeper than the Grand Canyon, and creatures that glow in complete darkness. Scientists use robots, satellites, and sensors to study currents that carry heat around the globe and shape the weather on every continent. Protecting the ocean from plastic pollution and overfishing is not only about saving animals; it is about protecting the air we breathe, the food we eat, and the climate we depend on.`],
  ['How Habits Work', 'en', 'en-long', 3, `Every habit follows a simple loop: a cue, a routine, and a reward. The cue is a signal, such as the alarm clock or a notification. The routine is the action you take, and the reward is the feeling that tells your brain the loop is worth repeating. To build a good habit, make the cue obvious, the routine easy, and the reward immediate. To break a bad habit, hide the cue and replace the routine with something better. Be patient with yourself, because changing behavior takes weeks of repetition before it starts to feel natural.`],

  // ───────────── Technical ─────────────
  ['How Computers Store Data', 'en', 'technical', 3, `Computers store information as binary digits, called bits, which can be either zero or one. Eight bits form a byte, and a single byte can represent a letter, a small number, or a part of an image. Files are organized on a drive by a file system, which keeps track of where every piece of data is stored.`],
  ['Understanding the CPU', 'en', 'technical', 3, `The central processing unit executes instructions one after another at billions of cycles per second. Modern processors contain several cores, allowing them to run multiple tasks in parallel. A small, very fast memory called the cache keeps frequently used data close to the cores to reduce waiting time.`],
  ['Relational Databases', 'en', 'technical', 3, `A relational database organizes information into tables made of rows and columns. Each table has a primary key that uniquely identifies every record, and foreign keys link related tables together. Queries written in SQL allow applications to read, insert, update, and delete data safely and efficiently.`],
  ['Operating Systems', 'en', 'technical', 3, `An operating system manages the hardware and provides services to applications. It schedules processes, allocates memory, controls access to files, and communicates with devices through drivers. Without it, every program would need to know the exact details of the machine it runs on.`],
  ['Cloud Computing', 'en', 'technical', 3, `Cloud computing delivers servers, storage, and software over the internet instead of local machines. Organizations pay only for the resources they use, and they can scale up during busy periods and scale down afterwards. Providers replicate data across multiple regions to improve reliability and reduce downtime.`],
  ['الذاكرة والمعالج', 'ar', 'technical', 3, `يتكون الحاسوب من معالج يتولى تنفيذ التعليمات، وذاكرة عشوائية تحفظ البيانات مؤقتا أثناء التشغيل، ووحدة تخزين تحتفظ بالملفات بعد إغلاق الجهاز. وكلما زادت سعة الذاكرة وسرعة المعالج استطاع الجهاز تشغيل برامج أكبر بسلاسة أكثر.`],
  ['أنظمة التشغيل', 'ar', 'technical', 3, `نظام التشغيل هو البرنامج الأساسي الذي يدير موارد الحاسوب ويسمح للمستخدم بالتعامل معه بسهولة. فهو ينظم تشغيل البرامج، ويوزع الذاكرة بينها، ويتحكم بالملفات والأجهزة المتصلة، ويوفر واجهة رسومية مريحة للمستخدم.`],

  // ───────────── Technology ─────────────
  ['Artificial Intelligence', 'en', 'technology', 2, `Artificial intelligence helps computers learn patterns from data and make useful predictions. It is already used to translate languages, recognize speech, recommend videos, and assist doctors in reading medical images. As the technology improves, it is important to use it responsibly and to protect people's privacy.`],
  ['Smartphones', 'en', 'technology', 2, `A modern smartphone is a powerful computer that fits in your pocket. It contains a camera, a compass, a map, a music player, and a connection to the whole internet. Ten years ago these tools needed separate devices, and now they work together in one small screen.`],
  ['Electric Vehicles', 'en', 'technology', 2, `Electric vehicles use batteries and electric motors instead of petrol engines. They produce no exhaust fumes, they are quiet, and they have fewer moving parts to repair. As charging stations become common and batteries get cheaper, more drivers are choosing to make the switch.`],
  ['The Internet of Things', 'en', 'technology', 3, `The Internet of Things connects everyday objects such as lamps, thermostats, and door locks to the network. Sensors collect information, and software decides how to respond, for example by turning off the lights when a room is empty. Good design and strong security are essential, because every connected device is also a possible entry point.`],
  ['الذكاء الاصطناعي', 'ar', 'technology', 2, `الذكاء الاصطناعي علم يهدف إلى تعليم الحاسوب كيف يتعلم من البيانات ويتخذ قرارات مفيدة. يستخدم اليوم في الترجمة وفهم الكلام والتشخيص الطبي وتوصية المحتوى. ومع تقدم هذه التقنية يجب أن نستخدمها بمسؤولية وأن نحافظ على خصوصية الناس.`],
  ['الهواتف الذكية', 'ar', 'technology', 2, `الهاتف الذكي حاسوب صغير يوضع في الجيب، وفيه كاميرا وخرائط ومشغل موسيقى واتصال دائم بالإنترنت. وقد غير هذا الجهاز طريقة تواصلنا ودراستنا وعملنا وتسوقنا، حتى أصبح من الصعب تخيل يومنا من دونه.`],
  ['الطائرات المسيرة', 'ar', 'technology', 3, `الطائرات المسيرة أجهزة تطير دون طيار على متنها وتتحكم بها وحدة تحكم عن بعد أو برنامج مسبق. تستخدم في التصوير والزراعة ومسح الأراضي وإنقاذ المفقودين، ويتطلب تشغيلها معرفة بالكهرباء والبرمجة وقوانين السلامة الجوية.`],

  // ───────────── Cybersecurity ─────────────
  ['Strong Passwords', 'en', 'cyber', 2, `A strong password is long, unique, and hard to guess. Use a phrase of several random words, add numbers and symbols if the site allows them, and never reuse the same password on two different accounts. A password manager can remember them all for you.`],
  ['Phishing Attacks', 'en', 'cyber', 3, `Phishing is a trick that uses fake emails or messages to steal passwords and personal data. The message often creates urgency, such as a warning that your account will be closed today. Before clicking any link, check the sender address, hover over the link to see its real destination, and when in doubt, open the website yourself.`],
  ['Two-Factor Authentication', 'en', 'cyber', 3, `Two-factor authentication adds a second step after the password, such as a code from an app or a physical security key. Even if an attacker learns your password, they still cannot sign in without the second factor. Enable it first on your email, banking, and social media accounts.`],
  ['The CIA Triad', 'en', 'cyber', 3, `Information security is built on three principles: confidentiality, integrity, and availability. Confidentiality means only authorized people can read the data. Integrity means the data cannot be changed without detection. Availability means systems and information are ready whenever legitimate users need them.`],
  ['Encryption Basics', 'en', 'cyber', 4, `Encryption converts readable data into unreadable ciphertext using a mathematical key. Symmetric algorithms such as AES use the same key to lock and unlock the data, while asymmetric algorithms such as RSA use a public key to encrypt and a private key to decrypt. HTTPS combines both to protect traffic between your browser and a website.`],
  ['كلمات المرور القوية', 'ar', 'cyber', 2, `كلمة المرور القوية طويلة وفريدة ويصعب تخمينها. استخدم عبارة من عدة كلمات عشوائية، ولا تكرر كلمة المرور نفسها في حسابين مختلفين، ولا تشاركها مع أحد مهما كان. ويمكنك الاستعانة ببرنامج لإدارة كلمات المرور حتى لا تنساها.`],
  ['التصيد الإلكتروني', 'ar', 'cyber', 3, `التصيد الإلكتروني أسلوب احتيالي يعتمد على رسائل مزيفة تنتحل صفة جهة موثوقة لسرقة بياناتك. انتبه إلى الرسائل التي تطلب منك التصرف بسرعة أو تهددك بإغلاق حسابك. تأكد من عنوان المرسل ولا تضغط على الروابط المشبوهة، وافتح الموقع الرسمي بنفسك دائما.`],
  ['الأمن السيبراني', 'ar', 'cyber', 3, `الأمن السيبراني هو حماية الأنظمة والشبكات والبيانات من الهجمات الرقمية. ويقوم على ثلاثة أهداف هي السرية والسلامة والتوافر. ويحتاج هذا المجال إلى مهندسين يفهمون الشبكات وأنظمة التشغيل والتشفير، ويتدربون باستمرار على اكتشاف الثغرات قبل أن يستغلها المهاجمون.`],
  ['الدفاع متعدد الطبقات', 'ar', 'cyber', 4, `لا يعتمد الدفاع السيبراني الجيد على أداة واحدة، بل على طبقات متعددة تعمل معا. فهناك جدار ناري يراقب حركة الشبكة، ومضاد فيروسات يحمي الأجهزة، وتحديثات منتظمة تسد الثغرات، ونسخ احتياطية تعيد البيانات عند الطوارئ، وتوعية للموظفين تمنع الأخطاء البشرية.`],

  // ───────────── Programming ─────────────
  ['JavaScript Function', 'en', 'programming', 4, `function add(a, b) { return a + b; } const total = add(12, 30); console.log(total);`],
  ['Python Loop', 'en', 'programming', 3, `for i in range(1, 6): print(f'Number {i} squared is {i * i}')`],
  ['Array Methods', 'en', 'programming', 4, `const evens = [1, 2, 3, 4, 5, 6].filter((n) => n % 2 === 0).map((n) => n * 10);`],
  ['SQL Query', 'en', 'programming', 4, `SELECT name, COUNT(*) AS total FROM orders WHERE status = 'paid' GROUP BY name ORDER BY total DESC;`],
  ['Arduino Blink', 'en', 'programming', 3, `void setup() { pinMode(13, OUTPUT); } void loop() { digitalWrite(13, HIGH); delay(500); digitalWrite(13, LOW); delay(500); }`],
  ['C++ Hello World', 'en', 'programming', 3, `#include <iostream> int main() { std::cout << "Hello, world!" << std::endl; return 0; }`],
  ['Git Basics', 'en', 'programming', 4, `git init && git add . && git commit -m 'first commit' && git branch -M main && git push -u origin main`],
  ['ما هي المتغيرات', 'ar', 'programming', 2, `المتغير في البرمجة هو مكان في الذاكرة نخزن فيه قيمة ونعطيه اسما، ويمكن تغيير قيمته أثناء تشغيل البرنامج. وتختلف أنواع المتغيرات بين أعداد صحيحة وأعداد عشرية ونصوص وقيم منطقية.`],
  ['الحلقات والشروط', 'ar', 'programming', 3, `تسمح الشروط للبرنامج باتخاذ قرارات بحسب الحالة، بينما تسمح الحلقات بتكرار مجموعة من التعليمات عدة مرات دون إعادة كتابتها. وبالجمع بين الشروط والحلقات يمكن بناء برامج قوية تحل مسائل معقدة.`],

  // ───────────── Telecom & Networks ─────────────
  ['How Networks Work', 'en', 'telecom', 3, `A network connects devices so they can exchange data. Each device has an address, and routers decide the best path for every packet. Switches connect devices inside a local network, while routers connect separate networks together, including your home network and the internet.`],
  ['IP Addresses', 'en', 'telecom', 3, `An IP address identifies a device on a network. IPv4 uses four numbers from 0 to 255 separated by dots, such as 192.168.1.10, while IPv6 uses longer hexadecimal addresses to provide a nearly unlimited supply. Private ranges are used inside homes and offices, and routers translate them to a public address.`],
  ['Wireless Signals', 'en', 'telecom', 3, `Wireless communication sends information through radio waves. The frequency, the power, and the antenna design determine how far a signal travels and how much data it can carry. Walls, metal objects, and other devices can weaken the signal, so placing the router in the open improves coverage.`],
  ['Fiber Optics', 'en', 'telecom', 3, `Fiber optic cables transmit data as pulses of light through thin strands of glass. Light travels with very little loss, so fiber can carry huge amounts of data over long distances at high speed. Undersea fiber cables connect continents and carry most of the world's international internet traffic.`],
  ['الشبكات', 'ar', 'telecom', 3, `الشبكة مجموعة من الأجهزة المتصلة ببعضها لتبادل البيانات والموارد. وتختلف الشبكات بحسب حجمها، فهناك الشبكة المحلية داخل البيت أو المؤسسة، والشبكة الواسعة التي تربط المدن والدول، والإنترنت هو أكبر شبكة في العالم.`],
  ['الاتصالات اللاسلكية', 'ar', 'telecom', 3, `تنقل الاتصالات اللاسلكية المعلومات عبر الموجات الكهرومغناطيسية دون الحاجة إلى أسلاك. ويعتمد مدى الإشارة وجودتها على التردد وقوة الإرسال وتصميم الهوائي والعوائق في الطريق، ولذلك يضع المهندسون الأبراج في أماكن مرتفعة لتغطية مساحات واسعة.`],
  ['طبقات الشبكة', 'ar', 'telecom', 4, `يقسم نموذج الاتصال الشبكات إلى طبقات متعددة، لكل طبقة وظيفة محددة. فالطبقة الفيزيائية تنقل الإشارات، وطبقة الشبكة توجه الحزم عبر العناوين، وطبقة النقل تضمن وصول البيانات سليمة، وطبقة التطبيقات تتعامل مع المستخدم مباشرة.`],

  // ───────────── Business & Management ─────────────
  ['Customer Focus', 'en', 'business', 2, `Successful businesses start by understanding their customers. They listen to complaints, watch how people use their products, and improve a little every week. When customers feel respected, they return, and they tell their friends.`],
  ['Writing a Business Plan', 'en', 'business', 3, `A business plan explains what you will sell, who will buy it, how you will reach them, and how the money will flow. It should include realistic costs, a simple marketing strategy, and clear goals for the first year. Investors and banks read it to decide whether your idea is worth supporting.`],
  ['Leadership', 'en', 'business', 3, `A good manager gives clear goals, trusts the team to find the best way, and offers help when needed. Praise is given in public, and criticism is shared in private. Leaders who listen first and decide second build teams that stay loyal in difficult times.`],
  ['إدارة المشاريع', 'ar', 'business', 3, `إدارة المشروع تعني تحديد الهدف والموارد والجدول الزمني، ثم متابعة التنفيذ ومعالجة المشكلات أولا بأول. ويحتاج مدير المشروع إلى مهارات التواصل والتنظيم واتخاذ القرار، وإلى قدرة على توزيع المهام بما يناسب قدرات كل عضو في الفريق.`],
  ['التسويق الإلكتروني', 'ar', 'business', 2, `يساعد التسويق الإلكتروني الشركات الصغيرة على الوصول إلى زبائن جدد بتكلفة منخفضة. يمكنك عرض منتجاتك عبر مواقع التواصل، وتصوير مقاطع قصيرة تشرح فوائدها، والرد بسرعة على أسئلة الزبائن، فالثقة هي أهم رأس مال في التجارة.`],
  ['ريادة الأعمال', 'ar', 'business', 3, `ريادة الأعمال رحلة تبدأ بفكرة وتنمو بالعمل والمثابرة. قد يفشل المشروع الأول، لكن الريادي الذكي يتعلم من تجربته ويعيد المحاولة بخطة أفضل. ابدأ صغيرا، واختبر فكرتك مع زبائن حقيقيين، ولا تنفق أموالا كثيرة قبل أن تتأكد من الطلب.`],

  // ───────────── Science & Culture ─────────────
  ['The Solar System', 'en', 'science', 2, `Our solar system has eight planets that travel around the sun. Mercury is the closest, Earth is the only one known to support life, and Jupiter is so large that all the other planets could fit inside it. Light from the sun takes about eight minutes to reach us.`],
  ['The Water Cycle', 'en', 'science', 2, `Water moves continuously between the sea, the air, and the land. The sun heats the oceans and the water rises as vapor. High in the sky it cools and forms clouds, and later it falls as rain or snow, filling rivers and lakes before returning to the sea.`],
  ['The Human Brain', 'en', 'science', 3, `The human brain contains about eighty-six billion neurons that communicate through tiny electrical and chemical signals. Each time you learn something new, connections between neurons grow stronger. This is why repeated practice, like typing every day, slowly turns effort into automatic skill.`],
  ['حضارة بلاد الرافدين', 'ar', 'science', 3, `نشأت في بلاد الرافدين أقدم الحضارات في التاريخ، كالسومرية والأكادية والبابلية والآشورية. وفيها اخترع الإنسان الكتابة المسمارية، وصاغ حمورابي قوانين مكتوبة، وبنى الناس زقورات ومدنا منظمة، فكان العراق مهدا حقيقيا للحضارة.`],
  ['ابن الهيثم', 'ar', 'science', 3, `ابن الهيثم عالم عربي عاش في القرن الرابع الهجري، ويعد من أوائل من اعتمدوا المنهج التجريبي. درس الضوء والبصريات، وفسر كيف نرى الأشياء، وألف كتاب المناظر الذي أثر في علماء أوروبا لقرون طويلة.`],
  ['دورة الماء', 'ar', 'science', 2, `يتحرك الماء باستمرار بين البحر والجو واليابسة. تسخن الشمس مياه البحار فتتبخر وترتفع إلى الأعلى، وهناك تبرد وتتكون الغيوم، ثم تسقط على شكل مطر أو ثلج وتملأ الأنهار والبحيرات والآبار الجوفية.`],
  ['المجموعة الشمسية', 'ar', 'science', 2, `تتألف المجموعة الشمسية من الشمس وثمانية كواكب تدور حولها. عطارد أقرب الكواكب إلى الشمس، والأرض هي الكوكب الوحيد المعروف بوجود الحياة عليه، والمشتري أكبرها حجما، ويحتاج ضوء الشمس إلى نحو ثماني دقائق ليصل إلينا.`],

  // ───────────── Daily life ─────────────
  ['At the Market', 'en', 'daily', 1, `I went to the market early to buy fresh bread, tomatoes, and a bag of rice for dinner.`],
  ['A Phone Call', 'en', 'daily', 1, `Hello, this is Sam. Could you please call me back when you are free? Thank you very much.`],
  ['Weekend Plans', 'en', 'daily', 2, `On Friday we will visit my grandparents, help in the garden, and have a big lunch together. In the evening we might watch a film or walk by the river if the weather is nice.`],
  ['Cooking Pasta', 'en', 'daily', 2, `To cook pasta, bring a large pot of salted water to a boil, add the pasta, and stir gently. After about ten minutes, taste a piece, drain the water, and mix the pasta with your favorite sauce while it is still hot.`],
  ['في السوق', 'ar', 'daily', 1, `ذهبت إلى السوق صباحا واشتريت الخبز الطازج والطماطم وكيسا من الرز لعشاء العائلة.`],
  ['مع الأصدقاء', 'ar', 'daily', 1, `اتفقنا أنا وأصدقائي على اللقاء مساء الخميس في المقهى القريب من الجامعة لنتحدث ونشرب الشاي.`],
  ['يوم دراسي', 'ar', 'daily', 2, `استيقظت مبكرا وتناولت فطوري ثم ركبت الحافلة إلى الجامعة. حضرت محاضرتين وراجعت دروسي في المكتبة، وبعد الغداء عدت إلى البيت وأكملت واجباتي قبل أن أنام.`],
  ['الطبخ', 'ar', 'daily', 2, `لتحضير الرز مع الخضار نغسل الرز جيدا ونقطع البصل والجزر والبطاطا، ثم نقليها قليلا في الزيت ونضيف الماء والملح والبهارات، ونترك القدر على نار هادئة حتى ينضج الطعام.`],

  // ───────────── Advanced professional ─────────────
  ['Numbers and Symbols', 'en', 'advanced', 4, `Invoice #4821 was issued on 12/03/2026 for $1,250.75 (including 15% tax); payment is due within 30 days, otherwise a late fee of 2.5% applies. Contact: billing@example.com.`],
  ['Network Report', 'en', 'advanced', 4, `In the third quarter, network latency decreased from 87 ms to 54 ms after the firmware update; packet loss stayed below 0.3%, and throughput peaked at 940 Mbps during the stress test. Further optimization is scheduled for Q4.`],
  ['Formal Letter', 'en', 'advanced', 4, `Dear Dr. Harrison, I am writing to express my interest in the research position advertised on your department's website. I hold a bachelor's degree in communications engineering, and I have completed projects in signal processing, embedded systems, and network security. I would welcome the opportunity to discuss how my skills might contribute to your team. Yours sincerely, Ahmed.`],
  ['The Old Lighthouse', 'en', 'advanced', 4, `The old lighthouse stood alone on the cliff, patient and stubborn, as if it had made a promise to the sea that no storm could break; every night, for ninety years, its light had crossed the dark water, asking only that someone, somewhere, would look up and feel less alone.`],
  ['قطعة أدبية', 'ar', 'advanced', 4, `جلس الشيخ تحت شجرة النخيل يراقب غروب الشمس على ضفة النهر، وقال لحفيده: يا بني، إن الحياة مثل هذا النهر، تجري ولا تعود، فاغتنم كل لحظة منها بالعمل الصالح والكلمة الطيبة، ولا تؤجل خير اليوم إلى الغد، فالغد لا يضمنه أحد.`],
  ['رسالة رسمية', 'ar', 'advanced', 4, `السيد المحترم مدير شؤون الطلبة، تحية طيبة، أتقدم إليكم بطلبي هذا راجيا الموافقة على نقلي إلى الدراسة الصباحية للفصل القادم، وذلك لظروف عملي الحالية. وأرفق طيه الوثائق المطلوبة، شاكرا لكم حسن تعاونكم، وتفضلوا بقبول فائق الاحترام والتقدير.`],
]

export const BUILTIN_TEXTS: TextItem[] = ROWS.map(([title, lang, category, difficulty, content], i) => ({
  id: `b${String(i + 1).padStart(3, '0')}`,
  title,
  lang,
  category,
  difficulty,
  content,
}))
