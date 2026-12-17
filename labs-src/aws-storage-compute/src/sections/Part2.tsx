import { LambdaStudio, PodStudio } from "../components/labs/Compute";
import { FactList } from "../components/labs/Facts";
import { LifecycleStudio, MountStudio } from "../components/labs/Storage";
import { Callout, Chat, Section } from "../components/ui";

export function S05() {
  return (
    <Section id="s05" num="05" title="EBS و EFS">
      <Chat who="islam">طب لو عندي كود Python شغال على سيرفر EC2 وبيكتب في ملف عادي على مسار زي /data؟</Chat>
      <Chat who="alaa">
        هنا بتستخدم EBS: قرص صلب افتراضي بتوصله بالـ EC2 وتعمل عليه نظام ملفات. لو عملت Stop أو Restart، البيانات بتفضل. الحذف نفسه ماشي على DeleteOnTermination.
      </Chat>
      <Chat who="islam">طب لو عندي 3 سيرفرات محتاجين يقرأوا ويكتبوا في نفس الملف؟</Chat>
      <Chat who="alaa">
        بلاش EBS هنا. استخدم EFS: نظام ملفات شبكي ببروتوكول NFS توصّله بأكتر من سيرفر في نفس الوقت. مشاركة الملف مش معناها إن الكتابة المتزامنة آمنة لوحدها؛ التطبيق ينظّم الكتابة.
      </Chat>
      <MountStudio />
      <Callout tone="info" title="قاعدة الاختيار">
        EBS غالبًا لجهاز واحد. EFS للمشاركة. S3 للوصول عبر API.
      </Callout>
      <FactList tag="ebs" />
      <FactList tag="efs" />
    </Section>
  );
}

export function S06() {
  return (
    <Section id="s06" num="06" title="التخزين الرخيص والأرشفة">
      <Chat who="islam">لو عندي فيديوهات قديمة مش بفتحها كتير، أدفع نفس التكلفة؟</Chat>
      <Chat who="alaa">
        لأ. S3 فيه فئات تخزين بتختار منها حسب معدل فتح الملف. Standard فوري ومن غير حد أدنى. Standard-IA و Glacier Instant Retrieval كمان وصولهم بالمللي ثانية، لكن ليهم حد أدنى للمدة والحجم. Flexible Retrieval و Deep Archive محتاجين Restore.
      </Chat>
      <Chat who="islam">وهنقل الملفات بين الفئات دي بإيدي كل شهر؟</Chat>
      <Chat who="alaa">
        لأ. Lifecycle Rules بتنقل الملفات لفئة أرخص بعد عدد أيام، أو تمسحها بعد مدة. راجع الحد الأدنى للتخزين ورسوم الاسترجاع قبل الاختيار.
      </Chat>
      <LifecycleStudio />
      <Callout tone="warn" title="الأرشفة والنسخ الاحتياطي">
        الأرشفة بديل ناقص للنسخ الاحتياطي. استخدم Versioning أو AWS Backup حسب المورد، واختبر الاستعادة.
      </Callout>
      <FactList tag="lifecycle" />
    </Section>
  );
}

export function S07() {
  return (
    <Section id="s07" num="07" title="من السيرفر إلى الـ Pod">
      <Chat who="islam">أنا فاهم إن EC2 سيرفر افتراضي، وإن Container بيشغّل الكود في بيئة معزولة. إيه بقى الـ Pod و EKS؟</Chat>
      <Chat who="alaa">
        EKS خدمة Kubernetes مُدارة: AWS بتدير الـ Control Plane، وإنت بتشغّل الشغل على الـ Nodes. الـ Pod أصغر وحدة بتتجدول على الـ Node، وجواه Container واحد أو أكتر بيتشاركوا نفس الشبكة، وممكن يتشاركوا Volumes.
      </Chat>
      <Chat who="islam">طب لو الـ Pod وقع، إيه اللي بيحصل له ولملفاته؟</Chat>
      <Chat who="alaa">
        الـ Deployment بيطلّع Pod جديد من نفس القالب لو العدد قل. أي ملف جوه الـ Container أو في emptyDir مؤقت وبيضيع مع سقوط الـ Pod. اللي لازم يعيش يتحط في S3 أو في Persistent Volume.
      </Chat>
      <PodStudio />
      <FactList tag="ec2" />
      <FactList tag="eks" />
      <FactList tag="k8s" />
    </Section>
  );
}

export function S08() {
  return (
    <Section id="s08" num="08" title="Lambda: الكود عند الطلب">
      <Chat who="islam">هو لازم أشغّل سيرفر أو Pod طول اليوم عشان مهمة بتحصل كل فين وفين، زي تصغير صورة أو استخراج نص من PDF صغير؟</Chat>
      <Chat who="alaa">
        لأ. Lambda بتشغّل الدالة لما ييجي طلب أو حدث، وتدفع على قد ثواني التشغيل. إنت بتحدد الكود والذاكرة والصلاحيات.
      </Chat>
      <LambdaStudio />
      <Chat who="islam">يعني مع كل طلب، AWS بتقوم سيرفر جديد من الصفر؟ ينفع أسيب نتيجة الطالب في متغير أو في /tmp؟</Chat>
      <Chat who="alaa">
        Lambda بتحاول تعيد استخدام نفس البيئة الجاهزة، وده Warm Start. أول مرة، أو لما البيئة تقفل، يبقى Cold Start. متعتمدش على /tmp أو المتغيرات كأنهم قاعدة بيانات. أي نتيجة مهمة تتحفظ في S3 أو في قاعدة البيانات.
      </Chat>
      <Callout tone="warn" title="الكتاب قال 15 دقيقة">
        صفحة الحصص الحالية بتحط سقف الدالة عند 30 دقيقة، يعني 1,800 ثانية. على Managed Instances، الاستدعاء غير المتزامن يوصل إلى 90 دقيقة، باستثناء Amazon MQ و DocumentDB.
      </Callout>
      <FactList tag="lambda" />
    </Section>
  );
}
