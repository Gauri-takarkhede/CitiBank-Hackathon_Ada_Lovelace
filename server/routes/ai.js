import express from "express";
import protect from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

// Simple in-memory cache to avoid repeated API calls
const insightsCache = new Map();
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

// Models to try in order — verified from your /api/ai/models response
const GEMINI_MODELS = [
  "gemini-2.5-flash", // Best & latest
  "gemini-2.0-flash", // Fallback 1
  "gemini-2.0-flash-lite", // Fallback 2 - higher quota limit
  "gemini-flash-latest", // Fallback 3
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const callGemini = async (prompt, retries = 2) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log("No Gemini API key found - using mock data");
    return null; // Signal to use mock
  }

  for (const model of GEMINI_MODELS) {
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        console.log(`Calling Gemini model: ${model} (attempt ${attempt + 1})`);
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 8192,
                responseMimeType: "application/json",
              },
            }),
          },
        );

        if (response.status === 429) {
          // Rate limited - wait before retry
          const waitTime = (attempt + 1) * 3000; // 3s, 6s
          console.log(
            `Rate limited on ${model}. Waiting ${waitTime}ms before retry...`,
          );
          if (attempt < retries) {
            await sleep(waitTime);
            continue;
          } else {
            console.log(
              `All retries exhausted for ${model}, trying next model...`,
            );
            break; // Try next model
          }
        }

        if (response.status === 404 || response.status === 400) {
          console.log(`Model ${model} not available, trying next...`);
          break; // Try next model immediately
        }

        if (!response.ok) {
          console.log(`Gemini error ${response.status} on ${model}`);
          break;
        }

        const data = await response.json();
        const candidate = data.candidates?.[0];
        const finishReason = candidate?.finishReason;
        const text = candidate?.content?.parts?.[0]?.text;

        if (finishReason === "MAX_TOKENS") {
          console.log(
            `⚠️ Response truncated (MAX_TOKENS) on ${model}. Response incomplete.`,
          );
          // Don't return truncated JSON — try next attempt or model
          if (attempt < retries) {
            await sleep(1000);
            continue;
          }
          break;
        }

        if (text) {
          console.log(
            `Gemini response received from ${model} (finishReason: ${finishReason})`,
          );
          return text;
        }
      } catch (err) {
        console.error(`Network error calling ${model}:`, err.message);
        if (attempt < retries) await sleep(2000);
      }
    }
  }

  console.log(
    "All Gemini models failed or rate limited - falling back to mock data",
  );
  return null; // Signal to use mock
};

const generateMockInsights = () => {
  return JSON.stringify({
    summary:
      "Based on your financial profile, you're on a moderate savings path. Your current habits show potential for improvement in discretionary spending areas.",
    healthScore: 68,
    insights: [
      {
        type: "warning",
        title: "Café & Dining Overspend",
        detail:
          "You're spending approximately ₹3,200/month on cafés and restaurants. Reducing this by 50% could save ₹19,200/year.",
        action: "Set a ₹1,500/month dining budget and meal prep 3 days a week.",
      },
      {
        type: "tip",
        title: "Investment Allocation",
        detail:
          "With your moderate risk appetite, consider a 60:40 split between equity mutual funds and debt instruments.",
        action:
          "Start a SIP of ₹5,000 in a diversified equity fund this month.",
      },
      {
        type: "goal",
        title: "Goal Progress",
        detail:
          "At your current savings rate, you'll reach your goal in approximately 18 months. Saving ₹2,000 more per month reduces this to 14 months.",
        action:
          "Review your streaming subscriptions - cancelling 2 could save ₹800/month.",
      },
      {
        type: "alert",
        title: "Emergency Fund Gap",
        detail:
          "Your emergency fund covers 2 months of expenses. Financial advisors recommend 6 months.",
        action:
          "Prioritize building emergency fund before aggressive investing.",
      },
    ],
    monthlyPlan: {
      income: "Track all income sources",
      necessities: "50% for needs (rent, groceries, utilities)",
      savings: "20% automatic transfer to savings on salary day",
      discretionary: "30% for wants - use the envelope method",
      investments: "Start with ₹2,000 SIP, increase 10% annually",
    },
    recommendedFunds: [
      {
        name: "Mirae Asset Large Cap Fund",
        type: "Equity",
        risk: "Moderate",
        returns: "12-15% p.a.",
      },
      {
        name: "HDFC Short Term Debt Fund",
        type: "Debt",
        risk: "Low",
        returns: "6-8% p.a.",
      },
      {
        name: "Parag Parikh Flexi Cap Fund",
        type: "Hybrid",
        risk: "Moderate",
        returns: "13-16% p.a.",
      },
    ],
  });
};

