import { GoogleGenAI } from "@google/genai";
import { AppData } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key not found in environment variables");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const getFinancialInsights = async (data: AppData): Promise<string> => {
  const client = getClient();
  if (!client) return "API Key missing. Cannot generate insights.";

  const { transactions, investments, creditCards } = data;

  // Calculate summaries for the prompt
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);
  
  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const topExpenses = transactions
    .filter(t => t.type === 'expense')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)
    .map(t => `${t.category}: $${t.amount} (${t.description})`)
    .join(', ');

  const investmentValue = investments.reduce((acc, i) => acc + (i.quantity * i.currentPrice), 0);
  const creditDebt = creditCards.reduce((acc, c) => acc + c.currentBalance, 0);

  const prompt = `
    Analyze the following family financial data for Pranav, Priti, and Diyan.
    
    Data Snapshot:
    - Total Income: $${totalIncome}
    - Total Expenses: $${totalExpense}
    - Net Savings: $${totalIncome - totalExpense}
    - Top 5 Expenses: ${topExpenses}
    - Total Investment Portfolio Value: $${investmentValue}
    - Total Credit Card Debt: $${creditDebt}
    - Credit Cards Count: ${creditCards.length}

    Please provide a concise financial health checkup.
    1. Give a brief summary of their cash flow.
    2. Point out any potential red flags (e.g., high debt ratio, spending habits).
    3. Suggest 3 specific actions to improve their net worth or reduce expenses.
    
    Keep the tone professional, encouraging, and helpful. Format with clean bullet points.
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are a senior personal finance advisor helping a family optimize their budget.",
      }
    });

    return response.text || "No insights could be generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to retrieve insights from Gemini. Please try again later.";
  }
};