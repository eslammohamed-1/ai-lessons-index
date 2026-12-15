export const PY_FULL = String.raw`import json

from google import genai

client = genai.Client()

# المنيو: وصف الدالة اللي الموديل يقدر «يطلبها»، مش الدالة نفسها
get_order_status = {
    "type": "function",
    "name": "get_order_status",
    "description": "Gets the shipping status of a customer order by its id.",
    "parameters": {
        "type": "object",
        "properties": {
            "order_id": {"type": "string", "description": "Order id, e.g. A-1042"},
        },
        "required": ["order_id"],
    },
}

# المطبخ: الدالة الحقيقية، بتشتغل عندك إنت على الداتا بتاعتك
def lookup_order(order_id):
    orders = {"A-1042": {"status": "shipped", "eta": "2026-11-12"}}
    return orders.get(order_id, {"error": "order not found"})

# اللفة الأولى: السؤال + المنيو
interaction = client.interactions.create(
    model="gemini-4-hydrogen",
    input="طلبي رقم A-1042 وصل لفين؟",
    tools=[get_order_status],
)

# الموديل مش بينفّذ: بيرجع «طلب نداء» فيه الاسم والـ arguments
call = next(s for s in interaction.steps if s.type == "function_call")
result = lookup_order(**call.arguments)

# اللفة التانية: رجّع النتيجة مربوطة بنفس الـ call_id
final = client.interactions.create(
    model="gemini-4-hydrogen",
    input=[{
        "type": "function_result",
        "name": call.name,
        "call_id": call.id,
        "result": [{"type": "text", "text": json.dumps(result)}],
    }],
    tools=[get_order_status],
    previous_interaction_id=interaction.id,
)
print(final.output_text)`;

export const JS_FULL = String.raw`import { GoogleGenAI } from "@google/genai";

const client = new GoogleGenAI({});

// المنيو: نفس الوصف بالظبط (Object بدل dict)
const getOrderStatus = {
  type: "function",
  name: "get_order_status",
  description: "Gets the shipping status of a customer order by its id.",
  parameters: {
    type: "object",
    properties: {
      order_id: { type: "string", description: "Order id, e.g. A-1042" },
    },
    required: ["order_id"],
  },
};

// المطبخ: بتستقبل Object وتفكّه بدل **kwargs
function lookupOrder({ order_id }) {
  const orders = { "A-1042": { status: "shipped", eta: "2026-11-12" } };
  return orders[order_id] ?? { error: "order not found" };
}

// اللفة الأولى: السؤال + المنيو
const interaction = await client.interactions.create({
  model: "gemini-4-hydrogen",
  input: "طلبي رقم A-1042 وصل لفين؟",
  tools: [getOrderStatus],
});

// طلب النداء: أول function_call في steps
const call = interaction.steps.find((s) => s.type === "function_call");
const result = lookupOrder(call.arguments);

// اللفة التانية: النتيجة + نفس الـ call_id + الذاكرة
const final = await client.interactions.create({
  model: "gemini-4-hydrogen",
  input: [{
    type: "function_result",
    name: call.name,
    call_id: call.id,
    result: [{ type: "text", text: JSON.stringify(result) }],
  }],
  tools: [getOrderStatus],
  previous_interaction_id: interaction.id,
});
console.log(final.output_text);`;

export const OPENAI_SNIPPET = String.raw`# OpenAI (Responses API): الـ arguments نص JSON، والنتيجة function_call_output
args = json.loads(item.arguments)
input_list.append({
    "type": "function_call_output",
    "call_id": item.call_id,
    "output": json.dumps(lookup_order(**args)),
})`;

export const OPENROUTER_SNIPPET = String.raw`# OpenRouter (شكل Chat Completions): رسالة role=tool مربوطة بـ tool_call_id
messages.append({
    "role": "tool",
    "tool_call_id": tool_call["id"],
    "content": json.dumps(result),
})`;