router.post("/insights", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const profile = user.financialProfile;
    const { transactions } = req.body;

    // Check cache first to avoid hitting rate limits
    const cacheKey = `insights_${user._id}`;
    const cached = insightsCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log("Returning cached insights");
      return res.json({ ...cached.data, cached: true });
    }

    const unnecessarySpend =
      transactions
        ?.filter((t) => !t.necessary)
        .reduce((sum, t) => sum + t.amount, 0) || 0;
    const totalSpend = transactions?.reduce((sum, t) => sum + t.amount, 0) || 0;
    const savingsRate = profile.monthlyIncome
      ? (
          ((profile.monthlyIncome - profile.monthlyExpenses) /
            profile.monthlyIncome) *
          100
        ).toFixed(0)
      : 0;

    const prompt = `You are FinWise AI, an expert Indian financial advisor. Analyze this user's financial profile and provide personalized insights. Be specific with INR amounts.

USER PROFILE:
- Monthly Income: ₹${profile.monthlyIncome}
- Current Savings: ₹${profile.currentSavings}
- Monthly Expenses: ₹${profile.monthlyExpenses}
- Savings Rate: ${savingsRate}%
- Goal: ${profile.primaryGoal} - ₹${profile.savingsGoalAmount} by ${profile.savingsGoalDeadline}
- Risk Appetite: ${profile.riskAppetite}
- Investment Preferences: ${profile.investmentPreference?.join(", ")}
- Emergency Fund: ₹${profile.emergencyFund}
- Debts: ₹${profile.existingDebts}
- Dependents: ${profile.dependents}, Insurance: ${profile.insuranceCoverage}, Tax: ${profile.taxBracket}

SPENDING (Last 30 days):
- Total: ₹${totalSpend}, Unnecessary: ₹${unnecessarySpend}
- Top avoidable: ${
      transactions
        ?.filter((t) => !t.necessary)
        .slice(0, 3)
        .map((t) => t.name + " ₹" + t.amount)
        .join(", ") || "N/A"
    }

Return a JSON object with EXACTLY this structure. Keep every string under 80 characters. No exceptions.

{
  "summary": "One sentence only.",
  "healthScore": 70,
  "insights": [
    {"type": "warning", "title": "5 words max", "detail": "Under 80 chars.", "action": "Under 80 chars."},
    {"type": "tip",     "title": "5 words max", "detail": "Under 80 chars.", "action": "Under 80 chars."},
    {"type": "goal",    "title": "5 words max", "detail": "Under 80 chars.", "action": "Under 80 chars."},
    {"type": "alert",   "title": "5 words max", "detail": "Under 80 chars.", "action": "Under 80 chars."}
  ],
  "monthlyPlan": {
    "income": "Under 60 chars.",
    "necessities": "Under 60 chars.",
    "savings": "Under 60 chars.",
    "discretionary": "Under 60 chars.",
    "investments": "Under 60 chars."
  },
  "recommendedFunds": [
    {"name": "Fund A", "type": "Equity",  "risk": "Moderate", "returns": "12-15% p.a."},
    {"name": "Fund B", "type": "Debt",    "risk": "Low",      "returns": "6-8% p.a."},
    {"name": "Fund C", "type": "Hybrid",  "risk": "Moderate", "returns": "10-13% p.a."}
  ]
}`;

    const result = await callGemini(prompt);

    let parsed;
    if (result) {
      try {
        let cleaned = result.trim();

        // Strip markdown code fences
        cleaned = cleaned
          .replace(/^```(?:json)?\s*/i, "")
          .replace(/\s*```\s*$/i, "");

        // Extract only the JSON object (from first { to last })
        const jsonStart = cleaned.indexOf("{");
        const jsonEnd = cleaned.lastIndexOf("}");
        if (jsonStart !== -1 && jsonEnd !== -1) {
          cleaned = cleaned.substring(jsonStart, jsonEnd + 1);
        }

        // Fix common issues Gemini introduces:
        // 1. Replace ₹ symbol inside JSON strings (causes parse errors in some envs)
        cleaned = cleaned.replace(/₹/g, "Rs.");
        // 2. Remove any unescaped newlines inside string values
        cleaned = cleaned.replace(/([^\\])\n/g, "$1 ");
        // 3. Fix trailing commas before } or ] which is invalid JSON
        cleaned = cleaned.replace(/,\s*([}\]])/g, "$1");

        console.log("Attempting to parse cleaned response...");
        parsed = JSON.parse(cleaned);

        // Restore ₹ symbol in all string values after parsing
        const restoreRupee = (obj) => {
          if (typeof obj === "string") return obj.replace(/Rs\./g, "₹");
          if (Array.isArray(obj)) return obj.map(restoreRupee);
          if (typeof obj === "object" && obj !== null) {
            return Object.fromEntries(
              Object.entries(obj).map(([k, v]) => [k, restoreRupee(v)]),
            );
          }
          return obj;
        };
        parsed = restoreRupee(parsed);

        console.log("✅ Gemini JSON parsed successfully");
      } catch (parseErr) {
        console.log("❌ Failed to parse Gemini JSON:", parseErr.message);
        // Log full raw response so we can see exactly what Gemini sent
        console.log("=== FULL RAW GEMINI RESPONSE ===");
        console.log(result);
        console.log("=== END RAW RESPONSE ===");
        parsed = JSON.parse(generateMockInsights());
      }
    } else {
      parsed = JSON.parse(generateMockInsights());
    }

    // Cache the result
    insightsCache.set(cacheKey, { data: parsed, timestamp: Date.now() });
    res.json(parsed);
  } catch (err) {
    console.error("AI insights error:", err);
    res.json(JSON.parse(generateMockInsights()));
  }
});

