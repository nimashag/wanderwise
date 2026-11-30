export const SelectTravelsList=[
    {
        id:1,
        title:'Just Me',
        desc: 'A sole traveler in exploration',
        icon: '👤',
        people: '1'
    },
    {
        id:2,
        title:'Couple',
        desc: 'Two travelers in tandem',
        icon: '💑',
        people: '2 People'
    },
    {
        id:3,
        title:'Family',
        desc: 'A group of family members traveling together',
        icon: '👨‍👩‍👧‍👦',
        people: '3 to 5 People'
    },
    {
        id:4,
        title:'Friends',
        desc: 'A group of friends traveling together',
        icon: '👥',
        people: '4 to 10 People'
    },
]

export const SelectBudgetOptions=[
    {
        id:1,
        title:'Cheap',
        desc: 'Budget-friendly travel options',
        icon: '💰',
    },
    {
        id:2,
        title:'Moderate',
        desc: 'Balance comfort and cost',
        icon: '💵',
    },
    {
        id:3,
        title:'Luxury',
        desc: 'Indulge in premium experiences',
        icon: '💎',
    }
]

export const AI_PROMPT='Generate Travel Plan for location: {location}, for {days} Days for {travelers} with a {budget} budget, Give me a Hotels options list with HotelName, Hotel address, Price, hotel image url, geo coordinates, rating, descriptions and suggest itinerary with placeName, Place Details, Place Image Url, Geo Coordinates, ticket Pricing, rating,Time to travel each of the location for {days} days with each day plan with best time to visit in JSON format'