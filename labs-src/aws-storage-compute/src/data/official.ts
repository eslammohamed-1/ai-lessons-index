/**
 * أرقام المعمل من صفحات رسمية اتفتحت في 17 ديسمبر 2026.
 * التخزين من دليل S3 و EBS و EFS. التشغيل من Lambda و Kubernetes و SQS.
 */

export type DocFact = {
  id: string;
  tags: string[];
  title: string;
  value: string;
  caveat?: string;
  source: string;
  url?: string;
};

export type DocLink = {
  id: string;
  title: string;
  url: string;
  source: string;
};

export const LAMBDA_LIMITS: {
  timeoutMaxSeconds: number;
  timeoutSource: string;
  timeoutUrl?: string;
  managedAsyncMaxSeconds?: number;
  memoryMinMb?: number;
  memoryMaxMb?: number;
  ephemeralMinMb?: number;
  ephemeralMaxMb?: number;
  memorySource?: string;
  memoryUrl?: string;
} = {
  timeoutMaxSeconds: 1800,
  managedAsyncMaxSeconds: 5400,
  timeoutSource: "Lambda quotas",
  timeoutUrl: "https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html",
  memoryMinMb: 128,
  memoryMaxMb: 10240,
  ephemeralMinMb: 512,
  ephemeralMaxMb: 10240,
  memorySource: "Lambda quotas",
  memoryUrl: "https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html",
};

export const STORAGE_CLASS_RULES = {
  standard: {
    name: "S3 Standard",
    minDays: 0,
    note: "الوصول المتكرر بالمللي ثانية. مفيش حد أدنى للمدة ولا لحجم الفاتورة، ومفيش رسوم استرجاع في جدول المقارنة.",
  },
  ia: {
    name: "S3 Standard-IA",
    minDays: 30,
    note: "وصول حوالي مرة في الشهر، ولسه بالمللي ثانية. الحد الأدنى 30 يوم و 128 كيلوبايت، وفيه رسوم استرجاع بالجيجابايت. الحذف أو النقل قبل 30 يوم يتحاسب على الـ 30 كاملة.",
  },
  flexible: {
    name: "S3 Glacier Flexible Retrieval",
    minDays: 90,
    note: "الأرشيف مش متاح لحظيًا. لازم Restore لنسخة مؤقتة. Expedited غالبًا 1–5 دقائق، و Standard غالبًا 3–5 ساعات. الحد الأدنى 90 يوم.",
  },
  deep: {
    name: "S3 Glacier Deep Archive",
    minDays: 180,
    note: "أقل فئة أرشفة سعرًا في صفحة Glacier. Standard غالبًا خلال 12 ساعة، و Bulk غالبًا خلال 48 ساعة. الحد الأدنى 180 يوم.",
  },
} as const;