router.post("/chat", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { message, history } = req.body;
    const profile = user.financialProfile;

    const contextPrompt = `You are FinWise AI, a friendly Indian financial advisor. Be concise and practical.
User: Income ₹${profile.monthlyIncome}/month, Goal: ${profile.primaryGoal} (₹${profile.savingsGoalAmount}), Risk: ${profile.riskAppetite}, Savings: ₹${profile.currentSavings}.
Use INR amounts. Reference Indian products: mutual funds, PPF, NPS, ELSS, SIP etc.
${
  history
    ?.slice(-4)
    .map((h) => `${h.role}: ${h.content}`)
    .join("\n") || ""
}
User: ${message}
Reply in 2-3 sentences max with specific advice.`;

    const response = await callGemini(contextPrompt, 1); // Only 1 retry for chat

    const fallbackResponses = [
      `Based on your ${profile.riskAppetite} risk profile and goal of ₹${profile.savingsGoalAmount?.toLocaleString("en-IN")}, I'd suggest starting a SIP of ₹${Math.round((profile.monthlyIncome - profile.monthlyExpenses) * 0.3 || 2000).toLocaleString("en-IN")}/month in a diversified equity fund.`,
      `With ₹${profile.currentSavings?.toLocaleString("en-IN")} saved so far, you're making progress! Focus on reducing unnecessary spending and automating transfers to your savings account every salary day.`,
      `For your ${profile.primaryGoal} goal, consider the 50-30-20 rule: 50% for needs, 30% for wants, and 20% for savings. This could help you reach ₹${profile.savingsGoalAmount?.toLocaleString("en-IN")} faster.`,
    ];

    res.json({
      response:
        response ||
        fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)],
      isAI: !!response,
    });
  } catch (err) {
    res.json({
      response:
        "Focus on building your emergency fund first (3-6 months of expenses), then start a systematic SIP in index funds. Small consistent steps compound significantly over time!",
      isAI: false,
    });
  }
});

