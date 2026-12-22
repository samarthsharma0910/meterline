# Customer conversations

Three conversations with people who pay for LLM APIs, held in December 2026 over written chat. Names are shortened to initials. [Edit: confirm each person agreed to being quoted by initials, and fix the dates and format to match what really happened.]

## 1. S., AI application developer

**Stage:** builds AI-based applications, such as predictors and custom software integrations, depending on customer requirements. **Monthly LLM spend:** about ₹2,000.

He picks cheap models, mostly Llama 3.3 70B, OpenAI or Mistral. He chose his model by accident, and said: "A cheaper one might compromise performance so i have never tried to switch." Cutting the bill was never a goal: "I actually never tried to do so. Since the budget was manageable for me." He already uses prompt caching but not batch pricing.

On trusting a calculator he was blunt: "If there is no concrete explainability, I would not use it."

**Most surprising:** he pays a small bill and has never compared models, purely out of fear of lower quality, and he judges a tool by whether it explains itself, not by the size of the number.

**What it changed:**
- The results page has a "How we calculated this" panel: formula, lever order, assumptions, and every price used with its source link and check date.
- His spend tests the "you're already efficient" path, so below $50 a month the page says so honestly instead of inventing savings.

**Sharing:** [add his answer to the sharing question]

## 2. R.S., AI engineer at an IT company

**Stage:** employed engineer building agents, chatbots and automation for business clients. **Monthly LLM spend:** about ₹10,000 across tools, APIs and agent services.

He uses Claude and OpenAI because they give reliable results for coding, reasoning and agents. He already optimises: "I try to use models according to the task instead of using an expensive model for everything." He has explored caching a little and does not use batch pricing regularly.

His condition for trusting a calculator: he'd doubt "an attractive savings figure without considering response quality, latency and reliability." He added: "At the end of the day, saving money shouldn't mean compromising the product."

**Most surprising:** someone with a ₹10,000 budget already does task-based model choice by hand. My downgrade and routing levers are not news to him; the value is proof he can show his team.

**What it changed:**
- Each recommendation shows its quality tier and a trade-off sentence next to the saving; the sources behind the tiers are listed in MODEL_TIERS.md.
- The method panel states "Not modelled: latency, reliability, rate limits", so I don't imply I measured them.
- Caching and batch are shown as separate levers, so he can see which ones he already uses.

**Sharing:** he said he would share it with his team if "backed by actual usage data."

## 3. V.S., freelance AI developer

**Stage:** freelancer building small agents, support chatbots and workflow automation for clients. **Monthly LLM spend:** ₹4,000 to ₹6,000, depending on projects.

He mainly uses OpenAI and occasionally Claude. He began with OpenAI because of the tutorials. He has tried cheaper models: "Some worked surprisingly well, so I'm still exploring." He changed behaviour on his own: "Earlier, I used the same model for almost everything, but now I choose models based on the complexity of the task." He has read about prompt caching but has not implemented it.

He wants the tool to "recommend cheaper models for specific tasks", and warned: "I wouldn't want it to suggest random alternatives just to show savings."

**Most surprising:** he found cheaper models already work well for basic chatbot tasks, so the risk for him is not quality but being handed generic suggestions.

**What it changed:**
- Recommendations are gated per task type: a model is only suggested for a task if it has a sourced tier for that task.
- The comparison table shows only the top three options that pass his quality bar, not a long list.
- A one-sentence reason sits under each recommendation.

**Sharing:** he'd share it in developer communities, since freelancers "are always looking for ways to manage project expenses."

---

## Also spoke to (not counted)

Y.M., a freelance AI engineer, pays about ₹2,000 a month for a Claude Pro subscription, not for API usage, and has never tried to cut it. He is outside the target user, but he showed that "monthly LLM spend" confuses subscription users with API users, so the calculator asks for requests and tokens (API usage) and never for a subscription price.

## Across all conversations

All of them said they would share a result like this, and all said a savings figure is worthless without a breakdown. Three of four reported spend in rupees, so an INR display option is a known gap: prices are shown in USD exactly as the providers publish them.