export const DOC_FACTS: DocFact[] = [
  {
    id: "s3-prefix",
    tags: ["s3"],
    title: "البادئة مش مجلد",
    value: "حاويات general purpose مساحتها مسطحة. البادئة نص في أول المفتاح، والصفحة بتقول صراحة إنها مش مجلدات. الكونسول بيرسم فولدر من بادئة مشتركة، وعمل فولدر من الكونسول بيكتب كائن 0 بايت آخره /.",
    caveat: "حاويات directory بتنظم الكائنات في مجلدات هرمية. كلمة prefix مش نفس التخطيط في النوعين. المفتاح حساس لحالة الحروف، وأقصاه 1,024 بايت.",
    source: "Organizing objects using prefixes",
    url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-prefixes.md",
  },
  {
    id: "s3-public",
    tags: ["s3"],
    title: "Block Public Access",
    value: "الحاويات الجديدة ونقاط الوصول والكائنات بتطلع من غير وصول عام. الإعدادات شغالة على مستوى الحاوية، وبتلغي السياسات و ACLs اللي تفتح الوصول العام.",
    caveat: "لو الإعداد اتقفل، سياسة أو صلاحية صريحة تقدر تفتح الوصول. الدليل بيسيب الإعدادات الأربعة شغالة.",
    source: "Blocking public access to your Amazon S3 storage",
    url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.md",
  },
  {
    id: "s3-presign",
    tags: ["s3"],
    title: "الرابط الموقّع",
    value: "ببيانات IAM user و Signature Version 4، الرابط يفضل صالحًا لحد 7 أيام. الكونسول من دقيقة لحد 12 ساعة. الرفع الموثق لمن ليس عنده بيانات AWS هو HTTP PUT.",
    caveat: "الرابط ينتهي عند أول الميعادين: المدة اللي اتحددت، أو عمر بيانات التوقيع. بيانات الدور المؤقتة ما تتعداش عمرها. الدليل المفتوح ما وثّقش presigned POST.",
    source: "Download and upload objects with presigned URLs",
    url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.md",
  },
  {
    id: "s3-events",
    tags: ["s3", "sqs"],
    title: "أحداث S3",
    value: "الإشعارات مصممة تتسلّم مرة على الأقل، وغالبًا خلال ثواني، وممكن تاخد دقيقة أو أكتر. نفس حدث الكائن ممكن يتسلّم أكتر من مرة، والترتيب مش مضمون.",
    caveat: "الوجهات الموثقة: SNS و SQS و Lambda و EventBridge. طوابير SQS FIFO مش وجهة مباشرة.",
    source: "Amazon S3 Event Notifications",
    url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.md",
  },
  {
    id: "s3-versioning",
    tags: ["lifecycle"],
    title: "Versioning",
    value: "مقفول افتراضيًا. لما يشتغل يحتفظ بنسخ الكائن، فالحذف من غير version ID بيحط delete marker، والكتابة فوق القديم بتسيب النسخة السابقة. الحذف برقم نسخة بيمسح النسخة دي نهائيًا.",
    caveat: "بعد التفعيل الحاوية تتوقف، وما ترجعش unversioned. كل نسخة كائن كامل، ومش فرق، وبيتدفع ثمنها.",
    source: "Retaining multiple versions of objects with S3 Versioning",
    url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.md",
  },
  {
    id: "s3-classes",
    tags: ["lifecycle", "storage"],
    title: "فئات التخزين",
    value: "Standard من غير حد أدنى. Standard-IA و One Zone-IA: 30 يوم و 128 كيلوبايت ورسوم استرجاع. Glacier Instant Retrieval: 90 يوم و 128 كيلوبايت ووصول بالمللي ثانية من غير Restore. Flexible Retrieval: 90 يوم واستعادة من دقائق لساعات. Deep Archive: 180 يوم واستعادة بالساعات.",
    caveat: "Instant Retrieval مش فئة «استنى الاستعادة». Flexible Retrieval و Deep Archive أرشيف، والنسخة المؤقتة وقت الاستعادة ليها تكلفة هي كمان. الكائنات أقل من 128 كيلوبايت في Intelligent-Tiering ما بتخرجش من Frequent Access.",
    source: "Understanding and managing Amazon S3 storage classes",
    url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.md",
  },
  {
    id: "s3-lifecycle",
    tags: ["lifecycle"],
    title: "Lifecycle بتحذف، ومش نسخة احتياطية",
    value: "نوعا الإجراء: نقل لفئة تانية، أو expiration و S3 بيمسح الكائن. في حاوية من غير إصدارات المسح نهائي. في حاوية بإصدارات، expiration على النسخة الحالية بيضيف delete marker والنسخ القديمة تفضل لحد قاعدة NoncurrentVersionExpiration.",
    caveat: "مفيش رسوم استرجاع على النقل نفسه. فيه رسوم طلب للدخول للفئة. القاعدة بتتطبق في الآخر، وممكن تتأخر بعد يوم الاستحقاق.",
    source: "Lifecycle configuration elements",
    url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/intro-lifecycle-rules.md",
  },
  {
    id: "ebs-stop",
    tags: ["ebs"],
    title: "إيقاف EC2 والقرص",
    value: "أقراص EBS بتفضل موجودة مستقلة عن تشغيل الـ instance. الإيقاف وإعادة التشغيل ما بيأثرش على بيانات القرص المتوصل، والقرص يفضل متوصل خلال الدورة.",
    source: "Features and benefits of Amazon EBS volumes",
    url: "https://docs.aws.amazon.com/ebs/latest/userguide/EBSFeatures.md",
  },
  {
    id: "ebs-delete",
    tags: ["ebs"],
    title: "DeleteOnTermination",
    value: "حذف الـ instance بيشيّل القرص أو يسيبه حسب الخاصية. true يمسحه، و false يسيبه والقرص المحفوظ يكمل عليه رسوم. قرص الجذر المتوصل عند الإطلاق الافتراضي بتاعه الحذف. قرص البيانات المتوصل عند الإطلاق من الكونسول الافتراضي بتاعه الحفظ، ومن CLI الافتراضي الحذف.",
    caveat: "صفحة مزايا EBS بتلخص إن الأقراص الإضافية عند الإطلاق ما بتتمسحش، ومن غير ما تذكر استثناء الـ CLI. صفحة EC2 هي اللي فيها الجدول الكامل.",
    source: "Preserve data when an instance is terminated",
    url: "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/preserving-volumes-on-termination.md",
  },
  {
    id: "ebs-multi",
    tags: ["ebs"],
    title: "Multi-Attach",
    value: "قرص Provisioned IOPS واحد من io1 أو io2 أو io2a يتوصل لحد 16 instance على Nitro في نفس منطقة التوفر. كل instance متوصل له قراءة وكتابة كاملة.",
    caveat: "XFS و EXT4 مش مصممين لوصول أكتر من سيرفر في نفس الوقت. الإنتاج يستخدم نظام ملفات عنقودي، والتطبيق يرتب الكتابة. مفيش رسوم زيادة على Multi-Attach نفسه.",
    source: "Attach an EBS volume to multiple EC2 instances using Multi-Attach",
    url: "https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes-multi.md",
  },
  {
    id: "efs-nfs",
    tags: ["efs"],
    title: "Amazon EFS",
    value: "تخزين ملفات مرن بالبروتوكول NFSv4.1 و NFSv4.0. عملاء كتير يقدروا يركّبوه، منهم EC2 و ECS و EKS و Lambda و Fargate. الصلاحيات POSIX.",
    caveat: "ويندوز على EC2 مش مدعوم. نظام Regional بيتوزع على أكتر من منطقة توفر. نظام One Zone في منطقة واحدة، وفقدانها يضيع البيانات.",
    source: "What is Amazon Elastic File System?",
    url: "https://docs.aws.amazon.com/efs/latest/ug/whatisefs.md",
  },
  {
    id: "efs-locks",
    tags: ["efs"],
    title: "الكتابة من أكتر من عميل",
    value: "نظام الملفات يتفتح من عملاء NFS كتير في نفس الوقت. الاتساق close-to-open زي ما التطبيقات بتستناه من NFS. الأقفال NFSv4 استشارية، والقراءة والكتابة ما بتفحصش القفل المتعارض قبل التنفيذ.",
    caveat: "صفحة التعريف بتقول strong data consistency، وصفحة طريقة العمل بتقول close-to-open. الاتنين رسميين. القفل الاستشاري لوحده ما يوقفش الكتابة المتعارضة.",
    source: "How Amazon EFS works",
    url: "https://docs.aws.amazon.com/efs/latest/ug/how-it-works.md",
  },
  {
    id: "lambda-timeout",
    tags: ["lambda"],
    title: "سقف مدة Lambda",
    value: "الحد الأقصى للدالة 1,800 ثانية (30 دقيقة). الافتراضي 3 ثوانٍ. على Managed Instances، الاستدعاء غير المتزامن ومصادر الأحداث — ما عدا Amazon MQ و Amazon DocumentDB — يوصل إلى 5,400 ثانية (90 دقيقة).",
    caveat: "الكتاب كان كاتب 900 ثانية. صفحة الحصص الحالية عدّلت الرقم. Lambda Web Functions ليها سقف طلب منفصل: 30 ثانية، والمدى 3–900.",
    source: "Lambda quotas",
    url: "https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html",
  },
  {
    id: "lambda-memory",
    tags: ["lambda"],
    title: "ذاكرة Lambda",
    value: "من 128 ميجابايت إلى 10,240 ميجابايت، بخطوة 1 ميجابايت. عند 1,769 ميجابايت الدالة يبقى معاها ما يعادل vCPU واحد.",
    source: "Lambda quotas",
    url: "https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html",
  },
  {
    id: "lambda-tmp",
    tags: ["lambda"],
    title: "مساحة /tmp",
    value: "تتظبط بين 512 ميجابايت و 10,240 ميجابايت، بخطوة 1 ميجابايت.",
    caveat: "صفحة الحصص وصفحة التخزين المؤقت لا تذكران القيمة التي تُخصص إذا تُرك الإعداد كما هو. Lambda Web Functions تذكر 512 ميجابايت ثابتة.",
    source: "Configure ephemeral storage for Lambda Event Functions",
    url: "https://docs.aws.amazon.com/lambda/latest/dg/configuration-ephemeral-storage.html",
  },
  {
    id: "lambda-payload",
    tags: ["lambda"],
    title: "حجم الطلب والرد",
    value: "التزامن: 6 ميجابايت للطلب و 6 ميجابايت للرد. الرد المتدفق تزامنيًا: 200 ميجابايت. غير المتزامن: 1 ميجابايت.",
    source: "Lambda quotas",
    url: "https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html",
  },
  {
    id: "lambda-warm",
    tags: ["lambda"],
    title: "بيئة دافئة ونداء بارد",
    value: "Lambda تعيد استخدام بيئة التنفيذ، والطلب الثاني غالبًا أسرع لأن البيئة جاهزة. ده اسمه warm start. النداء البارد هو تنزيل الكود وتجهيز البيئة. البيئة بتتجمد لما مفيش أحداث منتظرة، وبعدين ترجع للاستخدام.",
    caveat: "الصفحة بتتكلم عن بيئة تنفيذ، مش عن سيرفر جديد كل مرة. النداءات الباردة غالبًا أقل من 1% من الاستدعاءات.",
    source: "Understanding the Lambda execution environment lifecycle",
    url: "https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html",
  },
  {
    id: "lambda-state",
    tags: ["lambda"],
    title: "الحالة بين الطلبات",
    value: "Lambda مصممة لمهام قصيرة لا تحتفظ بحالة بين الاستدعاءات. الدالة لا تعتمد على ملفات مؤقتة أو حالة داخلية بين النداءات، ولا تفترض أن بيئة التنفيذ تعيش للأبد.",
    caveat: "في بيئة معاد استخدامها، المتغيرات خارج الـ handler تفضل متهيّأة، ومحتوى /tmp يفضل ككاش مؤقت طول ما البيئة متجمدة. Lambda بتقفل البيئات كل كام ساعة.",
    source: "Designing Lambda applications",
    url: "https://docs.aws.amazon.com/lambda/latest/dg/concepts-application-design.html",
  },
  {
    id: "lambda-provisioned",
    tags: ["lambda"],
    title: "Provisioned concurrency",
    value: "تفعيلها بيضيف رسومًا على الحساب. Lambda بتحاسب على التهيئة حتى لو البيئة ما عالجتش طلب. التوازي المجهّز شغال باستمرار، وفاتورته منفصلة عن التهيئة والاستدعاء.",
    source: "Configuring provisioned concurrency for an Event Function",
    url: "https://docs.aws.amazon.com/lambda/latest/dg/provisioned-concurrency.html",
  },
  {
    id: "batch",
    tags: ["batch"],
    title: "AWS Batch",
    value: "بتشغّل أحمال دفعات على السحابة، وبأحجام كبيرة وكثيفة حسابيًا، على Amazon ECS و Amazon EKS.",
    caveat: "صفحة التعريف لا تربط الخدمة بسقف Lambda ولا بمهمة الـ 40 دقيقة.",
    source: "What is AWS Batch?",
    url: "https://docs.aws.amazon.com/batch/latest/userguide/what-is-batch.html",
  },
  {
    id: "ec2",
    tags: ["ec2"],
    title: "Amazon EC2",
    value: "تشغّل عدد السيرفرات الافتراضية اللي محتاجه. الـ instance سيرفر افتراضي في سحابة AWS.",
    source: "What is Amazon EC2?",
    url: "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html",
  },
  {
    id: "eks",
    tags: ["eks"],
    title: "Amazon EKS",
    value: "خدمة Kubernetes مُدارة بالكامل. في EKS standard، AWS تدير الـ control plane.",
    source: "What is Amazon EKS?",
    url: "https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html",
  },
  {
    id: "pod",
    tags: ["k8s"],
    title: "الـ Pod",
    value: "أصغر وحدة قابلة للنشر والإنشاء والإدارة في Kubernetes. مجموعة من حاوية أو أكتر، بتخزين وشبكة مشتركين. كل الحاويات في نفس الـ network namespace، بما فيها عنوان IP والمنافذ.",
    source: "Pods",
    url: "https://kubernetes.io/docs/concepts/workloads/pods/",
  },
  {
    id: "pod-disk",
    tags: ["k8s"],
    title: "ملفات البود",
    value: "ملفات القرص داخل الحاوية مؤقتة. لو الحاوية وقعت أو وقفت، الملفات اللي اتعملت أو اتعدلت خلالها بتضيع. مجلد emptyDir يتشال لما البود يتشال من الـ Node.",
    caveat: "البيانات في volume بتفضل لو الحاوية عملت restart. الـ persistent volumes ما بتتشالش لمجرد إن البود خلّص.",
    source: "Volumes",
    url: "https://kubernetes.io/docs/concepts/storage/volumes/",
  },
  {
    id: "deployment",
    tags: ["k8s"],
    title: "Deployment",
    value: "بتوصف الحالة المطلوبة، والـ controller يقرّب الحالة الفعلية منها. لو عدد الـ Pods أقل من المطلوب، يطلع Pods جديدة من القالب.",
    caveat: "صفحة الـ Deployment لا تقول إن البديل يشتغل على Node تانية. صفحة الـ Pods تقول إن البود يفضل على الـ Node لحد ما يخلّص، أو يتشال، أو يتعمل له evict، أو الـ Node يقع.",
    source: "Deployments",
    url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
  },
  {
    id: "sqs-decouple",
    tags: ["sqs"],
    title: "SQS بيفصل الشغل",
    value: "بتفك ارتباط الأنظمة الموزعة. من استخدامات الطابور العادي: المستخدم يرفع وسيط، والنظام يغيّر حجمه أو يرمّزه في الخلفية.",
    source: "Amazon SQS standard queues",
    url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html",
  },
  {
    id: "sqs-once",
    tags: ["sqs"],
    title: "التسليم مرة على الأقل",
    value: "الطابور العادي يضمن التسليم مرة واحدة على الأقل، ونسخة زيادة من الرسالة ممكن توصل. التطبيق يتصمم بحيث معالجة نفس الرسالة مرتين ما تغيّرش النتيجة.",
    caveat: "طوابير FIFO تدعم معالجة مرة واحدة بالظبط. القاعدة دي خاصة بالطابور العادي.",
    source: "Amazon SQS at-least-once delivery",
    url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html",
  },
  {
    id: "sqs-visibility",
    tags: ["sqs"],
    title: "مهلة الإخفاء",
    value: "الرسالة تفضل في الطابور وتختفي مؤقتًا عن المستهلكين التانيين. الافتراضي 30 ثانية، والحد الأقصى 12 ساعة من أول استلام. لو ما اتمسحتش قبل المهلة، ترجع ظاهرة.",
    source: "Amazon SQS visibility timeout",
    url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html",
  },
  {
    id: "sqs-dlq",
    tags: ["sqs"],
    title: "طابور الرسائل المتعثرة",
    value: "الطابور المصدر يقدر يحوّل الرسائل اللي ما اتعالجتش بنجاح إلى dead-letter queue. الطابور ده لازم يكون في نفس الحساب ونفس المنطقة.",
    source: "Using dead-letter queues in Amazon SQS",
    url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html",
  },
];