// ── Debug: list available models for your API key ────────────────────────────
// Hit this in browser: http://localhost:5000/api/ai/models
router.get("/models", async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.json({ error: "No GEMINI_API_KEY in .env" });

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
    );
    const data = await response.json();
    const models = data.models
      ?.filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
      .map((m) => m.name.replace("models/", ""));
    res.json({ availableModels: models, total: models?.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

// // export default router;
// import express from "express";
// import protect from "../middleware/auth.js";
// import User from "../models/User.js";

// const router = express.Router();

// // Simple in-memory cache to avoid repeated API calls
// const insightsCache = new Map();
// const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

// // Models to try in order if one fails
// const GEMINI_MODELS = ["gemini-1.5-flash", "gemini-1.5-flash-8b", "gemini-pro"];

// const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// const callGemini = async (prompt, retries = 2) => {
//   const apiKey = process.env.GEMINI_API_KEY;
//   if (!apiKey) {
//     console.log("No Gemini API key found - using mock data");
//     return null; // Signal to use mock
//   }

//   for (const model of GEMINI_MODELS) {
//     for (let attempt = 0; attempt <= retries; attempt++) {
//       try {
//         console.log(`Calling Gemini model: ${model} (attempt ${attempt + 1})`);
//         const response = await fetch(
//           `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
//           {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({
//               contents: [{ parts: [{ text: prompt }] }],
//               generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
//             }),
//           },
//         );

//         if (response.status === 429) {
//           // Rate limited - wait before retry
//           const waitTime = (attempt + 1) * 3000; // 3s, 6s
//           console.log(
//             `Rate limited on ${model}. Waiting ${waitTime}ms before retry...`,
//           );
//           if (attempt < retries) {
//             await sleep(waitTime);
//             continue;
//           } else {
//             console.log(
//               `All retries exhausted for ${model}, trying next model...`,
//             );
//             break; // Try next model
//           }
//         }

//         if (response.status === 404 || response.status === 400) {
//           console.log(`Model ${model} not available, trying next...`);
//           break; // Try next model immediately
//         }

//         if (!response.ok) {
//           console.log(`Gemini error ${response.status} on ${model}`);
//           break;
//         }

//         const data = await response.json();
//         const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
//         if (text) {
//           console.log(`Gemini response received from ${model}`);
//           return text;
//         }
//       } catch (err) {
//         console.error(`Network error calling ${model}:`, err.message);
//         if (attempt < retries) await sleep(2000);
//       }
//     }
//   }

//   console.log(
//     "All Gemini models failed or rate limited - falling back to mock data",
//   );
//   return null; // Signal to use mock
// };

// const generateMockInsights = () => {
//   return JSON.stringify({
//     summary:
//       "Based on your financial profile, you're on a moderate savings path. Your current habits show potential for improvement in discretionary spending areas.",
//     healthScore: 68,
//     insights: [
//       {
//         type: "warning",
//         title: "Café & Dining Overspend",
//         detail:
//           "You're spending approximately ₹3,200/month on cafés and restaurants. Reducing this by 50% could save ₹19,200/year.",
//         action: "Set a ₹1,500/month dining budget and meal prep 3 days a week.",
//       },
//       {
//         type: "tip",
//         title: "Investment Allocation",
//         detail:
//           "With your moderate risk appetite, consider a 60:40 split between equity mutual funds and debt instruments.",
//         action:
//           "Start a SIP of ₹5,000 in a diversified equity fund this month.",
//       },
//       {
//         type: "goal",
//         title: "Goal Progress",
//         detail:
//           "At your current savings rate, you'll reach your goal in approximately 18 months. Saving ₹2,000 more per month reduces this to 14 months.",
//         action:
//           "Review your streaming subscriptions - cancelling 2 could save ₹800/month.",
//       },
//       {
//         type: "alert",
//         title: "Emergency Fund Gap",
//         detail:
//           "Your emergency fund covers 2 months of expenses. Financial advisors recommend 6 months.",
//         action:
//           "Prioritize building emergency fund before aggressive investing.",
//       },
//     ],
//     monthlyPlan: {
//       income: "Track all income sources",
//       necessities: "50% for needs (rent, groceries, utilities)",
//       savings: "20% automatic transfer to savings on salary day",
//       discretionary: "30% for wants - use the envelope method",
//       investments: "Start with ₹2,000 SIP, increase 10% annually",
//     },
//     recommendedFunds: [
//       {
//         name: "Mirae Asset Large Cap Fund",
//         type: "Equity",
//         risk: "Moderate",
//         returns: "12-15% p.a.",
//       },
//       {
//         name: "HDFC Short Term Debt Fund",
//         type: "Debt",
//         risk: "Low",
//         returns: "6-8% p.a.",
//       },
//       {
//         name: "Parag Parikh Flexi Cap Fund",
//         type: "Hybrid",
//         risk: "Moderate",
//         returns: "13-16% p.a.",
//       },
//     ],
//   });
// };

// router.post("/insights", protect, async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id);
//     const profile = user.financialProfile;
//     const { transactions } = req.body;

//     // Check cache first to avoid hitting rate limits
//     const cacheKey = `insights_${user._id}`;
//     const cached = insightsCache.get(cacheKey);
//     if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
//       console.log("Returning cached insights");
//       return res.json({ ...cached.data, cached: true });
//     }

//     const unnecessarySpend =
//       transactions
//         ?.filter((t) => !t.necessary)
//         .reduce((sum, t) => sum + t.amount, 0) || 0;
//     const totalSpend = transactions?.reduce((sum, t) => sum + t.amount, 0) || 0;
//     const savingsRate = profile.monthlyIncome
//       ? (
//           ((profile.monthlyIncome - profile.monthlyExpenses) /
//             profile.monthlyIncome) *
//           100
//         ).toFixed(0)
//       : 0;

//     const prompt = `You are FinWise AI, an expert Indian financial advisor. Analyze this user's financial profile and provide personalized insights. Be specific with INR amounts.

// USER PROFILE:
// - Monthly Income: ₹${profile.monthlyIncome}
// - Current Savings: ₹${profile.currentSavings}
// - Monthly Expenses: ₹${profile.monthlyExpenses}
// - Savings Rate: ${savingsRate}%
// - Goal: ${profile.primaryGoal} - ₹${profile.savingsGoalAmount} by ${profile.savingsGoalDeadline}
// - Risk Appetite: ${profile.riskAppetite}
// - Investment Preferences: ${profile.investmentPreference?.join(", ")}
// - Emergency Fund: ₹${profile.emergencyFund}
// - Debts: ₹${profile.existingDebts}
// - Dependents: ${profile.dependents}, Insurance: ${profile.insuranceCoverage}, Tax: ${profile.taxBracket}

// SPENDING (Last 30 days):
// - Total: ₹${totalSpend}, Unnecessary: ₹${unnecessarySpend}
// - Top avoidable: ${
//       transactions
//         ?.filter((t) => !t.necessary)
//         .slice(0, 3)
//         .map((t) => t.name + " ₹" + t.amount)
//         .join(", ") || "N/A"
//     }

// Respond ONLY with valid JSON (no markdown):
// {"summary":"2-3 sentence personalized summary","healthScore":68,"insights":[{"type":"warning","title":"Short title","detail":"Specific detail with INR numbers","action":"Actionable step"}],"monthlyPlan":{"income":"advice","necessities":"advice","savings":"advice","discretionary":"advice","investments":"advice"},"recommendedFunds":[{"name":"Fund name","type":"Equity/Debt/Hybrid","risk":"Low/Moderate/High","returns":"X-Y% p.a."}]}`;

//     const result = await callGemini(prompt);
//     console.log("result from insights", result);
//     let parsed;
//     if (result) {
//       try {
//         const cleaned = result.replace(/```json|```/g, "").trim();
//         parsed = JSON.parse(cleaned);
//       } catch {
//         console.log("Failed to parse Gemini JSON, using mock");
//         parsed = JSON.parse(generateMockInsights());
//       }
//     } else {
//       parsed = JSON.parse(generateMockInsights());
//     }

//     // Cache the result
//     insightsCache.set(cacheKey, { data: parsed, timestamp: Date.now() });
//     res.json(parsed);
//   } catch (err) {
//     console.error("AI insights error:", err);
//     res.json(JSON.parse(generateMockInsights()));
//   }
// });

// router.post("/chat", protect, async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id);
//     const { message, history } = req.body;
//     const profile = user.financialProfile;

//     const contextPrompt = `You are FinWise AI, a friendly Indian financial advisor. Be concise and practical.
// User: Income ₹${profile.monthlyIncome}/month, Goal: ${profile.primaryGoal} (₹${profile.savingsGoalAmount}), Risk: ${profile.riskAppetite}, Savings: ₹${profile.currentSavings}.
// Use INR amounts. Reference Indian products: mutual funds, PPF, NPS, ELSS, SIP etc.
// ${
//   history
//     ?.slice(-4)
//     .map((h) => `${h.role}: ${h.content}`)
//     .join("\n") || ""
// }
// User: ${message}
// Reply in 2-3 sentences max with specific advice.`;

//     const response = await callGemini(contextPrompt, 1); // Only 1 retry for chat

//     const fallbackResponses = [
//       `Based on your ${profile.riskAppetite} risk profile and goal of ₹${profile.savingsGoalAmount?.toLocaleString("en-IN")}, I'd suggest starting a SIP of ₹${Math.round((profile.monthlyIncome - profile.monthlyExpenses) * 0.3 || 2000).toLocaleString("en-IN")}/month in a diversified equity fund.`,
//       `With ₹${profile.currentSavings?.toLocaleString("en-IN")} saved so far, you're making progress! Focus on reducing unnecessary spending and automating transfers to your savings account every salary day.`,
//       `For your ${profile.primaryGoal} goal, consider the 50-30-20 rule: 50% for needs, 30% for wants, and 20% for savings. This could help you reach ₹${profile.savingsGoalAmount?.toLocaleString("en-IN")} faster.`,
//     ];

//     res.json({
//       response:
//         response ||
//         fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)],
//       isAI: !!response,
//     });
//   } catch (err) {
//     res.json({
//       response:
//         "Focus on building your emergency fund first (3-6 months of expenses), then start a systematic SIP in index funds. Small consistent steps compound significantly over time!",
//       isAI: false,
//     });
//   }
// });

// export default router;
