import express from "express";
import {
  PlaidApi,
  PlaidEnvironments,
  Configuration,
  Products,
  CountryCode,
} from "plaid";
import protect from "../middleware/auth.js";
import User from "../models/User.js";
import dotenv from "dotenv";

const router = express.Router();
dotenv.config();

let plaidClient = null;
if (process.env.PLAID_CLIENT_ID && process.env.PLAID_SECRET) {
  const config = new Configuration({
    basePath: PlaidEnvironments[process.env.PLAID_ENV || "sandbox"],
    baseOptions: {
      headers: {
        "PLAID-CLIENT-ID": process.env.PLAID_CLIENT_ID,
        "PLAID-SECRET": process.env.PLAID_SECRET,
      },
    },
  });
  plaidClient = new PlaidApi(config);
  // console.log(plaidClient, " Plaid client");
}

// Mock transactions for demo when Plaid not configured
const getMockTransactions = () => {
  const merchants = [
    {
      name: "Starbucks Koregaon Park",
      category: "Food & Beverage",
      amount: 520,
      location: "Koregaon Park, Pune",
      lat: 18.5362,
      lng: 73.8938,
      necessary: false,
      necessityReason: "Frequent café spending above budget",
    },
    {
      name: "BigBasket",
      category: "Groceries",
      amount: 2100,
      location: "Online",
      lat: null,
      lng: null,
      necessary: true,
      necessityReason: "Essential grocery purchase",
    },
    {
      name: "Netflix",
      category: "Entertainment",
      amount: 649,
      location: "Online",
      lat: null,
      lng: null,
      necessary: false,
      necessityReason: "Subscription - review if essential",
    },
    {
      name: "Zomato",
      category: "Food Delivery",
      amount: 890,
      location: "FC Road, Pune",
      lat: 18.5204,
      lng: 73.8567,
      necessary: false,
      necessityReason: "Frequent food delivery increases expenses",
    },
    {
      name: "Apollo Pharmacy",
      category: "Health",
      amount: 380,
      location: "Baner, Pune",
      lat: 18.559,
      lng: 73.7868,
      necessary: true,
      necessityReason: "Medical purchase - necessary",
    },
    {
      name: "H&M Seasons Mall",
      category: "Shopping",
      amount: 3200,
      location: "Magarpatta, Pune",
      lat: 18.5089,
      lng: 73.9259,
      necessary: false,
      necessityReason: "Impulse clothing purchase",
    },
    {
      name: "IRCTC Train Ticket",
      category: "Travel",
      amount: 1200,
      location: "Online",
      lat: null,
      lng: null,
      necessary: true,
      necessityReason: "Planned travel expense",
    },
    {
      name: "The Flour Works",
      category: "Dining",
      amount: 1850,
      location: "Koregaon Park, Pune",
      lat: 18.5362,
      lng: 73.8938,
      necessary: false,
      necessityReason: "Restaurant dining, cook at home instead",
    },
    {
      name: "DMart",
      category: "Groceries",
      amount: 1560,
      location: "Wakad, Pune",
      lat: 18.5975,
      lng: 73.7617,
      necessary: true,
      necessityReason: "Regular grocery purchase",
    },
    {
      name: "Spotify Premium",
      category: "Entertainment",
      amount: 119,
      location: "Online",
      lat: null,
      lng: null,
      necessary: false,
      necessityReason: "Subscription entertainment",
    },
    {
      name: "Café Coffee Day",
      category: "Food & Beverage",
      amount: 480,
      location: "Hinjewadi, Pune",
      lat: 18.5912,
      lng: 73.7389,
      necessary: false,
      necessityReason: "Café spending, make coffee at home",
    },
    {
      name: "Electricity Bill",
      category: "Utilities",
      amount: 1840,
      location: "Online",
      lat: null,
      lng: null,
      necessary: true,
      necessityReason: "Essential utility payment",
    },
    {
      name: "Amazon Shopping",
      category: "Shopping",
      amount: 2400,
      location: "Online",
      lat: null,
      lng: null,
      necessary: false,
      necessityReason: "Non-essential online shopping",
    },
    {
      name: "Gym Membership",
      category: "Health & Fitness",
      amount: 1500,
      location: "Baner, Pune",
      lat: 18.559,
      lng: 73.7868,
      necessary: true,
      necessityReason: "Health investment",
    },
    {
      name: "Petrol - HPCL",
      category: "Transport",
      amount: 2000,
      location: "Aundh, Pune",
      lat: 18.559,
      lng: 73.8077,
      necessary: true,
      necessityReason: "Transportation necessity",
    },
  ];

  return merchants.map((m, i) => ({
    transaction_id: `mock_${i}_${Date.now()}`,
    name: m.name,
    merchant_name: m.name,
    amount: m.amount,
    date: new Date(Date.now() - i * 2 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    category: [m.category],
    location: { address: m.location, lat: m.lat, lon: m.lng, city: "Pune" },
    necessary: m.necessary,
    necessityReason: m.necessityReason,
    currency: "INR",
  }));
};

router.post("/create-link-token", protect, async (req, res) => {
  if (!plaidClient) {
    return res.json({ link_token: "demo_token_not_configured", demo: true });
  }
  try {
    const response = await plaidClient.linkTokenCreate({
      user: { client_user_id: req.user._id.toString() },
      client_name: "FinWise",
      products: [Products.Transactions],
      country_codes: [CountryCode.Us],
      language: "en",
    });
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/exchange-token", protect, async (req, res) => {
  if (!plaidClient) {
    await User.findByIdAndUpdate(req.user._id, {
      plaidAccessToken: "demo_token",
      plaidItemId: "demo_item",
    });
    return res.json({ success: true, demo: true });
  }
  try {
    const { public_token } = req.body;
    const response = await plaidClient.itemPublicTokenExchange({
      public_token,
    });
    await User.findByIdAndUpdate(req.user._id, {
      plaidAccessToken: response.data.access_token,
      plaidItemId: response.data.item_id,
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/transactions", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    // Use mock data if Plaid not configured or demo token
    if (
      !plaidClient ||
      !user.plaidAccessToken ||
      user.plaidAccessToken === "demo_token"
    ) {
      const mockTxns = getMockTransactions();
      return res.json({
        transactions: mockTxns,
        total_transactions: mockTxns.length,
        demo: true,
      });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    const response = await plaidClient.transactionsGet({
      access_token: user.plaidAccessToken,
      start_date: startDate.toISOString().split("T")[0],
      end_date: new Date().toISOString().split("T")[0],
    });

    // Tag necessity
    const necessityMap = {
      "Food and Drink": false,
      Restaurants: false,
      "Coffee Shop": false,
      Groceries: true,
      Medical: true,
      Pharmacies: true,
      Utilities: true,
      Travel: true,
      "Gas Stations": true,
      Entertainment: false,
      Shopping: false,
      "Personal Care": false,
    };

    const tagged = response.data.transactions.map((t) => ({
      ...t,
      necessary: t.category?.some((c) => necessityMap[c] === true) ?? false,
      necessityReason: t.category?.includes("Coffee Shop")
        ? "Frequent café spending"
        : t.category?.includes("Restaurants")
          ? "Consider home cooking"
          : t.category?.includes("Groceries")
            ? "Essential grocery purchase"
            : t.category?.includes("Utilities")
              ? "Necessary utility bill"
              : "Review this expense",
      currency: "INR",
    }));

    res.json({
      transactions: tagged,
      total_transactions: response.data.total_transactions,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
