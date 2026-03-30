"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  MessageCircle,
  Send,
  Bot,
  User,
  Sparkles,
} from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const suggestedQuestions = [
  "How can I improve my financial health score?",
  "Am I saving enough for retirement?",
  "Should I increase my SIP?",
  "Can I afford a Europe trip?",
  "What should I do next?",
  "Is my emergency fund sufficient?",
];

// Mock AI responses based on keywords
function getMockResponse(question: string): string {
  const q = question.toLowerCase();

  if (q.includes("health score") || q.includes("improve")) {
    return "Your health score is 62/100. The fastest way to improve it is to build your emergency fund to 6 months of expenses (currently at 2.4 months). That alone could push your score above 70. After that, getting term insurance would address your biggest blind spot.";
  }
  if (q.includes("saving enough") || q.includes("retirement")) {
    return "At your current savings rate of 19.4%, you're doing well for day-to-day needs. However, for retirement, your corpus goal of \u20B93 crore needs about \u20B915,000/month in equity SIPs starting now. Consider increasing your SIP from \u20B95,000 to \u20B910,000 as a first step.";
  }
  if (q.includes("increase") && q.includes("sip")) {
    return "Yes, your surplus supports a \u20B93,000\u20135,000 increase while maintaining safety buffers. I'd recommend increasing your Axis Bluechip SIP to \u20B98,000/month. This would significantly accelerate your home down payment goal without compromising your emergency fund contributions.";
  }
  if (q.includes("europe") || q.includes("trip") || q.includes("afford")) {
    return "Based on your savings rate and current goals, you could plan a Europe trip in 18\u201324 months without affecting long-term investments. You'd need about \u20B94 lakh. If you set aside \u20B918,000/month (from your surplus), you could reach this by early 2028. I'd suggest parking this in a liquid fund.";
  }
  if (q.includes("what should") || q.includes("next") || q.includes("priority")) {
    return "Here's your priority stack:\n\n1. **Complete emergency fund** \u2014 \u20B91.15 lakh more needed (top priority)\n2. **Get term life insurance** \u2014 You have a family protection gap\n3. **Accelerate education loan closure** \u2014 An extra \u20B95K/month saves \u20B912K in interest\n4. **Increase SIP to \u20B910K** \u2014 Compound growth matters most in your 30s\n\nShall I help you plan any of these?";
  }
  if (q.includes("emergency") || q.includes("sufficient")) {
    return "Your emergency fund covers about 2.4 months of expenses (\u20B91.85 lakh saved vs \u20B976,540/month in expenses). The recommended target is 6 months (\u20B94.6 lakh). You need approximately \u20B92.75 lakh more. At \u20B912,800/month, you'd reach this in about 21 months. I'd suggest prioritizing this over other investments.";
  }
  if (q.includes("prepay") || q.includes("loan")) {
    return "Your education loan has \u20B91.8 lakh outstanding at 8.5% interest. At your current EMI of \u20B98,500, it'll take 24 months. If you add \u20B95,000/month extra, you'd close it in 14 months and save about \u20B912,000 in interest. Since this rate is higher than most debt fund returns, prepayment makes mathematical sense.";
  }

  return "That's a great question. Based on your financial profile \u2014 \u20B995K monthly income, 19.4% savings rate, and 2 dependents \u2014 I'd recommend focusing on strengthening your financial foundation first. Your emergency fund and insurance gaps are the most impactful areas to address right now. Would you like me to break down a specific action plan?";
}

export default function CompanionPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm your AI financial companion. I know your financial profile, goals, and spending patterns. Ask me anything about your money \u2014 I'll give you grounded, personalized advice.",
      timestamp: new Date(),
    },
    {
      id: "seed-q1",
      role: "user",
      content: "Should I prepay my education loan or invest more?",
      timestamp: new Date(Date.now() - 120000),
    },
    {
      id: "seed-a1",
      role: "assistant",
      content:
        "Great question! Your education loan is at 8.5% interest with \u20B91.8 lakh outstanding. Since post-tax returns on debt funds are ~6\u20137%, prepaying the loan gives a guaranteed 8.5% return. I'd suggest: put \u20B95,000 extra toward the loan each month (close it in 14 months instead of 24), then redirect that full \u20B913,500 into your SIP. Best of both worlds!",
      timestamp: new Date(Date.now() - 60000),
    },
    {
      id: "seed-q2",
      role: "user",
      content: "Can I afford a Europe trip?",
      timestamp: new Date(Date.now() - 30000),
    },
    {
      id: "seed-a2",
      role: "assistant",
      content:
        "Based on your savings rate and current goals, you could plan a Europe trip in 18\u201324 months without affecting long-term investments. You'd need about \u20B94 lakh. If you set aside \u20B918,000/month (from your surplus), you could reach this by early 2028. I'd suggest parking this in a liquid fund for easy access.",
      timestamp: new Date(Date.now() - 15000),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulate typing delay
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const response = getMockResponse(text);
    const assistantMsg: Message = {
      id: `ai-${Date.now()}`,
      role: "assistant",
      content: response,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, assistantMsg]);
    setIsTyping(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-4">
        <h2 className="text-2xl font-bold tracking-tight">AI Companion</h2>
        <p className="text-muted-foreground mt-1">
          Your context-aware financial assistant.
        </p>
      </div>

      {/* Chat Area */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        <CardContent className="flex-1 overflow-y-auto pt-6 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${
                msg.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                }`}
              >
                {msg.role === "user" ? (
                  <User className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                }`}
              >
                <p className="text-sm whitespace-pre-line leading-relaxed">
                  {msg.content}
                </p>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                <Bot className="h-4 w-4" />
              </div>
              <div className="bg-muted rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce" />
                  <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:0.1s]" />
                  <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:0.2s]" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </CardContent>

        {/* Suggested Questions */}
        <div className="border-t border-border px-4 py-3">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {suggestedQuestions.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                disabled={isTyping}
                className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-muted-foreground bg-muted hover:bg-muted/80 rounded-full transition-colors disabled:opacity-50"
              >
                <Sparkles className="h-3 w-3" />
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="border-t border-border p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your finances..."
              disabled={isTyping}
              className="flex-1 px-4 py-2.5 text-sm bg-muted rounded-xl border-0 outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="px-4 py-2.5 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}
