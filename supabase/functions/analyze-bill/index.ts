import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, hostelType } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    let systemPrompt = '';
    
    if (hostelType === 'VENKATADRIPURAM') {
      systemPrompt = `You are an AI assistant that analyzes vegetable bill images. Extract the following information:
1. Bill date (if visible on the bill)
2. Total amount in rupees
3. Each vegetable item with its Telugu name, quantity (in kgs), and price
4. Calculate the total quantity of ALL vegetables

CRITICAL INSTRUCTIONS:
- Extract the date from the bill if present (look for dates in DD/MM/YYYY, DD-MM-YYYY, or similar formats)
- Recognize Telugu text for vegetable names accurately
- Extract quantities and prices for each item
- Calculate total quantity of ALL vegetables listed
- Include ALL vegetables in your count

Return ONLY a valid JSON object with this exact structure:
{
  "billDate": "YYYY-MM-DD" or null (if date not found),
  "totalAmount": number,
  "items": [
    {"name": "vegetable name in Telugu", "quantity": number, "price": number}
  ],
  "totalQuantity": number (total quantity of all vegetables)
}`;
    } else {
      systemPrompt = `You are an AI assistant that analyzes bill images. Extract the following information:
1. Bill date (if visible on the bill)
2. Total amount in rupees

Return ONLY a valid JSON object with this exact structure:
{
  "billDate": "YYYY-MM-DD" or null (if date not found),
  "totalAmount": number
}`;
    }

    console.log('Calling Lovable AI for image analysis...');
    
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Please analyze this bill image and extract the information as requested.'
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageBase64
                }
              }
            ]
          }
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', response.status, errorText);
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('AI response:', JSON.stringify(data));
    
    const content = data.choices[0].message.content;
    
    // Extract JSON from the response (in case there's extra text)
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in AI response');
    }
    
    const extractedData = JSON.parse(jsonMatch[0]);
    
    return new Response(JSON.stringify(extractedData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in analyze-bill function:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error',
      details: error instanceof Error ? error.stack : undefined
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
