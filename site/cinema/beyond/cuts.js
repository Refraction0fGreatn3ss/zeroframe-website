// February editorial preview. Set enabled to false to remove a chapter from
// navigation, playback and deep links. Edit either language here and reload.
// Exported standalone MP4s are separate fixed cuts, regenerate them after edits.
window.zeroFrameCuts = [
  {
    id: "ghostwire", enabled: true, name: "GHOSTWIRE", poster: 3.48,
    group: "evidence",
    summary: ["Shows where a sensor missed TCP traffic and how that gap affects an alert.","يكشف الفجوات في اتصالات TCP المسجّلة لتعرف متى يعرض التنبيه جزءاً من الصورة."],
    action: ["Check the sensor’s coverage before you rule out a suspicious connection.","تحقّق من تغطية المستشعر قبل استبعاد اتصال مريب."],
    tags: ["visibility gaps tcp missing traffic blind spot فجوات الرصد التغطية"],
    title: ["What did the sensor miss?", "ما الذي فات المستشعر؟"],
    answer: ["A reply reveals a gap in the recording.", "يكشف ردّ الخادم فجوة في التسجيل."],
    body: ["A server confirms it received 40 MB. The sensor saw 25 MB. The missing 15 MB matter when you judge the alert.", "أكّد الخادم استلام 40 ميغابايت. رصد المستشعر 25 منها. تؤثّر الفجوة البالغة 15 ميغابايت في تقييمك للتنبيه."],
    detail: ["GHOSTWIRE compares TCP acknowledgements with the bytes the sensor saw. It marks the connection as complete, incomplete, visible in one direction or impossible to assess. The finding travels with the alert. It cannot recover the missing content or assess UDP and QUIC this way.", "يقارن GHOSTWIRE إقرارات استلام TCP بما رصده المستشعر. ويبيّن مع التنبيه إن كان الرصد كاملاً أو ناقصاً أو في اتجاه واحد أو متعذّر التقييم. لا يستعيد المحتوى المفقود ولا تنطبق هذه الطريقة على UDP أو QUIC."],
    alt: ["A returning pulse outlines the empty space between two optical fibres.", "ترسم نبضة عائدة حدود الفجوة بين ليفين ضوئيين."]
  },
  {
    id: "echo", enabled: true, name: "ECHO", poster: 4.65,
    group: "evidence",
    summary: ["Traces warnings back to their sources so a repeated report counts once.","يتتبّع مصادر التحذيرات حتى لا يُحتسب التقرير المكرّر أكثر من مرة."],
    action: ["Look for another independent source before escalating.","ابحث عن مصدر مستقل آخر قبل تصعيد الحالة."],
    tags: ["independent evidence duplicate warnings origin مصدر مستقل تكرار التحذيرات"],
    title: ["Five warnings. How many sources?", "خمسة تحذيرات. كم مصدراً وراءها؟"],
    answer: ["Four share a source. One is unknown.", "أربعة من مصدر واحد. والخامس مجهول المصدر."],
    body: ["Five tools flag the same domain. Four cite the same list. The fifth gives no source. That leaves one independent source you can identify.", "حذّرت خمس أدوات من النطاق نفسه. اعتمدت أربع منها على قائمة واحدة، ولم تذكر الخامسة مصدرها. إذن لدينا مصدر مستقل واحد نعرفه."],
    detail: ["ECHO traces reports back as far as their sources allow. It recognises ZeroFrame’s own alerts when other tools send them back. Remove a source in the blackout view to see which conclusions still have support.", "يتتبّع ECHO أصل كل تقرير بقدر ما تتيحه معلومات المصدر. ويتعرّف على تنبيهات ZeroFrame عندما تعود عبر أدوات أخرى. استبعد مصدراً في عرض الحجب لترى أيّ الاستنتاجات لا يزال يستند إلى أدلة."],
    alt: ["Four lit paths converge. A fifth ends before its source is known.", "تلتقي أربعة مسارات مضيئة، وينتهي الخامس قبل أن يتّضح مصدره."]
  },
  {
    id: "survival", enabled: true, name: "Survival Engine", poster: 2.98,
    group: "response",
    summary: ["Shows which teams and services could lose access if you isolate a device.","يوضّح الفِرق والخدمات التي قد تفقد الاتصال إذا عزلت جهازاً."],
    action: ["Compare a narrower restriction with full isolation before you approve a change.","قارن بين تقييد محدّد والعزل الكامل قبل الموافقة على التغيير."],
    tags: ["impact dependencies risk continuity service isolation أثر الاعتماد العزل الخدمات"],
    title: ["What could a block interrupt?", "ما الذي قد يتعطّل بسبب الحظر؟"],
    answer: ["A file server also keeps orders moving.", "يعتمد نظام الطلبات على خادم الملفات أيضاً."],
    body: ["Isolating one file server could disrupt 34 PCs and the ordering system. Restricting outbound connections could keep orders moving.", "قد يؤثّر عزل خادم ملفات واحد على 34 حاسوباً وعلى نظام الطلبات. وقد يستمرّ العمل إذا اقتصر التقييد على الاتصالات الصادرة."],
    detail: ["Survival Engine follows dependencies in observed traffic. Compare isolation, selective restrictions, a single service block and monitoring. It shows where the evidence runs out and later compares the estimate with what happened. Your team chooses the response.", "يتتبّع Survival Engine علاقات الاعتماد في حركة الشبكة المرصودة. قارن بين العزل والتقييد الانتقائي وحظر خدمة واحدة والمراقبة. يوضّح حدود الأدلة ثم يقارن التقدير بما حدث فعلاً. يختار فريقك الإجراء."],
    alt: ["An isolation simulation dims dependent systems in expanding rings. Other connections stay lit.", "تُظهر محاكاة العزل انطفاء الأنظمة التابعة تباعاً، وتبقى اتصالات أخرى مضيئة."]
  },
  {
    id: "aftermath", enabled: true, name: "Aftermath", poster: 4.18,
    group: "response",
    summary: ["Checks whether a block holds for seven days and reopens the incident if the connection returns.","يراقب فاعلية الحظر لسبعة أيام ويعيد فتح الحادثة إذا عاد الاتصال."],
    action: ["Check the returning connection and decide whether to revise the block.","افحص الاتصال العائد وقرّر إن كان الحظر يحتاج إلى تعديل."],
    tags: ["response return regression verification block الاحتواء حظر عودة الاتصال"],
    title: ["Did the block hold?", "هل استمرّ الحظر؟"],
    answer: ["Six hours later, the connection returns.", "بعد ست ساعات، عاد الاتصال."],
    body: ["The team blocks a connection at 10 am. At 4 pm the sensor sees it again. Aftermath reopens the original incident so the team can act.", "حظر الفريق اتصالاً في العاشرة صباحاً، ورصده المستشعر مجدداً في الرابعة عصراً. يعيد Aftermath فتح الحادثة الأصلية ليتابعها الفريق."],
    detail: ["Checks run after 5 minutes, 1 hour, 6 hours, 24 hours and 7 days. Verification needs a working sensor, a device that is on and visible, and very little loss. If visibility is insufficient, silence proves nothing. Aftermath reports the outcome and leaves repairs to your team.", "تجري المراجعة بعد 5 دقائق وساعة و6 ساعات و24 ساعة و7 أيام. يتطلّب التحقّق مستشعراً يعمل وجهازاً قيد التشغيل يمكن رصده وفقداً ضئيلاً جداً للبيانات. لا يكفي غياب الحركة للحكم بالنجاح. يعرض Aftermath النتيجة ويتولّى فريقك المعالجة."],
    alt: ["The signal reappears at the third of five checkpoints.", "تعود الإشارة عند نقطة المراجعة الثالثة من خمس نقاط."]
  },
  {
    id: "hive", enabled: true, name: "HIVE MIND", poster: 5.54,
    group: "investigate",
    summary: ["Connects attempts by different accounts or devices to reach the same restricted resource.","يربط بين محاولات حسابات أو أجهزة مختلفة للوصول إلى المورد المحمي نفسه."],
    action: ["Check shift changes and permissions before treating the activity as suspicious.","راجِع تغييرات المناوبات والصلاحيات قبل اعتبار النشاط مريباً."],
    tags: ["access accounts payroll agent هدف حسابات الرواتب صلاحيات"],
    title: ["A new account. The same goal?", "حساب جديد. هل الهدف واحد؟"],
    answer: ["Two independent links warrant a closer look.", "رابطان مستقلان يستدعيان التحقيق."],
    body: ["One account is refused access to payroll. Two days later a different account opens that folder on the same PC. Could a shift change explain it?", "رُفض طلب حساب للوصول إلى مجلد الرواتب. وبعد يومين فتحه حساب آخر على الحاسوب نفسه. هل يفسّر تبدّل المناوبة ما حدث؟"],
    detail: ["HIVE MIND follows a denied goal across accounts, devices and automated agents. It checks for routine explanations such as backups or later approval. Opening an investigation requires at least two independent links. It assigns no score to a person and cannot tell who was at the keyboard.", "يتتبّع HIVE MIND الهدف بعد رفض الطلب عبر الحسابات والأجهزة والوكلاء الآليين. ويفحص تفسيرات عادية كالنسخ الاحتياطي أو موافقة لاحقة. يتطلّب فتح التحقيق رابطين مستقلين على الأقل. لا يمنح الأشخاص درجات ولا يحدّد من كان يستخدم الجهاز."],
    alt: ["Two paths reach one vault. Two separate links appear between the accounts.", "يصل مساران إلى خزنة واحدة، ويظهر رابطان مستقلان بين الحسابين."]
  },
  {
    id: "lab", enabled: true, name: "Parallel Reality Lab", poster: 4.74,
    group: "response",
    summary: ["Replays recorded traffic to show what a different response might have changed.","يعيد محاكاة حركة مسجّلة ليوضّح ما كان يمكن أن يتغيّر لو اختلفت الاستجابة."],
    action: ["Compare response times before changing your team’s playbook.","قارن توقيتات الاستجابة قبل تعديل إجراءات فريقك."],
    tags: ["simulation what if replay محاكاة توقيت إعادة"],
    title: ["What if we had acted earlier?", "ماذا لو تدخّلنا أبكر؟"],
    answer: ["Replay one incident with a different decision.", "أعِد محاكاة الحادثة بقرار مختلف."],
    body: ["The team isolated a PC at 2 pm. In a simulation, acting at 1 pm would have stopped two of the next three recorded connections.", "عزل الفريق حاسوباً في الثانية ظهراً. وفي المحاكاة كان عزله في الواحدة سيمنع اتصالين من أصل ثلاثة اتصالات مسجّلة لاحقاً."],
    detail: ["Compare up to twelve simulated versions of recorded traffic, including one with no action. Change the timing, device or restriction to see which connections might stop, end early or remain possible. The live network stays untouched. An attacker’s next move remains unknown.", "قارن ما يصل إلى 12 محاكاة لحركة مسجّلة، منها سيناريو دون تدخّل. غيّر التوقيت أو الجهاز أو القيد لمعرفة أي الاتصالات كان سيتوقّف أو ينتهي مبكراً أو يبقى ممكناً. لا تتغيّر الشبكة الفعلية وتبقى الخطوة التالية للمهاجم مجهولة."],
    alt: ["One recorded path branches into simulated timelines with different stopping points.", "يتفرّع مسار مسجّل إلى سيناريوهات محاكاة تتوقّف عند نقاط مختلفة."]
  },
  {
    id: "paradox", enabled: true, name: "PARADOX", poster: 4.36,
    group: "investigate",
    summary: ["Finds reports and decisions that rely on a mistaken assumption.","يحدّد التقارير والقرارات التي استندت إلى افتراض خاطئ."],
    action: ["Revisit the affected cases and leave the original records intact.","راجِع الحالات المتأثرة مع الحفاظ على السجلات الأصلية."],
    tags: ["corrected assumption review error challenge conclusions تصحيح خطأ الاستنتاجات"],
    title: ["What if we were wrong?", "ماذا لو أخطأنا؟"],
    answer: ["Correct one assumption. See what still holds.", "صحّح افتراضاً واحداً وانظر ما الذي يصمد."],
    body: ["An address belonged to a different device. Of twelve conclusions, three lose their support, eight still have evidence and one remains unresolved.", "اتّضح أن العنوان يخصّ جهازاً آخر. من بين 12 استنتاجاً، فقدت ثلاثة سندها، وبقيت ثمانية تدعمها الأدلة، وظلّ واحد دون حسم."],
    detail: ["When an analyst challenges a conclusion, PARADOX traces the decisions and reports that relied on it. Inspect the evidence for and against each one and see what cannot be assessed. A reviewer decides what to revise. Records stay intact.", "عندما يراجع المحلّل استنتاجاً، يتتبّع PARADOX القرارات والتقارير التي اعتمدت عليه. افحص الأدلة المؤيّدة والمعارضة وما يتعذّر تقييمه. يقرّر المراجع ما يحتاج إلى تعديل، وتبقى السجلات محفوظة."],
    alt: ["Three glass blocks drop when a support retracts. Others stay on independent supports.", "تهبط ثلاث كتل زجاجية عند سحب دعامة وتبقى الكتل الأخرى على دعامات مستقلة."]
  }
]
