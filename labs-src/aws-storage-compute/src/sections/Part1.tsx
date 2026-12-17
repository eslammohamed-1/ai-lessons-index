import { CloudClassifier, PathMap } from "../components/labs/Cloud";
import { S3Studio, StorageGame, StorageTable } from "../components/labs/Storage";
import { FactList } from "../components/labs/Facts";
import { Callout, Chat, Panel, Section } from "../components/ui";

export function S00() {
  return (
    <Section id="s00" num="00" title="قبل ما نبدأ: تجهيز الحساب والأمان">
      <Chat who="islam">يا علاء، أنا لسه هبدأ على AWS من الصفر وخايف أضغط على حاجة غلط وتيجي لي فاتورة كبيرة. أبدأ منين؟</Chat>
      <Chat who="alaa">
        أحلى حاجة إنك سألت السؤال ده قبل ما تعمل أي حاجة. قبل ما نكتب سطر كود، هتعمل 3 خطوات: تنبيه فاتورة، حساب IAM بصلاحيات محددة وعليه MFA، و Region واحدة تفضل فيها طول المشروع.
      </Chat>
      <Panel title="ثلاث خطوات قبل أي تجربة">
        <ol className="list-decimal space-y-2 pr-5 text-sm leading-7">
          <li>
            <b>Billing Alarm:</b> إيميل لو الصرف عدّى مبلغ صغير تحدده، زي 5 دولار.
          </li>
          <li>
            <b>IAM User + MFA:</b> ما تشتغلش بحساب الـ Root. الحساب ده ليك، بصلاحيات محددة.
          </li>
          <li>
            <b>Region واحدة:</b> زي فرانكفورت <bdi dir="ltr" className="font-mono">eu-central-1</bdi>، عشان ما تسيبش موارد شغالة في حتة تانية.
          </li>
        </ol>
      </Panel>
    </Section>
  );
}

export function S01() {
  return (
    <Section id="s01" num="01" title="لو طلبوا منك تبني منصة ملفات تعليمية">
      <Chat who="islam">المطلوب مني أخلي الطالب يرفع ملف PDF ويتحول لنص، من غير ما الصفحة تعلق معاه، ومن غير ما أشتري سيرفر وأحطه في المكتب.</Chat>
      <Chat who="alaa">
        ارسم المسار في دماغك الأول. السحابة بتديك موارد عند الطلب: حد يحفظ الملف، وحد ينقله أو يبلّغ عنه، وحد يشغّل الكود اللي بيحوّله لنص. كل قسم جاي هيديك قطعة من البازل ده لحد ما نجمّع المنصة كلها.
      </Chat>
      <PathMap />
      <Callout tone="tip" title="جملة المعمل">
        من أول ملف يترفع، لحد ما التطبيق يشتغل على Pod أو على Lambda.
      </Callout>
    </Section>
  );
}

export function S02() {
  return (
    <Section id="s02" num="02" title="يعني إيه Cloud، وRegion، وIAM؟">
      <Chat who="islam">هو AWS ده جهاز عملاق بنرفع عليه البرامج؟</Chat>
      <Chat who="alaa">
        لأ، هو مجموعة خدمات بتأجّر لك موارد حوسبة، وتخزين، وشبكات عند الطلب. بدل ما تشتري سيرفر وتدفع تمنه وتصلّحه، بتستأجر اللي محتاجه وتدفع على قد استخدامك.
      </Chat>
      <Chat who="islam">يعني السيرفر والتخزين مش نفس الحاجة؟</Chat>
      <Chat who="alaa">
        بالظبط. السيرفر بينفّذ الكود باستخدام المعالج والذاكرة. التخزين بيحفظ البيانات. السيرفر ممكن يقف أو يتمسح، وملفاتك تفضل بأمان في خدمة تخزين مستقلة.
      </Chat>
      <Chat who="islam">وسمعتك بتقول Region و Availability Zone و IAM. يعني إيه الكلام ده؟</Chat>
      <Chat who="alaa">
        الـ Region منطقة جغرافية فيها مراكز بيانات AWS. الـ Availability Zone مركز بيانات منفصل جوه المنطقة؛ لو واحد حصل فيه عطل، التاني يفضل شغال. والـ IAM نظام الصلاحيات: User للشخص، و Role تصريح مؤقت للكود أو السيرفر، و Policy ورقة الصلاحيات نفسها.
      </Chat>
      <CloudClassifier />
      <Panel title="الثلاث كلمات">
        <div className="grid gap-3 md:grid-cols-3 text-sm leading-7">
          <div className="rounded-2xl bg-orange-50 p-4">
            <bdi dir="ltr" className="font-mono font-black">Compute</bdi>
            <p>تنفيذ العمليات.</p>
          </div>
          <div className="rounded-2xl bg-amber-50 p-4">
            <bdi dir="ltr" className="font-mono font-black">Storage</bdi>
            <p>الاحتفاظ بالبيانات.</p>
          </div>
          <div className="rounded-2xl bg-sky-50 p-4">
            <bdi dir="ltr" className="font-mono font-black">Network</bdi>
            <p>نقل البيانات بين الأطراف.</p>
          </div>
        </div>
      </Panel>
      <FactList tag="cloud" />
    </Section>
  );
}

