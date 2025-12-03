
import { User, Lead, LeadStatus, ActivityType, LeadTemperature, Project } from '../types';
import { parsePhoneNumber } from 'libphonenumber-js';

export const users: User[] = [
  { id: 'user_1', name: 'Ravi Kumar', avatarUrl: 'https://i.pravatar.cc/150?u=user1' },
  { id: 'user_2', name: 'Priya Sharma', avatarUrl: 'https://i.pravatar.cc/150?u=user2' },
  { id: 'user_3', name: 'Amit Singh', avatarUrl: 'https://i.pravatar.cc/150?u=user3' },
];

export const projects: Project[] = [
    { id: 'proj_1', name: 'Prestige Lakeside Habitat', location: 'Whitefield, Bangalore', status: 'Completed' },
    { id: 'proj_2', name: 'Godrej Woods', location: 'Noida Sector 43', status: 'Ongoing' },
    { id: 'proj_3', name: 'DLF The Crest', location: 'Gurgaon Sector 54', status: 'Completed' },
    { id: 'proj_4', name: 'Lodha Palava', location: 'Dombivli, Mumbai', status: 'Ongoing' },
    { id: 'proj_5', name: 'Phoenix One Bangalore West', location: 'Rajajinagar, Bangalore', status: 'Upcoming' },
];

const generateActivities = (count: number) => {
  const activities = [];
  for (let i = 0; i < count; i++) {
    const activityTypeValues = Object.values(ActivityType).filter(t => t !== ActivityType.FollowUpScheduled && t !== ActivityType.FollowUpCleared);
    const randomType = activityTypeValues[Math.floor(Math.random() * activityTypeValues.length)];
    const randomUser = users[Math.floor(Math.random() * users.length)];
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    
    let details = '';
    let callDuration: number | undefined;
    let recording_presigned_url: string | undefined;
    
    switch(randomType) {
        case ActivityType.Call: 
            details = `Called the client. Discussed about the 3BHK flat.`;
            callDuration = Math.floor(Math.random() * 10) + 1;
            // Simulate that about half the calls have recordings
            if (Math.random() > 0.5) {
                recording_presigned_url = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'; // Placeholder audio URL for testing
                details += ` Call was recorded.`;
            }
            break;
        case ActivityType.WhatsApp: details = `Sent brochure on WhatsApp. Client confirmed receipt.`; break;
        case ActivityType.Note: details = `Client is interested but wants to visit the site on weekend.`; break;
        case ActivityType.Meeting: details = `Meeting scheduled at office for Saturday at 11 AM.`; break;
        case ActivityType.Email: details = `Emailed the floor plans and payment schedule.`; break;
        case ActivityType.SiteVisit: details = `Client visited the site at Prestige Lakeside Habitat. Showed them the 3BHK model flat.`; break;
        case ActivityType.OfficeVisit: details = `Client came to the office to discuss payment terms. Meeting was positive.`; break;
        default: details = 'Followed up with the client.';
    }

    activities.push({
      id: `act_${Math.random()}`,
      type: randomType,
      timestamp: date.toISOString(),
      details: details,
      user: randomUser,
      callDuration,
      recording_presigned_url,
    });
  }
  return activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

const leadNames = ["Aarav Sharma", "Vivaan Singh", "Aditya Kumar", "Vihaan Gupta", "Arjun Patel", "Sai Reddy", "Reyansh Mishra", "Krishna Yadav", "Ishaan Verma", "Ayaan Tiwari", "Diya Sharma", "Saanvi Singh", "Aanya Kumar", "Myra Gupta", "Aarohi Patel", "Anika Reddy", "Navya Mishra", "Pari Yadav", "Riya Verma", "Ananya Tiwari"];
const leadStatuses = Object.values(LeadStatus);
const leadTemperatures = Object.values(LeadTemperature);

export const leads: Lead[] = leadNames.map((name, index) => {
  const activities = generateActivities(Math.floor(Math.random() * 5) + 1);
  const budgetMin = (Math.floor(Math.random() * 15) + 5) * 100000;
  const phone = `+9198765432${(10 + index).toString().padStart(2, '0')}`;
  
  // Normalize phone number to E.164 format
  const phoneNumber = parsePhoneNumber(phone, 'IN');
  const phone_e164 = phoneNumber ? phoneNumber.format('E.164') : undefined;

  let followUpAt: string | undefined = undefined;
  if (index < 5) { // Add follow-ups for the first 5 leads
      const d = new Date();
      if (index === 0) { // Overdue
          d.setDate(d.getDate() - 2);
      } else if (index === 1) { // Today
          d.setHours(d.getHours() + 2);
      } else { // Future
          d.setDate(d.getDate() + index * 2);
      }
      followUpAt = d.toISOString();
  }

  return {
    id: `lead_${index + 1}`,
    name: name,
    phone: phone,
    phone_e164: phone_e164,
    email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
    status: leadStatuses[Math.floor(Math.random() * leadStatuses.length)],
    temperature: leadTemperatures[index % leadTemperatures.length],
    rating: Math.floor(Math.random() * 3) + 3, // 3 to 5 stars
    assignedTo: users[index % users.length],
    lastContacted: activities.length > 0 ? activities[0].timestamp : new Date(Date.now() - (index * 24 * 60 * 60 * 1000)).toISOString(),
    source: ['Website', 'Referral', 'Walk-in', 'Ad'][index % 4],
    project: projects[index % projects.length],
    activities: activities,
    propertyInterest: ['3BHK Flat', '2BHK Apartment', 'Plot', 'Villa'][index % 4],
    budgetMin: budgetMin,
    budgetMax: budgetMin + 2000000,
    followUpAt: followUpAt,
  }
});