import type { ProfileRecord } from '../schema/ProfileRecord.ts';

// Who the portfolio belongs to. The homepage, every page's metadata and the structured data that
// describes Kunal as a Person all read from here. The time zone is where Kunal works, not a résumé
// figure: the homepage's Bengaluru tile states its offset, and its local time once JavaScript runs.
// The employer is null between roles, and the structured data then names none.
export const profile: ProfileRecord = {
    name: 'Kunal Das',
    jobTitle: 'Senior Mobile Platform Engineer',
    email: 'kunal26das@gmail.com',
    github: 'https://github.com/kunal26das',
    linkedIn: 'https://linkedin.com/in/kunal26das',
    employer: 'Flickerwall',
    almaMater: 'Jaypee Institute of Information Technology',
    locality: 'Bengaluru',
    countryCode: 'IN',
    timeZone: { id: 'Asia/Kolkata', name: 'Indian Standard Time', utcOffset: '+05:30' },
    expertise: [
        'Android',
        'iOS',
        'React Native',
        'Kotlin Multiplatform',
        'Jetpack Compose',
        'Swift',
        'Gradle',
        'Mobile platform engineering',
        'Release engineering',
        'Mobile app reliability',
    ],
};