export function S03() {
  return (
    <Section id="s03" num="03" title="ثلاث طرق للتخزين">
      <Chat who="islam">ليه AWS عندها أكتر من خدمة تخزين؟ ما كله ملفات في الآخر!</Chat>
      <Chat who="alaa">
        الاختيار بيتحدد بطريقة الوصول للملف، مش بامتداده. مخزن طرود للملفات الكاملة، وهارد ديسك لسيرفر واحد، وفولدر مشترك لأكتر من سيرفر. مشروعنا هيعتمد على S3.
      </Chat>
      <StorageTable />
      <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="border-b text-ink">
              <th className="p-3">النوع</th>
              <th className="p-3">الفكرة</th>
              <th className="p-3">الخدمة</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            <tr>
              <td className="p-3 font-mono" dir="ltr">Object</td>
              <td className="p-3">عناصر مستقلة بمفاتيح</td>
              <td className="p-3 font-black">S3</td>
            </tr>
            <tr>
              <td className="p-3 font-mono" dir="ltr">Block</td>
              <td className="p-3">قرص يتعامل معه النظام</td>
              <td className="p-3 font-black">EBS</td>
            </tr>
            <tr>
              <td className="p-3 font-mono" dir="ltr">File</td>
              <td className="p-3">ملفات ومجلدات مشتركة</td>
              <td className="p-3 font-black">EFS</td>
            </tr>
          </tbody>
        </table>
      </div>
      <StorageGame />
      <FactList tag="storage" />
    </Section>
  );
}

export function S04() {
  return (
    <Section id="s04" num="04" title="Amazon S3 من الداخل">
      <Chat who="islam">يعني إيه Bucket و Object في S3؟</Chat>
      <Chat who="alaa">
        الـ Bucket هي الحاوية، واسمها لازم يكون فريد ومش بيتغير بعد الإنشاء. كل ملف جواها Object: محتوى ومعلومات وصفية، وله Key يميّزه، زي grade1/lesson.pdf.
      </Chat>
      <S3Studio />
      <Callout tone="warn" title="قبل التجربة على حساب حقيقي">
        ثبّت AWS CLI، واضبط الدخول بصلاحيات محدودة، واعمل Bucket باسم فريد، واستبدل MY-BUCKET. الأوامر ممكن تعمل رسومًا.
      </Callout>
      <Chat who="islam">طب أخلي ملفات المنصة Public عشان الطالب ينزّلها بسهولة؟</Chat>
      <Chat who="alaa">
        إياك. أي Bucket جديدة بتطلع مقفولة بـ Block Public Access، ودي بتلغي أي Policy أو ACL تحاول تفتح الملفات للعامة. سيب الإعدادات الأربعة شغالة. الطالب يرفع وينزّل برابط موقّع مؤقت من الـ Backend، والحاوية تفضل مقفولة.
      </Chat>
      <FactList tag="s3" />
    </Section>
  );
}