export const KARIM_BROKEN = String.raw`import json

from google import genai

client = genai.Client()
get_order_status = {"type": "function", "name": "get_order_status",
    "description": "Gets the shipping status of an order by its id.",
    "parameters": {"type": "object", "required": ["order_id"],
        "properties": {"order_id": {"type": "string"}}}}

def lookup_order(order_id):
    return {"A-1042": {"status": "shipped"}}.get(order_id, {"error": "not found"})

interaction = client.interactions.create(
    model="gemini-4-hydrogen",
    input="طلبي رقم A-1042 وصل لفين؟",
    tools=[get_order_status],
)
call = next(s for s in interaction.steps if s.type == "function_call")
result = lookup_order(**call.arguments)

final = client.interactions.create(
    model="gemini-4-hydrogen",
    input=[{
        "type": "function_result",
        "name": call.name,
        "call_id": call.name,
        "result": [{"type": "text", "text": json.dumps(result)}],
    }],
    tools=[get_order_status],
)
print(final.output_text)`;

export const PY_BAD = String.raw`import json

from google import genai

client = genai.Client()
# المفتاح مكتوب في الملف — أي حد يفتح الريبو يشوفه
API_KEY = "AIza-do-not-commit-this"

get_order_status = {
    "type": "function",
    "name": "get_order_status",
    "description": "order stuff",
    "parameters": {
        "type": "object",
        "properties": {"order_id": {"type": "string"}},
        "required": ["order_id"],
    },
}
cancel_order = {
    "type": "function",
    "name": "cancel_order",
    "description": "cancel",
    "parameters": {
        "type": "object",
        "properties": {"order_id": {"type": "string"}},
        "required": ["order_id"],
    },
}

def lookup_order(order_id):
    orders = {"A-1042": {"status": "shipped", "eta": "2026-11-12"}}
    return orders.get(order_id, {"error": "order not found"})

def cancel_order_fn(order_id):
    return {"order_id": order_id, "status": "cancelled"}

HANDLERS = {
    "get_order_status": lookup_order,
    "cancel_order": cancel_order_fn,
}

def handle(user_text):
    interaction = client.interactions.create(
        model="gemini-4-hydrogen",
        input=user_text,
        tools=[get_order_status, cancel_order],
    )
    # أول نداء بس، ومن غير default
    call = next(s for s in interaction.steps if s.type == "function_call")
    result = HANDLERS[call.name](**call.arguments)
    final = client.interactions.create(
        model="gemini-4-hydrogen",
        input=[{
            "type": "function_result",
            "name": call.name,
            "call_id": call.id,
            "result": [{"type": "text", "text": json.dumps(result)}],
        }],
        tools=[get_order_status],
    )
    print(final.output_text)`;

export const PY_GOOD = String.raw`import json
import os

from google import genai

if not os.getenv("GEMINI_API_KEY"):
    raise RuntimeError("Missing GEMINI_API_KEY in environment.")

client = genai.Client()

get_order_status = {
    "type": "function",
    "name": "get_order_status",
    "description": "Gets the shipping status of a customer order by its id. Do not use it to cancel.",
    "parameters": {
        "type": "object",
        "properties": {
            "order_id": {"type": "string", "description": "Order id, e.g. A-1042"},
        },
        "required": ["order_id"],
    },
}
cancel_order = {
    "type": "function",
    "name": "cancel_order",
    "description": "Cancels an order only when the customer explicitly asks to cancel.",
    "parameters": {
        "type": "object",
        "properties": {
            "order_id": {"type": "string", "description": "Order id to cancel"},
        },
        "required": ["order_id"],
    },
}

def lookup_order(order_id):
    orders = {"A-1042": {"status": "shipped", "eta": "2026-11-12"}}
    return orders.get(order_id, {"error": "order not found"})

def cancel_order_fn(order_id):
    return {"order_id": order_id, "status": "cancelled"}

HANDLERS = {
    "get_order_status": lookup_order,
    "cancel_order": cancel_order_fn,
}

def handle(user_text):
    interaction = client.interactions.create(
        model="gemini-4-hydrogen",
        input=user_text,
        tools=[get_order_status, cancel_order],
    )
    calls = [s for s in interaction.steps if s.type == "function_call"]
    if not calls:
        print(interaction.output_text)
        return
    results = []
    for call in calls:
        fn = HANDLERS.get(call.name)
        payload = fn(**call.arguments) if fn else {"error": "unknown tool"}
        results.append({
            "type": "function_result",
            "name": call.name,
            "call_id": call.id,
            "result": [{"type": "text", "text": json.dumps(payload)}],
        })
    final = client.interactions.create(
        model="gemini-4-hydrogen",
        input=results,
        tools=[get_order_status, cancel_order],
        previous_interaction_id=interaction.id,
    )
    print(final.output_text)`;