export const DOC_LINKS: DocLink[] = [
  {
    id: "s3",
    title: "What is Amazon S3?",
    url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.md",
    source: "Amazon S3 User Guide",
  },
  {
    id: "ebs",
    title: "What is Amazon Elastic Block Store?",
    url: "https://docs.aws.amazon.com/ebs/latest/userguide/what-is-ebs.md",
    source: "Amazon EBS",
  },
  {
    id: "efs",
    title: "What is Amazon Elastic File System?",
    url: "https://docs.aws.amazon.com/efs/latest/ug/whatisefs.md",
    source: "Amazon EFS",
  },
  {
    id: "pods",
    title: "Kubernetes Pods",
    url: "https://kubernetes.io/docs/concepts/workloads/pods/",
    source: "Kubernetes docs",
  },
  {
    id: "lambda",
    title: "Lambda execution environment",
    url: "https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html",
    source: "AWS Lambda",
  },
  {
    id: "lambda-quotas",
    title: "Lambda quotas",
    url: "https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html",
    source: "AWS Lambda",
  },
  {
    id: "ec2",
    title: "What is Amazon EC2?",
    url: "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html",
    source: "Amazon EC2",
  },
  {
    id: "eks",
    title: "What is Amazon EKS?",
    url: "https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html",
    source: "Amazon EKS",
  },
  {
    id: "batch",
    title: "What is AWS Batch?",
    url: "https://docs.aws.amazon.com/batch/latest/userguide/what-is-batch.html",
    source: "AWS Batch",
  },
  {
    id: "sqs",
    title: "Amazon SQS standard queues",
    url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html",
    source: "Amazon SQS",
  },
  {
    id: "k8s-volumes",
    title: "Kubernetes Volumes",
    url: "https://kubernetes.io/docs/concepts/storage/volumes/",
    source: "Kubernetes docs",
  },
  {
    id: "k8s-deployments",
    title: "Kubernetes Deployments",
    url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
    source: "Kubernetes docs",
  },
];

export const BOOK_REFS: { id: string; title: string }[] = [
  { id: "s3", title: "Amazon S3 User Guide" },
  { id: "ebs", title: "Amazon EBS" },
  { id: "efs", title: "Amazon EFS" },
  { id: "pods", title: "Kubernetes Pods" },
  { id: "lambda", title: "AWS Lambda" },
  { id: "lambda-quotas", title: "Lambda quotas" },
];

export function formatDuration(seconds: number) {
  if (seconds > 0 && seconds % 60 === 0) {
    const minutes = seconds / 60;
    return `${minutes} دقيقة (${seconds.toLocaleString("en-US")} ثانية)`;
  }
  return `${seconds.toLocaleString("en-US")} ثانية`;
}
