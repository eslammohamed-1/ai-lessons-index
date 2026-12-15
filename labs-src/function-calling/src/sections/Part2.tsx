import { useState } from "react";
import { Callout, Chat, CodeBox, Panel, Pill, Section, Terminal } from "../components/ui";
import { CodeWalkthrough, type Segment } from "../components/CodeWalkthrough";
import { InfoBox, JsBridgeLab, MiniPythonLab } from "../components/FunctionLabs";
import { LiveCodeFactory } from "../components/SessionLabs";
import { AgentLoopSim, PythonVisualStepper } from "../components/FlowAndVisualLabs";
import { HttpXRayLab, MockTestLab, ProviderHoverSyncLab, SchemaBuilderLab, SecuritySandboxLab, StatefulVsStatelessLab } from "../components/EngineeringLabs";
import { JS_FULL, OPENAI_SNIPPET, OPENROUTER_SNIPPET, PY_FULL } from "../data/codes";

const PY_SEGMENTS: Segment[] = [
  {
    from: 1,
    to: 5,
    title: "الاستيراد والعميل",
    qa: [
      {
        who: "islam",
        text: (
          <>
            ليه استوردنا <code dir="ltr">json</code>؟ ومين <code dir="ltr">client = genai.Client()</code> ده؟ وفين الـ API Key؟
          </>
        ),
      },
      {
        who: "alaa",
        text: (
          <>
            <code dir="ltr">json</code> مكتبة جاهزة مع بايثون هنحتاجها في سطر 44 عشان نحول القاموس لنص JSON قبل ما نبعته على الشبكة.
            أما <code dir="ltr">genai.Client()</code> فبيقرأ المفتاح لوحده من متغير البيئة <code dir="ltr">GEMINI_API_KEY</code> عشان عمرك ما تكتب المفتاح جوه الكود!
          </>
        ),
      },
    ],
  },
  {
    from: 7,
    to: 19,
    title: "المنيو (Function Declaration)",
    qa: [
      {
        who: "islam",
        text: (
          <>
            القاموس <code dir="ltr">get_order_status</code> ده طويل شوية — هو ده الدالة اللي بتشتغل؟
          </>
        ),
      },
      {
        who: "alaa",
        text: (
          <>
            لأ! ده <b>المنيو</b> بس (JSON Schema Contract). فيه 4 حاجات: <code dir="ltr">type: "function"</code>، و <code dir="ltr">name</code> (اسم الطلب)،
            و <code dir="ltr">description</code> (اللي الموديل بيقراه عشان يقرر يناديها إمتى)، و <code dir="ltr">parameters</code> (إيه المدخلات المطلوبة ونوعها).
            لاحظ إن <code dir="ltr">required: ["order_id"]</code> بتمنع الموديل يناديها من غير رقم الطلب.
          </>
        ),
      },
    ],
  },
  {
    from: 21,
    to: 24,
    title: "المطبخ (الدالة الحقيقية)",
    qa: [
      {
        who: "islam",
        text: (
          <>
            ليه سمّيناها <code dir="ltr">lookup_order</code> مختلف عن <code dir="ltr">get_order_status</code>؟ وليه <code dir="ltr">orders.get(...)</code> بدل <code dir="ltr">orders[order_id]</code>؟
          </>
        ),
      },
      {
        who: "alaa",
        text: (
          <>
            الاسم مختلف <b>بالقصد</b> عشان أثبتلك إن الموديل مش شايف اسم دالتك في الكود أصلاً — إنت اللي بتربط بينهم!
            و <code dir="ltr">.get(order_id, &#123;"error": "order not found"&#125;)</code> عشان لو العميل كتب رقم طلب مش موجود، الدالة متقعش بـ <code dir="ltr">KeyError</code> وترجّع رد محترم للموديل.
          </>
        ),
      },
    ],
  },
  {
    from: 26,
    to: 31,
    title: "اللفة الأولى (السؤال + المنيو)",
    qa: [
      {
        who: "islam",
        text: (
          <>
            هنا بنادي <code dir="ltr">client.interactions.create</code> وببعت الموديل والسؤال والمنيو. إيه اللي بيرجع في <code dir="ltr">interaction</code>؟
          </>
        ),
      },
      {
        who: "alaa",
        text: (
          <>
            خلي بالك! هنا <code dir="ltr">interaction.output_text</code> بيبقى <b>فاضي</b> لأن الموديل قرر إنه محتاج داتا.
            اللي راجع جوه <code dir="ltr">interaction.steps</code> هو خطوة نوعها <code dir="ltr">"function_call"</code> فيها <code dir="ltr">id</code> و <code dir="ltr">name</code> و <code dir="ltr">arguments</code>.
          </>
        ),
      },
    ],
  },
  {
    from: 33,
    to: 35,
    title: "مسك الطلب وتشغيل المطبخ",
    qa: [
      {
        who: "islam",
        text: (
          <>
            السطرين دول مرعبين شوية: <code dir="ltr">next(s for s in ...)</code> والنجمتين <code dir="ltr">**call.arguments</code>! بيعملوا إيه؟
          </>
        ),
      },
      {
        who: "alaa",
        text: (
          <>
            <code dir="ltr">next(...)</code> بتلف على <code dir="ltr">interaction.steps</code> وترجع <b>أول</b> خطوة نوعها <code dir="ltr">"function_call"</code> وتقف فوراً.
            (في الـ production اكتب <code dir="ltr">next((...), None)</code> عشان متقعش بـ <code dir="ltr">StopIteration</code> لو الموديل رد نص عادي!).
            و <code dir="ltr">**call.arguments</code> بتفك القاموس <code dir="ltr">{`{"order_id": "A-1042"}`}</code> لـ <code dir="ltr">lookup_order(order_id="A-1042")</code>.
          </>
        ),
      },
    ],
  },
  {
    from: 37,
    to: 49,
    title: "اللفة التانية والرد النهائي",
    qa: [
      {
        who: "islam",
        text: (
          <>
            هنا بعتنا <code dir="ltr">function_result</code>، وحطينا <code dir="ltr">call_id: call.id</code> و <code dir="ltr">json.dumps(result)</code> و <code dir="ltr">tools</code> تاني و <code dir="ltr">previous_interaction_id</code>!
          </>
        ),
      },
      {
        who: "alaa",
        text: (
          <>
            كل واحد فيهم له شغلانة: <code dir="ltr">call_id</code> يربط النتيجة بالطلب الصح، <code dir="ltr">json.dumps</code> يحول القاموس لنص JSON يمشي على الشبكة،
            <code dir="ltr">tools</code> بتاعة الطلب ده، و <code dir="ltr">previous_interaction_id</code> هي الذاكرة اللي بتفكّر الموديل بسؤال العميل! بعدها <code dir="ltr">final.output_text</code> يطلع بالرد العربي اللطيف.
          </>
        ),
      },
    ],
  },
];

const JS_SEGMENTS: Segment[] = [
  {
    from: 1,
    to: 3,
    title: "الاستيراد و GoogleGenAI",
    qa: [
      {
        who: "islam",
        text: (
          <>
            هنا <code dir="ltr">new GoogleGenAI(&#123;&#125;)</code> نفس <code dir="ltr">genai.Client()</code>؟
          </>
        ),
      },
      {
        who: "alaa",
        text: (
          <>
            أيوه، بتقرأ <code dir="ltr">GEMINI_API_KEY</code> من البيئة في Node.js. بس <b>إياك</b> تشغلها في المتصفح (React Frontend) وإلا مفتاحك يتسرق!
          </>
        ),
      },
    ],
  },
  {
    from: 5,
    to: 17,
    title: "المنيو (JS Object)",
    qa: [
      {
        who: "islam",
        text: <>المنيو هو هو بالظبط بس من غير علامات تنصيص على المفاتيح و camelCase!</>,
      },
      {
        who: "alaa",
        text: <>بالظبط — في JavaScript بنسمي المتغير <code dir="ltr">getOrderStatus</code> لكن <code dir="ltr">name: "get_order_status"</code> بتفضل زي ما هي عشان ده اسم الأداة على السيرفر.</>,
      },
    ],
  },
  {
    from: 19,
    to: 23,
    title: "المطبخ: Destructuring و ??",
    qa: [
      {
        who: "islam",
        text: <>لاحظت <code dir="ltr">function lookupOrder(&#123; order_id &#125;)</code> و <code dir="ltr">??</code> بدل <code dir="ltr">.get()</code>!</>,
      },
      {
        who: "alaa",
        text: <>أيوه، لأن JS مفيهاش <code dir="ltr">**kwargs</code>، فبنبعت Object والدالة تفكّه بالـ destructuring، و <code dir="ltr">??</code> بترجّع البديل لو المفتاح مش موجود (<code dir="ltr">undefined</code>).</>,
      },
    ],
  },
  {
    from: 25,
    to: 34,
    title: "await اللفة الأولى + .find()",
    qa: [
      {
        who: "islam",
        text: <>ليه فيه <code dir="ltr">await</code> هنا ومكانش فيه في Python؟</>,
      },
      {
        who: "alaa",
        text: <>لأن طلبات الشبكة في JS بترجع <code dir="ltr">Promise</code> (وعد برد بعد شوية)، فـ <code dir="ltr">await</code> بتستناه يخلص. و <code dir="ltr">.find()</code> هي بالظبط <code dir="ltr">next(...)</code> في Python!</>,
      },
    ],
  },
  {
    from: 36,
    to: 48,
    title: "اللفة التانية و JSON.stringify",
    qa: [
      {
        who: "islam",
        text: <>نفس الهيكل بالملي! <code dir="ltr">JSON.stringify(result)</code> بدل <code dir="ltr">json.dumps(result)</code>.</>,
      },
      {
        who: "alaa",
        text: <>شفت إنك لما تفهم المفهوم من الدوكس، التنقّل بين Python و JavaScript بياخد دقيقتين بس!</>,
      },
    ],
  },
];

export function S06() {
  return (
      <Section id="s06" num="06" title="الكود الكامل بـ Python — كلمة بكلمة + مصنع الكود">
        <Callout tone="info" title="إيه اللي اتغير عن نسخة 10 نوفمبر 2026؟">
          النسخة المحدّثة بتاريخ <b>10 ديسمبر 2026</b> انتقلت من <code dir="ltr">gemini-3.8-flash</code> إلى الموديل الأحدث{" "}
          <code dir="ltr">gemini-4-hydrogen</code>، مع مكتبة <code dir="ltr">google-genai==3.8.0</code> (وفي JS: <code dir="ltr">@google/genai@3.8.0</code>).
          كل هيكل <code dir="ltr">interactions.create</code> و <code dir="ltr">function_call</code> و <code dir="ltr">function_result</code> ثابت وشغال بالملي.
        </Callout>

        <Panel title="🗺️ خريطة المحترف قبل ما تقرأ السطر الأول" badge="49 سطر · 6 محطات">
          <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["01–05", "الاستيراد والعميل", "فتح الباب مع سيرفر Gemini ومكتبة json"],
              ["07–19", "المنيو (Declaration)", "عقد JSON Schema اللي الموديل شايفه"],
              ["21–24", "المطبخ (lookup_order)", "دالتك الحقيقية على داتابيزك"],
              ["26–31", "اللفة الأولى", "السؤال + المنيو → يرجع function_call"],
              ["33–35", "مسك الطلب والتنفيذ", "next() + تفكيك **call.arguments"],
              ["37–49", "اللفة التانية والرد", "function_result + call_id + الذاكرة"],
            ].map(([range, title, desc]) => (
              <div key={range} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="font-mono text-xs font-black text-teal-700" dir="ltr">Lines {range}</div>
                <div className="font-extrabold text-ink">{title}</div>
                <div className="text-xs leading-6 text-slate-600">{desc}</div>
              </div>
            ))}
          </div>
        </Panel>

        <CodeWalkthrough
          code={PY_FULL}
          filename="01_function_calling.py"
          badge="google-genai==3.8.0 · gemini-4-hydrogen"
          segments={PY_SEGMENTS}
        />

        <LiveCodeFactory />
        <PythonVisualStepper />

        {/* ─── All Semantic InfoBoxes from PDF Pages 7–14 ─── */}
        <Panel title="📚 صناديق الفهم العميق (كل التريكات والمفاهيم اللي ورا الـ 49 سطر)" badge="من صفحات 7 إلى 14 بدون اختصار">
          <div className="grid gap-4 md:grid-cols-2">
            <InfoBox kind="concept" title="يعني إيه module ومكتبة في Python؟">
              <code dir="ltr">import json</code> بتجيب ملف جاهز متثبّت مع بايثون (Standard Library). أما{" "}
              <code dir="ltr">from google import genai</code> فمكتبة خارجية من Google بنثبتها بـ <code dir="ltr">pip</code>.
            </InfoBox>

            <InfoBox kind="craft" title="البيئة الافتراضية (venv) وتثبيت الإصدار (requirements.txt)">
              عمرك ما تثبّت مكتبات على السيستم كله — اعمل <code dir="ltr">python -m venv .venv</code> وثبّت برقم إصدار محدد:{" "}
              <code dir="ltr">google-genai==3.8.0</code> في ملف <code dir="ltr">01-function-calling-requirements.txt</code> عشان الكود يشتغل بنفس الطريقة عند زمايلك.
            </InfoBox>

            <InfoBox kind="security" title="مفتاح الـ API عمره ما يتكتب جوه الكود!">
              <code dir="ltr">genai.Client()</code> بيقرأ <code dir="ltr">GEMINI_API_KEY</code> من متغيرات البيئة (Environment Variables).
              لو كتبته جوه ملف بايثون ورفعته على GitHub، في ثواني bots بتسرقه وتصرف رصيدك!
            </InfoBox>

            <InfoBox kind="concept" title="JSON Schema Contract (عقد البيانات)">
              جزء <code dir="ltr">parameters</code> في المنيو هو <b>JSON Schema</b> قياسي عالمي: <code dir="ltr">type: "object"</code>،
              و <code dir="ltr">properties</code> توصف كل حقل ونوعه، و <code dir="ltr">required</code> تحدد الإجباري. نفس العقد بيشتغل في Gemini و OpenAI و OpenRouter.
            </InfoBox>

            <InfoBox kind="python" title="تسمية الدوال (PEP 8) و Separation of Concerns">
              في Python بنسمي الدوال <code dir="ltr">snake_case</code> (زي <code dir="ltr">lookup_order</code>). وفصلنا اسم المنيو (<code dir="ltr">get_order_status</code>) عن اسم الدالة (<code dir="ltr">lookup_order</code>) كمثال لـ <b>فصل المسؤوليات (Separation of Concerns)</b>: واجهة الموديل منفصلة عن كودك الداخلي.
            </InfoBox>

            <InfoBox kind="python" title="ليه orders.get(...) أحسن من orders[order_id]؟">
              الأقواس <code dir="ltr">orders["Z-9"]</code> لو المفتاح مش موجود بتفجّر البرنامج بـ <code dir="ltr">KeyError</code>.
              أما <code dir="ltr">.get(order_id, &#123;"error": "order not found"&#125;)</code> بترجّع رسالة مهذبة للموديل فيقول للعميل «الرقم مش موجود».
            </InfoBox>

            <InfoBox kind="network" title="تحت الغطا: إيه اللي بيحصل على الشبكة (HTTP)؟">
              سطر <code dir="ltr">client.interactions.create(...)</code> بيبعت طلب حقيقي:{" "}
              <code dir="ltr">POST https://generativelanguage.googleapis.com/v1beta/interactions</code> ومعاه هيدر{" "}
              <code dir="ltr">x-goog-api-key</code>. أكواد الرد المهمة: <b>200</b> تمام، <b>400</b> غلط في الـ JSON/Schema، <b>429</b> عدّيت الـ Rate Limit (درس 20).
            </InfoBox>

            <InfoBox kind="python" title="next(...) + Generator Expression">
              <code dir="ltr">next(s for s in interaction.steps if s.type == "function_call")</code> بتمشي عنصر عنصر (Lazy — مش بتبني قائمة في الذاكرة) وأول ما تلاقي <code dir="ltr">function_call</code> ترجّعه وتقف.
            </InfoBox>

            <InfoBox kind="break" title="StopIteration Traceback لو الموديل مناداش دالة!">
              لو العميل قال «صباح الخير»، الموديل هيرد كلام عادي ومش هيبقى فيه <code dir="ltr">function_call</code> في <code dir="ltr">steps</code>، فـ <code dir="ltr">next(...)</code> من غير default هتقع بـ <code dir="ltr">StopIteration</code>!
              الحل في الـ Production: <code dir="ltr">call = next((s for s in interaction.steps if s.type == "function_call"), None)</code> وبعدها <code dir="ltr">if call is None: ...</code>.
            </InfoBox>

            <InfoBox kind="python" title="النجمتين ** (Keyword Argument Unpacking)">
              <code dir="ltr">lookup_order(**call.arguments)</code> بتفك القاموس <code dir="ltr">{`{"order_id": "A-1042"}`}</code> كأنك كتبت <code dir="ltr">lookup_order(order_id="A-1042")</code>.
              لو الموديل بعت مفتاح زيادة غير متوقع، Python بترمي <code dir="ltr">TypeError</code> فوراً — وده حماية!
            </InfoBox>

            <InfoBox kind="security" title="ثلاثية الأمان: Validate + Whitelist + Least Privilege">
              اعتبر <code dir="ltr">call.arguments</code> كأنها <b>مدخلات من مستخدم غير موثوق</b> (بسبب Prompt Injection).
              (1) تأكد إن <code dir="ltr">call.name</code> في قائمة دوالك المسموحة. (2) افحص الـ arguments (مثلاً إن العميل هو فعلاً صاحب الطلب). (3) طبّق <b>Least Privilege</b>: ادّي الدالة أقل صلاحيات ممكنة (قراءة فقط لو مش محتاجة مسح).
            </InfoBox>

            <InfoBox kind="network" title="ليه json.dumps(result)؟ (JSON لغة الشبكة)">
              الشبكة مبتعرفش قاموس بايثون (<code dir="ltr">dict</code>)؛ بتعرف نصوص بس. <code dir="ltr">json.dumps</code> بتحول القاموس لنص JSON قياسي.
              ملاحظة: لو النتيجة فيها عربي وعايزه يتقري في اللوجز، استخدم <code dir="ltr">ensure_ascii=False</code>.
            </InfoBox>

            <InfoBox kind="concept" title="Stateful vs Stateless (الذاكرة عند جوجل ولا عندك؟)">
              في الوضع الافتراضي (<b>Stateful</b>)، جوجل بتحفظ المحادثة لمدة <b>55 يوم</b> (Paid) أو <b>يوم واحد</b> (Free)، فبتبعت بس{" "}
              <code dir="ltr">previous_interaction_id=interaction.id</code>.
              لو عايز خصوصية أعلى (<b>Stateless</b>)، ابعت <code dir="ltr">store=False</code>، بس وقتها إنت اللي لازم ترجع تبعت <code dir="ltr">user_input</code> + خطوات الموديل + <code dir="ltr">function_result</code> في كل لفة.
            </InfoBox>

            <InfoBox kind="craft" title="إزاي تختبر كودك من غير ما تدفع مليم؟ (Fake Server & unittest.mock)" source="docs.python.org/3/library/unittest.mock.html">
              تقدر تشغّل سيرفر HTTP وهمي محلي وتوجّه الـ SDK ليه بمتغير البيئة <code dir="ltr">GOOGLE_GEMINI_BASE_URL</code> وتعمل{" "}
              <code dir="ltr">assert</code> إن كودك بيبعت <code dir="ltr">call_id</code> و <code dir="ltr">previous_interaction_id</code> صح — أو تستخدم <code dir="ltr">unittest.mock</code> لاختبار الكود في أجزاء من الثانية من غير إنترنت ولا API Key!
            </InfoBox>
          </div>
        </Panel>

        <Terminal title="تشغيل الملف في الـ Terminal (Windows / Mac / Linux)">
{`$ python -m venv .venv
$ pip install google-genai==3.8.0
$ export GEMINI_API_KEY="AIza..."   # أو set GEMINI_API_KEY=... على Windows
$ python 01_function_calling.py
طلبك رقم A-1042 اتشحن بالفعل ومن المتوقع وصوله يوم 12 نوفمبر 2026.`}
        </Terminal>

        {/* Docs-to-Code mapping table */}
        <Panel title="🔗 جدول الربط: من الدوكس الرسمية لسطور كودك (Gemini Interactions API)">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 bg-slate-50 text-ink">
                  <th className="p-2.5 font-black">مصطلح الدوكس</th>
                  <th className="p-2.5 font-black">مكانه في Python</th>
                  <th className="p-2.5 font-black">وظيفته</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs leading-6 sm:text-sm">
                <tr>
                  <td className="p-2.5 font-mono font-bold" dir="ltr">Function declaration</td>
                  <td className="p-2.5 font-mono" dir="ltr">get_order_status (lines 8–19)</td>
                  <td className="p-2.5">المنيو (الاسم + الوصف + JSON Schema)</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-mono font-bold" dir="ltr">tools=[...]</td>
                  <td className="p-2.5 font-mono" dir="ltr">lines 30, 46</td>
                  <td className="p-2.5">تقديم المنيو في كل طلب</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-mono font-bold" dir="ltr">function_call step</td>
                  <td className="p-2.5 font-mono" dir="ltr">call = next(...) (line 34)</td>
                  <td className="p-2.5">ورقة الطلب من الجرسون (id, name, arguments)</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-mono font-bold" dir="ltr">function_result</td>
                  <td className="p-2.5 font-mono" dir="ltr">input=[&#123;"type":"function_result"...&#125;]</td>
                  <td className="p-2.5">الطبق اللي طلع من المطبخ مربوط بـ call_id</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-mono font-bold" dir="ltr">previous_interaction_id</td>
                  <td className="p-2.5 font-mono" dir="ltr">line 47</td>
                  <td className="p-2.5">الذاكرة اللي تربط اللفة التانية بالأولى</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>

        <SchemaBuilderLab />
        <SecuritySandboxLab />
        <StatefulVsStatelessLab />
        <HttpXRayLab />
        <MockTestLab />
        <MiniPythonLab />
        <AgentLoopSim />
      </Section>
  );
}

export function S07() {
  return (
      <Section id="s07" num="07" title="نفس الكود بـ JavaScript (@google/genai) — من غير ما تتلخبط">
        <Chat who="islam">
          طب لو أنا شغال Node.js أو TypeScript، الكود هيتغير كتير؟
        </Chat>
        <Chat who="alaa">
          لأ خالص! نفس اللفتين، نفس المنيو، نفس <code dir="ltr">call_id</code> و <code dir="ltr">previous_interaction_id</code>.
          الفرق بس إن JS فيها <code dir="ltr">await</code> و <code dir="ltr">Promise</code>، وبنستخدم <code dir="ltr">.find()</code> بدل <code dir="ltr">next()</code> و <code dir="ltr">JSON.stringify</code> بدل <code dir="ltr">json.dumps</code>.
        </Chat>

        <JsBridgeLab />

        <InfoBox kind="concept" title="يعني إيه async / await و Promise في JavaScript؟">
          في Node.js، طلب الشبكة مش بيوقف البرنامج — بيرجع فوراً <b>Promise</b> (وعد إن النتيجة جاية). كلمة{" "}
          <code dir="ltr">await</code> بتقول للكود: «استنى الوعد ده يخلص وهاتلي النتيجة في المتغير <code dir="ltr">interaction</code> قبل ما تنزل للسطر اللي بعده».
        </InfoBox>

        <CodeWalkthrough
          code={JS_FULL}
          filename="01_function_calling.mjs"
          badge="@google/genai@3.8.0 · Node.js"
          segments={JS_SEGMENTS}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <InfoBox kind="security" title="تحذير React / المتصفح (Frontend)">
            الكود ده يشتغل في <b>Node.js (Backend / API Route)</b> فقط! لو حطيت <code dir="ltr">@google/genai</code> ومفتاحك جوه React في المتصفح،
            أي حد يفتح DevTools → Network هيشوف مفتاحك في ثانية ويسحب رصيدك.
          </InfoBox>
          <InfoBox kind="craft" title="ملاحظة أمانة تقنية (التحقق من كود JS)">
            ملف الـ JS ده متراجع نحوياً بـ <code dir="ltr">node --check</code> (Syntax Check) ومتطابق مع توثيق{" "}
            <code dir="ltr">@google/genai@3.8.0</code> الرسمي — شغّله على Node 20+ مع{" "}
            <code dir="ltr">npm install @google/genai@3.8.0</code>.
          </InfoBox>
        </div>
      </Section>
  );
}

export function S08() {
  const [provider, setProvider] = useState<"openai" | "openrouter">("openai");
  return (
      <Section id="s08" num="08" title="نفس الفكرة في OpenAI و OpenRouter — بتتغير الأسماء والرحلة واحدة">
        <Chat who="islam">
          لو بكرة في الشغل طلبوا أشتغل مع OpenAI أو OpenRouter بدل Gemini، هبدأ من الصفر؟
        </Chat>
        <Chat who="alaa">
          ولا حتى من النص! الرحلة هي هي 100%: <b>لفة أولى + منيو ← كودك ينفّذ ← لفة تانية + نتيجة مربوطة بـ ID</b>.
          اللي بيتغير بس «أسماء الحقول»، وفيه فرق مهم جداً بيوقع ناس كتير: في OpenAI و OpenRouter، الـ{" "}
          <code dir="ltr">arguments</code> بترجع <b>نص JSON</b> فلازم تفكها بـ <code dir="ltr">json.loads(...)</code> قبل ما تديها لدالتك!
        </Chat>

        <Panel title="⚖️ جدول المقارنة: Gemini vs OpenAI vs OpenRouter">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 bg-slate-50 text-ink">
                  <th className="p-2.5 font-black">الخطوة</th>
                  <th className="p-2.5 font-black">Gemini (Interactions)</th>
                  <th className="p-2.5 font-black">OpenAI (Responses API)</th>
                  <th className="p-2.5 font-black">OpenRouter (Chat Completions)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs leading-6 sm:text-sm">
                <tr>
                  <td className="p-2.5 font-bold">شكل الـ arguments</td>
                  <td className="p-2.5 font-mono text-emerald-800" dir="ltr">dict جاهز (call.arguments)</td>
                  <td className="p-2.5 font-mono text-amber-800" dir="ltr">JSON string → json.loads()</td>
                  <td className="p-2.5 font-mono text-amber-800" dir="ltr">JSON string → json.loads()</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold">نوع رد النتيجة</td>
                  <td className="p-2.5 font-mono" dir="ltr">type: "function_result"</td>
                  <td className="p-2.5 font-mono" dir="ltr">type: "function_call_output"</td>
                  <td className="p-2.5 font-mono" dir="ltr">role: "tool"</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold">حقل الربط (ID)</td>
                  <td className="p-2.5 font-mono" dir="ltr">call_id: call.id</td>
                  <td className="p-2.5 font-mono" dir="ltr">call_id: item.call_id</td>
                  <td className="p-2.5 font-mono" dir="ltr">tool_call_id: tool_call["id"]</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold">ربط المحادثة</td>
                  <td className="p-2.5 font-mono" dir="ltr">previous_interaction_id</td>
                  <td className="p-2.5 font-mono" dir="ltr">input_list أو previous_response_id</td>
                  <td className="p-2.5 font-mono" dir="ltr">قائمة messages كاملة</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>

        <ProviderHoverSyncLab />

        <Panel title="🔀 شوف الكود الفعلي لـ OpenAI و OpenRouter">
          <div className="mb-3 flex gap-2">
            <Pill active={provider === "openai"} onClick={() => setProvider("openai")}>
              OpenAI · Responses API
            </Pill>
            <Pill active={provider === "openrouter"} onClick={() => setProvider("openrouter")}>
              OpenRouter · Chat Completions
            </Pill>
          </div>
          {provider === "openai" ? (
            <CodeBox code={OPENAI_SNIPPET} filename="openai_function_call.py" badge="لاحظ json.loads + function_call_output" />
          ) : (
            <CodeBox code={OPENROUTER_SNIPPET} filename="openrouter_tool_call.py" badge="لاحظ role='tool' + tool_call_id" />
          )}
        </Panel>
      </Section>
  );
}
