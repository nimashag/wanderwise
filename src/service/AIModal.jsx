// To run this code you need to install the following dependencies:
// npm install @google/genai mime
// npm install -D @types/node

import {
  GoogleGenAI,
  ThinkingLevel,
} from '@google/genai';

async function main(prompt) {
  const ai = new GoogleGenAI({
    apiKey: import.meta.env.VITE_GOOGLE_GEMINI_AI_API_KEY,
  });
  const tools = [
    { codeExecution: {} },
  ];
  const config = {
    thinkingConfig: {
      thinkingLevel: ThinkingLevel.MINIMAL,
    },
    tools,
    systemInstruction: [
        {
          text: `Generate Travel Plan for Location: Las Vegas, for 3 Days for Couple with a Cheap budget, Give me a Hotels options list with HotelName, Hotel address, Price, hotel image url, geo coordinates, rating, descriptions and suggest itinerary with placeName, Place Details, Place Image Url, Geo Coordinates, ticket Pricing, rating,Time t travel each of the location for 3 days with each day plan with best time to visit in JSON format
`,
        }
    ],
  };
  const model = 'gemini-3.1-flash-lite';
  const contents = [
    {
      role: 'user',
      parts: [
        {
          text: `Generate Travel Plan for Location: Las Vegas, for 3 Days for Couple with a Cheap budget, Give me a Hotels options list with HotelName, Hotel address, Price, hotel image url, geo coordinates, rating, descriptions and suggest itinerary with placeName, Place Details, Place Image Url, Geo Coordinates, ticket Pricing, rating,Time to travel each of the location for 3 days with each day plan with best time to visit in JSON format
`,
        },
      ],
    },
    {
      role: 'model',
      parts: [
        {
          text: `\`\`\`json
{
  "hotel_options": [
    {
      "hotel_name": "Luxor Hotel and Casino",
      "address": "3900 S Las Vegas Blvd, Las Vegas, NV 89109",
      "price": "Starting from \$140/night",
      "hotel_image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Luxor_Las_Vegas_2022.jpg/800px-Luxor_Las_Vegas_2022.jpg",
      "geo_coordinates": {
        "lat": 36.0955,
        "lng": -115.1761
      },
      "rating": "7.8/10",
      "description": "An iconic pyramid-shaped hotel on the Strip offering affordable, recently renovated rooms and proximity to major attractions."
    },
    {
      "hotel_name": "Treasure Island - TI Hotel & Casino",
      "address": "3300 S Las Vegas Blvd, Las Vegas, NV 89109",
      "price": "Starting from \$190/night",
      "hotel_image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Treasure_Island_Las_Vegas_2019.jpg/800px-Treasure_Island_Las_Vegas_2019.jpg",
      "geo_coordinates": {
        "lat": 36.1246,
        "lng": -115.1718
      },
      "rating": "7.5/10",
      "description": "Known as one of the best value stays on the Strip, featuring modern rooms and a central location perfect for sightseeing."
    }
  ],
  "itinerary": {
    "day_1": {
      "theme": "Exploring the Iconic Strip",
      "activities": [
        {
          "place_name": "Bellagio Fountains & Conservatory",
          "place_details": "Watch the world-famous dancing fountain show and explore the stunning indoor botanical gardens.",
          "place_image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Bellagio_Fountains.jpg/800px-Bellagio_Fountains.jpg",
          "geo_coordinates": { "lat": 36.1128, "lng": -115.1739 },
          "ticket_pricing": "Free",
          "rating": "4.8/5",
          "time_to_travel": "1-2 hours",
          "best_time_to_visit": "Evening for the fountains, any time for the garden"
        },
        {
          "place_name": "The LINQ Promenade",
          "place_details": "A vibrant open-air shopping and dining district perfect for couples to stroll.",
          "place_image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/LINQ_Promenade.jpg/800px-LINQ_Promenade.jpg",
          "geo_coordinates": { "lat": 36.1171, "lng": -115.1706 },
          "ticket_pricing": "Free to walk",
          "rating": "4.5/5",
          "time_to_travel": "1-2 hours",
          "best_time_to_visit": "Late afternoon or evening"
        }
      ]
    },
    "day_2": {
      "theme": "Themed Resorts & Skyline Views",
      "activities": [
        {
          "place_name": "The Venetian Resort",
          "place_details": "Experience Italian-themed architecture, including indoor canals and gondola rides.",
          "place_image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/The_Venetian_Las_Vegas_2019.jpg/800px-The_Venetian_Las_Vegas_2019.jpg",
          "geo_coordinates": { "lat": 36.1212, "lng": -115.1697 },
          "ticket_pricing": "Free to explore (Gondola rides extra)",
          "rating": "4.7/5",
          "time_to_travel": "2 hours",
          "best_time_to_visit": "Morning"
        },
        {
          "place_name": "High Roller Observation Wheel",
          "place_details": "The world's largest observation wheel offering 360-degree views of the Strip.",
          "place_image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/High_Roller_Las_Vegas.jpg/800px-High_Roller_Las_Vegas.jpg",
          "geo_coordinates": { "lat": 36.1171, "lng": -115.1691 },
          "ticket_pricing": "\$25-\$40 (varies by time)",
          "rating": "4.6/5",
          "time_to_travel": "1 hour",
          "best_time_to_visit": "Sunset"
        }
      ]
    },
    "day_3": {
      "theme": "Downtown History & Neon",
      "activities": [
        {
          "place_name": "Fremont Street Experience",
          "place_details": "Old Vegas charm with a massive overhead light show, live music, and street performers.",
          "place_image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Fremont_Street_Experience.jpg/800px-Fremont_Street_Experience.jpg",
          "geo_coordinates": { "lat": 36.1699, "lng": -115.1438 },
          "ticket_pricing": "Free",
          "rating": "4.5/5",
          "time_to_travel": "2-3 hours",
          "best_time_to_visit": "Night"
        },
        {
          "place_name": "Neon Museum",
          "place_details": "A graveyard of iconic, retired Las Vegas neon signs.",
          "place_image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Neon_Museum_Las_Vegas.jpg/800px-Neon_Museum_Las_Vegas.jpg",
          "geo_coordinates": { "lat": 36.1755, "lng": -115.1367 },
          "ticket_pricing": "\$20-\$30",
          "rating": "4.7/5",
          "time_to_travel": "1.5 hours",
          "best_time_to_visit": "Afternoon or just after dark"
        }
      ]
    }
  }
}
\`\`\``,
        },
      ],
    },
    {
      role: 'user',
      parts: [
        {
          text: prompt,
        },
      ],
    },
  ];

  const response = await ai.models.generateContentStream({
    model,
    config,
    contents,
  });
  let fileIndex = 0;
  let generatedText = '';
  for await (const chunk of response) {
    if (!chunk.candidates || !chunk.candidates[0].content || !chunk.candidates[0].content.parts) {
      continue;
    }
    if (chunk.candidates[0].content.parts[0].text) {
      const text = chunk.candidates[0].content.parts[0].text;
      generatedText += text;
      console.log(text);
    }
    if (chunk.candidates[0].content.parts[0].executableCode) {
      console.log(chunk.candidates[0].content.parts[0].executableCode);
    }
    if (chunk.candidates[0].content.parts[0].codeExecutionResult) {
      console.log(chunk.candidates[0].content.parts[0].codeExecutionResult);
    }
  }
  return generatedText;
}

export { main as GenerateAITrip };


