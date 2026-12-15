export const PY_FULL = String.raw`from typing import Literal

from google import genai
from pydantic import BaseModel, Field

client = genai.Client()

# الفورم: شكل الرد اللي عايزه بالظبط، بالأنواع
class Ticket(BaseModel):
    customer: str = Field(description="Customer full name")
    order_id: str | None = Field(description="Order id if mentioned, else null")
    category: Literal["shipping", "refund", "product", "other"]
    urgency: int = Field(description="1 = low ... 5 = very urgent")
    summary: str = Field(description="One short sentence")

# الإيميل الخام زي ما وصل من العميل
email = (
    "أنا منى سمير، طلبي A-1042 متأخر أسبوع ومحدش بيرد! "
    "لو موصلش بكرة عايزة فلوسي ترجع."
)

# الطلب: الإيميل + الفورم في response_format
interaction = client.interactions.create(
    model="gemini-4-hydrogen",
    input="استخرج بيانات التذكرة من الإيميل ده:\n" + email,
    response_format={
        "type": "text",
        "mime_type": "application/json",
        "schema": Ticket.model_json_schema(),
    },
)

# الرد نص JSON مضمون الشكل… والمعنى عليك إنت
ticket = Ticket.model_validate_json(interaction.output_text)
if not 1 <= ticket.urgency <= 5:
    raise ValueError("urgency برا المدى")
print(ticket.category, ticket.urgency, ticket.order_id)`;

export const JS_FULL = String.raw`import { GoogleGenAI } from "@google/genai";
import * as z from "zod";

const client = new GoogleGenAI({});

// الفورم: JSON Schema عادي، و Zod بيبني منه الـ validator
const ticketJsonSchema = {
  type: "object",
  properties: {
    customer: { type: "string", description: "Customer full name" },
    order_id: { type: ["string", "null"], description: "Order id if mentioned, else null" },
    category: { type: "string", enum: ["shipping", "refund", "product", "other"] },
    urgency: { type: "integer", description: "1 = low ... 5 = very urgent" },
    summary: { type: "string", description: "One short sentence" },
  },
  required: ["customer", "order_id", "category", "urgency", "summary"],
};
const Ticket = z.fromJSONSchema(ticketJsonSchema);

const email =
  "أنا منى سمير، طلبي A-1042 متأخر أسبوع ومحدش بيرد! " +
  "لو موصلش بكرة عايزة فلوسي ترجع.";

const interaction = await client.interactions.create({
  model: "gemini-4-hydrogen",
  input: "استخرج بيانات التذكرة من الإيميل ده:\n" + email,
  response_format: {
    type: "text",
    mime_type: "application/json",
    schema: ticketJsonSchema,
  },
});

// JSON.parse = نص → Object، و parse بتاعة Zod = اتأكد من الأنواع
const ticket = Ticket.parse(JSON.parse(interaction.output_text));
if (!(1 <= ticket.urgency && ticket.urgency <= 5)) {
  throw new Error("urgency برا المدى");
}
console.log(ticket.category, ticket.urgency, ticket.order_id);`;

export const OPENAI_SNIPPET = String.raw`# OpenAI (Responses API): نفس الـ class، والنتيجة object جاهز
response = client.responses.parse(
    model="gpt-6.2-astra",
    input=[{"role": "user", "content": email}],
    text_format=Ticket,
)
ticket = response.output_parsed`;

export const OPENROUTER_SNIPPET = String.raw`# OpenRouter: response_format من نوع json_schema ومعاها strict
"response_format": {
    "type": "json_schema",
    "json_schema": {
        "name": "ticket",
        "strict": True,
        "schema": Ticket.model_json_schema(),
    },
}`;

export const HEBA_BROKEN = String.raw`import json

from google import genai
from pydantic import BaseModel

client = genai.Client()
email = "طلبي A-1042 متأخر أسبوع، لو موصلش بكرة عايزة فلوسي."

class Ticket(BaseModel):
    customer: str
    category: str
    urgency: int

interaction = client.interactions.create(
    model="gemini-4-hydrogen",
    input="رجّع JSON فيه customer و category و urgency للإيميل ده:\n" + email,
)
data = json.loads(interaction.output_text)
print(data["category"])`;

export const HEBA_FIXED = String.raw`from typing import Literal

from google import genai
from pydantic import BaseModel

client = genai.Client()
email = "طلبي A-1042 متأخر أسبوع، لو موصلش بكرة عايزة فلوسي."

class Ticket(BaseModel):
    customer: str
    category: Literal["shipping", "refund", "product", "other"]
    urgency: int

interaction = client.interactions.create(
    model="gemini-4-hydrogen",
    input="استخرج بيانات التذكرة من الإيميل ده:\n" + email,
    response_format={
        "type": "text",
        "mime_type": "application/json",
        "schema": Ticket.model_json_schema(),
    },
)
ticket = Ticket.model_validate_json(interaction.output_text)
print(ticket.category)`;
