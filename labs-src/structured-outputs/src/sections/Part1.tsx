import { Callout, Chat, Panel, Section } from "../components/ui";
import { cn } from "../utils/cn";
import { ClerkGame, DocExplorer, EmailJourney, EnumLockLab, MeaningGate, ProjectBlueprint, SchemaSizeLab } from "../components/StructuredLabs";

const ROADMAP = [
  { n: "1", t: "الفرق بين الرجاء والقانون", d: "«رجّع JSON» مش زي response_format.", to: "s02", c: "from-amber-500 to-orange-600" },
  { n: "2", t: "جمل الدوكس والفورم", d: "schema و Literal و الخانة اللي تقبل null.", to: "s03", c: "from-teal-500 to-emerald-600" },
  { n: "3", t: "كود Python و Zod", d: "class واحد، وبعدين نفس الفكرة في JavaScript.", to: "s06", c: "from-sky-500 to-indigo-600" },
  { n: "4", t: "العيادة وبلاغ هبة", d: "الشكل سليم والداشبورد لسه متلخبطة.", to: "s09", c: "from-rose-500 to-pink-600" },
];

export function S01() {
  return (
    <Section id="s01" num="01" title="لو طلبوا منك تبني المشروع: من إيميل لتذكرة">
      <Chat who="islam">
        المدير عايز سكربت يقرا إيميلات العملاء ويحوّلها تذاكر في الداشبورد. أكتب في الـ prompt «رجّع JSON» وأخلّص؟
      </Chat>
      <Chat who="alaa">
        لأ. ارسم الأول: الإيميل نص حر، والفورم قانون، والمعنى سؤال كودك قبل ما التذكرة تدخل الأرشيف.
      </Chat>
      <ProjectBlueprint />
      <div className="grid gap-4 sm:grid-cols-2">
        {ROADMAP.map((c) => (
          <a key={c.n} href={`#${c.to}`} className="group relative overflow-hidden rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-xl">
            <div className={cn("absolute -left-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-20 transition group-hover:scale-150", c.c)} />
            <div className={cn("relative mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-lg font-black text-white", c.c)}>{c.n}</div>
            <h3 className="relative mb-1 text-lg font-extrabold text-ink">{c.t}</h3>
            <p className="relative text-sm leading-7 text-slate-600">{c.d}</p>
          </a>
        ))}
      </div>
    </Section>
  );
}

export function S02() {
  return (
    <Section id="s02" num="02" title="الحكاية: JSON تقريبًا بيكسر الكود">
      <Chat who="islam">
        طلبت من الموديل يرجّع شكل بيانات. أغلب الوقت تمام، وفجأة الرد ملفوف بعلامات الكود، أو القسم يتكتب بأكتر من تهجئة.
      </Chat>
      <Chat who="alaa">
        الـ prompt رجاء. response_format قانون: السيرفر نفسه يمنع أي توكن يخرّج الشكل. زي استمارة ورق، العميل مش هيقدر يكتب برّه الخانات.
        والخانات لازم وصفها يبقى واضح، لأن الموديل شايف الوصف بس. دي نفس قاعدة درس 01.
      </Chat>
      <Panel title="رجاء في الـ prompt ولا فورم مفروض">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-7">
            <b>«رجّع JSON لو سمحت»</b>
            <p>غالبًا JSON، مش دائمًا. الأسامي تتغيّر، و json.loads يقع في أي لحظة.</p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-7">
            <b>Structured Outputs</b>
            <p>الرد JSON سليم من غير كلام قبله. الخانات موجودة، والقسم واحد من 4 قيم.</p>
          </div>
        </div>
      </Panel>
      <Callout tone="tip" title="الجملة اللي تتحفر">
        الـ schema عقد على شكل الرد، مش على دالة. الشكل مضمون. المعنى لأ.
      </Callout>
      <ClerkGame />
    </Section>
  );
}

export function S03() {
  return (
    <Section id="s03" num="03" title="الدوكس جملة جملة">
      <Chat who="alaa">نفتح صفحة Structured outputs. كل جملة ليها سطر في الكود.</Chat>
      <DocExplorer />
      <EnumLockLab />
    </Section>
  );
}

export function S04() {
  return (
    <Section id="s04" num="04" title="رحلة الإيميل: من نص حر لـ object">
      <Chat who="islam">يعني الإيميل بيعدّي على كام محطة قبل الداشبورد؟</Chat>
      <Chat who="alaa">
        ست محطات: نص، ثم طلب فيه الفورم، ثم السيرفر يقفل التوكنز، ثم نص JSON، ثم Pydantic، ثم سؤالك عن المعنى.
      </Chat>
      <EmailJourney />
      <MeaningGate />
    </Section>
  );
}

export function S05() {
  return (
    <Section id="s05" num="05" title="إمتى تستخدمه، وإمتى الفورم يترفض">
      <Panel title="إمتى تستخدم إيه">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b text-ink">
                <th className="p-3">الحالة</th>
                <th className="p-3">الحل</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              <tr>
                <td className="p-3">الرد نفسه تذكرة أو فاتورة أو تصنيف</td>
                <td className="p-3 font-bold"><bdi dir="ltr">Structured Outputs</bdi></td>
              </tr>
              <tr>
                <td className="p-3">الموديل محتاج داتا عندك أو فعل قبل ما يرد</td>
                <td className="p-3 font-bold"><bdi dir="ltr">Function Calling</bdi> · درس 01</td>
              </tr>
              <tr>
                <td className="p-3">عايز الشكل وهو بيتكتب</td>
                <td className="p-3 font-bold"><bdi dir="ltr">Structured + Streaming</bdi> · درس 05</td>
              </tr>
              <tr>
                <td className="p-3">الفورم ضخم ومتداخل</td>
                <td className="p-3 font-bold">فلّطحه، وإلا 400</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Panel>
      <SchemaSizeLab />
      <Callout tone="warn" title="400 يعني الغلط عندك">
        أكواد 4xx الطلب نفسه فيه مشكلة. متعملش retry على schema مرفوض. صلّح الفورم.
      </Callout>
    </Section>
  );
}
