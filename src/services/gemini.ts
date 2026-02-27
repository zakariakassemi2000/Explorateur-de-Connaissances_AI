import { GoogleGenAI, Type } from "@google/genai";

// Try to grab from Vite env, fallback to an empty string (user will likely need to configure it)
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || "YOUR_API_KEY_HERE" });

export async function generateQuestions(topic: string, history: string[]): Promise<{ question: string, explanation: string }[]> {
    const prompt = `
أنت خبير عالمي وموسوعة شاملة في جميع العلوم. المستخدم يريد استكشاف وتقييم معرفته في موضوع: "${topic}".
هذا الموضوع قد يكون علماً شاملاً أو تخصصاً دقيقاً جداً. افهم المغزى العميق للموضوع.
قم بتوليد 6 مفاهيم أو أسئلة أو مصطلحات عميقة جداً وشاملة لاختبار معرفة المستخدم في هذا الموضوع.
يجب أن تغطي هذه المفاهيم:
1. الأساسيات والبدايات التاريخية وما قبل التأسيس.
2. التطورات الحديثة وآخر التحديثات حتى هذه اللحظة.
3. التفاصيل الدقيقة والعميقة في صلب الموضوع وتفرعاته.
4. المواضيع المرتبطة والمتداخلة مع علوم وعوالم أخرى.
5. تفاصيل من خارج الموضوع وداخله ووسطه وعمقه.

هام جداً: لا تكرر أي سؤال أو مفهوم تم طرحه سابقاً.
المفاهيم التي تم طرحها سابقاً (تجنبها تماماً ولا تذكرها):
${history.length > 0 ? history.join("، ") : "لا يوجد"}

لكل عنصر، قدم:
- 'question': المفهوم أو السؤال (مثال: "نظرية الأوتار الفائقة" أو "ما هو تأثير كازيمير؟").
- 'explanation': شرح موجز ووافي ودقيق للمفهوم لكي يتمكن المستخدم من قراءته وتقييم ما إذا كان يعرفه حقاً أم لا.

أريد الإجابة بصيغة JSON فقط.
  `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            question: { type: Type.STRING, description: "السؤال أو المفهوم" },
                            explanation: { type: Type.STRING, description: "شرح المفهوم" }
                        },
                        required: ["question", "explanation"]
                    }
                }
            }
        });

        if (response.text) {
            return JSON.parse(response.text);
        }
        return [];
    } catch (error) {
        console.error("Error generating questions:", error);
        return [];
    }
}
